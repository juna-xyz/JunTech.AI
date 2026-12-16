import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import type { Connect } from 'vite';
import { handleGeminiAnalyze } from './server/geminiProxyHandler';
import { handleGeminiVisionScan } from './server/geminiVisionHandler';
import { createRateLimiter, extractClientIp } from './server/rateLimiter';

const MAX_ANALYZE_BODY_BYTES = 16 * 1024;
const MAX_VISION_BODY_BYTES = 3 * 1024 * 1024;

const localAnalyzeLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 12,
});

const localVisionLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 6,
});

function createJsonPostMiddleware(
  route: string,
  mode: string,
  maxBodyBytes: number,
  limiter: ReturnType<typeof createRateLimiter>,
  rateLimitMessage: string,
  handler: (
    body: unknown,
    apiKey: string,
    model?: string
  ) => Promise<{ status: number; payload: Record<string, unknown> }>
) {
  return async (
    req: Connect.IncomingMessage,
    res: { statusCode: number; setHeader: (k: string, v: string) => void; end: (s: string) => void; headersSent?: boolean }
  ) => {
    void route;
    res.setHeader('Content-Type', 'application/json');

    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.end(JSON.stringify({ error: 'Method not allowed' }));
      return;
    }

    const clientIp = extractClientIp(req.headers);
    const rateDecision = limiter.check(clientIp);
    if (!rateDecision.allowed) {
      res.statusCode = 429;
      res.setHeader('Retry-After', String(rateDecision.retryAfterSeconds));
      res.end(
        JSON.stringify({
          rateLimited: true,
          available: false,
          retryAfterSeconds: rateDecision.retryAfterSeconds,
          error: rateLimitMessage,
        })
      );
      return;
    }

    const currentEnv = loadEnv(mode, process.cwd(), '');
    const apiKey = (currentEnv.GEMINI_API_KEY || process.env.GEMINI_API_KEY || '').trim();
    const model = (currentEnv.GEMINI_MODEL || process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();

    let rawBody = '';
    let byteCount = 0;
    let aborted = false;

    req.on('data', (chunk: Buffer) => {
      if (aborted) return;
      byteCount += chunk.length;
      if (byteCount > maxBodyBytes) {
        aborted = true;
        res.statusCode = 413;
        res.end(JSON.stringify({ error: 'Request payload exceeds size limit.' }));
        req.destroy();
        return;
      }
      rawBody += chunk.toString('utf8');
    });

    req.on('end', async () => {
      if (aborted || res.headersSent) return;

      let parsedBody: unknown;
      try {
        parsedBody = rawBody ? JSON.parse(rawBody) : {};
      } catch {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'Invalid JSON payload.' }));
        return;
      }

      const result = await handler(parsedBody, apiKey, model);
      if (res.headersSent) return;
      res.statusCode = result.status;
      res.end(JSON.stringify(result.payload));
    });
  };
}

function attachApiMiddlewares(middlewares: Connect.Server, mode: string) {
  middlewares.use(
    '/api/analyze',
    createJsonPostMiddleware(
      '/api/analyze',
      mode,
      MAX_ANALYZE_BODY_BYTES,
      localAnalyzeLimiter,
      'Terlalu banyak permintaan ke Gemini AI. Silakan tunggu sejenak sebelum mencoba lagi.',
      handleGeminiAnalyze
    )
  );
  middlewares.use(
    '/api/scan-image',
    createJsonPostMiddleware(
      '/api/scan-image',
      mode,
      MAX_VISION_BODY_BYTES,
      localVisionLimiter,
      'Terlalu banyak pemindaian screenshot. Tunggu sejenak sebelum mencoba lagi.',
      handleGeminiVisionScan
    )
  );
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  return {
    plugins: [
      react(),
      {
        name: 'gemini-server-proxy',
        configureServer(server) {
          attachApiMiddlewares(server.middlewares, mode);
        },
        configurePreviewServer(server) {
          attachApiMiddlewares(server.middlewares, mode);
        },
      },
    ],
    server: {
      port: 5173,
      host: true,
    },
  };
});
