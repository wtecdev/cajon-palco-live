// Portaria - guarda o app no celular para abrir mesmo sem internet.
// A lista de nomes fica no próprio app (localStorage); aqui só o arquivo do app.
const CACHE = 'portaria-v5';
const SHELL = ['./', './index.html', './manifest.json', '../apple-touch-icon.png', '../icon-192.png', '../icon-512.png', './vendor/jsQR.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('portaria-') && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// Rede primeiro (pega a versão nova), cache se estiver sem internet.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
