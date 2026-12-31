// sw.js — keeps the Yangon day on the phone so it opens without a connection. Everything the game loads is fetched once
// when this installs, then served from the cache. Bump VERSION with every push that changes a game file: the new
// worker downloads the new set, waits, and pwa.js offers a reload (never mid-play on its own).
const VERSION = 'y73';
const CACHE = 'thingyan-' + VERSION;
const THREE = 'https://cdn.jsdelivr.net/npm/three@0.170.0/';
const CORE = [
  'yangon.html', 'index.html', 'pwa.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon.svg',
  'world.js', 'lean.js', 'atlas.js', 'wind.js', 'chibi.js', 'gltfchibi.js', 'gltfface.js', 'critters.js', 'sound.js', 'palette.js', 'camera.js', 'sky.js', // T2: the orbit camera, the sky, the palette
  'props.js', 'art/props.glb', 'art/town.glb', 'art/play.glb', 'art/plants.glb', 'art/flats.glb', // (T37: the flats and the shop row · T27: the ward's kit · T31: what the kid can ride · T30: the plants) the day-1 props made in Blender (docs/PROPS.md)
  'faces.json', 'tics/index.json', 'tics/bow.json', 'tics/note.json', 'tics/lob.json', // T6.5: the face table + the JSON tics cast.js loads at start
  'cast.js', 'carry.js', 'bike.js', 'rules.js', // T5: the named cast, carrying (the bowl), Phoe Kyaw's bike, the water-fight rules
  'art/stalls.glb', 'art/bike.glb', 'art/gun.glb', 'art/tap.glb', 'art/trishaw.glb', 'art/bus.glb', 'art/flat-balcony.glb', 'art/flat-lattice.glb', 'art/flat-dish.glb', // T2: the stalls (the town shows code-built ones until they load), the vehicles, the flats' parts
  'fonts/fonts.css', 'fonts/NotoSansMyanmar-myanmar.woff2', 'fonts/NotoSansMyanmar-latin.woff2', 'fonts/NotoSansMyanmar-latin-ext.woff2',
  ...['boot', 'main', 'hud', 'icons', 'life', 'rooms', 'save', 'set', 'wardrobe', 'brew', 'pulley', 'day', 'story', 'mandat', 'talk', 'acts', 'crew', 'list', 'm1', 'm2', 'pair', 'padauk', 'm3', 'marbles', 'layout', 'plots', 'folk', 'play', 'green', 'drains', 'breeze', 'birds', 'flats'].map(f => `yangon/${f}.js`),
  'audio/credits.json',
  ...['bell', 'bike', 'crow1', 'crow2', 'crow3', 'crow4', 'crowd', 'dog', 'gecko', 'handbell', 'hit', 'horn', 'night', 'pagoda',
    'sparrow1', 'sparrow2', 'sparrow3', 'sparrow4', 'splash', 'squirt', 'stadium', 'traffic'].map(f => `audio/${f}.mp3`),
  THREE + 'build/three.module.js',
  ...['environments/RoomEnvironment', 'geometries/RoundedBoxGeometry', 'postprocessing/Pass', // T24: no composer (world.js draws the final picture itself)
    'postprocessing/UnrealBloomPass', 'shaders/CopyShader', 'shaders/LuminosityHighPassShader',
    'utils/BufferGeometryUtils', 'loaders/GLTFLoader'].map(f => `${THREE}examples/jsm/${f}.js`),
].map(p => new URL(p, self.registration.scope).href);
// same-origin files are known by path (the ?v= busters and ?new/&debug don't matter here), the CDN by full URL
const key = u => (u = new URL(u), u.origin === location.origin ? u.pathname : u.href);
const KEEP = new Set(CORE.map(key));

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' }))))));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('thingyan-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !KEEP.has(key(r.url))) return; // the labs, war.html, sound-test etc. go straight to the network
  e.respondWith(caches.open(CACHE).then(c => c.match(r, { ignoreSearch: true }).then(hit => hit || fetch(r).then(res => {
    if (res.ok) c.put(r, res.clone());
    return res;
  }))));
});
