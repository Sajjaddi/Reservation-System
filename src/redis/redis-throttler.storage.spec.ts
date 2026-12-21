import { describe, expect, it, vi } from 'vitest';
import { RedisThrottlerStorage } from './redis-throttler.storage.js';
import type { RedisService } from './redis.service.js';

describe('RedisThrottlerStorage', () => {
  it('allows requests while totalHits is within limit', async () => {
    const mockRedis = {
      incrementWithTtl: vi
        .fn()
        .mockResolvedValue({ totalHits: 3, timeToExpireMs: 45_000 }),
    } as unknown as RedisService;

    const storage = new RedisThrottlerStorage(mockRedis);
    const res = await storage.increment('127.0.0.1', 60_000, 5, 0, 'default');

    expect(res.totalHits).toBe(3);
    expect(res.isBlocked).toBe(false);
    expect(res.timeToExpire).toBe(45);
  });

  it('blocks requests when totalHits exceeds limit', async () => {
    const mockRedis = {
      incrementWithTtl: vi
        .fn()
        .mockResolvedValue({ totalHits: 6, timeToExpireMs: 30_000 }),
    } as unknown as RedisService;

    const storage = new RedisThrottlerStorage(mockRedis);
    const res = await storage.increment('127.0.0.1', 60_000, 5, 0, 'default');

    expect(res.totalHits).toBe(6);
    expect(res.isBlocked).toBe(true);
    expect(res.timeToBlockExpire).toBe(30);
  });

  it('fails open (allows request) when Redis is unavailable', async () => {
    const mockRedis = {
      incrementWithTtl: vi.fn().mockResolvedValue(null),
    } as unknown as RedisService;

    const storage = new RedisThrottlerStorage(mockRedis);
    const res = await storage.increment('127.0.0.1', 60_000, 5, 0, 'default');

    expect(res.isBlocked).toBe(false);
    expect(res.totalHits).toBe(1);
  });
});
