// docs/camera/check.cjs — T35: the camera. A held direction keeps its way, free look, the map's cone, the rooms' fitted view (docs/plans/T35-camera.md).
// Frame-stepped on the frozen clock of docs/map/frozen.cjs (1/60 s a step), so the numbers mean the same on a Mac and in a cloud container.
//   python3 -m http.server 8935 --bind 127.0.0.1   ·   NODE_PATH=$(npm root -g) PORT=8935 node docs/camera/check.cjs     (ONLY=rooms,walk,turn,look,wheel,map · ANGLE=metal on a Mac · SHOTS=0: no pictures)
// The T2 check that used to be here (the pictures corner-*.jpg, sky-*.jpg … in this folder are its) is in git history.
const { chromium } = require('playwright'), path = require('path');
const { PORT = 8935, ANGLE } = process.env, ONLY = process.env.ONLY?.split(','), want = k => !ONLY || ONLY.includes(k), SHOTS = process.env.SHOTS !== '0', OUT = path.join(__dirname, '/');
let fails = 0; const ok = (c, m) => { if (!c) fails++; console.log(c ? '  ok  ' : '  FAIL', m); }, f2 = x => (+x).toFixed(2), deg = r => (r * 180 / Math.PI).toFixed(1) + '°';
const SHAPES = [[844, 390], [1280, 800], [1024, 768]], ROOMS = ['tea', 'clothes', 'barber', 'home'], Q = 'new&day=1&step=1-4&q=low';

