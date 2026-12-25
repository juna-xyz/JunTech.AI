import { handleGeminiVisionScan } from '../server/geminiVisionHandler.js';
import { createRateLimiter, extractClientIp } from '../server/rateLimiter.js';
import { isJsonContentType } from '../server/requestGuard.js';

const MAX_BODY_BYTES = 3 * 1024 * 1024;
const visionRateLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 6,
});

class PayloadTooLargeError extends Error {
  constructor() {
    super('Request body exceeds 3MB limit.');
    this.name = 'PayloadTooLargeError';
  }
}

async function readBodyTextWithLimit(request: Request, maxBytes: number): Promise<string> {
  if (!request.body) {
    return '';
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      if (value) {
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel();
          throw new PayloadTooLargeError();
        }
        chunks.push(value);
      }
    }
  } finally {
    reader.releaseLock();
  }

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return new TextDecoder().decode(merged);
}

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
    const rateDecision = visionRateLimiter.check(clientIp);
    if (!rateDecision.allowed) {
      return Response.json(
        {
          rateLimited: true,
          available: false,
          retryAfterSeconds: rateDecision.retryAfterSeconds,
          error:
            'Terlalu banyak pemindaian screenshot. Tunggu sejenak sebelum mencoba lagi atau tempel teks langsung.',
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

    const contentLengthHeader = request.headers.get('content-length');
    if (contentLengthHeader !== null) {
      const declaredLength = Number(contentLengthHeader);
      if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
        return Response.json(
          {
            configured: false,
            available: false,
            error: 'Request payload too large (maximum 3MB).',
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
            error: 'Request payload too large (maximum 3MB).',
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

    const apiKey = process.env.GEMINI_API_KEY || '';
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

    const result = await handleGeminiVisionScan(parsedBody, apiKey, model);
    return Response.json(result.payload, { status: result.status });
  },
};
