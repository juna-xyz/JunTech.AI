import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import type { Connect } from 'vite';
import analyze from './api/analyze';
import blueprintExpand from './api/blueprint-expand';
import context7Search from './api/context7-search';
import networkReview from './api/network-review';
import scanImage from './api/scan-image';
import techFeed from './api/tech-feed';

const API_ROUTES = {
  '/api/analyze': analyze,
  '/api/blueprint-expand': blueprintExpand,
  '/api/context7-search': context7Search,
  '/api/network-review': networkReview,
  '/api/scan-image': scanImage,
  '/api/tech-feed': techFeed,
};
const LOCAL_HOST = /^(?:localhost|[\d.]+|\[[\da-f:]+\])(?::\d+)?$/i;

/** Runs the same functions as production, so the local API can never drift from the deployed one. */
function attachApiRoutes(middlewares: Connect.Server, mode: string) {
  // The functions read process.env, so a key changed in .env needs a new `pnpm dev`.
  Object.assign(process.env, loadEnv(mode, process.cwd(), ['GEMINI_', 'CONTEXT7_']));
  for (const [route, endpoint] of Object.entries(API_ROUTES)) {
    middlewares.use(route, async (req, res, next) => {
      // Vite checks the host only after this point. Without a check here, a website that points its
      // own domain at this computer could spend the key in .env.
      const host = req.headers.host ?? '';
      if (!LOCAL_HOST.test(host)) {
        res.statusCode = 403;
        res.end();
        return;
      }
      try {
        const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
        const headers = Object.entries(req.headers).flatMap(([name, value]): [string, string][] =>
          value === undefined ? [] : [[name, String(value)]]
        );
        const response = await endpoint.fetch(
          new Request(`http://${host}${route}`, {
            method: req.method,
            headers,
            ...(hasBody && { body: Readable.toWeb(req) as ReadableStream, duplex: 'half' }),
          })
        );
        res.statusCode = response.status;
        response.headers.forEach((value, name) => res.setHeader(name, value));
        res.end(await response.text());
      } catch (error: unknown) {
        next(error);
      }
    });
  }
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
        name: 'local-api',
        configureServer(server) {
          attachApiRoutes(server.middlewares, mode);
        },
        configurePreviewServer(server) {
          attachApiRoutes(server.middlewares, mode);
        },
      },
    ],
    server: {
      port: 5173,
    },
  };
});
