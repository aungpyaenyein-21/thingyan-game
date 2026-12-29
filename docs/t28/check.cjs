// docs/t28/check.cjs — T28: PORT=8861 [ONLY=carry,corner,arrow,seen] node docs/t28/check.cjs   (a phone held sideways, a player who does not know the way: the stick straight at the goal)
const { chromium } = require('playwright'); const PORT = process.env.PORT || 8000, ONLY = (process.env.ONLY || 'carry,corner,arrow,seen').split(','), OUT = process.env.OUT;
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=' + (process.env.ANGLE || 'metal')] }), errs = []; let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
  const bot = require('../t26/bot.cjs')({ b, URL: `http://localhost:${PORT}/yangon.html`, errs });
  const at = p => p.evaluate(() => [zone.hero.g.position.x, zone.hero.g.position.z]);
  // straight at (x, z) with the stick, never steering round anything → seconds, or null when it takes over max s
  async function straight(p, x, z, { r = 1.1, max = 14, run = false } = {}) { const t0 = await p.evaluate(() => zone.W.time()); for (;;) { const d = await bot.push(p, x, z, run), t = await p.evaluate(() => zone.W.time()) - t0; if (d < r) { await bot.stop(p); return +t.toFixed(1); } if (t > max) { await bot.stop(p); return null; } await p.waitForTimeout(40); } }
  const shot = async (p, n) => { if (OUT) await p.screenshot({ path: `${OUT}/${n}.jpg`, quality: 80, type: 'jpeg' }); };
  const roam = async () => { // 1-5 played on fast to the carry: nothing starts by itself there, you walk as you like
    const p = await bot.open('new&day=1&step=1-5'); await p.evaluate(() => { zone.fast = true; }); const w = setInterval(() => p.evaluate(() => zone.mission?.win?.()).catch(() => {}), 500);
    const got = await bot.drive(p, s => s.goal === 'ကွက်လပ်ဆီ သယ်' && !s.busy && !s.frozen, { max: 50000, read: 0 }); clearInterval(w); ok(got, 'the carry reached'); await p.waitForTimeout(500);
    await p.evaluate(async () => { const n = performance.getEntriesByType('resource').map(e => e.name).find(n => n.includes('/pair.js')); window.__pair = (await import(n)).pair; zone.crew.follow(false); zone.fast = false; });
    return p;
  };
  if (ONLY.includes('carry')) { // the amplifier, two abreast, from U Ba Tin's awning to the lot; also from beside the cart and the sign
    const p = await roam();
    for (const [n, x, z] of [['awning', -5.3, -2], ['west of the cart', -3.3, -.8], ['south-west', -4, 1.6], ['between cart and sign', -1.7, .1], ['north', -2, -3.2]]) {
      await p.evaluate(([x, z]) => { const { hero, people, L, W } = zone; window.__P?.end(); hero.g.position.set(x, 0, z); hero.g.rotation.y = Math.PI / 2; people.phoekyaw.g.position.set(x, 0, z + .9); W.collide(people.phoekyaw.g.position); L.AMP.solid.x0 = L.AMP.solid.x1 = 1e9; window.__P = __pair(W, hero, people.phoekyaw, L.AMP.g, { side: 'R', gap: .9, y: .3 }); W.snapCam(); window.__in = 0; window.__far = 0;
        if (!window.__w) { window.__w = 1; const v = new W.THREE.Vector3(); W.tick(() => { const q = people.phoekyaw.g.position; v.set(q.x, 0, q.z); W.collide(v); if (Math.hypot(v.x - q.x, v.z - q.z) > .05) __in++; __far = Math.max(__far, Math.hypot(q.x - hero.g.position.x, q.z - hero.g.position.z)); }); } }, [x, z]);
      await p.waitForTimeout(150); const s = await straight(p, 2.2, -.4), q = await p.evaluate(() => [__in, +__far.toFixed(2)]); ok(s !== null, `carry from ${n}: ${s ?? 'STUCK at ' + (await at(p)).map(v => v.toFixed(1))} s`); ok(q[0] < 3 && q[1] < 1.5, `  the partner never in a wall (${q[0]} frames), never over 1.5 m away (${q[1]})`); await shot(p, 'carry-' + n.split(' ')[0]);
    }
    await p.context().close();
  }
  if (ONLY.includes('corner')) { // alone, straight at a goal on the far side of the cart, the sign, a pole's block; and a long wall still stops you
    const p = await roam(); await p.evaluate(() => { const { hero, people, L, W } = zone; __pair(W, hero, people.phoekyaw, L.AMP.g).end(); W.gait = null; W.handsFull = false; people.phoekyaw.paired = true; zone.hero.g.position.set(-5, 0, -3); });
    for (const [n, x, z, gx, gz] of [['the cart, from the west', -3.6, -1, 1.2, -1], ['the cart, from the north', -2, -3, -2, 2.4], ['the sign, from the south', -.6, 2.6, -.6, -2], ['the cart to the sign', -3.4, -1.6, 1, 1.4]]) {
      await p.evaluate(([x, z]) => { zone.hero.g.position.set(x, 0, z); zone.W.snapCam(); }, [x, z]); await p.waitForTimeout(150); const s = await straight(p, gx, gz, { r: .8, max: 9 }); ok(s !== null, `round ${n}: ${s ?? 'STUCK at ' + (await at(p)).map(v => v.toFixed(1))} s`); }
    await p.evaluate(() => { zone.hero.g.position.set(22, 0, 7); zone.W.snapCam(); }); await p.waitForTimeout(150); await straight(p, 22, 14, { max: 3 }); const q = await at(p); ok(Math.abs(q[0] - 22) < .5 && q[1] < 9, `a long wall still stops you (${q.map(v => v.toFixed(1))})`);
    await p.context().close();
  }
  if (ONLY.includes('arrow') || ONLY.includes('seen')) {
    const p = await bot.open('new&day=1&step=1-4'); await p.evaluate(() => { zone.fast = true; }); await bot.drive(p, s => !s.frozen && !s.busy && !s.paper && s.goal, { max: 30000, read: 0 }); await p.evaluate(() => { zone.fast = false; });
    const look = () => p.evaluate(() => { const e = document.getElementById('edge'), W = zone.W, v = new W.THREE.Vector3(), g = zone.goals(), on = g.some(q => { v.set(q.x, (q.y || 0) + 1.2, q.z).project(W.cam); return v.z < 1 && Math.abs(v.x) < .92 && Math.abs(v.y) < .88; }), r = e.getBoundingClientRect(), hp = zone.hero.g.position, a = v.copy(hp).project(W.cam).y, b = v.copy(hp).setY(hp.y + 1.2).project(W.cam).y; return { g: g.length, on, shown: !e.hidden, x: r.x + r.width / 2, y: r.y + r.height / 2, tall: (b - a) / 2 * innerHeight, dist: W.cam.position.distanceTo(hp) }; });
    for (const [n, x, z] of [['the west lane', -4, 0], ['the east end of the road', 33, 7.5], ['the south end', 14, 28], ['the school', 20, 25], ['the grocer', 13.6, 6.4]]) for (const k of [0, 2, 4, 6]) {
      await p.evaluate(([x, z, k]) => { const { W } = zone, h = zone.hero.g.position; h.set(x, 0, z); W.collide(h); W.orbit.face(k * Math.PI / 4); W.snapCam(); }, [x, z, k]); await p.waitForTimeout(700); const r = await look();
      if (ONLY.includes('arrow')) { if (r.g) ok(r.shown !== r.on, `${n}, view ${k}: ${r.on ? 'a goal in the picture, no arrow' : 'no goal in the picture, arrow ' + r.shown}`); if (r.shown) ok(r.x > 120 && r.x < 700 && r.y > 60 && r.y < 330, `  the arrow clear of the edges (${r.x | 0}, ${r.y | 0})`); }
      if (ONLY.includes('seen')) { if (k === 0) ok(r.tall > 45, `${n}: the hero ${r.tall | 0} px tall, camera ${r.dist.toFixed(1)} m`); await shot(p, `seen-${x}-${k}`); }
    }
    await p.context().close();
  }
  console.log(errs.length ? 'ERRORS ' + [...new Set(errs)].join(' | ') : 'no page errors'); await b.close(); process.exit(bad || errs.length ? 1 : 0);
})();
