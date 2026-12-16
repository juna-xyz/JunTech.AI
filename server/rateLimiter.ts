export interface RateLimiterConfig {
  windowMs: number;
  maxRequests: number;
  maxTrackedKeys?: number;
}

export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
  limit: number;
}

export interface SlidingWindowRateLimiter {
  check: (key: string, now?: number) => RateLimitDecision;
}

function getHeaderValue(
  headers: Headers | Record<string, string | string[] | undefined>,
  name: string
): string | undefined {
  if (typeof (headers as Headers).get === 'function') {
    const val = (headers as Headers).get(name);
    return val ?? undefined;
  }

  const record = headers as Record<string, string | string[] | undefined>;
  const direct = record[name] ?? record[name.toLowerCase()];
  if (Array.isArray(direct)) return direct[0];
  return direct;
}

export function extractClientIp(
  headers: Headers | Record<string, string | string[] | undefined>
): string {
  const forwarded = getHeaderValue(headers, 'x-forwarded-for');
  if (forwarded) {
    const firstIp = forwarded.split(',')[0]?.trim();
    if (firstIp) return firstIp;
  }

  const realIp = getHeaderValue(headers, 'x-real-ip')?.trim();
  if (realIp) return realIp;

  return 'unknown-client';
}

export function createRateLimiter(config: RateLimiterConfig): SlidingWindowRateLimiter {
  const maxTracked = config.maxTrackedKeys ?? 1000;
  const store = new Map<string, number[]>();

  return {
    check(key: string, now = Date.now()): RateLimitDecision {
      const normalizedKey = key.trim() || 'unknown-client';
      const cutoff = now - config.windowMs;
      const existing = store.get(normalizedKey) ?? [];
      const active = existing.filter((ts) => ts > cutoff);

      if (active.length >= config.maxRequests) {
        store.set(normalizedKey, active);
        const oldestActive = active[0] ?? now;
        const retryMs = Math.max(1000, config.windowMs - (now - oldestActive));
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.ceil(retryMs / 1000),
          limit: config.maxRequests,
        };
      }

      active.push(now);
      if (store.has(normalizedKey)) {
        store.delete(normalizedKey);
      }
      store.set(normalizedKey, active);

      if (store.size > maxTracked) {
        const oldestKey = store.keys().next().value;
        if (typeof oldestKey === 'string') {
          store.delete(oldestKey);
        }
      }

      return {
        allowed: true,
        remaining: Math.max(0, config.maxRequests - active.length),
        retryAfterSeconds: 0,
        limit: config.maxRequests,
      };
    },
  };
}
