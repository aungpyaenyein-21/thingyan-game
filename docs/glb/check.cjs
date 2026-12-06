// T19 check: node docs/glb/check.cjs   (needs `python3 -m http.server 8811` at the repo root; NODE_PATH=$(npm root -g))
// glb assertions run only if art/private/hero-rig.glb exists (it is licensed and never committed). Screenshots go to $GLB_OUT (never into the repo).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const BASE = process.env.BASE || 'http://localhost:8811', OUT = process.env.GLB_OUT || '/tmp/claude-0/s/221839234407/scratchpad/glb';
const HAVE = fs.existsSync(path.join(__dirname, '../../art/private/hero-rig.glb')), GLB = 'art/private/hero-rig.glb';
fs.mkdirSync(OUT, { recursive: true });
let fail = 0; const ok = (c, m, extra = '') => { console.log((c ? 'PASS ' : 'FAIL ') + m + (extra ? '  ' + extra : '')); if (!c) fail++; };
const NOISE = /GL Driver Message|Map the dst map|map' has value of undefined/; // swiftshader + chibi's own start-up warning
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const open = async (q, w = 800, h = 500) => {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.logs = [];
    p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !NOISE.test(m.text())) p.logs.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => p.logs.push('pageerror: ' + e.message));
    await p.goto(`${BASE}/docs/glb/lab.html?q=low&${q}`); await p.waitForFunction(() => window.ready, null, { timeout: 180000 }); return p;
  };
  // 1. fallbacks: bad / foreign / missing path -> one T19 warning each, procedural hero only, no error
  for (const bad of ['http://evil.example/x.glb', 'art/../index.html', 'art/none/missing.glb', 'x.glb']) {
    const p = await open('glb=' + encodeURIComponent(bad)); const n = await p.evaluate(() => window.lab.heroes.length);
    const t19 = p.logs.filter(l => l.includes('T19')), other = p.logs.filter(l => !l.includes('T19') && !/Failed to load resource/.test(l)); /* a missing file also shows the browser's own 404 line */
    ok(n === 1 && t19.length === 1 && !other.length, 'fallback for ' + bad, JSON.stringify(p.logs)); await p.close();
  }
  if (!HAVE) { console.log('SKIP glb assertions: ' + GLB + ' not present'); }
  else {
    const p = await open('glb=' + GLB + '&cam=front');
    ok(!p.logs.length, 'lab loads with the glb, console 0', JSON.stringify(p.logs));
    const MOT = ['idle', 'walk', 'run', 'jump', 'splash', 'sit', 'sitdown', 'kadaw', 'wave', 'chat', 'reach'];
    const rep = await p.evaluate(async MOT => {
      const L = window.lab, d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), out = {};
      for (const m of MOT) {
        L.motion(m); L.step(10, .05, false); let worst = 0, nan = false, minSole = 9, maxSole = -9, worstJ = '';
        for (let i = 0; i < 50; i++) {
          L.step(1, .05, false); const M = L.measure(), g = M[1], q = g.proxy;
          for (const j of ['hand', 'elbow', 'knee', 'foot']) for (const s of [0, 1]) { const d = d2(q[j][s], g.bone[j][s]); if (!(d >= 0)) nan = true; if (d > worst) { worst = d; worstJ = j + s; } }
          const sole = Math.min(g.bone.foot[0][1], g.bone.foot[1][1]) - g.sole; minSole = Math.min(minSole, sole); maxSole = Math.max(maxSole, sole);
        }
        out[m] = { worst, worstJ, nan, minSole, maxSole };
      }
      return out;
    }, MOT);
    for (const m of MOT) { const r = rep[m]; ok(!r.nan && r.worst < .03, `${m}: glb joints follow the proxy (worst ${(r.worst * 100).toFixed(1)} cm at ${r.worstJ}), no NaN`); }
    for (const m of ['idle', 'walk', 'run']) ok(rep[m].minSole > -.03, `${m}: soles never below the floor`, `min ${(rep[m].minSole * 100).toFixed(1)} cm`);
    // elbows / knees bend the way the proxy's do: the forearm's forward component relative to the elbow, same sign for both heroes (during kadaw and walk)
    const bend = await p.evaluate(async () => {
      const L = window.lab, res = {}; for (const m of ['walk', 'wave', 'kadaw']) {
        L.motion(m); L.step(8, .05, false); let agree = 0, n = 0;
        for (let i = 0; i < 40; i++) { L.step(1, .05, false); const M = L.measure(), a = M[0].proxy, g = M[1].proxy; const f = (P, j) => P.hand[j][2] - P.elbow[j][2]; const k = (P, j) => P.foot[j][2] - P.knee[j][2];
          for (const j of [0, 1]) { for (const [u, v] of [[f(a, j), f(g, j)], [k(a, j), k(g, j)]]) { n++; if (Math.sign(u) === Math.sign(v) || Math.abs(u) < .01) agree++; } } }
        res[m] = agree / n;
      } return res; });
    for (const m in bend) ok(bend[m] > .97, `${m}: elbows / knees bend like the proxy`, (bend[m] * 100).toFixed(0) + '%');
    // gait: stance-foot slip in cm per step, proxy kid vs glb (legK follows the leg) vs glb with the proxy's legK
    const gait = async (q, m) => { const pg = await open(q); const r = await pg.evaluate(async m => {
      const L = window.lab; L.motion(m); L.step(40, .02, false); const dt = .02, N = 160, rec = [[], []];
      const sp = L.heroes.map(h => h.anim.speed);
      for (let i = 0; i < N; i++) { L.step(1, dt, false); const M = L.measure(); M.forEach((x, k) => { const f = k && x.bone ? x.bone.foot : x.proxy.foot; rec[k].push([0, 1].map(s => [f[s][2], f[s][1] - x.sole])); }); }
      return rec.map((R, k) => { /* the lower foot of each frame is the stance foot: its slip against the ground, as a share of the ground speed */
        let sum = 0, T = 0; for (let i = 1; i < R.length; i++) { const s = R[i][0][1] <= R[i][1][1] ? 0 : 1, t = R[i - 1][s][1] <= R[i - 1][1 - s][1]; if (!t) continue; sum += Math.abs((R[i][s][0] - R[i - 1][s][0]) + sp[k] * dt / L.heroes[k].ch.scale); T += dt; }
        return { slipPct: 100 * sum * L.heroes[k].ch.scale / (sp[k] * T), speed: sp[k] }; });
    }, m); await pg.close(); return r; };
    for (const m of ['walk', 'run']) { const a = await gait('glb=' + GLB, m), c = await gait('glb=' + GLB + '&legk=proxy', m);
      console.log(`GAIT ${m}: proxy kid stance slip ${a[0].slipPct.toFixed(0)}% of ground speed (${a[0].speed.toFixed(2)} u/s) | glb legK-follows-leg ${a[1].slipPct.toFixed(0)}% (${a[1].speed.toFixed(2)} u/s) | glb keepLegK ${c[1].slipPct.toFixed(0)}% (${c[1].speed.toFixed(2)} u/s)`); }
    // seated: floor contact of the soles, glb vs proxy, at the end of sitdown
    const sit = await p.evaluate(async () => { const L = window.lab; L.motion('sit'); L.step(30, .05, false); const M = L.measure(); return M.map(x => (x.bone ? Math.min(x.bone.foot[0][1], x.bone.foot[1][1]) : Math.min(x.proxy.foot[0][1], x.proxy.foot[1][1])) - x.sole); });
    ok(Math.abs(sit[1] - sit[0]) < .02, 'sit: glb soles within 2 cm of the proxy kid\'s', `proxy ${(sit[0] * 100).toFixed(1)} cm, glb ${(sit[1] * 100).toFixed(1)} cm`);
    // contact sheet of the 11 motions (screenshots stay in $GLB_OUT, never committed)
    const shot = async (q, name) => { const pg = await open(q, 640, 400); await pg.screenshot({ path: path.join(OUT, name + '.png'), timeout: 180000 }); await pg.close(); };
    for (const m of MOT) { const T = { idle: 20, walk: 7, run: 6, jump: 8, splash: 10, sit: 30, sitdown: 6, kadaw: 24, wave: 12, chat: 20, reach: 24 }[m]; await shot(`glb=${GLB}&cam=front&m=${m}&t=${T}&dt=.05`, 'm-' + m); }
    await p.close();
    // perf: 40 glb vs 40 procedural walking
    const pp = await open('glb=' + GLB, 800, 500);
    for (const kind of ['proc', 'glb']) { const r = await pp.evaluate(k => window.lab.perf(40, k, 20), kind); console.log(`PERF ${kind} x40: update ${r.updateMs.toFixed(2)} ms, frame ${r.frameMs.toFixed(1)} ms (software GL), ${r.calls} calls, ${r.tris} tris`); }
    ok(!pp.logs.length, 'perf page console 0', JSON.stringify(pp.logs)); await pp.close();
  }
  const staged = execSync('git ls-files art/private; git diff --cached --name-only', { cwd: path.join(__dirname, '../..') }).toString().split('\n').filter(f => /^art\/private\//.test(f) && !/\.gitignore$/.test(f));
  ok(!staged.length, 'nothing under art/private is tracked or staged (except .gitignore)', staged.join(','));
  await b.close(); console.log(fail ? 'FAILURES: ' + fail : 'ALL PASS'); process.exit(fail ? 1 : 0);
})();
