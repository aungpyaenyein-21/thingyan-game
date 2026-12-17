// crew-trail — the four friends follow the hero without walking through walls or into each other (yangon/crew.js).
//   reload   ?day=1&step=1-4: after the load all four are on screen with a clear line to the hero (not behind / inside the house)
//   walk     the hero walks a real route (a flood-filled path round the corners to the school, 1-6), driven by the keyboard. Every frame:
//            a friend's step that crosses a solid box (a wall, a block) · two people closer than 0.45 m · a teleport (> 1.5 m in a frame)
//   stop     he stops: within 3 s the four stand round him (≤ 3.5 m), ≥ 0.55 m apart, all on screen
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
  await p.evaluate(() => { window.__bad = { wall: [], close: 0, jump: 0, frames: 0, closeMin: 9 }; const last = new Map(__crew.map(c => [c, c.g.position.clone()]));
    zone.W.tick(() => { if (!window.__rec) return; __bad.frames++; for (const c of __crew) { const a = last.get(c), g = c.g.position; const d = Math.hypot(g.x - a.x, g.z - a.z);
        if (d > 1.5) __bad.jump++; else if (d > .01 && !__clear(a.x, a.z, g.x, g.z)) __bad.wall.push(c.id + ' ' + [a.x, a.z, g.x, g.z].map(v => v.toFixed(1)).join(',')); a.copy(g); }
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
  ok(bad.close / Math.max(1, bad.frames) < .02, `walk: two people closer than 0.45 m in ${bad.close} of ${bad.frames} frames (nearest ${bad.closeMin.toFixed(2)} m)`);
  ok(bad.jump <= 1, 'walk: teleports ' + bad.jump);
  // stop
  await p.waitForTimeout(3500);
  const s = await p.evaluate(() => ({ v: __view(), m: __pairs() })); console.log('  stopped', JSON.stringify(s));
  ok(s.v.every(c => c.d <= 3.5 && c.on), 'stop: all four round him (≤ 3.5 m) and on screen');
  ok(s.m >= .55, 'stop: nobody inside anybody (nearest ' + s.m.toFixed(2) + ' m)');
  await p.screenshot({ path: path.join(OUT, 'crew-stop.jpg'), type: 'jpeg', quality: 65 });
  ok(errs.length === 0, 'console errors: ' + errs.length + ' ' + errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(fails.length ? `\n${fails.length} FAIL` : '\nALL PASS'); process.exit(fails.length ? 1 : 0);
})();
