import type { RateLimitDecision } from './rateLimiter.js';

/**
 * Only JSON requests are accepted. Browsers let any website send a text/plain POST without asking,
 * which would spend this site's Gemini quota through its visitors. JSON forces a CORS preflight,
 * and these endpoints never approve one.
 */
export function isJsonContentType(value: string | null | undefined): boolean {
  return /^\s*application\/json\s*(;|$)/i.test(value ?? '');
}

export class PayloadTooLargeError extends Error {
  constructor() {
    super('Request body is too large.');
    this.name = 'PayloadTooLargeError';
  }
}

export async function readBodyTextWithLimit(request: Request, maxBytes: number): Promise<string> {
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

export function tooManyRequests(decision: RateLimitDecision): Response {
  const isDaily = decision.retryAfterSeconds > 60;
  return Response.json(
    {
      rateLimited: true,
      available: false,
      error: isDaily
        ? 'Jatah AI hari ini sudah habis. Coba lagi besok atau lanjutkan tanpa AI.'
        : 'Terlalu banyak permintaan ke Gemini AI. Tunggu sekitar satu menit, lalu coba lagi.',
    },
    {
      status: 429,
      headers: {
        'Retry-After': String(decision.retryAfterSeconds),
        'X-RateLimit-Limit': String(decision.limit),
        'X-RateLimit-Remaining': '0',
      },
    }
  );
}
