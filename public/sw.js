// Vite prepends BUILD_VERSION and PRECACHE_ASSETS to the production worker.
const SHELL_CACHE_PREFIX = 'juntech-ai-shell-';
const SHELL_CACHE = `${SHELL_CACHE_PREFIX}${BUILD_VERSION}`;

function matchShell(url) {
  return caches.match(url, { cacheName: SHELL_CACHE }).catch(() => undefined);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE_ASSETS.map((url) => new Request(url, { cache: 'reload' }))))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(SHELL_CACHE_PREFIX) && key !== SHELL_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .catch(() => Response.error())
        .then(async (response) => {
          if (response.type !== 'error' && response.status < 500) return response;
          return (await matchShell('/index.html')) || response;
        })
    );
    return;
  }

  if (PRECACHE_ASSETS.includes(url.pathname)) {
    // Match by path: the browser may add an Origin header, and icon URLs carry ?v=2.
    event.respondWith(
      matchShell(url.pathname).then((cached) => cached || fetch(request))
    );
  }
});
