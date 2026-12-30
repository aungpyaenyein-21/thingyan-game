// docs/map/same.cjs — T27 P0: is the ward the same as before? Two builds side by side (OLD: a clean main ed5c0a8, NEW: this one), both on a frozen clock (frozen.cjs).
//   data     W.solids, L, the rects / areas / lanes, everybody's and every pet's start place: equal to 1 mm · the town's dice stand at the same number
//   look     18 spots × 2 directions: mean difference ≤ .02 / 255, no pixel over 8 a channel · and the minimap
//   dice     NEW against NEW with one more block of flats in the middle of the building (?dummy): every other solid, seat, person and picture stays as it was
//   play     the day played by zone.next() in both (pro … 1-11; 1-5, 1-6 and 1-7 once more without the short cuts): the same step at the same frame, everybody within 1 mm every 6 frames, the camera too
//            T27 R (the ward at ×2.4, WARD=1): the south town stands 27 m further south, so what is there is measured that much less; the steps, the cast, the gang and the camera must be the same, the passers-by and the pets are only told of.
//            PLAIN=1: Part R's five changes to the cast and the camera taken out of NEW on the way to the page (the even camera bounds, the three bugs of R3, the friends' hurry): then only what the passers-by touch may differ
//            STILL=1 (with PLAIN): in both builds the passers-by and the vehicles stand where they start: then nothing at all may differ
//   NODE_PATH=$(npm root -g) OLD=8897 NEW=8898 nice -n 15 node docs/map/same.cjs     (ONLY=data,look,dice,play · STEPS=1-4,1-7 · SPOTS=lot,shed · OUT=dir for pictures of what differs · LOOK=mean,max: look's limits, .02,8 if not given; T27 P1's signs were held to .3,255)
const { chromium } = require('playwright'), fs = require('fs');
const { OLD = 8897, NEW = 8898, OUT } = process.env, [MEAN, MAX] = (process.env.LOOK ?? '.02,8').split(',').map(Number), ONLY = process.env.ONLY?.split(','), want = k => !ONLY || ONLY.includes(k);
const spots = async () => (await import('../../yangon/layout.js')).CHECKS, SPOTS = ['door', 'bench', 'lot', 'uncle', 'stop', 'shops', 'pharmacy', 'eastlane', 'court', 'condo', 'mohinga', 'shed', 'yard', 'stand', 'school', 'htoo', 'terrace', 'kitchen']; // where: the table's CHECKS
const STEPS = (process.env.STEPS ?? 'pro,1-2,1-3,1-4,1-5,1-6,1-7,1-8,1-9,1-10,1-11,1-5:bolt,1-5:tiptoe,1-6:slow,1-7:slow').split(',');
let fails = 0; const ok = (c, m) => { if (!c) fails++; console.log(c ? '  ok  ' : '  FAIL', m); };

