import type { ApiResult } from './geminiJson.js';
import { createGeminiLimiter } from './geminiQuota.js';
import { createRateLimiter, extractClientIp } from './rateLimiter.js';
import { PayloadTooLargeError, isJsonContentType, readBodyTextWithLimit, tooManyRequests } from './requestGuard.js';

const MAX_BODY_BYTES = 16 * 1024;
const MAX_PER_MINUTE = 6;

type GeminiHandler = (body: unknown, apiKey: string, model?: string) => Promise<ApiResult>;

function reject(status: number, error: string, headers?: Record<string, string>): Response {
  return Response.json({ available: false, error }, { status, headers });
}

/** A Gemini route that also accepts the visitor's own key in the x-ai-key header. */
export function createGeminiEndpoint(handler: GeminiHandler) {
  const siteKeyLimiter = createGeminiLimiter(MAX_PER_MINUTE);
  const ownKeyLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: MAX_PER_MINUTE });

  return {
    async fetch(request: Request): Promise<Response> {
      if (request.method !== 'POST') {
        return reject(405, 'Method not allowed. Use POST.', { Allow: 'POST' });
      }
      if (!isJsonContentType(request.headers.get('content-type'))) {
        return reject(415, 'Content-Type must be application/json.');
      }

      let body: unknown;
      try {
        body = JSON.parse(await readBodyTextWithLimit(request, MAX_BODY_BYTES));
      } catch (error: unknown) {
        return error instanceof PayloadTooLargeError
          ? reject(413, 'Request payload too large (maximum 16KB).')
          : reject(400, 'Invalid JSON request body.');
      }

      const visitorKey = request.headers.get('x-ai-key')?.trim();
      // The "is a key set" question never reaches Gemini, so it must not use up anyone's requests.
      if ((body as { check?: unknown } | null)?.check !== true) {
        const decision = (visitorKey ? ownKeyLimiter : siteKeyLimiter).check(extractClientIp(request.headers));
        if (!decision.allowed) return tooManyRequests(decision);
      }

      // The visitor's own key wins over the server key. Neither is logged nor returned.
      const result = await handler(body, visitorKey || process.env.GEMINI_API_KEY || '', process.env.GEMINI_MODEL);
      return Response.json(result.payload, { status: result.status });
    },
  };
}
