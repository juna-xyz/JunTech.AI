import { handleGeminiAnalyze } from '../server/geminiProxyHandler.js';
import { createGeminiLimiter } from '../server/geminiQuota.js';
import { extractClientIp } from '../server/rateLimiter.js';
import {
  PayloadTooLargeError,
  isJsonContentType,
  readBodyTextWithLimit,
  tooManyRequests,
} from '../server/requestGuard.js';

const MAX_BODY_BYTES = 16 * 1024;
const analyzeRateLimiter = createGeminiLimiter(12);

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'POST') {
      return Response.json(
        {
          configured: false,
          available: false,
          error: 'Method not allowed. Use POST.',
        },
        {
          status: 405,
          headers: { Allow: 'POST' },
        }
      );
    }

    if (!isJsonContentType(request.headers.get('content-type'))) {
      return Response.json(
        { configured: false, available: false, error: 'Content-Type must be application/json.' },
        { status: 415 }
      );
    }

    const clientIp = extractClientIp(request.headers);
    const rateDecision = analyzeRateLimiter.check(clientIp);
    if (!rateDecision.allowed) return tooManyRequests(rateDecision);

    const contentLengthHeader = request.headers.get('content-length');
    if (contentLengthHeader !== null) {
      const declaredLength = Number(contentLengthHeader);
      if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
        return Response.json(
          {
            configured: false,
            available: false,
            error: 'Request payload too large (maximum 16KB).',
          },
          { status: 413 }
        );
      }
    }

    let rawBody = '';
    try {
      rawBody = await readBodyTextWithLimit(request, MAX_BODY_BYTES);
    } catch (error: unknown) {
      if (error instanceof PayloadTooLargeError) {
        return Response.json(
          {
            configured: false,
            available: false,
            error: 'Request payload too large (maximum 16KB).',
          },
          { status: 413 }
        );
      }

      return Response.json(
        {
          configured: false,
          available: false,
          error: 'Failed to read request body.',
        },
        { status: 400 }
      );
    }

    if (rawBody.trim().length === 0) {
      return Response.json(
        {
          configured: false,
          available: false,
          error: 'Request body must contain valid JSON.',
        },
        { status: 400 }
      );
    }

    let parsedBody: unknown;
    try {
      parsedBody = JSON.parse(rawBody);
    } catch {
      return Response.json(
        {
          configured: false,
          available: false,
          error: 'Invalid JSON request body.',
        },
        { status: 400 }
      );
    }

    const result = await handleGeminiAnalyze(parsedBody, process.env.GEMINI_API_KEY || '', process.env.GEMINI_MODEL);
    return Response.json(result.payload, { status: result.status });
  },
};
