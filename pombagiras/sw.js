// Guarda o app no aparelho. Ao publicar mudanças, aumente a versão.
const VERSAO = 'pollymanzo-1';
const ARQUIVOS = ['./', 'estilo.css', 'fontes.js', 'calculo.js', 'dados.js', 'arte.js', 'app.js', 'manifest.webmanifest',
  'img/simbolo.png', 'img/nome.png', 'img/icone-192.png', 'img/icone-512.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('pollymanzo-') && k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method === 'GET') e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
