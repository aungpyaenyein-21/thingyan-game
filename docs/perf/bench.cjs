// T24 bench: frame time and render time of yangon.html, two builds side by side, interleaved (other work may share the GPU).
//   NODE_PATH=$(npm root -g) PORTS=8851,8852 node docs/perf/bench.cjs      (before, after; one port: just that build)
//   ROUNDS=2 · WIN=2.5 (s measured per spot) · ONLY=desk,phone
// desk: 1280×800, pixel ratio 2, ?q=high, the frame cap off (vsync and the 100 Hz skip): frame (median rAF interval) and render
//   (CPU ms inside renderer.render per frame) at 1-4 (the lane), 1-7 (the market) and by the tea shop (10, 33); then auto (🎨) at 1-4.
// phone: 390×844, pixel ratio 1.5, touch, CPU slowed 4×: render at home (1-1) and by the tea shop.
const { chromium } = require('playwright');
const PORTS = (process.env.PORTS || '8852').split(','), ROUNDS = +(process.env.ROUNDS || 1), WIN = +(process.env.WIN || 2.5) * 1000;
const ONLY = (process.env.ONLY || 'desk,phone').split(',');
const med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; };
const SPOTS = { lane: null, market: 'lights', tea: 'tea' }; // names in yangon/layout.js CHECKS (from the file: an old build on the other port has no zone.at)

async function open(b, port, kind) {
  const phone = kind === 'phone', ctx = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  const q = phone ? 'new&day=1&step=1-1&noskip' : 'new&day=1&step=1-4&q=high&noskip';
  await p.goto(`http://127.0.0.1:${port}/yangon.html?${q}&debug&upright`); await p.waitForFunction(() => window.zone && zone.story && zone.W, null, { timeout: 120000 });
  await p.evaluate(() => document.querySelector('#rot:not([hidden]) button')?.click());
  await p.evaluate(() => { const R = zone.W.renderer, r0 = R.render.bind(R); window.__acc = 0; R.render = (...a) => { const t = performance.now(); r0(...a); __acc += performance.now() - t; }; });
  if (phone) { const s = await ctx.newCDPSession(p); await s.send('Emulation.setCPUThrottlingRate', { rate: 4 }); }
  await p.waitForTimeout(3000); return { p, ctx, errs };
}
async function measure(p, spot) {
  if (spot) await p.evaluate(([x, z]) => { const W = zone.W; W.player.g.position.set(x, W.ground(x, z), z); W.snapCam(); }, (await import('../../yangon/layout.js')).CHECKS[spot]);
  await p.waitForTimeout(1200);
  return p.evaluate(win => new Promise(res => { const iv = [], rd = []; let last = 0; const t0 = performance.now(); __acc = 0;
    const f = t => { if (last) { iv.push(t - last); rd.push(__acc); } __acc = 0; last = t; if (performance.now() - t0 < win) requestAnimationFrame(f); else res({ iv, rd }); }; requestAnimationFrame(f); }), WIN)
    .then(({ iv, rd }) => ({ frame: med(iv), render: med(rd), n: iv.length }));
}
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=metal', '--disable-gpu-vsync', '--disable-frame-rate-limit'] });
  const R = {}; const put = (k, port, v) => ((R[k] ??= {})[port] ??= []).push(v);
  for (let r = 0; r < ROUNDS; r++) for (const kind of ONLY) for (const port of PORTS) {
    const { p, ctx, errs } = await open(b, port, kind);
    if (kind === 'desk') {
      const home = await p.evaluate(() => { const g = zone.W.player.g.position; return [g.x, g.z]; });
      for (const [k, s] of Object.entries(SPOTS)) { const m = await measure(p, s); put(`desk ${k} frame`, port, m.frame); put(`desk ${k} render`, port, m.render); }
      await p.evaluate(() => zone.W.setGfx('auto')); await p.waitForTimeout(4000); // auto adapts for a few seconds first
      const m = await measure(p, home); put('desk auto frame', port, m.frame); put('desk auto level', port, await p.evaluate(() => zone.W.quality())); await ctx.close();
    } else {
      for (const [k, s] of [['home', null], ['tea', SPOTS.tea]]) { const m = await measure(p, s); put(`phone ${k} render`, port, m.render); put(`phone ${k} frame`, port, m.frame); }
      await ctx.close();
    }
    if (errs.length) console.log(`  ${port} ${kind}: page errors`, errs.slice(0, 3));
  }
  await b.close();
  const head = PORTS.length === 2 ? 'before   after' : 'ms';
  console.log(`${'(medians, ms; level = quality level)'.padEnd(26)} ${head}`);
  for (const [k, v] of Object.entries(R)) console.log(`${k.padEnd(26)} ${PORTS.map(pt => med(v[pt] ?? []).toFixed(1).padStart(6)).join('  ')}`);
})();
