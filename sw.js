// Funciona sem internet: guarda os arquivos do app. Mudou o app? Troque o número da versão.
const VERSAO = 'planta-tablet-104';
const ARQS = ['./', 'index.html', 'logo.js', 'geom.js', 'three.min.js', 'calc.js', 'cor.js', 'vistas.js', 'drive.js', 'pdf.js', 'biblioteca.js', 'construtor.js', 'aparelho.js', 'obra.js', 'ar.js', 'manifest.webmanifest', 'projete-192.png', 'projete-512.png', 'projete-maskable-192.png', 'projete-maskable-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const cp = r.clone(); caches.open(VERSAO).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});
