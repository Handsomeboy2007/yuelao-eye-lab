import { beforeEach, describe, expect, it } from 'vitest';
import {
  checkRateLimit,
  resetRateLimitStore,
  resolveRateLimitConfig,
} from '../server/rate-limit';

describe('best-effort in-memory rate limiter', () => {
  beforeEach(() => resetRateLimitStore());

  it('allows up to max requests in a window and then reports retryAfter', () => {
    const options = { max: 2, windowMs: 60_000, now: 1_000 };
    expect(checkRateLimit('ip-a', options)).toEqual({ ok: true, remaining: 1, retryAfterSeconds: 0 });
    expect(checkRateLimit('ip-a', { ...options, now: 1_500 })).toEqual({
      ok: true,
      remaining: 0,
      retryAfterSeconds: 0,
    });
    const blocked = checkRateLimit('ip-a', { ...options, now: 2_000 });
    expect(blocked.ok).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBe(59);
  });

  it('keeps independent buckets per client key', () => {
    const options = { max: 1, windowMs: 60_000, now: 1_000 };
    expect(checkRateLimit('ip-a', options).ok).toBe(true);
    expect(checkRateLimit('ip-b', options).ok).toBe(true);
    expect(checkRateLimit('ip-a', options).ok).toBe(false);
    expect(checkRateLimit('ip-b', options).ok).toBe(false);
  });

  it('resets a bucket after the window expires', () => {
    const options = { max: 1, windowMs: 10_000, now: 1_000 };
    expect(checkRateLimit('ip-a', options).ok).toBe(true);
    expect(checkRateLimit('ip-a', { ...options, now: 10_500 }).ok).toBe(false);
    expect(checkRateLimit('ip-a', { ...options, now: 11_001 })).toEqual({
      ok: true,
      remaining: 0,
      retryAfterSeconds: 0,
    });
  });

  it('parses environment settings with safe defaults and bounds', () => {
    expect(resolveRateLimitConfig({})).toEqual({ max: 6, windowMs: 600_000 });
    expect(resolveRateLimitConfig({ RATE_LIMIT_MAX: '0', RATE_LIMIT_WINDOW_MS: '999999999' })).toEqual({
      max: 0,
      windowMs: 86_400_000,
    });
    expect(resolveRateLimitConfig({ RATE_LIMIT_MAX: '-4', RATE_LIMIT_WINDOW_MS: '5' })).toEqual({
      max: 0,
      windowMs: 60_000,
    });
    expect(resolveRateLimitConfig({ RATE_LIMIT_MAX: '1000' }).max).toBe(100);
    expect(resolveRateLimitConfig({ RATE_LIMIT_MAX: 'nonsense' }).max).toBe(6);
  });
});