const DATA = async () => { // numbers of everything that has a place, by a name (in the page)
  const { W, L } = zone, set = await import(performance.getEntriesByType('resource').map(r => r.name).find(n => /yangon\/set\.js/.test(n))), out = {}, seen = new Set();
  const put = (k, v) => { out[k] = +v.toFixed(6); };
  const walk = (o, k, d = 0) => { if (typeof o === 'number') return put(k, o); if (!o || typeof o !== 'object' || d > 5) return; if (o.isVector3) { put(k + '.x', o.x); put(k + '.y', o.y); put(k + '.z', o.z); return; }
    if (o.isObject3D) { put(k + '.x', o.position.x); put(k + '.y', o.position.y); put(k + '.z', o.position.z); put(k + '.ry', o.rotation.y); return; } if (o.isMaterial || o.isTexture || seen.has(o)) return; seen.add(o);
    for (const [n, v] of Object.entries(o)) walk(v, `${k}.${n}`, d + 1); seen.delete(o); };
  W.solids.forEach((s, i) => { for (const n of ['x0', 'x1', 'z0', 'z1']) put(`solid${i}.${n}`, s[n]); }); put('solids', W.solids.length);
  walk(L, 'L'); L.flatsA.balconies.forEach((b, i) => walk(b.at(), 'balA' + i)); L.flatsB.balconies.forEach((b, i) => walk(b.at(), 'balB' + i));
  for (const k of ['AREAS', 'LANES', 'BOUNDS', 'ROAD', 'CROSSINGS']) walk(set[k], k); for (let x = -12; x < 36; x += .37) for (let z = -12; z < 39; z += .37) put(`ground ${x.toFixed(2)},${z.toFixed(2)}`, set.ground(x, z));
  W.chars.forEach((c, i) => { walk(c.g, 'char' + i); if (c.home) walk(c.home, `char${i}.home`); }); W.pets.forEach((c, i) => { walk(c.g, 'pet' + i); walk(c.home, `pet${i}.home`); });
  for (const k of ['ARC', 'BOWL_AT', 'MONK', 'HUDDLE', 'CHASE']) walk(zone[k], k); walk(zone.marbles.at, 'marbles'); walk(zone.m2.PERCH, 'PERCH'); for (const k of ['LADX', 'PLUG', 'STALL']) walk(zone.m3[k], 'm3.' + k); for (const k of ['FOOT', 'STAND', 'GATE', 'LIFT', 'HOME_WAY', 'DAD']) walk(zone.padauk[k], 'pdk.' + k);
  W.occluders.forEach((o, i) => { walk(o.box.min, `occ${i}.min`); walk(o.box.max, `occ${i}.max`); }); W.flowerSpots.forEach((o, i) => walk(o, 'flower' + i));
  let n = 0; put('n', n); /* (T27 P1: how many meshes there are is budget.cjs's business) */ put('dice', W.rnd()); return out;
};
const SHOT = async ([x, z, az]) => { // stand there, look that way, .8 s for the see-through to settle, the frame's pixels
  const W = zone.W, h = zone.hero.g.position; h.set(x, 0, z); W.collide(h); h.y = W.ground(h.x, h.z); W.orbit.face(az); W.snapCam(); await __f.step(48);
  if (zone.nobody) for (const c of [...W.chars, ...W.pets]) c.g.visible = false; // (the `dice` part)
  const R = W.renderer, gl = R.getContext(); W.post.draw(); R.setRenderTarget(null); const w = gl.drawingBufferWidth, hh = gl.drawingBufferHeight, px = new Uint8Array(w * hh * 4); gl.readPixels(0, 0, w, hh, gl.RGBA, gl.UNSIGNED_BYTE, px);
  let s = ''; for (let i = 0; i < px.length; i += 32768) s += String.fromCharCode(...px.subarray(i, i + 32768)); return { w, h: hh, px: btoa(s), at: [h.x, h.z] };
};
const PIC = ({ w, h, px }) => { const s = atob(px), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let i = 0; i < w * 4; i++) im.data[y * w * 4 + i] = s.charCodeAt((h - 1 - y) * w * 4 + i); g.putImageData(im, 0, 0); return c.toDataURL('image/jpeg', .9); };
const PLAY = async arg => { const [slow, nonap] = [arg].flat(); if (nonap && zone.W.far) Object.assign(zone.W.far, { sleep: [1e9, 1e9], cap: 1e9 }); // (T27 P1, NAP=0: nobody sleeps far off, everything else as it is)
  // zone.next() plays the scene; every 6 frames where everybody is. slow: the missions really played (lines at reading time, she runs from perch to perch, the ladder, the plug box), not zone.fast's short cuts
  __f.blind(); zone.fast = !slow; const log = [], ids = Object.keys(zone.people), W = zone.W, h = zone.hero.g.position, r = n => +n.toFixed(4), start = zone.S().step, menu = document.getElementById('menu'); let last = -99, still = 0, guard = 0, look = 0, row = '', same = 0;
  await __f.step(60 * 300, i => {
    if (zone.chasing) { h.x += .045; W.collide(h); } // 1-10: run after him, through the puddle and the man
    if (slow) { const M = zone.m2.M, m = zone.hud.mini(); if (M.on && M.phase === 'search' && !M.moving && i % 90 === 0 && !zone.hud.busy()) M.out = slow; if (m) { m.hits = Math.max(m.hits, 2); m.band = 2; if (i % 60 === 0) zone.hud.action(); } if (zone.m3.M.phase === 'guard' && ++guard > 60 * 25) zone.m3.win(); if (zone.m1.pulley) zone.m1.pulley.auto(); }
    if (i % 6) return; log.push([[zone.S().step, zone.acts.running ?? '', zone.story.playing ?? ''].join(' '), ...ids.flatMap(k => { const g = zone.people[k].g; return g.visible ? [r(g.position.x), r(g.position.z), r(g.rotation.y)] : ['-']; }), ...W.chars.map(c => r(c.g.position.x + c.g.position.z * 3)), ...W.pets.map(c => r(c.g.position.x + c.g.position.z * 3)), ...W.cam.position.toArray().map(r)]);
    if (log.at(-1)[0] !== row) { row = log.at(-1)[0]; same = 0; } else if (++same > 600) return true; // a minute in the same line: this scene waits for something else (1-3 started by itself)
    if (zone.S().step !== start && !zone.story.playing && !zone.hud.busy()) { if (++still > 5) return true; } else still = 0;
    if (i - last < 24) return; last = i; if (zone.list.isOpen) zone.list.close(); else if (!menu.hidden) zone.choose('now'); else if (!zone.hud.busy() && !zone.story.playing && !(slow && (zone.m2.M.phase === 'search' && ++look < 80 || zone.m3.M.phase === 'guard'))) zone.next(); }); // (next() would win those two at once: her after half a minute, him when his guard is over)
  return { log, ids, chars: W.chars.length, step: zone.S().step, frames: log.length * 6, dice: W.rnd() };
};

