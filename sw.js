// Planner: guarda o app no aparelho (abre sem internet), recebe os lembretes
// e abre o app ao tocar na notificação.
const VERSAO = 'planner-2027-v34';
const BASE = ['./', './supabase.js', './591.supabase.js', './taco.js', './fit.js', './palavra.js', './voz.js', './palavra-2027-01.js', './palavra-2027-02.js', './palavra-2027-03.js', './palavra-2027-04.js', './palavra-2027-05.js', './palavra-2027-06.js', './palavra-2027-07.js', './palavra-2027-08.js', './palavra-2027-09.js', './palavra-2027-10.js', './palavra-2027-11.js', './palavra-2027-12.js', './geist.woff2', './novo.css', './cena.jpg', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(BASE)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => (k.startsWith('planner-2027-') && k !== VERSAO) || k === 'planner-vozia' || k === 'planner-voz-falas').map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// rede primeiro (sempre a versão mais nova); se a internet cair ou demorar, usa a cópia guardada
function redePrimeiro(req) {
  return caches.open(VERSAO).then(cache => new Promise(resolve => {
    let feito = false;
    const daCopia = () => cache.match(req, { ignoreSearch: req.mode === 'navigate' })
      .then(r => r || (req.mode === 'navigate' ? cache.match('./') : undefined));
    const espera = setTimeout(() => daCopia().then(r => { if (r && !feito) { feito = true; resolve(r); } }), 4000);
    fetch(req).then(res => {
      if (res && res.ok && res.type === 'basic' && !res.redirected) cache.put(req, res.clone());
      clearTimeout(espera);
      if (!feito) { feito = true; resolve(res); }
    }).catch(() => {
      clearTimeout(espera);
      daCopia().then(r => { if (!feito) { feito = true; resolve(r || Response.error()); } });
    });
  }));
}
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    e.respondWith(redePrimeiro(req));
    return;
  }
  // Supabase e o resto: direto na rede, nunca guardado aqui (dados pessoais ficam fora do cache do navegador)
});

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Planner', {
    body: d.body || '',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: d.tag || 'planner',
    renotify: true,
    vibrate: [120, 60, 120],
    data: { url: d.url || '#hoje' }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  // endereços do servidor como "/#hoje" valem a partir da pasta do app (no GitHub Pages ele fica em /planner-2027/)
  const alvo = ((e.notification.data && e.notification.data.url) || '#hoje').replace(/^\/(?=#)/, '');
  const url = new URL(alvo, self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) {
      if (c.url.startsWith(self.registration.scope) && 'focus' in c) { c.navigate(url); return c.focus(); }
    }
    return clients.openWindow(url);
  }));
});
