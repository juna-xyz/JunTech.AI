import { createRateLimiter } from './rateLimiter.js';
import type { SlidingWindowRateLimiter } from './rateLimiter.js';

const DAY_MS = 24 * 60 * 60 * 1000;
// A classroom often shares one public IP, so the daily allowance fits about 30 people.
const DAILY_PER_IP = 200;
const DAILY_FOR_EVERYONE = 1500;

/** Guards the site's own Gemini quota: a minute window against bursts, and daily caps against a slow script. */
export function createGeminiLimiter(maxPerMinute: number): SlidingWindowRateLimiter {
  // shortcut: counted per instance, move to a shared store when traffic grows
  const minute = createRateLimiter({ windowMs: 60_000, maxRequests: maxPerMinute });
  const day = createRateLimiter({ windowMs: DAY_MS, maxRequests: DAILY_PER_IP });
  const everyone = createRateLimiter({ windowMs: DAY_MS, maxRequests: DAILY_FOR_EVERYONE });

  return {
    check(ip, now) {
      const burst = minute.check(ip, now);
      if (!burst.allowed) return burst;
      const daily = day.check(ip, now);
      if (!daily.allowed) return daily;
      const total = everyone.check('everyone', now);
      return total.allowed ? burst : total;
    },
  };
}
