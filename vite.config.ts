import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import type { Connect } from 'vite';
import { handleBlueprintExpand } from './server/blueprintExpandHandler';
import { handleContext7Search } from './server/context7SearchHandler';
import { handleGeminiAnalyze } from './server/geminiProxyHandler';
import { handleGeminiVisionScan } from './server/geminiVisionHandler';
import { handleNetworkReview } from './server/networkReviewHandler';
import { createRateLimiter, extractClientIp } from './server/rateLimiter';
import { isJsonContentType } from './server/requestGuard';
import { handleTechFeed } from './server/techFeedHandler';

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

const localContext7Limiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 20,
});

const localExpandLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 6,
});

const localNetworkReviewLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 6,
});

const localTechFeedLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 30,
});

interface KeySource {
  envName: string;
  /** Request header that carries the visitor's own key. It wins over the server key. */
  headerName?: string;
  defaultModel?: string;
}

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
  ) => Promise<{ status: number; payload: Record<string, unknown> }>,
  { envName, headerName, defaultModel = 'gemini-2.5-flash' }: KeySource = { envName: 'GEMINI_API_KEY' }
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

    if (!isJsonContentType(req.headers['content-type'])) {
      res.statusCode = 415;
      res.end(JSON.stringify({ available: false, error: 'Content-Type must be application/json.' }));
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
    const visitorKey = headerName ? String(req.headers[headerName] ?? '').trim() : '';
    const apiKey = visitorKey || (currentEnv[envName] || process.env[envName] || '').trim();
    const model = (currentEnv.GEMINI_MODEL || process.env.GEMINI_MODEL || defaultModel).trim();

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

const techFeedMiddleware: Connect.NextHandleFunction = async (req, res) => {
  const reply = (status: number, payload: object) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(payload));
  };
  const unavailable = { available: false, items: [], updatedAt: null };

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    reply(405, { ...unavailable, error: 'Method not allowed. Use GET.' });
    return;
  }
  const rateDecision = localTechFeedLimiter.check(extractClientIp(req.headers));
  if (!rateDecision.allowed) {
    res.setHeader('Retry-After', String(rateDecision.retryAfterSeconds));
    reply(429, { ...unavailable, rateLimited: true });
    return;
  }
  const result = await handleTechFeed();
  reply(result.status, result.payload);
};

function attachApiMiddlewares(middlewares: Connect.Server, mode: string) {
  middlewares.use('/api/tech-feed', techFeedMiddleware);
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
  middlewares.use(
    '/api/context7-search',
    createJsonPostMiddleware(
      '/api/context7-search',
      mode,
      MAX_ANALYZE_BODY_BYTES,
      localContext7Limiter,
      'Terlalu banyak pencarian. Tunggu sejenak atau ketik nama teknologi manual.',
      handleContext7Search,
      { envName: 'CONTEXT7_API_KEY', headerName: 'x-context7-key' }
    )
  );
  middlewares.use(
    '/api/blueprint-expand',
    createJsonPostMiddleware(
      '/api/blueprint-expand',
      mode,
      MAX_ANALYZE_BODY_BYTES,
      localExpandLimiter,
      'Terlalu banyak permintaan ke Gemini AI. Silakan tunggu sejenak sebelum mencoba lagi.',
      handleBlueprintExpand,
      { envName: 'GEMINI_API_KEY', headerName: 'x-ai-key', defaultModel: 'gemini-3.5-flash-lite' }
    )
  );
  middlewares.use(
    '/api/network-review',
    createJsonPostMiddleware(
      '/api/network-review',
      mode,
      MAX_ANALYZE_BODY_BYTES,
      localNetworkReviewLimiter,
      'Terlalu banyak permintaan ke Gemini AI. Silakan tunggu sejenak sebelum mencoba lagi.',
      handleNetworkReview,
      { envName: 'GEMINI_API_KEY', headerName: 'x-ai-key', defaultModel: 'gemini-3.5-flash-lite' }
    )
  );
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  return {
    plugins: [
      react(),
      {
        name: 'offline-shell',
        apply: 'build',
        async writeBundle({ dir }, bundle) {
          if (!dir) return;

          const files = [
            'index.html',
            'manifest.webmanifest',
            'theme-init.js',
            'fonts/fonts.css',
            'fonts/hanken-grotesk-latin-wght-normal.woff2',
            'fonts/bricolage-grotesque-latin-wght-normal.woff2',
            'assets/images/juntech-shield.svg',
            'assets/images/hero-juntech.jpg',
            'assets/icons/apple-touch-icon.png',
            'assets/icons/icon-192.png',
            'assets/icons/icon-512.png',
            ...Object.keys(bundle).filter((file) => file !== 'index.html' && !file.endsWith('.map')),
          ].sort();
          const workerPath = join(dir, 'sw.js');
          const [worker, ...assets] = await Promise.all([
            readFile(workerPath, 'utf8'),
            ...files.map((file) => readFile(join(dir, file))),
          ]);
          const hash = createHash('sha256').update(worker);
          files.forEach((file, index) => hash.update(file).update('\0').update(assets[index]).update('\0'));

          const version = JSON.stringify(hash.digest('hex').slice(0, 16));
          const precache = JSON.stringify(files.map((file) => `/${file}`));
          await writeFile(workerPath, `const BUILD_VERSION = ${version};\nconst PRECACHE_ASSETS = ${precache};\n\n${worker}`);
        },
      },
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
    },
  };
});
