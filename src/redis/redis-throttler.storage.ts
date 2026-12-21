import { Injectable } from '@nestjs/common';
import type { ThrottlerStorage } from '@nestjs/throttler';
import type { ThrottlerStorageRecord } from '@nestjs/throttler/dist/throttler-storage-record.interface.js';
import { RedisService } from './redis.service.js';

/**
 * Custom ThrottlerStorage backed by Redis.
 *
 * Why Redis instead of in-memory Map?
 * If you run 2+ instances of your NestJS server behind a load balancer,
 * in-memory rate limits are NOT shared. Redis provides a single atomic counter
 * shared across every server instance.
 *
 * Fail-open fallback: if Redis is down during local dev, requests are allowed
 * instead of blocking every user with 500 errors.
 */
@Injectable()
export class RedisThrottlerStorage implements ThrottlerStorage {
  constructor(private readonly redisService: RedisService) {}

  async increment(
    key: string,
    ttl: number,
    limit: number,
    blockDuration: number,
    throttlerName: string,
  ): Promise<ThrottlerStorageRecord> {
    const redisKey = `throttle:${throttlerName}:${key}`;
    const result = await this.redisService.incrementWithTtl(redisKey, ttl);

    if (!result) {
      return {
        totalHits: 1,
        timeToExpire: Math.ceil(ttl / 1000),
        isBlocked: false,
        timeToBlockExpire: 0,
      };
    }

    const isBlocked = result.totalHits > limit;
    const effectiveBlockMs = blockDuration > 0 ? blockDuration : result.timeToExpireMs;

    return {
      totalHits: result.totalHits,
      timeToExpire: Math.ceil(result.timeToExpireMs / 1000),
      isBlocked,
      timeToBlockExpire: isBlocked ? Math.ceil(effectiveBlockMs / 1000) : 0,
    };
  }
}