(async () => {
  const b = await chromium.launch({ args: ANGLE === 'metal' ? ['--use-angle=metal'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), { open } = require('../map/frozen.cjs')(b), errs = [];
  const step = (p, n = 1) => p.evaluate(n => __f.step(n), n), close = async p => { errs.push(...p.errs); await p.context().close(); };
  const shot = async (p, name) => { if (!SHOTS) return; await p.evaluate(() => __f.blind(false)); await step(p, 2); await p.screenshot({ path: OUT + name + '.jpg', type: 'jpeg', quality: 78, timeout: 180000 }); await p.evaluate(() => __f.blind(true)); }; // (the game plays on without drawing, but for a picture)
  const begin = async (w = 844, h = 390, o = {}) => { const p = await open(PORT, Q, { viewport: { width: w, height: h }, ...o }); await p.evaluate(() => { zone.acts.arm?.(null); document.querySelector('#rot:not([hidden]) button')?.click(); __f.blind(true); }); await step(p, 30); return p; };
  // the camera as it stands: where, which way, how far; and where a point of the world is in the picture (−1 … 1)
  const view = p => p.evaluate(() => { const W = zone.W, o = W.orbit.state, c = W.cam.position, d = c.distanceTo(o.target); return { az: o.az, goal: o.azGoal, dist: d, elev: Math.asin((c.y - o.target.y) / d), x: c.x, y: c.y, z: c.z, user: o.user, moveAz: W.moveAz, tilt: W.orbit.tilt }; });
  const talkOn = async (p, max = 40) => { for (let i = 0; i < max && await p.evaluate(() => zone.hud.busy()); i++) { await p.evaluate(() => { const b = document.querySelector('#mlist button:not(:disabled)'); if (!document.getElementById('menu').hidden && b) b.click(); else zone.hud.action(); }); await step(p, 20); } await step(p, 300); };

  // ---------- the rooms (issue #104 · C3, C9): the whole floor and the hero in the picture at three window shapes; the tea shop's counter ----------
  if (want('rooms')) for (const [w, h] of SHAPES) {
    console.log(`rooms at ${w} × ${h}`); const p = await begin(w, h);
    await p.evaluate(() => { const o = zone.W.orbit; o.look(.3, .2); o.zoom(.8); }); await step(p, 90); // a view of his own before he goes in: 17° round, tilted up, zoomed in
    for (const n of ROOMS) {
      const out = await view(p);
      await p.evaluate(n => { zone.SPOTS.find(s => String(s.run).includes(`enter('${n}')`)).run(); }, n); await step(p, 50);
      const m = () => p.evaluate(() => { const W = zone.W, T = W.THREE, r = zone.rooms[zone.inside()], B = r.bounds, v = new T.Vector3(), at = (x, y, z) => { v.set(x, y, z).project(W.cam); return [v.x, v.y]; };
        const corners = []; for (const x of [B.x0, B.x1]) for (const z of [B.z0, B.z1]) for (const y of [0, 1.4]) corners.push(at(x, y, z));
        let seen = 0, all = 0; for (let i = 0; i <= 40; i++) for (let j = 0; j <= 40; j++) { const q = at(B.x0 + (B.x1 - B.x0) * i / 40, .05, B.z0 + (B.z1 - B.z0) * j / 40); all++; if (Math.abs(q[0]) < 1 && Math.abs(q[1]) < 1) seen++; }
        const h = W.player.g.position, o = W.orbit.state, c = W.cam.position, d = c.distanceTo(o.target);
        return { corners: Math.max(...corners.flat().map(Math.abs)), floor: seen / all, hero: [at(h.x, h.y, h.z), at(h.x, h.y + 1.4, h.z)], at: [h.x, h.z], dist: d, elev: Math.asin((c.y - o.target.y) / d), cam: [c.x, c.y, c.z], B,
          boss: r.bar ? { chest: at(r.boss.x, 1.0, r.boss.z)[1], head: at(r.boss.x, 1.5, r.boss.z)[1], top: at(r.boss.x, r.bar.top + .06, r.bar.z - .4)[1], back: r.bar.z - .4 - B.z0, front: Math.min(...r.tables.map(t => t.z - .325)) - (r.bar.z + .4) } : null }; });
      const a = await m(), inPic = q => Math.max(...q.hero.flat().map(Math.abs));
      ok(a.corners <= .9405, `${n}: from ${f2(a.dist)} m at ${f2(a.elev)}, the floor's corners (the ground and 1.4 m) within ±${f2(a.corners)} of the picture (≤ .94), ${(a.floor * 100).toFixed(1)} % of the floor in it`);
      ok(inPic(a) < .94, `${n}: on entering the hero is at ${a.hero[0].map(f2)} … ${a.hero[1].map(f2)} (within ±.94)`);
      if (n === 'tea') { ok(a.floor >= .95, `tea: ${(a.floor * 100).toFixed(1)} % of the floor in the picture (≥ 95 %)`);
        ok(a.boss.chest > a.boss.top, `tea: the owner's chest is above the counter's top in the picture (chest ${f2(a.boss.chest)}, head ${f2(a.boss.head)}, the counter's back edge ${f2(a.boss.top)})`);
        ok(a.boss.back >= .8 - 1e-6 && a.boss.front >= 1, `tea: ${f2(a.boss.back)} m between the wall and the counter's back (≥ .8), ${f2(a.boss.front)} m from its front to the first tables' solids (≥ 1.0)`); }
      if (SHOTS && (w === 844 || n === 'tea')) await shot(p, `room-${n}-${w}`);
      let worst = 0, where = ''; for (const [cx, cz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { // the four corners of the floor he can reach: put there, the room's edge and what stands in it push him back
        await p.evaluate(([cx, cz]) => { const B = zone.W.bounds, h = zone.hero.g.position; h.x = cx ? B.x1 - .3 : B.x0 + .3; h.z = cz ? B.z1 - .3 : B.z0 + .3; }, [cx, cz]); await p.keyboard.down(cx ? 'KeyD' : 'KeyA'); await p.keyboard.down(cz ? 'KeyS' : 'KeyW'); await step(p, 20); await p.keyboard.up(cx ? 'KeyD' : 'KeyA'); await p.keyboard.up(cz ? 'KeyS' : 'KeyW'); await step(p, 10);
        const c = await m(), e = inPic(c); if (e > worst) { worst = e; where = `at (${f2(c.at[0] - (c.B.x0 + c.B.x1) / 2)}, ${f2(c.at[1] - (c.B.z0 + c.B.z1) / 2)}) from the middle`; } }
      ok(worst < .94, `${n}: at the four corners he can reach the hero stays within ±${f2(worst)} of the picture (${where})`);
      if (n === 'tea') { // a talk inside (the order, the owner's line): the room's view is back after it
        await p.evaluate(() => { const s = zone.SPOTS.find(s => /order\(/.test(String(s.run))), q = s.at(), h = zone.hero.g.position; h.x = q.x; h.z = q.z; s.run(); }); await step(p, 20); const sat = await m(); // (sitting raises what the camera looks at by the seat's .12 m: the view to come back to is the one he has sitting)
        for (let i = 0; i < 3 && await p.evaluate(() => !document.getElementById('menu').hidden); i++) { await p.evaluate(() => document.querySelector('#mlist button:not(:disabled)').click()); await step(p, 20); }
        await step(p, 60); const said = await p.evaluate(() => zone.hud.talking()), shotOn = await p.evaluate(() => zone.W.orbit.talking), mid = await m(); await talkOn(p); const c = await m(), far = Math.hypot(c.cam[0] - sat.cam[0], c.cam[1] - sat.cam[1], c.cam[2] - sat.cam[2]);
        ok(said && far < .05, `tea: after the owner's line (a talk shot ${shotOn ? `from ${f2(mid.dist)} m` : 'was not taken'}) the room's view is back: the camera ${far.toFixed(3)} m from where it was (< .05)`); }
      await p.evaluate(() => { zone.SPOTS.find(s => s.label() === 'အပြင် ထွက်').run(); }); await step(p, 120);
      const back = await view(p); ok(await p.evaluate(() => !zone.inside()) && Math.abs(back.az - out.az) < .01 && Math.abs(back.elev - out.elev) < .01 && Math.abs(back.dist - out.dist) < .1, `${n}: out again, the view is the one he had: angle ${deg(back.az)} (${deg(out.az)}), tilt ${f2(back.elev)} (${f2(out.elev)}), ${f2(back.dist)} m (${f2(out.dist)})`);
    }
    await close(p);
  }

  // ---------- shared by the parts below ----------
  const put = (p, x, z, az = 0) => p.evaluate(([x, z, az]) => { const W = zone.W, h = zone.hero.g.position, o = W.orbit; h.set(x, W.ground(x, z), z); zone.hero.g.rotation.y = 0; o.face(az); o.state.az = o.state.azGoal; o.snap(h.clone().setY(h.y + .5)); }, [x, z, az]);
  // n frames, one line of numbers a frame: where he is, the angle on screen, the goal angle, the steering basis, the way he steers (the angle of W.steer, null = no input), hidden or not
  const run = (p, n) => p.evaluate(async n => { const W = zone.W, T = W.THREE, h = zone.hero.g.position, o = W.orbit.state, R = new T.Ray(), v = new T.Vector3(), hit = new T.Vector3(), log = [];
    const hid = () => { for (const y of [.25, 1.1]) { R.origin.set(h.x, h.y + y, h.z); v.copy(W.cam.position).sub(R.origin); const d = v.length(); R.direction.copy(v.divideScalar(d)); for (const c of W.occluders) if (!c.low && R.intersectBox(c.box, hit) && hit.distanceTo(R.origin) < d) return 1; } return 0; };
    await __f.step(n, () => { log.push([h.x, h.z, o.az, o.azGoal, W.moveAz, W.steer ? Math.atan2(W.steer.x, W.steer.z) : null, hid()]); }); return log; }, n);
  const openAt = p => p.evaluate(() => { const W = zone.W, T = W.THREE, h = zone.hero.g.position, R = new T.Ray(), v = new T.Vector3(), hit = new T.Vector3(), eye = new T.Vector3(), B = W.bounds; // a place from which no side is hidden (there Z / C do not step on past a hidden one, T27 D3)
        const hid = () => { for (const y of [.25, 1.1]) { R.origin.set(h.x, h.y + y, h.z); v.copy(eye).sub(R.origin); const d = v.length(); R.direction.copy(v.divideScalar(d)); for (const c of W.occluders) if (!c.low && R.intersectBox(c.box, hit) && hit.distanceTo(R.origin) < d) return true; } return false; };
        for (let x = B.x0 + 6; x < B.x1 - 6; x += 3) for (let z = B.z0 + 6; z < B.z1 - 6; z += 3) { const q = new T.Vector3(x, 0, z); W.collide(q); if (Math.hypot(q.x - x, q.z - z) > .01) continue; h.set(x, W.ground(x, z), z); W.orbit.snap(h.clone().setY(h.y + .5)); let clear = true; for (let k = 0; k < 8 && clear; k++) { W.orbit.eye(k * Math.PI / 4, eye); clear = !hid(); } if (clear) return [x, z]; } return null; });
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), heading = (L, i, j) => Math.atan2(L[j][0] - L[i][0], L[j][1] - L[i][1]), gone = (L, i = 0, j = L.length - 1) => { let d = 0; for (let k = i + 1; k <= j; k++) d += Math.hypot(L[k][0] - L[k - 1][0], L[k][1] - L[k - 1][1]); return d; };
  const turns = L => { let n = 0; for (let k = 1; k < L.length; k++) if (Math.abs(L[k][3] - L[k - 1][3]) > .01) n++; return n; }; // how often the goal angle changed
  const hold = async (p, key, n) => { await p.keyboard.down(key); const L = await run(p, n); await p.keyboard.up(key); return L; };

  // ---------- a held direction keeps its way (2.1, 2.2 · C1, C2, C9) ----------
  if (want('walk')) {
    console.log('a held direction'); const p = await begin();
    { await put(p, -30, -15); await step(p, 30); const L = await hold(p, 'KeyD', 720), h0 = heading(L, 6, 60); let drift = 0; for (let s = 1; s < 12; s++) drift = Math.max(drift, Math.abs(wrap(heading(L, s * 60, s * 60 + 59) - h0)));
      const m = gone(L), hid = L.filter(l => l[6]).length; ok(drift <= 3 * Math.PI / 180 && m / 12 >= 2.4 && turns(L) === 0, `N-street from (-30, -15), right held 12 s: ${f2(m)} m, ${f2(m / 12)} m/s (≥ 2.4), the way over the ground drifts ${deg(drift)} from its first second (≤ 3°), ${turns(L)} turns of the view by itself (0); hidden behind a building for ${f2(hid / 60)} s of it`); }
    { await step(p, 30); await put(p, 6, -30.2); await step(p, 30); const L = await hold(p, 'KeyA', 600), m = gone(L); ok(m >= 23 && turns(L) === 0, `the mango path from (6, -30.2), left held 10 s: ${f2(m)} m covered (≥ 23), ${turns(L)} turns of the view by itself (0), hidden for ${f2(L.filter(l => l[6]).length / 60)} s of it`); }
    { // standing behind a house: the view still swings (after 1 s hidden, no input for 1 s, no look of his own for 4 s)
      const at = await p.evaluate(async () => { const W = zone.W, h = zone.hero.g.position, o = W.orbit; for (const c of W.occluders) { if (c.low || c.box.max.y < 3) continue; const x = (c.box.min.x + c.box.max.x) / 2, z = c.box.min.z - 1.1, q = new W.THREE.Vector3(x, 0, z); W.collide(q); if (Math.hypot(q.x - x, q.z - z) > .01 || x < W.bounds.x0 + 4 || x > W.bounds.x1 - 4 || z < W.bounds.z0 + 4) continue;
        h.set(x, W.ground(x, z), z); o.state.az = o.state.azGoal = 0; o.snap(h.clone().setY(h.y + .5)); return [x, z]; } return null; });
      const L = await run(p, 150), i = L.findIndex((l, k) => k && Math.abs(l[3] - L[k - 1][3]) > .01), k = i < 0 ? 0 : Math.round((L[i][3] - L[i - 1][3]) / (Math.PI / 4));
      ok(at && L[0][6] === 1 && i > 0 && i <= 120 && L.at(-1)[6] === 0, `standing behind a house at (${at?.map(f2)}): hidden, and after ${f2(i / 60)} s (≤ 2) the view swings ${k} × 45°: then he is seen`);
      await shot(p, 'stand-swung'); }
    { // the first-time hint: on a new page, 20 s outdoors without a look
      const q = await begin(); await step(q, 1150); const before = await q.evaluate(() => document.getElementById('toast').hidden ? '' : document.getElementById('toast').textContent); await step(q, 80); const t = await q.evaluate(() => [document.getElementById('toast').hidden ? '' : document.getElementById('toast').textContent, zone.S().lookHint]);
      ok(!/လှည့်ကြည့်/.test(before) && /လှည့်ကြည့်ပါ/.test(t[0]) && t[1] === true, `the hint, once: nothing at 19.7 s, at 21 s 「${t[0]}」, kept in the save (${t[1]})`); await close(q); }
    await close(p);
  }

  // ---------- whose turn it is (C2, C5): the way goes with the player's turn, not with the game's ----------
  if (want('turn')) {
    console.log('whose turn'); const p = await begin(), way = l => l[5];
    const through = async (name, what, frames, wantEnd) => { // a key held; `what` turns the view; the way he steers before and after
      await step(p, 20); await put(p, -30, -15); await step(p, 30); await p.keyboard.down('KeyD'); const A = await run(p, 60); await p.evaluate(what); const B = await run(p, frames); await p.keyboard.up('KeyD');
      const a0 = A.at(-1)[2], bend = Math.max(...B.map(l => Math.abs(wrap(way(l) - way(A.at(-1)))))), away = Math.max(...B.map(l => Math.abs(l[2] - a0))), end = B.at(-1)[2] - a0, drift = Math.abs(wrap(heading(B, B.length - 31, B.length - 1) - heading(A, 20, 59)));
      ok(bend <= 3 * Math.PI / 180 && drift <= 3 * Math.PI / 180 && away > .6 && Math.abs(end - wantEnd) < .05, `right held, ${name}: the view goes ${deg(away)} round and ends ${deg(end)} from where it was, the way he steers bends ${deg(bend)} at most, his way over the ground ${deg(drift)} (≤ 3°)`); };
    await through('orbit.swing(2)', () => zone.W.orbit.swing(2), 120, Math.PI / 2);
    await through('a talk shot and its release (back to the side he had)', () => { const W = zone.W, h = zone.hero.g.position, V = W.THREE.Vector3; W.orbit.talkShot(new V(h.x, 1.1, h.z), new V(h.x + 1.5, 1.1, h.z + 1.2), 'two', {}); setTimeout(() => W.orbit.releaseTalk(), 900); }, 180, 0);
    await through('a scene\'s shot (focus with an angle) and release() (back to the side he had)', () => { const W = zone.W, h = zone.hero.g.position; W.orbit.focus(new W.THREE.Vector3(h.x + 3, 1, h.z), { dist: 8, az: 1.2, elev: .4, t: .5 }); setTimeout(() => W.orbit.release(), 1000); }, 210, 0);
    { // Z: the player's turn, to the next multiple of 45°; the way goes with it within .4 s
      const open = await openAt(p);
      await step(p, 20); await put(p, open[0], open[1], .3); await step(p, 30); await p.keyboard.press('KeyZ'); const g1 = (await run(p, 50)).at(-1)[3]; await p.keyboard.press('KeyC'); const g2 = (await run(p, 50)).at(-1)[3]; await p.keyboard.press('KeyC'); const g3 = (await run(p, 50)).at(-1)[3];
      ok(Math.abs(g1) < 1e-6 && Math.abs(g2 - Math.PI / 4) < 1e-6 && Math.abs(g3 - Math.PI / 2) < 1e-6, `standing in the open at (${open.map(f2)}), from an angle of 17.2°: Z goes to ${deg(g1)}, C to ${deg(g2)}, C again to ${deg(g3)} (the next multiple of 45° that way)`);
      await step(p, 20); await put(p, open[0], open[1], .3); await step(p, 30); await p.keyboard.down('KeyD'); const A = await run(p, 40); await p.keyboard.press('KeyZ'); const B = await run(p, 40); await p.keyboard.press('KeyC'); const C = await run(p, 40); await p.keyboard.up('KeyD');
      const t1 = wrap(way(B[23]) - way(A.at(-1))), d1 = B.at(-1)[3] - A.at(-1)[3], t2 = wrap(way(C[23]) - way(B.at(-1))), d2 = C.at(-1)[3] - B.at(-1)[3]; // (walking, a turn may step on past a side from which he would be hidden: the way goes as far as the view does)
      ok(Math.abs(t1 - d1) < 3 * Math.PI / 180 && Math.abs(t2 - d2) < 3 * Math.PI / 180 && Math.abs(d2) > .7, `right held, Z pressed: .4 s later the way has turned ${deg(t1)} of the view's ${deg(d1)}; C pressed: ${deg(t2)} of ${deg(d2)} (within 3°)`); }
    { // C5: a talk's side from any angle of the view. In the open, both sides equally clear, the nearer to the camera wins: as the view goes once round, the side changes twice and never flickers; asked twice, the same answer
      const open = await openAt(p); await step(p, 20); await put(p, open[0], open[1]); await step(p, 30);
      const sides = await p.evaluate(async () => { const W = zone.W, o = W.orbit, h = zone.hero.g.position, V = W.THREE.Vector3, S = new V(h.x + .8, 1.1, h.z + .3), L = new V(h.x - .7, 1.1, h.z - .2), out = [];
        for (let k = 0; k < 72; k++) { const a = k * Math.PI / 36 + .013; o.state.az = o.state.azGoal = a; o.snap(); const r1 = o.talkShot(S, L, 'two', { dry: true }), r2 = o.talkShot(S, L, 'two', { dry: true }); out.push([Math.sign(r1.side.x * 1 + r1.side.z * 2), Math.sign(r2.side.x * 1 + r2.side.z * 2), r1.pull0]); } o.state.az = o.state.azGoal = 0; o.snap(); return out; });
      let flips = 0; for (let k = 0; k < 72; k++) if (sides[k][0] !== sides[(k + 1) % 72][0]) flips++;
      ok(flips === 2 && sides.every(x => x[0] === x[1] && x[0] !== 0), `a talk's side asked at 72 angles of the view (every 5°, none a multiple of 45°): it changes ${flips} times round the circle (2), the same answer each time it is asked`); }
    { // a bot that holds keys and steers by W.moveAz (docs/day1m/play.cjs steer(), docs/t26/bot.cjs), the view swung by the game twice under way: it gets there about as fast as he runs
      await step(p, 20); await put(p, -30, -15); await step(p, 30); const goal = [-10, -15]; let held = [], n = 0, far = 0;
      for (; n < 300; n++) { const g = await p.evaluate(([x, z]) => { const h = zone.hero.g.position, az = zone.W.moveAz, dx = x - h.x, dz = z - h.z; return { d: Math.hypot(dx, dz), off: Math.abs(h.z + 15), f: -(dx * Math.sin(az) + dz * Math.cos(az)), rt: dx * Math.cos(az) - dz * Math.sin(az) }; }, goal); far = Math.max(far, g.off); if (g.d < .7) break;
        const ks = []; if (g.f > .25 * g.d) ks.push('ArrowUp'); if (g.f < -.25 * g.d) ks.push('ArrowDown'); if (g.rt > .25 * g.d) ks.push('ArrowRight'); if (g.rt < -.25 * g.d) ks.push('ArrowLeft');
        for (const k of held) if (!ks.includes(k)) await p.keyboard.up(k); for (const k of ks) if (!held.includes(k)) await p.keyboard.down(k); held = ks; if (n === 15 || n === 60) await p.evaluate(() => zone.W.orbit.swing(3)); await step(p, 4); }
      for (const k of held) await p.keyboard.up(k); const secs = n * 4 / 60;
      ok(n < 300 && secs < 20 / 2.6 * 1.25 && far < 1.2, `a bot steering by W.moveAz with the arrow keys, 20 m along N-street, the view swung 135° twice under way: there in ${f2(secs)} s (7.7 s at a jog; ≤ 9.6), never more than ${f2(far)} m off the line`); }
    { // the basis comes back to the angle on screen: a key added, or the hold let go
      await step(p, 20); await put(p, -30, -15); await step(p, 30); await p.keyboard.down('KeyD'); await run(p, 40); await p.evaluate(() => zone.W.orbit.swing(2)); const A = await run(p, 90), off = Math.abs(wrap(A.at(-1)[2] - A.at(-1)[4]));
      await p.keyboard.down('KeyW'); const B = await run(p, 20), left = Math.abs(wrap(B.at(-1)[2] - B.at(-1)[4])), jump = Math.max(...B.map((l, k) => k ? Math.abs(wrap(l[4] - B[k - 1][4])) : 0)); await p.keyboard.up('KeyW'); await p.keyboard.up('KeyD'); const C = await run(p, 12);
      ok(off > 1.4 && left < .02 && jump < .25, `after a swing the basis is ${deg(off)} from the angle on screen; one more direction key: ${deg(left)} after .33 s, ${deg(jump)} a frame at most (it eases, no jump)`);
      ok(Math.abs(wrap(C.at(-1)[2] - C.at(-1)[4])) < 1e-6, 'the keys let go for .2 s: the basis is the angle on screen'); }
    await close(p);
  }

  // ---------- free look by touch (2.3 · C4, C5, C7, C8) ----------
  const ptr = (p, type, id, x, y) => p.evaluate(([type, id, x, y]) => { (type === 'pointerdown' ? zone.W.renderer.domElement : window).dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true, isPrimary: true })); }, [type, id, x, y]);
  const drag = async (p, id, x0, y0, x1, y1, up = true, n = 10) => { await ptr(p, 'pointerdown', id, x0, y0); for (let i = 1; i <= n; i++) { await ptr(p, 'pointermove', id, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); await step(p, 1); } if (up) await ptr(p, 'pointerup', id, x1, y1); };
  const tap = async (p, x, y) => { await ptr(p, 'pointerdown', 7, x, y); await ptr(p, 'pointerup', 7, x + 2, y + 3); };
  if (want('look')) {
    console.log('free look by touch'); const p = await begin(), O = await openAt(p); await put(p, ...O); await step(p, 30); // (in the open: standing hidden, the view would swing by itself in the middle of a measurement)
    { const a = await view(p); await drag(p, 1, 600, 200, 700, 200); await step(p, 60); const b = await view(p); await step(p, 60); const c = await view(p);
      ok(Math.abs(Math.abs(b.az - a.az) - .6) <= .05 && Math.abs(c.az - b.az) < .002 && Math.abs(c.goal - b.goal) < 1e-9 && Math.abs(c.elev - a.elev) < .005, `a finger on the right half drawn 100 px sideways: the angle goes ${f2(b.az - a.az)} rad (.6 ± .05) and 1 s after it is let go it is where it was left (${f2(c.az - a.az)}; no snap: ${deg(c.goal)}); the tilt as it was`);
      ok(Math.abs(c.moveAz - c.az) < 1e-6, `  … and the steering basis went with it (${f2(c.moveAz)})`); }
    { const a = await view(p); await drag(p, 1, 600, 300, 600, 240); await step(p, 30); const b = await view(p); await drag(p, 1, 600, 380, 600, 20, true, 30); await step(p, 40); const hi = await view(p);
      await drag(p, 1, 600, 20, 600, 385, true, 30); await step(p, 40); const lo = await view(p); await drag(p, 1, 600, 300, 600, 255); await step(p, 40); const up = await view(p);
      ok(Math.abs(b.elev - a.elev - .24) < .02 && Math.abs(b.az - a.az) < .002, `60 px up: the view tilts ${f2(b.elev - a.elev)} rad up (.24), from ${f2(a.elev)} to ${f2(b.elev)}; the angle as it was`);
      ok(Math.abs(hi.elev - 1.2) < .01 && Math.abs(lo.elev - .30) < .01 && up.elev - lo.elev > .15, `it stops at its limits: 360 px up ${f2(hi.elev)} (1.2), 365 px down ${f2(lo.elev)} (.30), and 45 px up from there it tilts at once (${f2(up.elev)})`);
      const saved = await p.evaluate(() => [localStorage.getItem('thingyan.zoom'), localStorage.getItem('thingyan.zoom.tilt')]); ok(saved[1] !== null && Math.abs(+saved[1] - await p.evaluate(() => zone.W.orbit.tilt)) < .002, `the tilt is kept with the zoom (thingyan.zoom.tilt ${saved[1]})`); }
    { // a story's shot that names no height is seen as it was designed: the player's tilt eases out of it, and is back after
      await p.evaluate(() => zone.W.orbit.look(0, .3)); await step(p, 60); const a = await view(p); await p.evaluate(() => { const W = zone.W, h = zone.hero.g.position; W.orbit.focus(new W.THREE.Vector3(h.x, h.y + .5, h.z), { dist: W.orbit.state.dist, t: .3 }); }); await step(p, 90); const b = await view(p); await p.evaluate(() => zone.W.orbit.release()); await step(p, 120); const c = await view(p);
      ok(a.tilt > .25 && Math.abs(a.elev - b.elev - a.tilt) < .01 && Math.abs(c.elev - a.elev) < .01, `tilted ${f2(a.tilt)} rad up (${f2(a.elev)}): in a scene's shot from the same distance the height is the designed ${f2(b.elev)}, and ${f2(c.elev)} again after it`); }
    { const a = await view(p), h0 = await p.evaluate(() => zone.hero.g.position.x); await drag(p, 2, 200, 220, 300, 220, false); await step(p, 30); const b = await view(p), h1 = await p.evaluate(() => zone.hero.g.position.x); await ptr(p, 'pointerup', 2, 300, 220); await step(p, 20);
      ok(Math.abs(b.goal - a.goal) < 1e-9 && Math.abs(h1 - h0) > .5, `a finger on the left half drawn 100 px: the view does not turn (${f2(b.goal - a.goal)}), he walks (${f2(h1 - h0)} m)`); }
    { const a = await view(p); await drag(p, 1, 600, 200, 650, 200, false); await ptr(p, 'pointerdown', 3, 500, 120); await step(p, 40); const b = await view(p); await ptr(p, 'pointermove', 3, 470, 100); await step(p, 5); const z = await view(p); await ptr(p, 'pointerup', 3, 470, 100); await ptr(p, 'pointerup', 1, 650, 200); await step(p, 30); const c = await view(p);
      ok(Math.abs(b.goal - a.goal + .3) < .001 && Math.abs(c.goal - b.goal) < 1e-9 && z.user !== a.user, `a second finger in the middle of a turn: it is a pinch (zoom ${f2(a.user)} → ${f2(z.user)}), the view stays where the first finger had it (${f2(b.goal - a.goal)} rad, no snap)`); }
    { // the double tap: round behind his back in .3 s, and the way goes with it
      await p.evaluate(() => { zone.hero.g.rotation.y = 2.2; }); const a = await view(p); await tap(p, 620, 180); await step(p, 40); const one = await view(p); await p.waitForTimeout(450); await tap(p, 620, 180); await step(p, 40); const slow = await view(p);
      await p.waitForTimeout(450); await tap(p, 620, 180); await tap(p, 624, 186); await step(p, 18); const b = await view(p); await step(p, 30); const c = await view(p), behind = wrap(2.2 + Math.PI);
      ok(Math.abs(one.goal - a.goal) < 1e-9 && Math.abs(slow.goal - a.goal) < 1e-9, `one tap on the right half, and two taps .45 s apart: the view stays`);
      ok(Math.abs(wrap(b.az - behind)) < .06 && Math.abs(wrap(c.az - behind)) < .005 && Math.abs(wrap(c.moveAz - c.az)) < 1e-6, `two taps within .3 s: the view is behind his back (he faces ${deg(2.2)}; the camera stands at ${deg(wrap(c.az))}, ${deg(wrap(b.az - behind))} short after .3 s), the steering basis with it`); }
    { // a look of his own: no swing for 4 s after it, even standing hidden
      const at = await p.evaluate(() => { const W = zone.W, h = zone.hero.g.position, o = W.orbit; for (const c of W.occluders) { if (c.low || c.box.max.y < 3) continue; const x = (c.box.min.x + c.box.max.x) / 2, z = c.box.min.z - 1.1, q = new W.THREE.Vector3(x, 0, z); W.collide(q); if (Math.hypot(q.x - x, q.z - z) > .01 || x < W.bounds.x0 + 4 || x > W.bounds.x1 - 4 || z < W.bounds.z0 + 4) continue; h.set(x, W.ground(x, z), z); o.look(-o.state.azGoal, -9); o.state.az = o.state.azGoal; o.snap(h.clone().setY(h.y + .5)); return [x, z]; } });
      await drag(p, 1, 600, 200, 603, 212); const L = await run(p, 330), i = L.findIndex((l, k) => k && Math.abs(l[3] - L[k - 1][3]) > .01);
      ok(L[0][6] === 1 && i >= 228 && i <= 300, `standing hidden at (${at.map(f2)}) just after a look of his own: the view waits ${f2(i / 60)} s before it swings (4 s after the look)`); }
    if (SHOTS) { // pictures, on the main street: as far down and as far up as the view tilts, turned by a drag, and from behind his back after a double tap
      const M = await p.evaluate(() => zone.at.middle); await put(p, M[0], M[1]); await p.evaluate(() => { zone.hero.g.rotation.y = -Math.PI / 2; zone.W.orbit.look(0, -9); }); await step(p, 60); await shot(p, 'look-level');
      await p.evaluate(() => zone.W.orbit.look(0, 9)); await step(p, 60); await shot(p, 'look-above'); await p.evaluate(() => zone.W.orbit.look(0, -.45)); await drag(p, 1, 600, 200, 480, 200); await step(p, 60); await shot(p, 'look-turned');
      await p.waitForTimeout(450); await tap(p, 620, 180); await tap(p, 624, 186); await step(p, 60); await shot(p, 'look-behind'); }
    await close(p);
    { // a short tap moves a loose line on (C8), and two of them do not turn the view
      const q = await open(PORT, 'new&day=1&step=1-2&q=low', { viewport: { width: 844, height: 390 } }); await q.evaluate(() => { document.querySelector('#rot:not([hidden]) button')?.click(); __f.blind(true); }); let n = 0; while (n++ < 600 && !await q.evaluate(() => zone.W.looseTalk && !zone.hud.typing())) await step(q, 5);
      await ptr(q, 'pointerdown', 9, 700, 60); await q.waitForTimeout(400); await ptr(q, 'pointerup', 9, 700, 60); await step(q, 5); // (the page's first touch starts the sound, which takes most of a second: not a tap, and not what is measured)
      const line = () => q.evaluate(() => document.getElementById('dtext').textContent), a = await line(), v0 = await view(q); await tap(q, 600, 150); await step(q, 3); const b = await line(); await step(q, 40); await tap(q, 600, 150); await step(q, 2); await tap(q, 600, 150); await step(q, 30); const c = await line(), v1 = await view(q);
      ok(await q.evaluate(() => zone.W.looseTalk) !== undefined && a && b !== a && c !== b, `in a loose talk a 4 px tap on the right half moves the line on (「${a.slice(0, 14)}…」 → 「${b.slice(0, 14)}…」), two quick taps move it on too`);
      ok(await q.evaluate(() => zone.W.looks) === 0, `  … and they do not turn the view behind him (the player's looks: 0)`); await close(q); }
  }

  // ---------- trackpad and mouse (2.3 · C6) ----------
  if (want('wheel')) {
    console.log('trackpad and mouse'); const p = await begin(), O = await openAt(p); await put(p, ...O); await step(p, 30);
    const wheel = async (o, wait = 260) => { await p.waitForTimeout(wait); const stopped = await p.evaluate(o => { const e = new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaMode: 0, deltaX: 0, deltaY: 0, ...o }); zone.W.renderer.domElement.dispatchEvent(e); return e.defaultPrevented; }, o); await step(p, 60); return { ...await view(p), stopped }; };
    const a = await view(p), pinch = await wheel({ ctrlKey: true, deltaY: -30 }), turn = await wheel({ deltaX: 12 }), tilt = await wheel({ deltaY: 4.5 }), mouse = await wheel({ deltaY: 100 }), lines = await wheel({ deltaMode: 1, deltaY: -3 }), glide = await wheel({ deltaX: 3, deltaY: 1 }), same = await wheel({ deltaY: 100 }, 0);
    ok(pinch.stopped && Math.abs(pinch.user / a.user - Math.exp(-.3)) < .002 && Math.abs(pinch.goal - a.goal) < 1e-9, `ctrlKey with deltaY −30 (a trackpad pinch) zooms: ×${f2(pinch.user / a.user)} (e^−.3 = .74); the page's own zoom is stopped (${pinch.stopped})`);
    ok(Math.abs(turn.goal - pinch.goal - .072) < 1e-6 && turn.user === pinch.user && Math.abs(turn.moveAz - turn.az) < 1e-4, `deltaX 12 turns the view ${(turn.goal - pinch.goal).toFixed(3)} rad (.072), no zoom (×${f2(turn.user / pinch.user)}); the steering basis with it (${(turn.moveAz - turn.az).toExponential(1)} rad apart, a frame behind)`);
    ok(Math.abs(tilt.elev - turn.elev - .018) < .004 && tilt.user === turn.user && Math.abs(tilt.goal - turn.goal) < 1e-9, `deltaY 4.5 (two fingers, no deltaX) tilts ${(tilt.elev - turn.elev).toFixed(3)} rad (.018), no zoom`);
    ok(Math.abs(mouse.user / tilt.user - Math.exp(.12)) < .002 && Math.abs(mouse.goal - tilt.goal) < 1e-9 && mouse.tilt === tilt.tilt, `deltaY 100 with deltaMode 0 and deltaX 0 (a mouse wheel) zooms ×${f2(mouse.user / tilt.user)} (e^.12 = 1.13), no turn, no tilt of his own`);
    ok(Math.abs(lines.user / mouse.user - Math.exp(-99 * .0012)) < .002, `deltaMode 1 (lines), deltaY −3 zooms ×${f2(lines.user / mouse.user)}`);
    ok(same.user === glide.user && same.tilt > glide.tilt + .2, `a gesture stays one kind: deltaY 100 straight after a two-finger event (no pause) tilts (${f2(same.tilt - glide.tilt)} rad), it does not zoom`);
    { await p.mouse.move(600, 200); await p.mouse.down({ button: 'right' }); await p.mouse.move(650, 180, { steps: 5 }); await step(p, 30); await p.mouse.up({ button: 'right' }); await step(p, 20); const m = await view(p); ok(Math.abs(m.goal - same.goal + .3) < .01, `the right mouse button dragged 50 px turns ${f2(m.goal - same.goal)} rad (−.3) and stays`); }
    await close(p);
  }

  // ---------- the map: the pale cone is the way he faces, the arrow's angle (2.4) ----------
  if (want('map')) {
    console.log('the map'); const p = await begin(), O = await openAt(p); await put(p, ...O); await step(p, 30);
    await p.evaluate(() => { const c = document.getElementById('map'), g = c.getContext('2d'), arc = g.arc.bind(g), rot = g.rotate.bind(g); window.__map = {}; g.arc = (x, y, r, a, b, ...k) => { if (Math.abs(b - a - 1.1) < 1e-9) __map.cone = (a + b) / 2; return arc(x, y, r, a, b, ...k); }; g.rotate = a => { __map.arrow = a; return rot(a); }; });
    const read = () => p.evaluate(() => { const ry = zone.hero.g.rotation.y, c = __map.cone, a = __map.arrow; return { ry, az: zone.W.orbit.az, cone: [Math.cos(c), Math.sin(c)], arrow: [Math.sin(-a), Math.cos(-a)], face: [Math.sin(ry), Math.cos(ry)] }; }), off = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]);
    await step(p, 20); const a = await read(); await p.keyboard.press('KeyC'); await step(p, 40); await p.keyboard.press('KeyC'); await step(p, 40); const b = await read();
    await hold(p, 'KeyW', 50); await step(p, 20); const c = await read(); await shot(p, 'map-cone');
    ok(off(a.cone, a.arrow) < 1e-6 && off(a.cone, a.face) < 1e-6, `the cone points where the arrow does, the way he faces (${deg(a.ry)})`);
    ok(Math.abs(b.az - a.az - Math.PI / 2) < .02 && off(b.cone, a.cone) < 1e-6 && off(b.cone, b.arrow) < 1e-6, `the view turned twice (${deg(b.az - a.az)}): the cone has not moved, it is still the arrow's angle`);
    ok(Math.abs(wrap(c.ry - a.ry)) > .5 && off(c.cone, c.arrow) < 1e-6 && off(c.cone, c.face) < 1e-6, `he turns (now ${deg(c.ry)}): the cone turns with the arrow`);
    await close(p);
  }

  ok(!errs.length, `no page errors${errs.length ? ': ' + [...new Set(errs)].slice(0, 5).join(' · ') : ''}`);
  await b.close(); console.log(fails ? `${fails} FAILED` : 'all ok'); process.exit(fails ? 1 : 0);
})();
