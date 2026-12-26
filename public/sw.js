/* 月老鳌爷颜值研究所 — minimal app-shell service worker.
 * Only static assets are cached. All /api/ requests and non-GET requests bypass the cache.
 * Bump CACHE_NAME when changing caching behaviour.
 */
const CACHE_NAME = 'yuelao-eye-shell-v3';

function scoped(path) {
  return new URL(path, self.registration.scope).toString();
}

const SHELL_URL = self.registration.scope;
const INDEX_URL = scoped('index.html');

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const urls = new Set([
      SHELL_URL,
      INDEX_URL,
      scoped('manifest.webmanifest'),
      scoped('favicon.svg'),
    ]);
    // The build emits sw-precache.json listing the complete static shell (including lazy chunks).
    try {
      const response = await fetch(scoped('sw-precache.json'), { cache: 'no-store' });
      if (response.ok) {
        const files = await response.json();
        if (Array.isArray(files)) {
          for (const file of files) {
            if (typeof file === 'string' && file.startsWith('./') && !file.includes('..')) {
              urls.add(new URL(file, self.registration.scope).toString());
            }
          }
        }
      }
    } catch {
      // Fall back to the minimal shell below when the manifest cannot be fetched.
    }
    await Promise.allSettled(
      [...urls].map((url) => cache.add(new Request(url, { cache: 'reload' }))),
    );
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('yuelao-eye-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const scopePath = new URL(self.registration.scope).pathname;
  const apiPath = new URL('api/', self.registration.scope).pathname;
  if (
    url.pathname === '/api' ||
    url.pathname.startsWith('/api/') ||
    url.pathname === apiPath.slice(0, -1) ||
    url.pathname.startsWith(apiPath)
  ) {
    return;
  }

  // App-shell navigations: network-first so a new deployment is picked up, offline falls back to cached shell.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            void caches.open(CACHE_NAME).then((cache) => cache.put(SHELL_URL, copy));
          }
          return response;
        })
        .catch(async () => {
          // Hashed static files may be served with `Vary: Origin`; the browser can add that header to
          // module-script requests later, so ignore Vary when matching our own immutable cache.
          const cached =
            (await caches.match(SHELL_URL, { ignoreVary: true })) ||
            (await caches.match(INDEX_URL, { ignoreVary: true }));
          return cached || Response.error();
        }),
    );
    return;
  }

  // Hashed Vite assets are immutable: cache-first, then fill cache.
  if (url.pathname.startsWith(`${scopePath}assets/`)) {
    event.respondWith(
      caches.match(request, { ignoreVary: true }).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((response) => {
            if (response && response.ok && response.type === 'basic') {
              const copy = response.clone();
              void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => Response.error());
      }),
    );
    return;
  }

  // Everything else (icons, manifest, favicon): network-first with cache fallback.
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok && response.type === 'basic') {
          const copy = response.clone();
          void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(async () => (await caches.match(request, { ignoreVary: true })) || Response.error()),
  );
});
