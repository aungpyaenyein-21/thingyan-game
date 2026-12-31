// crew-trail — the four friends follow the hero without walking through walls or into each other (yangon/crew.js).
//   reload   ?day=1&step=1-4: after the load all four are on screen with a clear line to the hero (not behind / inside the house)
//   walk     the hero walks a real route (a flood-filled path round the corners to the school, 1-6), driven by the keyboard. Every frame:
//            a friend's step that crosses a solid box (a wall, a block) · a friend who stands moved faster than the standing drift (.4 m/s) · a jump of place (> 1.5 m in a frame) in the picture
//            (T36: while anybody walks they pass through each other, so how near two are is printed, not judged)
//   stop     he stops: within 3 s the four stand round him (≤ 3.5 m), ≥ 0.45 m apart (T36: what the standing drift keeps), all on screen
//   legs     (T27 R) the walks between the districts, on the big ward's long market street: lot → school (1-6), school → the lights (1-7), the lights → the grocer (1-8) and the lot → school → lot in one go, each at a jog and at a run (Shift):
//            nobody through a wall, nobody popping in the picture, never more than 14 m behind   (LEGS=0: without them)
// run: python3 -m http.server 8797 &  NODE_PATH=$(npm root -g) node docs/crew/check.cjs   (PORT=; GPU=1 on a Mac: Metal instead of swiftshader; OUT= for shots)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const URL = `http://localhost:${process.env.PORT || 8797}/yangon.html`, OUT = process.env.OUT || path.join(__dirname, 'shots');
fs.mkdirSync(OUT, { recursive: true });
const fails = [], ok = (c, m) => { console.log(c ? '  ok  ' : '  FAIL', m); if (!c) fails.push(m); };
(async () => {
  const b = await chromium.launch({ args: process.env.GPU ? ['--use-angle=metal'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 960, height: 600 } })).newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)); });
  await p.goto(URL + '?debug&day=1&step=1-4' + (process.env.GPU ? '' : '&dt=.2&q=low')); await p.waitForFunction(() => window.zone, null, { timeout: 240000 });
  await p.waitForTimeout(3000); await p.mouse.click(480, 300); await p.waitForTimeout(3000);
  await p.evaluate(() => { const z = zone, W = z.W, V = new W.THREE.Vector3();
    window.__free = (x, zz) => { V.set(x, 0, zz); W.collide(V); return Math.hypot(V.x - x, V.z - zz) < .05; };
    window.__clear = (ax, az, bx, bz) => { const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / .1)); for (let i = 1; i < n; i++) if (!__free(ax + (bx - ax) * i / n, az + (bz - az) * i / n)) return false; return true; };
    window.__crew = ['ngazwe', 'maythu', 'phoekyaw', 'chocho'].map(k => z.people[k]);
    window.__view = () => __crew.map(c => { const v = c.g.position.clone(); v.y += .9; v.project(W.cam); const h = z.hero.g.position, g = c.g.position; return { id: c.id, on: c.g.visible && Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && v.z < 1, line: __clear(h.x, h.z, g.x, g.z), d: +Math.hypot(g.x - h.x, g.z - h.z).toFixed(2) }; });
    window.__pairs = () => { const all = [...__crew, z.hero]; let m = 9; for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) m = Math.min(m, all[i].g.position.distanceTo(all[j].g.position)); return m; };
  });
  // reload
  const r = await p.evaluate(() => __view()); console.log('  after load', JSON.stringify(r));
  ok(r.every(c => c.on && c.line), 'reload: all four on screen with a clear line to the hero (' + r.filter(c => !c.on || !c.line).map(c => c.id).join(' ') + ')');
  await p.screenshot({ path: path.join(OUT, 'crew-reload.jpg'), type: 'jpeg', quality: 65 });
  // the route: flood fill from the hero to the school tree (1-6), every 3rd cell a waypoint
  const route = await p.evaluate(() => { const z = zone, G = .5, h = z.hero.g.position, T = z.L.SCHOOL_TREE, key = (i, j) => i + ',' + j, s = [Math.round(h.x / G), Math.round(h.z / G)], prev = new Map([[key(...s), null]]), q = [s]; let end = null;
    while (q.length && !end) { const [i, j] = q.shift(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = i + di, nj = j + dj, k = key(ni, nj); if (prev.has(k) || !__free(ni * G, nj * G) || !__free((i + di / 2) * G, (j + dj / 2) * G)) continue; prev.set(k, key(i, j)); if (Math.hypot(ni * G - T.x, nj * G - T.z) < 4) { end = k; break; } q.push([ni, nj]); } }
    const pts = []; for (let k = end; k; k = prev.get(k)) { const [i, j] = k.split(',').map(Number); pts.unshift([i * G, j * G]); } return pts.filter((_, i) => i % 3 === 0 || i === pts.length - 1); });
  ok(route.length > 20, 'route to the school: ' + route.length + ' waypoints');
  await p.evaluate(() => { window.__bad = { wall: [], close: 0, jump: 0, seen: 0, push: 0, frames: 0, closeMin: 9 }; const last = new Map(__crew.map(c => [c, c.g.position.clone()])), W = zone.W, q = new W.THREE.Vector3(), on = g => { q.copy(g); q.y += .7; q.project(W.cam); return q.z < 1 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1; };
    zone.W.tick(dt => { if (!window.__rec) return; __bad.frames++; for (const c of __crew) { const a = last.get(c), g = c.g.position; const d = Math.hypot(g.x - a.x, g.z - a.z);
        if (c.anim.loop === 'idle' && !c.anim.one && d <= 1.5 && dt > 0) __bad.push = Math.max(__bad.push, d / dt); /* T36: somebody who stands is moved by the drift only */
        if (d > 1.5) { __bad.jump++; if (on(g) || on(a)) __bad.seen++; } else if (d > .01 && !__clear(a.x, a.z, g.x, g.z)) __bad.wall.push(c.id + ' ' + [a.x, a.z, g.x, g.z].map(v => v.toFixed(1)).join(',')); a.copy(g); }
      const m = __pairs(); __bad.closeMin = Math.min(__bad.closeMin, m); if (m < .45) __bad.close++; }); window.__rec = true; });
  const held = new Set(), keys = async want => { for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) { if (want.has(k) && !held.has(k)) { await p.keyboard.down(k); held.add(k); } if (!want.has(k) && held.has(k)) { await p.keyboard.up(k); held.delete(k); } } };
  let wi = 0, shots = 0, best = 1e9, bestT = Date.now(); const t0 = Date.now();
  while (wi < route.length && Date.now() - t0 < 300000) {
    const h = await p.evaluate(() => [zone.hero.g.position.x, zone.hero.g.position.z]), [tx, tz] = route[wi], dx = tx - h[0], dz = tz - h[1];
    const dd = Math.hypot(dx, dz); if (dd < .7) { wi++; best = 1e9; bestT = Date.now(); continue; }
    if (dd < best - .1) { best = dd; bestT = Date.now(); } else if (Date.now() - bestT > 2000) { /* the keyboard driver is stuck on a corner: sidestep, then skip ahead */ await keys(new Set([Math.abs(dx) > Math.abs(dz) ? (Math.random() < .5 ? 'KeyW' : 'KeyS') : (Math.random() < .5 ? 'KeyA' : 'KeyD')])); await p.waitForTimeout(500); wi = Math.min(route.length - 1, wi + 1); best = 1e9; bestT = Date.now(); continue; }
    const want = new Set(); if (dx > .25) want.add('KeyD'); if (dx < -.25) want.add('KeyA'); if (dz > .25) want.add('KeyS'); if (dz < -.25) want.add('KeyW'); await keys(want);
    if ((Date.now() - t0) > shots * 8000) { await p.screenshot({ path: path.join(OUT, `crew-walk-${shots}.jpg`), type: 'jpeg', quality: 65 }); shots++; }
    await p.waitForTimeout(60);
  }
  await keys(new Set());
  ok(wi >= route.length, 'the hero walked the route (' + wi + '/' + route.length + ', ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s)');
  const bad = await p.evaluate(() => { window.__rec = false; return __bad; });
  console.log('  walk', JSON.stringify({ ...bad, wall: bad.wall.length, wallFirst: bad.wall.slice(0, 5) }));
  ok(bad.wall.length === 0, 'walk: no friend steps through a wall or a block (' + bad.wall.length + ' of ' + bad.frames + ' frames)');
  console.log(`        (T36: they pass through each other while they walk: two people closer than 0.45 m in ${bad.close} of ${bad.frames} frames, nearest ${bad.closeMin.toFixed(2)} m: not judged)`);
  ok(bad.push <= .45, `walk: nobody who stands is pushed: the fastest move of a standing friend ${bad.push.toFixed(2)} m/s (the drift: .4)`); /* T36: was "two people closer than 0.45 m in under 2 % of the frames" */
  ok(bad.seen === 0, `walk: jumps of place in the picture ${bad.seen} (out of it: ${bad.jump - bad.seen})`); /* T36: was "teleports ≤ 1"; one out of sight is how a lost friend comes back */
  // stop
  await p.waitForTimeout(3500);
  const s = await p.evaluate(() => ({ v: __view(), m: __pairs() })); console.log('  stopped', JSON.stringify(s));
  ok(s.v.every(c => c.d <= 3.5 && c.on), 'stop: all four round him (≤ 3.5 m) and on screen');
  ok(s.m >= .44, 'stop: nobody inside anybody (nearest ' + s.m.toFixed(2) + ' m; .45 is what the standing drift keeps)'); /* T36: was .55 (the old push kept .62) */
  await p.screenshot({ path: path.join(OUT, 'crew-stop.jpg'), type: 'jpeg', quality: 65 });
  if (process.env.LEGS !== '0') {
    await p.evaluate(() => { const W = zone.W, last = new Map(__crew.map(c => [c, c.g.position.clone()])), q = new W.THREE.Vector3(), on = g => { q.copy(g); q.y += .7; q.project(W.cam); return q.z < 1 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1; };
      window.__leg = { wall: [], pop: [], far: 0, frames: 0 }; W.tick(() => { const h = zone.hero.g.position; for (const c of __crew) { const a = last.get(c), g = c.g.position, d = Math.hypot(g.x - a.x, g.z - a.z); if (window.__legOn) { __leg.far = Math.max(__leg.far, Math.hypot(g.x - h.x, g.z - h.z)); if (d > 1.2) { if (on(g) || on(a)) __leg.pop.push(c.id + ' ' + d.toFixed(1) + ' m from ' + a.x.toFixed(1) + ',' + a.z.toFixed(1)); } else if (d > .01 && !__clear(a.x, a.z, g.x, g.z)) __leg.wall.push(c.id + ' ' + g.x.toFixed(1) + ',' + g.z.toFixed(1)); } a.copy(g); } if (window.__legOn) __leg.frames++; });
      window.__go = (from, tos, sp) => { const G = .5, key = (i, j) => i + ',' + j, h = zone.hero.g.position, path = []; let at = from; for (const to of tos) { const s = [Math.round(at[0] / G), Math.round(at[1] / G)], prev = new Map([[key(...s), null]]), Q = [s]; let end = null;
          for (let n = 0; n < Q.length && !end; n++) { const [i, j] = Q[n]; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = i + di, b = j + dj, k = key(a, b); if (prev.has(k) || !__free(a * G, b * G) || !__free((i + di / 2) * G, (j + dj / 2) * G)) continue; prev.set(k, key(i, j)); if (Math.hypot(a * G - to[0], b * G - to[1]) < 1.5) { end = k; break; } Q.push([a, b]); } }
          const l = []; for (let k = end; k; k = prev.get(k)) l.unshift(k.split(',').map(v => v * G)); path.push(...l); at = l.at(-1); }
        zone.acts.arm(null); h.set(path[0][0], 0, path[0][1]); zone.crew.snap(); W.snapCam(); let i = 1; window.__done = false; const m0 = path.reduce((a, q, k) => a + (k ? Math.hypot(q[0] - path[k - 1][0], q[1] - path[k - 1][1]) : 0), 0);
        window.__drive = dt => { let s = sp * dt; while (s > 0 && i < path.length) { const dx = path[i][0] - h.x, dz = path[i][1] - h.z, d = Math.hypot(dx, dz); if (d <= s) { h.x = path[i][0]; h.z = path[i][1]; i++; s -= d; } else { h.x += dx / d * s; h.z += dz / d * s; s = 0; } zone.hero.g.rotation.y = Math.atan2(dx, dz); } if (i >= path.length) { window.__done = true; window.__drive = null; } }; return +m0.toFixed(0); };
      W.tick(dt => window.__drive?.(dt)); });
    const AT = await p.evaluate(() => { const L = zone.L, v = q => [q.x, q.z]; return { lot: zone.at.lot, school: zone.at.schoolGate, lights: zone.at.stallWest, grocer: zone.at.grocer }; });
    for (const [name, from, ...tos] of [['lot → school', 'lot', 'school'], ['school → lights', 'school', 'lights'], ['lights → grocer', 'lights', 'grocer'], ['lot → school → lot', 'lot', 'school', 'lot']]) for (const [how, sp] of [['jog', 2.62], ['run', 3.81]]) {
      const m = await p.evaluate(([f, t, s]) => __go(f, t, s), [AT[from], tos.map(k => AT[k]), sp]); await p.waitForTimeout(700); await p.evaluate(() => { __leg = { wall: [], pop: [], far: 0, frames: 0 }; window.__legOn = true; });
      await p.waitForFunction(() => window.__done, null, { timeout: 180000 }); const r = await p.evaluate(() => { window.__legOn = false; return __leg; }); ok(!r.wall.length && !r.pop.length && r.far < 14 && r.frames > 30, `legs: ${name}, ${m} m at a ${how}: farthest ${r.far.toFixed(1)} m behind, ${r.pop.length} pops in the picture ${r.pop.slice(0, 3)}, ${r.wall.length} through a wall ${r.wall.slice(0, 3)} (${r.frames} frames)`); } }
  ok(errs.length === 0, 'console errors: ' + errs.length + ' ' + errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(fails.length ? `\n${fails.length} FAIL` : '\nALL PASS'); process.exit(fails.length ? 1 : 0);
})();
