// T19b check: node docs/glb/local.cjs   (needs `python3 -m http.server 8812` at the repo root; NODE_PATH=$(npm root -g))
// Loads a model from the device: setInputFiles -> IndexedDB + marker -> reload -> glb hero -> clear. Needs art/private/hero-rig.glb (licensed, never committed).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const BASE = process.env.BASE || 'http://localhost:8812', OUT = process.env.GLB_OUT || '/tmp/claude-0/s/221839234407/scratchpad/glblocal';
const GLB = path.join(__dirname, '../../art/private/hero-rig.glb'), GAME = BASE + '/yangon.html?new&q=low&debug&dt=.2';
fs.mkdirSync(OUT, { recursive: true });
let fail = 0; const ok = (c, m, x = '') => { console.log((c ? 'PASS ' : 'FAIL ') + m + (x ? '  ' + x : '')); if (!c) fail++; };
const NOISE = /GL Driver Message|Map the dst map|map' has value of undefined/;
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
(async () => {
  if (!fs.existsSync(GLB)) { console.log('SKIP: art/private/hero-rig.glb not present'); return; }
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 800, height: 500 } });
  await ctx.addInitScript(() => { /* spy: count indexedDB.open calls across reloads (kept in sessionStorage) */
    const o = indexedDB.open.bind(indexedDB); indexedDB.open = function (...a) { try { sessionStorage.opens = (+sessionStorage.opens || 0) + 1; } catch {} return o(...a); };
  });
  const logs = [];
  const open = async (url = GAME) => {
    const p = await ctx.newPage();
    p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !NOISE.test(m.text())) logs.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => logs.push('pageerror: ' + e.message));
    await p.goto(url); await p.waitForFunction(() => window.zone, null, { timeout: 180000 }); return p;
  };
  const state = p => p.evaluate(async () => {
    const idbHas = await new Promise(res => { const r = indexedDB.open('thingyan'); r.onsuccess = () => { const db = r.result; if (!db.objectStoreNames.contains('models')) { db.close(); return res(false); } const g = db.transaction('models').objectStore('models').get('hero'); g.onsuccess = () => { db.close(); res(!!g.result); }; }; r.onerror = () => res(false); });
    return { glb: !!zone.hero.ch.glb, marker: localStorage.getItem('thingyan.heroGlb'), idb: idbHas, mdr: !document.getElementById('mdr').hidden };
  });
  /* a reload = the window.__old token disappears; wait for the new page's zone (the load event itself is slow under swiftshader) */
  const reloaded = p => p.waitForFunction(() => window.zone && !window.__old, null, { timeout: 300000, polling: 1000 });
  const opens = p => p.evaluate(() => +sessionStorage.opens || 0);
  // 0. no marker -> procedural, no IndexedDB open
  let p = await open(); let s = await state(p);
  ok(!s.glb && !s.marker && !s.mdr, 'no marker: procedural hero, no reset button');
  /* state() itself opens the DB; the spy count before it is what matters */
  await p.close(); p = await open(); const n0 = await opens(p); ok(n0 === 0, 'no marker: indexedDB.open never called at boot', 'opens=' + n0);
  // 1. bad file -> toast, nothing saved
  await p.evaluate(() => document.body.classList.add('opts'));
  await p.setInputFiles('#mdf', { name: 'x.glb', mimeType: 'model/gltf-binary', buffer: PNG });
  await p.waitForFunction(() => /မသုံးနိုင်/.test(document.getElementById('toast')?.textContent || ''), null, { timeout: 60000 }).then(() => ok(true, 'bad file: toast ဒီဖိုင် မသုံးနိုင်ဘူး'), () => ok(false, 'bad file: toast'));
  s = await state(p); ok(!s.marker && !s.idb, 'bad file: nothing saved', JSON.stringify(s));
  // 2. good file -> reload with the glb
  await p.evaluate(() => document.body.classList.add('opts'));
  await p.evaluate(() => { window.__old = 1; }); await p.setInputFiles('#mdf', GLB); await reloaded(p);
  s = await state(p); ok(s.glb && s.marker === '1' && s.idb && s.mdr, 'good file: reloaded, hero is the glb, marker + IDB set, reset button shown', JSON.stringify(s));
  ok(new globalThis.URL(p.url()).search.includes('debug'), 'reload keeps the URL');
  await p.screenshot({ path: OUT + '/glb-hero.png', timeout: 180000 });
  // 3. reload again -> still glb
  await p.reload(); await p.waitForFunction(() => window.zone, null, { timeout: 180000 });
  s = await state(p); ok(s.glb && s.mdr, 'second reload: still the glb', JSON.stringify(s));
  // 4. ?glb= still wins over the marker (missing path -> procedural, marker untouched)
  const bq = logs.length; const q = await open(BASE + '/yangon.html?new&q=low&debug&dt=.2&glb=art/none/x.glb'); const sq = await state(q);
  ok(!sq.glb && !sq.mdr, '?glb= wins over the marker (bad path -> procedural, no reset button)'); await q.close(); logs.splice(bq); /* that bad path's 404 + T19 warning are the point of this step */
  // 5. corrupt IDB -> warning, marker cleared, procedural
  await p.evaluate(() => new Promise(res => { const r = indexedDB.open('thingyan'); r.onsuccess = () => { const t = r.result.transaction('models', 'readwrite'); t.objectStore('models').put(new Uint8Array(64).buffer, 'hero'); t.oncomplete = () => { r.result.close(); res(); }; }; }));
  const before = logs.length; await p.reload(); await p.waitForFunction(() => window.zone, null, { timeout: 180000 });
  s = await state(p); const w = logs.splice(before).filter(l => l.includes('T19b'));
  ok(!s.glb && !s.marker && w.length === 1, 'corrupt stored model: one T19b warning, marker cleared, procedural hero', JSON.stringify(w));
  // 6. restore, then 「↩ မူလရုပ်」
  await p.evaluate(() => document.body.classList.add('opts'));
  await p.evaluate(() => { window.__old = 1; }); await p.setInputFiles('#mdf', GLB); await reloaded(p);
  s = await state(p); ok(s.glb && s.mdr, 'glb re-installed');
  await p.evaluate(() => document.body.classList.add('opts'));
  await p.evaluate(() => { window.__old = 1; }); await p.evaluate(() => document.getElementById('mdr').click()); /* the Prologue cinematic hides #opts */ await reloaded(p);
  s = await state(p); ok(!s.glb && !s.marker && !s.idb && !s.mdr, '↩ မူလရုပ်: procedural hero, marker + IDB entry gone', JSON.stringify(s));
  ok(!logs.length, 'console 0', JSON.stringify(logs));
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
