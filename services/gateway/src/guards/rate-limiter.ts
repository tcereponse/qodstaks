export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
};

type Bucket = {
  tokens: number;
  lastRefillMs: number;
};

export class RateLimiter {
  private readonly capacity: number;
  private readonly refillPerMs: number;
  private readonly buckets = new Map<string, Bucket>();

  constructor(opts: { maxRequests: number; windowMs: number }) {
    if (!Number.isFinite(opts.maxRequests) || opts.maxRequests <= 0) {
      throw new Error('RateLimiter: maxRequests must be > 0');
    }
    if (!Number.isFinite(opts.windowMs) || opts.windowMs <= 0) {
      throw new Error('RateLimiter: windowMs must be > 0');
    }

    this.capacity = opts.maxRequests;
    this.refillPerMs = opts.maxRequests / opts.windowMs;
  }

  allow(key: string, cost: number = 1, nowMs: number = Date.now()): RateLimitResult {
    const safeKey = String(key || 'anonymous');
    const safeCost = Number.isFinite(cost) && cost > 0 ? cost : 1;

    const bucket = this.getBucket(safeKey, nowMs);
    this.refill(bucket, nowMs);

    if (bucket.tokens >= safeCost) {
      bucket.tokens -= safeCost;
      return {
        allowed: true,
        remaining: Math.floor(bucket.tokens),
        retryAfterMs: 0,
      };
    }

    const deficit = safeCost - bucket.tokens;
    const retryAfterMs = Math.ceil(deficit / this.refillPerMs);
    return {
      allowed: false,
      remaining: 0,
      retryAfterMs,
    };
  }

  private getBucket(key: string, nowMs: number): Bucket {
    const existing = this.buckets.get(key);
    if (existing) return existing;

    const created: Bucket = {
      tokens: this.capacity,
      lastRefillMs: nowMs,
    };
    this.buckets.set(key, created);

    // Opportunistic cleanup to bound memory.
    if (this.buckets.size > 50_000 && Math.random() < 0.01) {
      this.cleanup(nowMs);
    }

    return created;
  }

  private refill(bucket: Bucket, nowMs: number): void {
    const elapsed = Math.max(0, nowMs - bucket.lastRefillMs);
    if (elapsed <= 0) return;

    const refill = elapsed * this.refillPerMs;
    bucket.tokens = Math.min(this.capacity, bucket.tokens + refill);
    bucket.lastRefillMs = nowMs;
  }

  private cleanup(nowMs: number): void {
    // Drop idle buckets (no refill activity) after ~24h.
    const maxIdleMs = 24 * 60 * 60 * 1000;
    for (const [key, bucket] of this.buckets.entries()) {
      if (nowMs - bucket.lastRefillMs > maxIdleMs) {
        this.buckets.delete(key);
      }
    }
  }
}
