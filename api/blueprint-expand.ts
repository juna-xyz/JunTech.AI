import { handleBlueprintExpand } from '../server/blueprintExpandHandler.js';
import { createRateLimiter, extractClientIp } from '../server/rateLimiter.js';
import { isJsonContentType } from '../server/requestGuard.js';
import { PayloadTooLargeError, readBodyTextWithLimit } from './analyze.js';

const MAX_BODY_BYTES = 16 * 1024;
const expandRateLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 6,
});

function reject(status: number, error: string, headers?: Record<string, string>): Response {
  return Response.json({ available: false, error }, { status, headers });
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'POST') {
      return reject(405, 'Method not allowed. Use POST.', { Allow: 'POST' });
    }
    if (!isJsonContentType(request.headers.get('content-type'))) {
      return reject(415, 'Content-Type must be application/json.');
    }

    const rateDecision = expandRateLimiter.check(extractClientIp(request.headers));
    if (!rateDecision.allowed) {
      return Response.json(
        {
          rateLimited: true,
          available: false,
          error: 'Terlalu banyak permintaan ke Gemini AI. Silakan tunggu sejenak sebelum mencoba lagi.',
        },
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

    let parsedBody: unknown;
    try {
      parsedBody = JSON.parse(await readBodyTextWithLimit(request, MAX_BODY_BYTES));
    } catch (error: unknown) {
      return error instanceof PayloadTooLargeError
        ? reject(413, 'Request payload too large (maximum 16KB).')
        : reject(400, 'Invalid JSON request body.');
    }

    // The visitor's own key wins over the server key. Neither is logged nor returned.
    const apiKey = request.headers.get('x-ai-key')?.trim() || process.env.GEMINI_API_KEY || '';
    const result = await handleBlueprintExpand(parsedBody, apiKey, process.env.GEMINI_MODEL);
    return Response.json(result.payload, { status: result.status });
  },
};
