import { createRateLimiter, extractClientIp } from '../server/rateLimiter.js';
import { handleTechFeed } from '../server/techFeedHandler.js';

const feedRateLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 30,
});

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'GET') {
      return Response.json(
        { available: false, items: [], updatedAt: null, error: 'Method not allowed. Use GET.' },
        { status: 405, headers: { Allow: 'GET' } }
      );
    }

    const rateDecision = feedRateLimiter.check(extractClientIp(request.headers));
    if (!rateDecision.allowed) {
      return Response.json(
        { available: false, items: [], updatedAt: null, rateLimited: true },
        {
          status: 429,
          headers: {
            'Retry-After': String(rateDecision.retryAfterSeconds),
            'X-RateLimit-Limit': String(rateDecision.limit),
            'X-RateLimit-Remaining': '0',
          },
        }
      );
    }

    const result = await handleTechFeed();
    return Response.json(result.payload, { status: result.status });
  },
};
