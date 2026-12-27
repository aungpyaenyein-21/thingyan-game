// T24 matrix + fade check. At 20 moments (1-8 talked through, its talk cuts, by docs/day1m/play.cjs; 1-4 with the market and its
// roofs fading, the tea shop and the lane, people walking on and off screen; 1-11 at night), right after a scene render: every visible object
// in the scene (on-screen bodies included, whole) has the matrixWorld a full recompute from the scene down gives
// (§4: off-screen bodies skip their update, on-screen ones must not be stale), and no fading material is see-through at
// opacity 1 or opaque below it (§5). Materials see-through by nature (their source was) are left out.
//   NODE_PATH=$(npm root -g) PORT=8852 node docs/perf/matrix.cjs
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8852, PLAN = [['1-8', 'talk', 4], ['1-4', [4.0, 21.6], 3], ['1-4', [6.0, 16.5], 3], ['1-4', [10.4, 33.0], 3], ['1-4', [1.5, 6], 3], ['1-11', 'night', 4]];
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=metal'] }), errs = []; let p = null, step = null, fail = 0, k = 0;
  const P = require('../day1m/play.cjs')({ b, URL: `http://127.0.0.1:${PORT}/yangon.html`, errs, log: () => {}, ok: () => {} });
  for (const [st, at, n] of PLAN) {
    if (st !== step) { step = st; if (p) await p.close(); p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
      if (at === 'talk') { await p.close(); p = await P.open('new&day=1&step=1-8', { viewport: { width: 1280, height: 800 }, fast: false }); await p.evaluate(() => { zone.hero.g.position.set(13.6, 0, 7.5); zone.crew.snap?.(); zone.W.snapCam?.(); }); }
      else { p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 160)));
        await p.goto(`http://127.0.0.1:${PORT}/yangon.html?new&day=1&step=${st}&q=high&debug`); await p.waitForFunction(() => window.zone?.W, null, { timeout: 120000 }); await p.waitForTimeout(6000); }
      await p.evaluate(() => {
        const W = zone.W, T = W.THREE, R = W.renderer, render = R.render.bind(R), M = new T.Matrix4(), out = window.__mx = [];
        const fresh = o => { const m = o.matrixAutoUpdate ? M.clone().compose(o.position, o.quaternion, o.scale) : o.matrix.clone(); return o.parent ? fresh(o.parent).multiply(m) : m; };
        R.render = (s, c) => { render(s, c); if (s !== W.scene || !window.__ask) return; window.__ask = false;
          let worst = 0, n = 0, bodies = W.chars.filter(c => c.on && c.g.visible).length, at = '';
          W.scene.traverseVisible(o => { if (o === W.scene) return; const e = fresh(o).elements, a = o.matrixWorld.elements; n++; for (let i = 0; i < 16; i++) { const d = Math.abs(e[i] - a[i]); if (d > worst) { worst = d; at = o.name || o.type; } } });
          const mats = new Set(); for (const o of W.occluders) for (const m of o.mats) mats.add(m); for (const m of zone.L.roofFade ?? []) mats.add(m);
          let bad = [], fading = 0; for (const m of mats) { if (m.userData.base?.transparent) continue; if (m.opacity < 1) fading++;
            if (m.transparent !== (m.opacity < 1)) bad.push(`${m.type} op ${m.opacity.toFixed(2)} transparent ${m.transparent}`); }
          out.push({ worst, at, n, bodies, mats: mats.size, fading, bad: bad.slice(0, 3), nbad: bad.length, talk: !!zone.hud.talking() }); };
      });
    }
    if (at === 'talk') { let got = 0; p.__onLine = async () => { if (got >= n) return; await p.evaluate(() => window.__ask = true); await p.waitForFunction(() => !window.__ask); got++; };
      for (let j = 0; j < 900 && got < n; j++) { if (!await P.lines(p) && !await p.evaluate(() => zone.acts.running)) await P.steer(p, P.SPOT, { r: 1.5, max: 800, stop: () => p.evaluate(() => !!zone.acts.running) }); await p.waitForTimeout(90); }
      for (const r of await p.evaluate(() => window.__mx)) { const ok = r.worst < 1e-4 && !r.nbad; if (!ok) fail++; k++;
        console.log(`${ok ? 'ok  ' : 'FAIL'} ${String(k).padStart(2)} ${st} a line up${r.talk ? ' (talking)' : ''} · ${r.n} visible objects, ${r.bodies} bodies on, worst ${r.worst.toExponential(1)}${r.worst >= 1e-4 ? ' at ' + r.at : ''} · ${r.mats} fading materials, ${r.fading} below 1${r.nbad ? ' · WRONG ' + r.nbad + ': ' + r.bad.join('; ') : ''}`); }
      if (got < n) { fail++; console.log(`FAIL 1-8: only ${got} lines came`); } continue; }
    for (let i = 0; i < n; i++) {
      if (i === 0 && Array.isArray(at)) await p.evaluate(([x, z]) => { const W = zone.W; W.player.g.position.set(x, W.ground(x, z), z); W.snapCam(); }, at);
      await p.waitForTimeout(i === 0 && Array.isArray(at) ? 200 : 700); await p.evaluate(() => window.__ask = true); await p.waitForFunction(() => !window.__ask);
      const r = await p.evaluate(() => window.__mx.at(-1)), ok = r.worst < 1e-4 && !r.nbad; if (!ok) fail++; k++;
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${String(k).padStart(2)} ${st} ${Array.isArray(at) ? at.join(',') : at} · ${r.n} visible objects, ${r.bodies} bodies on, worst ${r.worst.toExponential(1)}${r.worst >= 1e-4 ? ' at ' + r.at : ''} · ${r.mats} fading materials, ${r.fading} below 1${r.nbad ? ' · WRONG ' + r.nbad + ': ' + r.bad.join('; ') : ''}`);
    }
  }
  console.log(errs.length ? 'page errors: ' + errs.slice(0, 3).join(' | ') : 'no page errors'); console.log(fail ? `${fail} FAILED` : 'ALL PASS'); await b.close();
})();
