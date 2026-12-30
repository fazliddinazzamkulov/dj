// Свежая версия из сети, а без интернета - сохранённая копия.
const C = 'dj-pult';
const FILES = ['./', 'pult.html', 'boxes.html', 'words.html', 'names.html', 'ekran.js', 'new-year.webp', 'fonts/fonts.css',
  ...['montserrat', 'onest'].flatMap(f => ['cyrillic-ext', 'cyrillic', 'latin'].map(s => `fonts/${f}-${s}.woff2`)),
  ...['11', '12', '21', '22', '31', '32', '41', '42', '51', '52', '61', '62', '71', '72', '81', '82', '83'].map(n => `names/${n}.webp`),
  'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Песни страница хранит сама, вторая копия не нужна.
  if (u.pathname.includes('/songs/')) return;
  // Страницу всегда спрашиваем у сайта заново, иначе браузер до 10 минут показывает старую.
  const page = e.request.mode === 'navigate';
  const net = (page ? fetch(u.href, { cache: 'no-cache' }) : fetch(e.request)).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, copy))); }
    return r;
  });
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  // Слабый интернет: ждём сеть 3 секунды, потом берём копию.
  const slow = new Promise(y => setTimeout(y, 3000)).then(saved).then(r => r || net);
  e.respondWith(Promise.race([net, slow]).catch(async () => (await saved()) || Response.error()));
});
