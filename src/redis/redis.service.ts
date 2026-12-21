import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private readonly client: Redis | null;
  private readonly enabled: boolean;

  constructor(private readonly configService: ConfigService) {
    this.enabled =
      this.configService.get<string>('REDIS_ENABLED', 'true') === 'true';

    if (!this.enabled) {
      this.client = null;
      this.logger.log('Redis is disabled via REDIS_ENABLED=false');
      return;
    }

    const host = this.configService.get<string>('REDIS_HOST', 'localhost');
    const port = Number(this.configService.get<string | number>('REDIS_PORT', 6379));
    const password = this.configService.get<string>('REDIS_PASSWORD') || undefined;

    this.client = new Redis({
      host,
      port,
      password,
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      retryStrategy: (times) => Math.min(times * 500, 5000),
    });

    this.client.on('connect', () => {
      this.logger.log(`Connected to Redis at ${host}:${port}`);
    });

    this.client.on('error', (err: Error) => {
      // Fail-open: log the error so the app falls back to PostgreSQL instead of crashing.
      this.logger.warn(`Redis unavailable (${err.message}); falling back to DB`);
    });

    this.client.connect().catch((err: Error) => {
      this.logger.warn(`Initial Redis connection failed: ${err.message}`);
    });
  }

  /**
   * Reads a JSON value from Redis. Returns null on cache miss or if Redis is down.
   */
  async getJson<T>(key: string): Promise<T | null> {
    if (!this.client || this.client.status !== 'ready') {
      return null;
    }
    try {
      const raw = await this.client.get(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch (err) {
      this.logger.warn(`Redis GET failed for "${key}": ${(err as Error).message}`);
      return null;
    }
  }

  /**
   * Stores a JSON value in Redis with a TTL (time-to-live) in seconds.
   */
  async setJson(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    if (!this.client || this.client.status !== 'ready') {
      return;
    }
    try {
      await this.client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    } catch (err) {
      this.logger.warn(`Redis SET failed for "${key}": ${(err as Error).message}`);
    }
  }

  /**
   * Deletes one or more cache keys (cache invalidation after writes).
   */
  async del(...keys: string[]): Promise<void> {
    if (!this.client || this.client.status !== 'ready' || keys.length === 0) {
      return;
    }
    try {
      await this.client.del(...keys);
    } catch (err) {
      this.logger.warn(`Redis DEL failed: ${(err as Error).message}`);
    }
  }

  /**
   * Atomic counter used by Rate Limiting (INCR + PEXPIRE + PTTL).
   * Returns null if Redis is down so callers can fail-open.
   */
  async incrementWithTtl(
    key: string,
    ttlMs: number,
  ): Promise<{ totalHits: number; timeToExpireMs: number } | null> {
    if (!this.client || this.client.status !== 'ready') {
      return null;
    }
    try {
      const totalHits = await this.client.incr(key);
      if (totalHits === 1) {
        await this.client.pexpire(key, ttlMs);
      }
      let pttl = await this.client.pttl(key);
      if (pttl < 0) {
        await this.client.pexpire(key, ttlMs);
        pttl = ttlMs;
      }
      return { totalHits, timeToExpireMs: pttl };
    } catch (err) {
      this.logger.warn(`Redis INCR failed for "${key}": ${(err as Error).message}`);
      return null;
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.client) {
      await this.client.quit().catch(() => {
        this.client?.disconnect();
      });
    }
  }
}
