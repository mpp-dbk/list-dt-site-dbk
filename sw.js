const CACHE = 'list-dt-site-dbk-v3';
const APP_SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

function applyMobileFix(response) {
  if (!response || !response.ok) return response;
  return response.text().then(html => {
    const mobileStyles = '<style>/* Mobile usability fixes; keep the page layout defined by index.html. */ #unitName,#search{font-size:16px!important} html,body{height:100%;min-height:100%;margin:0} .app-shell{height:100vh;height:100dvh;min-height:0;box-sizing:border-box;overflow:hidden} .app-header{position:sticky;top:0;z-index:100;flex-shrink:0} .app-main{min-height:0;flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior-y:contain}</style>';
    const updatedHtml = html.includes('</head>') ? html.replace('</head>', `${mobileStyles}</head>`) : html;
    const headers = new Headers(response.headers);
    headers.delete('content-length');
    headers.delete('content-encoding');
    return new Response(updatedHtml, {
      status: response.status,
      statusText: response.statusText,
      headers
    });
  });
}

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    const isAppPage = url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
    if (isAppPage) {
      // Always check the deployed page first, so edits to index.html appear without
      // waiting for an old app-shell cache entry to expire.
      event.respondWith(fetch(req).then(response => {
        if (response.ok) caches.open(CACHE).then(cache => cache.put(req, response.clone()));
        return applyMobileFix(response);
      }).catch(() => caches.match(req).then(cached => {
        if (cached) return applyMobileFix(cached);
        return caches.match('./index.html').then(fallback => applyMobileFix(fallback));
      })));
      return;
    }
    event.respondWith(caches.match(req).then(cached => {
      if (cached) return cached;
      return fetch(req).then(response => {
        if (response.ok) caches.open(CACHE).then(cache => cache.put(req, response.clone()));
        return response;
      }).catch(() => caches.match('./index.html'));
    }));
  } else if (['www.gstatic.com', 'cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com'].includes(url.hostname)) {
    event.respondWith(caches.match(req).then(cached => cached || fetch(req).then(response => {
      if (response.ok || response.type === 'opaque') {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(req, copy));
      }
      return response;
    }).catch(() => Response.error())));
  }
});
