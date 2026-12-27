// the first minutes, played from the title without a scene jump (the huddle's camera focus of 1-2 used to stay on: ?step=1-3 never showed it), phone in landscape:
// 1-1 the goal says where to go · 1-3 the goal names the bowl, its marker is on the screen · the hero stays in the middle third however far he walks
// run: (repo root) python3 -m http.server 8806 &  NODE_PATH=$(npm root -g) node docs/first/check.cjs   (PORT=, OUT=folder for pictures)
const { chromium } = require('playwright'); const PORT = process.env.PORT || 8806, OUT = process.env.OUT, VP = { width: 844, height: 390 };
const errs = [], fails = [], ok = (c, m) => { console.log(c ? '  ok  ' : '  FAIL', m); if (!c) fails.push(m); };
(async () => {
  const b = await chromium.launch({ args: process.platform === 'darwin' ? ['--use-angle=metal'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const P = require('../day1m/play.cjs')({ b, URL: `http://localhost:${PORT}/yangon.html`, errs, log: () => {}, ok });
  const at = p => p.evaluate(() => { const T = zone.W.THREE, pr = v => { v.project(zone.W.cam); return [v.x, v.y]; }, h = zone.hero.g.position, L = zone.L.BENCH; return { h: [h.x, h.z], ndc: pr(h.clone().setY(.6)), bowl: pr(new T.Vector3(L.at.x, L.top, L.at.z)), goal: document.getElementById('gtext').textContent }; });
  const run = async (dx, dy, tag) => {
    const p = await P.open('new', { viewport: VP, touch: true, fast: true }); p.__touch = true; const t = Date.now(); let goal1 = null;
    while (Date.now() - t < 150000) {
      const s = await p.evaluate(() => ({ step: zone.S().step, playing: !!zone.story.playing, busy: zone.hud.busy(), paper: zone.list.isOpen, home: document.getElementById('ptext').textContent, h: zone.hero.g.position.x > 100 }));
      if (s.paper) { await p.waitForTimeout(400); await p.evaluate(() => zone.list.el.paper.querySelector('button.x').click()); continue; }
      if (s.step === '1-3' && !s.playing && !s.busy) break;
      if (s.step === '1-1' && !s.playing && !s.busy && s.h) { goal1 ??= (await at(p)).goal; await P.steer(p, await p.evaluate(() => { const d = zone.rooms.home.door; return [d.x, d.z]; }), { r: .5, max: 6000 }); await P.press(p); await p.waitForTimeout(500); continue; }
      await P.lines(p); await p.waitForTimeout(100);
    }
    await p.waitForTimeout(1200); const a = await at(p); if (OUT) await p.screenshot({ path: `${OUT}/1-3-${tag}.jpg`, type: 'jpeg', quality: 80 });
    ok(goal1?.includes('တံခါး') && a.goal.includes('ဖလား'), `${tag}: the goals name the door, then the bowl`);
    ok(a.bowl.every(v => Math.abs(v) < .9), `${tag}: the bowl is on the screen when you get control (${a.bowl.map(v => v.toFixed(2))})`);
    let worst = 0; await P.touchOn(p, dx * 45, dy * 45); for (let i = 0; i < 20; i++) { await p.waitForTimeout(200); worst = Math.max(worst, ...(await at(p)).ndc.map(Math.abs)); } await P.touchOn(p, null);
    const e = await at(p); ok(worst < .34 && Math.hypot(e.h[0] - a.h[0], e.h[1] - a.h[1]) > 6, `${tag}: walked ${Math.hypot(e.h[0] - a.h[0], e.h[1] - a.h[1]).toFixed(1)} m, never more than ${worst.toFixed(2)} from the middle (.33 = the middle third)`);
    if (tag === 'east') { await P.touchOn(p, null); await P.steer(p, a.bowlAt ?? await p.evaluate(() => [zone.L.BENCH.at.x, zone.L.BENCH.at.z + 1]), { r: .6, max: 9000 }); ok(await p.evaluate(() => document.getElementById('ptext').textContent) === 'ဖလား ယူ', 'at the bench: 「ဖလား ယူ」'); }
    await p.context().close();
  };
  await Promise.all([run(-1, 0, 'west'), run(1, 0, 'east'), run(0, 1, 'south')]); ok(!errs.length, 'console errors: ' + errs.length + ' ' + errs.slice(0, 2)); await b.close();
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
