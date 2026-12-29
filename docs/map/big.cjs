// what does a 9x bigger town cost? the baked town copied into a 3 x 3 grid (138 x 144 m), people not copied; copies on / off interleaved
const { chromium } = require('playwright');
const med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? +s[s.length >> 1].toFixed(2) : NaN; };
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=metal'] });
  for (const kind of (process.env.ONLY || 'desk,phone').split(',')) {
    const phone = kind === 'phone', ctx = await b.newContext(phone ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(`http://127.0.0.1:8891/yangon.html?new&day=1&step=1-4&noskip&debug&upright${phone ? '' : '&q=high'}`); await p.waitForFunction(() => window.zone && zone.story && zone.W && zone.hero, null, { timeout: 200000 }); await p.waitForTimeout(1500);
    if (phone) { const s = await ctx.newCDPSession(p); await s.send('Emulation.setCPUThrottlingRate', { rate: 4 }); }
    const made = await p.evaluate(() => {
      const { W } = zone, T = W.THREE, R = W.renderer, r0 = R.render.bind(R); window.__acc = 0; window.__calls = 0; window.__tris = 0;
      R.render = (...a) => { const t = performance.now(); r0(...a); __acc += performance.now() - t; __calls += R.info.render.calls; __tris += R.info.render.triangles; };
      const kept = o => { for (let q = o; q; q = q.parent) if (q.userData.keep || q.isSkinnedMesh) return true; return false; };
      const src = []; W.scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.visible && !kept(o) && o.geometry?.attributes?.position?.count > 200) src.push(o); });
      const B = W.bounds, sx = B.x1 - B.x0 + 1, sz = B.z1 - B.z0, g = new T.Group(); g.userData.keep = true; let n = 0, tris = 0;
      for (const dx of [-1, 0, 1]) for (const dz of [-1, 0, 1]) { if (!dx && !dz) continue; for (const o of src) { const c = new T.Mesh(o.geometry, o.material); o.updateWorldMatrix(true, false); c.matrixAutoUpdate = false; c.matrix.copy(o.matrixWorld); c.matrix.elements[12] += dx * sx; c.matrix.elements[14] += dz * sz; c.castShadow = o.castShadow; c.receiveShadow = o.receiveShadow; g.add(c); n++; tris += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; } }
      W.scene.add(g); g.visible = false; window.__big = g; return { src: src.length, clones: n, cloneTris: Math.round(tris) };
    });
    const measure = on => p.evaluate(([on, win]) => new Promise(res => { __big.visible = on; const iv = [], rd = [], cl = [], tr = []; let last = 0, skip = 20; const t0 = performance.now();
      const f = t => { if (skip-- > 0) { __acc = __calls = __tris = 0; last = t; return requestAnimationFrame(f); } iv.push(t - last); rd.push(__acc); cl.push(__calls); tr.push(__tris); __acc = __calls = __tris = 0; last = t; if (performance.now() - t0 < win) requestAnimationFrame(f); else res({ iv, rd, cl, tr }); }; requestAnimationFrame(f); }), [on, 900])
      .then(r => ({ frame: med(r.iv), render: med(r.rd), calls: med(r.cl), tris: Math.round(med(r.tr)) }));
    console.log(kind, JSON.stringify(made));
    for (const [name, x, z] of await p.evaluate(() => [['lane', ...zone.at.homeLane], ['market', ...zone.at.lights]])) for (const az of [0, 1.571, 3.142]) {
      await p.evaluate(([x, z, az]) => { const W = zone.W; W.player.g.position.set(x, W.ground(x, z), z); W.orbit.state.az = W.orbit.state.azGoal = az; W.snapCam(); }, [x, z, az]); await p.waitForTimeout(500);
      const a = await measure(false), c = await measure(true); const hid = await p.evaluate(([x, z]) => { const T = zone.W.THREE, v = new T.Vector3(); let h = 0; for (const c of __big.children) { c.geometry.boundingSphere || c.geometry.computeBoundingSphere(); v.copy(c.geometry.boundingSphere.center).applyMatrix4(c.matrix); c.visible = Math.hypot(v.x - x, v.z - z) - c.geometry.boundingSphere.radius < 70; if (!c.visible) h++; } return h; }, [x, z]); const d = await measure(true); await p.evaluate(() => { for (const c of __big.children) c.visible = true; }); const a2 = await measure(false);
      console.log(kind, name, 'az', az.toFixed(1), 'now', JSON.stringify(a), 'x9', JSON.stringify(c), 'x9 cut 70 m (hidden ' + hid + ')', JSON.stringify(d), 'now again', a2.render, a2.frame);
    }
    console.log(kind, 'errs', errs.length, errs[0] || ''); await ctx.close();
  }
  await b.close();
})();
