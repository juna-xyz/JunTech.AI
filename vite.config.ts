import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import type { Connect } from 'vite';
import { handleGeminiAnalyze } from './server/geminiProxyHandler';
import { createRateLimiter, extractClientIp } from './server/rateLimiter';

const MAX_BODY_BYTES = 16 * 1024;
const localAnalyzeLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 12,
});

function attachGeminiMiddleware(middlewares: Connect.Server, mode: string) {
  middlewares.use('/api/analyze', async (req, res) => {
    res.setHeader('Content-Type', 'application/json');

    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.end(JSON.stringify({ error: 'Method not allowed' }));
      return;
    }

    const clientIp = extractClientIp(req.headers);
    const rateDecision = localAnalyzeLimiter.check(clientIp);
    if (!rateDecision.allowed) {
      res.statusCode = 429;
      res.setHeader('Retry-After', String(rateDecision.retryAfterSeconds));
      res.end(
        JSON.stringify({
          rateLimited: true,
          available: false,
          error: 'Terlalu banyak permintaan ke Gemini AI. Silakan tunggu sejenak sebelum mencoba lagi.',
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
      if (byteCount > MAX_BODY_BYTES) {
        aborted = true;
        res.statusCode = 413;
        res.end(JSON.stringify({ error: 'Request payload exceeds 16KB limit.' }));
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

      const result = await handleGeminiAnalyze(parsedBody, apiKey, model);
      if (res.headersSent) return;
      res.statusCode = result.status;
      res.end(JSON.stringify(result.payload));
    });
  });
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  return {
    plugins: [
      react(),
      {
        name: 'gemini-server-proxy',
        configureServer(server) {
          attachGeminiMiddleware(server.middlewares, mode);
        },
        configurePreviewServer(server) {
          attachGeminiMiddleware(server.middlewares, mode);
        },
      },
    ],
    server: {
      port: 5173,
      host: true,
    },
  };
});
