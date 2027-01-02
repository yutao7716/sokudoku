// オフラインでも ふかよみ号が開くようにする。記録の通信はキャッシュしない。
const CACHE = 'aqua-v1';
const THREE = 'https://cdn.jsdelivr.net/npm/three@0.160.0/';
const FILES = ['./', 'index.html', 'css/style.css', 'manifest.webmanifest', 'icon-180.png', 'icon-32.png', 'icon-192.png', 'icon-512.png',
  'read/index.html', 'fish-models.json', 'more-models.json',
  'js/main.js', 'js/sync.js', 'js/creatures.js', 'js/data.js', 'js/director.js', 'js/drills.js', 'js/events.js', 'js/family.js', 'js/fx.js', 'js/hall.js', 'js/icons.js', 'js/kit.js', 'js/layout.js', 'js/outdoor.js', 'js/river.js', 'js/ruby.js', 'js/rules.js', 'js/sea.js', 'js/season.js', 'js/state.js', 'js/timeattack.js', 'js/version.js', 'js/visitors.js', 'js/wardrobe.js', 'js/yard.js'];
const LIBS = [THREE + 'build/three.module.js', THREE + 'examples/jsm/environments/RoomEnvironment.js', THREE + 'examples/jsm/geometries/RoundedBoxGeometry.js', THREE + 'examples/jsm/loaders/GLTFLoader.js', THREE + 'examples/jsm/utils/BufferGeometryUtils.js', THREE + 'examples/jsm/utils/SkeletonUtils.js'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll([...FILES.map((f) => new Request(f, { cache: 'no-cache' })), ...LIBS])).then(() => self.skipWaiting()));
});
// 同じサイトの ほかのアプリの キャッシュは けさない
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('aqua-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
const save = (req, res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; };
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || e.request.cache === 'no-store') return; // 版の確かめは、いつもネットから
  const opts = { ignoreVary: true, cacheName: CACHE };
  if (url.origin === location.origin) {
    // つながるときは新しいもの、つながらないときは前のもの
    e.respondWith(fetch(e.request).then((res) => save(e.request, res))
      .catch(() => caches.match(e.request, { ...opts, ignoreSearch: true }).then((hit) => hit || Response.error())));
  } else if (e.request.url.startsWith(THREE) || /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(e.request.url)) {
    // 版が決まっている部品は、前のものを使う
    e.respondWith(caches.match(e.request, opts).then((hit) => hit || fetch(e.request).then((res) => save(e.request, res))));
  }
});
