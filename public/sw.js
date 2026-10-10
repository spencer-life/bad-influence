// Versioned app-shell cache only. Never cache API responses, room state or tokens.
// Keep one coherent release active. Bump CACHE when shipping changed shell assets.
// A new worker waits for old tabs to close; it never takes over a running game.
const CACHE = 'bad-influence-shell-v13';
const SHELL = [
  '/', '/index.html', '/styles.css', '/app.js', '/demo.js', '/motion.js', '/audio.js', '/verdicts.js', '/initials.js', '/vendor/gsap.min.js',
  '/shared/engine.mjs', '/shared/prompts.mjs', '/manifest.webmanifest',
  '/icon.svg', '/icon-192.png', '/icon-512.png',
  '/assets/devil-stand.webp', '/assets/devil-jump.webp', '/assets/devil-peek.webp'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('bad-influence-shell-') && key !== CACHE)
      .map(key => caches.delete(key))
  )));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  if (!SHELL.includes(url.pathname)) return;
  // The invite code stays in the address bar, never in a cached response key.
  const key = event.request.mode === 'navigate' ? '/' : url.pathname;
  event.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(key);
    return cached || fetch(event.request);
  }));
});
