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
  const view = p => p.evaluate(() => { const W = zone.W, o = W.orbit.state, c = W.cam.position, d = c.distanceTo(o.target); return { az: o.az, goal: o.azGoal, dist: d, elev: Math.asin((c.y - o.target.y) / d), x: c.x, y: c.y, z: c.z, user: o.user, moveAz: W.moveAz }; });
  const talkOn = async (p, max = 40) => { for (let i = 0; i < max && await p.evaluate(() => zone.hud.busy()); i++) { await p.evaluate(() => { const b = document.querySelector('#mlist button:not(:disabled)'); if (!document.getElementById('menu').hidden && b) b.click(); else zone.hud.action(); }); await step(p, 20); } await step(p, 300); };

  // ---------- the rooms (issue #104 · C3, C9): the whole floor and the hero in the picture at three window shapes; the tea shop's counter ----------
  if (want('rooms')) for (const [w, h] of SHAPES) {
    console.log(`rooms at ${w} × ${h}`); const p = await begin(w, h);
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

  ok(!errs.length, `no page errors${errs.length ? ': ' + [...new Set(errs)].slice(0, 5).join(' · ') : ''}`);
  await b.close(); console.log(fails ? `${fails} FAILED` : 'all ok'); process.exit(fails ? 1 : 0);
})();