const alone = t => t.replaceAll('W.chars.filter(c => ', 'W.chars.filter(c => !c.extra && '); // (the talk camera keeps clear of the passers-by's heads too, and they are elsewhere now: here it looks at the cast only)
const still = process.env.STILL && { 'life.js': t => { const n = t.replace('function stepWalker(c, dt) {', '$& if (c.extra) return;').replace('function stepDriver(v, dt) {', '$& return;').replace('function stepBus(dt) {', '$& return;').replace('function stepCars(dt) {', '$& return;'); if ((n.match(/\{ (if \(c\.extra\) )?return;/g) ?? []).length < 4) throw new Error('life.js: the steps are gone'); return n; } };
const PLAIN = process.env.PLAIN && Object.fromEntries(Object.entries({
  'layout.js': [['CAM_BOUNDS = { ...BOUNDS };', 'CAM_BOUNDS = { x0: -4, x1: 31, z0: -5, z1: 62.5 };']], 'main.js': [['face(bwabwa, L.BENCH.at);', 'face(bwabwa, V(5.7, 0));']], 'carry.js': [['faceTo(ch.root, it.g.getWorldPosition(new THREE.Vector3()));', 'faceTo(ch.root, it.g.position);']],
  'crew.js': [['* hurry)', ')']], 'talk.js': [['const wp = c => c.g.getWorldPosition(new THREE.Vector3());', 'const wp = c => c.g.position;']] }).map(([f, l]) => [f, t => { if (f === 'talk.js') t = alone(t); for (const [a, b] of l) { if (!t.includes(a)) throw new Error(`${f}: ${a} is gone`); t = t.replace(a, b); } return t; }]));
const south = z => z > 38 ? z - 27 : z, home = log => log.ids && log.log.map(row => { const x = [...row]; let k = 1; for (const id of log.ids) { if (x[k] === '-') { k++; continue; } if (x[k] < 100) x[k + 1] = south(x[k + 1]); k += 3; } const n = x.length; if (x[n - 3] < 100) x[n - 1] = south(x[n - 1]); return x; }); // (WARD=1: a new build's log, the south town put back)
const apart = (a, c) => { // who is apart, from which frame to which, how far at most: first of all whether it is anybody of the cast, the camera, or the step
  const who = new Map(), put = (k, i, d) => { const e = who.get(k) ?? { from: i * 6, max: 0 }; e.to = i * 6; e.max = Math.max(e.max, d); who.set(k, e); };
  for (let i = 0; i < Math.min(a.log.length, c.log.length); i++) { const x = a.log[i], y = c.log[i]; if (x[0] !== y[0]) put('STEP', i, 1); if (x.length !== y.length) { put('VISIBLE', i, 1); continue; } let k = 1; const see = (n, w) => { for (let j = 0; j < n; j++, k++) { const d = typeof x[k] === 'number' ? Math.abs(x[k] - y[k]) : +(x[k] !== y[k]); if (!(d <= (w === 'CAMERA' ? .005 : .002))) put(w, i, d); } };
    for (const id of a.ids) see(x[k] === '-' ? 1 : 3, 'cast ' + id); see(a.chars, 'the crowd'); see(x.length - 3 - k, 'the pets'); see(3, 'CAMERA'); }
  return [...who].map(([k, e]) => `${k} ${e.from}–${e.to}, ≤ ${e.max.toFixed(3)}`).join(' · '); };
module.exports = { DATA, SHOT, PIC, PLAY }; // (docs/map/move.cjs)
if (require.main === module) (async () => {
  const b = await chromium.launch({ args: ['--use-angle=metal'] }), { open } = require('./frozen.cjs')(b), AT = await spots(); const errs = [];
  const both = async (q, f, arg) => { const pages = [await open(OLD, q, PLAIN ? { patch: { 'talk.js': alone, ...still } } : {}), await open(NEW, q, PLAIN ? { patch: { ...PLAIN, ...still } } : {})]; const r = []; for (const p of pages) r.push(await p.evaluate(f, arg)); return { pages, r }; };
  const close = async pages => { for (const p of pages) { errs.push(...p.errs); await p.context().close(); } };
  if (want('data') || want('look')) {
    const { pages, r: [A, B] } = await both('new&day=1&step=1-4&q=high', () => { zone.acts.arm(null); return 0; });
    if (want('data')) { const [a, c] = [await pages[0].evaluate(DATA), await pages[1].evaluate(DATA)], ks = new Set([...Object.keys(a), ...Object.keys(c)]), bad = [...ks].filter(k => a[k] !== undefined && !(Math.abs(a[k] - c[k]) <= .001));
      ok(!bad.length, `data: ${ks.size} numbers, ${bad.length} differ by over 1 mm${bad.length ? ': ' + bad.slice(0, 12).map(k => `${k} ${a[k]} → ${c[k]}`).join(' · ') : ''}`); ok(a.dice === c.dice, `data: the town's dice (${a.dice} · ${c.dice})`); }
    if (want('look')) { let worst = 0, peak = 0; const names = SPOTS.filter(k => !process.env.SPOTS || process.env.SPOTS.split(',').includes(k));
      for (const n of names) for (const [d, az] of [['se', Math.PI / 4], ['nw', -Math.PI * 3 / 4]]) { const s = []; for (const p of pages) s.push(await p.evaluate(SHOT, [...AT[n], az])); const [x, y] = s.map(v => Buffer.from(v.px, 'base64'));
        let sum = 0, max = 0, over = 0; for (let i = 0; i < x.length; i++) if (i % 4 < 3) { const e = Math.abs(x[i] - y[i]); sum += e; if (e > max) max = e; if (e > 8) over++; } const mean = sum / (x.length * .75); worst = Math.max(worst, mean); peak = Math.max(peak, max);
        const good = mean <= MEAN && max <= MAX && x.length === y.length; if (!good) { ok(false, `look: ${n} ${d} mean ${mean.toFixed(4)} · max ${max} · ${over} values over 8`); }
        if (OUT && (!good || process.env.ALL)) for (const [i, w] of [[0, 'old'], [1, 'new']]) fs.writeFileSync(`${OUT}/${n}-${d}-${w}.jpg`, Buffer.from((await pages[0].evaluate(PIC, s[i])).split(',')[1], 'base64')); }
      ok(worst <= MEAN && peak <= MAX, `look: ${names.length} spots × 2: worst mean ${worst.toFixed(4)} / 255 (limit ${MEAN}), largest single difference ${peak} (limit ${MAX})`);
      const m = []; for (const p of pages) m.push(await p.evaluate(() => document.getElementById('map').toDataURL())); ok(m[0] === m[1], 'look: the minimap, byte for byte'); }
    await close(pages);
  }
  if (want('dice')) {
    const pages = [await open(NEW, 'new&day=1&step=1-4&q=high'), await open(NEW, 'new&day=1&step=1-4&q=high&dummy')]; for (const p of pages) await p.evaluate(() => { zone.acts.arm(null); zone.nobody = true; /* (their poses hang on Math.random, which three.js draws from for every mesh made; where they stand is in the numbers) */ });
    const [n, a, c] = [await pages[1].evaluate(() => { const [i, j] = zone.L.dummy; zone.W.solids.splice(i, j - i); delete zone.L.dummy; for (const b of zone.L.blocks) if (b.solids[0] >= j) b.solids = b.solids.map(v => v - (j - i)); return j - i; }), await pages[0].evaluate(DATA), await pages[1].evaluate(DATA)], keys = Object.keys(a).filter(k => !/^(occ\d|meshes)/.test(k)), bad = keys.filter(k => !(Math.abs(a[k] - c[k]) <= .001));
    ok(n > 0 && !bad.length, `dice: ${n} solid more, ${keys.length} other numbers, ${bad.length} changed ${bad.slice(0, 5)}`); let peak = 0;
    for (const s of ['lot', 'shed', 'yard', 'school', 'kitchen']) { const [x, y] = [await pages[0].evaluate(SHOT, [...AT[s], Math.PI / 4]), await pages[1].evaluate(SHOT, [...AT[s], Math.PI / 4])].map(v => Buffer.from(v.px, 'base64')); let m = 0, n = 0; for (let i = 0; i < x.length; i++) { const e = Math.abs(x[i] - y[i]); m = Math.max(m, e); if (e > 8) n++; } if (m > 8) console.log(`       ${s}: ${n} values over 8`); peak = Math.max(peak, m); }
    ok(peak <= 8, `dice: 5 pictures after it, largest single difference ${peak}`); await close(pages);
  }
  if (want('play') && process.env.WARD) { for (const s of STEPS) {
    const { pages, r: [a, c] } = await both(`new&day=1&step=${s.split(':')[0]}&q=low${s.includes(':') ? '&autotalk' : ''}`, PLAY, [s.split(':')[1]]); c.log = home(c); await close(pages); if (process.env.JSONS) fs.writeFileSync(`${process.env.JSONS}/${s}.json`, JSON.stringify([a, c]));
    const t = apart(a, c).split(' · ').filter(Boolean), bad = t.filter(k => /^(STEP|VISIBLE|cast|CAMERA)/.test(k)); ok(!bad.length && a.log.length === c.log.length, `play ${s} → ${c.step}: ${a.frames} / ${c.frames} frames; steps, cast, gang and camera ${bad.length ? 'APART: ' + bad.join(' · ') : 'the same all the way'} (${t.filter(k => !bad.includes(k)).join(' · ') || 'the passers-by too'})`); } }
  else if (want('play')) for (const s of STEPS) {
    const { pages, r: [a, c] } = await both(`new&day=1&step=${s.split(':')[0]}&q=low${s.includes(':') ? '&autotalk' : ''}`, PLAY, [s.split(':')[1], process.env.NAP === '0']); let at = -1, off = 0;
    for (let i = 0; i < Math.max(a.log.length, c.log.length) && at < 0; i++) { const x = a.log[i], y = c.log[i]; if (!x || !y || x.length !== y.length || x.some((v, k) => typeof v === 'number' ? !(Math.abs(v - y[k]) <= (k > x.length - 4 ? .005 : .002)) : v !== y[k])) at = i; else for (let k = 0; k < x.length; k++) if (typeof x[k] === 'number') off = Math.max(off, Math.abs(x[k] - y[k])); }
    if (process.env.JSONS) fs.writeFileSync(`${process.env.JSONS}/${s}.json`, JSON.stringify([a, c]));
    ok(at < 0 && a.dice === c.dice, `play ${s} → ${c.step}: ${a.frames} / ${c.frames} frames, ${at < 0 ? `the same all the way (largest gap ${off.toFixed(4)})` : `apart from frame ${at * 6} (${a.log[at]?.[0]} | ${c.log[at]?.[0]}; ${a.log[at]?.findIndex((v, k) => v !== c.log[at]?.[k])})`}`); if (at >= 0) console.log('       ' + apart(a, c)); await close(pages);
  }
  ok(!errs.length, `page errors: ${errs.length} ${[...new Set(errs)].slice(0, 3).join(' | ')}`);
  await b.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
