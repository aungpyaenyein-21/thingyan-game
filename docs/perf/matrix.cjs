// T24 matrix + fade check. At 20 moments (the lane at 1-4, people walking; the market, its roofs fading; the tea shop), right
// after a scene render: every on-screen body's whole subtree has the matrixWorld a full recompute from the scene down gives
// (§4: off-screen bodies skip their update, on-screen ones must not be stale), and no fading material is see-through at
// opacity 1 or opaque below it (§5). Materials see-through by nature (their source was) are left out.
//   NODE_PATH=$(npm root -g) PORT=8852 node docs/perf/matrix.cjs
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8852, SPOTS = [null, [4.0, 21.6], [6.0, 16.5], [10.4, 33.0], null];
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 160)));
  await p.goto(`http://127.0.0.1:${PORT}/yangon.html?new&day=1&step=1-4&q=high&debug`); await p.waitForFunction(() => window.zone?.W, null, { timeout: 120000 }); await p.waitForTimeout(5000);
  await p.evaluate(() => {
    const W = zone.W, T = W.THREE, R = W.renderer, render = R.render.bind(R), M = new T.Matrix4(), out = window.__mx = [];
    const fresh = o => { const m = o.matrixAutoUpdate ? M.clone().compose(o.position, o.quaternion, o.scale) : o.matrix.clone(); return o.parent ? fresh(o.parent).multiply(m) : m; };
    R.render = (s, c) => { render(s, c); if (s !== W.scene || !window.__ask) return; window.__ask = false;
      let worst = 0, n = 0, bodies = 0; for (const ch of W.chars) { if (!ch.on || !ch.g.visible) continue; bodies++;
        ch.ch.body.traverse(o => { const e = fresh(o).elements, a = o.matrixWorld.elements; n++; for (let i = 0; i < 16; i++) worst = Math.max(worst, Math.abs(e[i] - a[i])); }); }
      const mats = new Set(); for (const o of W.occluders) for (const m of o.mats) mats.add(m); for (const m of zone.L.roofFade ?? []) mats.add(m);
      let bad = [], fading = 0; for (const m of mats) { if (m.userData.base?.transparent) continue; if (m.opacity < 1) fading++;
        if (m.transparent !== (m.opacity < 1)) bad.push(`${m.type} op ${m.opacity.toFixed(2)} transparent ${m.transparent}`); }
      out.push({ worst, n, bodies, mats: mats.size, fading, bad: bad.slice(0, 3), nbad: bad.length }); };
  });
  let fail = 0, k = 0;
  for (const spot of SPOTS) for (let i = 0; i < 4; i++) {
    if (i === 0 && spot) await p.evaluate(([x, z]) => { const W = zone.W; W.player.g.position.set(x, W.ground(x, z), z); W.snapCam(); }, spot);
    if (i === 0 && !spot && k) await p.evaluate(() => { const W = zone.W; W.player.g.position.set(1.5, 0, 6); W.snapCam(); });
    await p.waitForTimeout(i === 0 ? 200 : 700); await p.evaluate(() => window.__ask = true); await p.waitForFunction(() => !window.__ask);
    const r = (await p.evaluate(() => window.__mx.at(-1))), ok = r.worst < 1e-4 && !r.nbad; if (!ok) fail++; k++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${String(k).padStart(2)} ${spot ? spot.join(',') : 'lane'} · ${r.bodies} bodies, ${r.n} nodes, worst ${r.worst.toExponential(1)} · ${r.mats} fading materials, ${r.fading} below 1${r.nbad ? ' · WRONG ' + r.nbad + ': ' + r.bad.join('; ') : ''}`);
  }
  console.log(errs.length ? 'page errors: ' + errs.slice(0, 3).join(' | ') : 'no page errors'); console.log(fail ? `${fail} FAILED` : 'ALL PASS'); await b.close();
})();
