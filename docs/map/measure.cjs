const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=metal'] }); const p = await b.newPage({ viewport: { width: 1000, height: 1000 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8891}/yangon.html?new&debug&day=1&step=1-4&q=low&upright`); await p.waitForFunction(() => window.zone?.W && window.zone?.hero, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => {
    const { W, L, hero } = zone; if (!W.solids) return { keys: Object.keys(W).join(' ') }; const B = W.bounds, T = W.THREE, G = .25, nx = Math.round((B.x1 - B.x0) / G), nz = Math.round((B.z1 - B.z0) / G);
    const free = new Uint8Array(nx * nz), v = new T.Vector3();
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = B.x0 + (i + .5) * G, z = B.z0 + (j + .5) * G; v.set(x, 0, z); W.collide(v); free[i + j * nx] = Math.abs(v.x - x) < 1e-6 && Math.abs(v.z - z) < 1e-6 ? 1 : 0; }
    // flood from the hero
    const reach = new Int32Array(nx * nz).fill(-1), hi = Math.floor((hero.g.position.x - B.x0) / G), hj = Math.floor((hero.g.position.z - B.z0) / G); let q = [hi + hj * nx]; reach[q[0]] = 0; let far = 0, farI = q[0];
    while (q.length) { const n = []; for (const c of q) { const i = c % nx, j = (c - i) / nx; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, bb = j + dj; if (a < 0 || bb < 0 || a >= nx || bb >= nz) continue; const k = a + bb * nx; if (!free[k] || reach[k] >= 0) continue; reach[k] = reach[c] + 1; if (reach[k] > far) { far = reach[k]; farI = k; } n.push(k); } } q = n; }
    let nf = 0, nr = 0; for (let k = 0; k < free.length; k++) { nf += free[k]; if (reach[k] >= 0) nr++; }
    const LM = {}; for (const [k, o] of Object.entries(L)) { const a = o?.isVector3 ? o : o?.at?.isVector3 ? o.at : null; if (a) LM[k] = [+a.x.toFixed(1), +a.z.toFixed(1)]; }
    return { B, nx, nz, G, solids: W.solids.map(s => [s.x0, s.z0, s.x1, s.z1].map(n => +n.toFixed(2))), freeM2: nf * G * G, reachM2: nr * G * G, total: (B.x1 - B.x0) * (B.z1 - B.z0), farSteps: far, farAt: [B.x0 + (farI % nx + .5) * G, B.z0 + (Math.floor(farI / nx) + .5) * G], hero: [hero.g.position.x, hero.g.position.z], LM, reach: Array.from(reach).map(n => n < 0 ? 0 : 1).join(''), chars: W.chars.length, meshes: (() => { let n = 0; W.scene.traverse(o => { if (o.isMesh) n++; }); return n; })(), tris: W.renderer.info.render.triangles, calls: W.renderer.info.render.calls };
  });
  const reach = r.reach; delete r.reach; if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify({ ...r, reach }));
  console.log(JSON.stringify({ ...r, solids: r.solids.length }, null, 0)); console.log('errs', errs.length, errs[0] || '');
  await b.close();
})();
