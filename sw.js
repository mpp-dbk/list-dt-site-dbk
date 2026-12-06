const CACHE = 'list-dt-site-dbk-v2';
const APP_SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

function applyMobileFix(response) {
  if (!response || !response.ok) return response;
  return response.text().then(html => {
    const mobileStyles = '<style>/* Prevent iOS input zoom without changing the mobile layout. */ #unitName{font-size:16px!important} /* Keep the app header visible while the content area scrolls. */ .app-header{position:sticky;top:0;z-index:100}</style>';
    const updatedHtml = html.includes('</head>') ? html.replace('</head>', `${mobileStyles}</head>`) : html;
    return new Response(updatedHtml, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers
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
    event.respondWith(caches.match(req).then(cached => {
      if (cached) return isAppPage ? applyMobileFix(cached) : cached;
      return fetch(req).then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(req, copy));
        }
        return isAppPage ? applyMobileFix(res) : res;
      }).catch(() => caches.match('./index.html').then(fallback => isAppPage ? applyMobileFix(fallback) : fallback));
    }));
  } else if (['www.gstatic.com', 'cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com'].includes(url.hostname)) {
    event.respondWith(caches.match(req).then(cached => cached || fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => Response.error())));
  }
});
