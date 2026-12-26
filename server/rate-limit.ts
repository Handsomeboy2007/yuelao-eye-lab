interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();
let lastSweep = 0;

export interface RateLimitOptions {
  max: number;
  windowMs: number;
  now?: number;
}

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * 单实例内存限流，仅作为 MVP 的基础滥用保护。
 * Serverless 多实例之间不共享计数；正式运营建议在网关或 Redis 层加分布式限流。
 */
export function checkRateLimit(key: string, options: RateLimitOptions): RateLimitResult {
  const now = options.now ?? Date.now();
  const safeMax = Math.max(1, Math.floor(options.max));
  const windowMs = Math.max(1000, options.windowMs);

  if (now - lastSweep > windowMs) {
    for (const [bucketKey, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(bucketKey);
    }
    lastSweep = now;
  }

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: safeMax - 1, retryAfterSeconds: 0 };
  }

  if (existing.count >= safeMax) {
    return {
      ok: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { ok: true, remaining: safeMax - existing.count, retryAfterSeconds: 0 };
}

export function resolveRateLimitConfig(env: NodeJS.ProcessEnv): { max: number; windowMs: number } {
  const maxRaw = Number.parseInt(env.RATE_LIMIT_MAX ?? '', 10);
  const windowRaw = Number.parseInt(env.RATE_LIMIT_WINDOW_MS ?? '', 10);
  return {
    max: Number.isFinite(maxRaw) ? Math.min(100, Math.max(0, maxRaw)) : 6,
    windowMs: Number.isFinite(windowRaw) ? Math.min(24 * 60 * 60 * 1000, Math.max(60_000, windowRaw)) : 10 * 60 * 1000,
  };
}

/** 仅用于自动化测试隔离状态。 */
export function resetRateLimitStore(): void {
  buckets.clear();
  lastSweep = 0;
}
