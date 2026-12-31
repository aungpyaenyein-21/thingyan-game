// docs/drains/pics.cjs — T32: the same fixed cameras on two builds: docs/drains/<name>-before.jpg (BASE) and -after.jpg (PORT), clock frozen.
//   NODE_PATH=$(npm root -g) BASE=8932 PORT=8941 nice -n 15 node docs/drains/pics.cjs     (ONLY=name,… · OUT=dir · BASE= : the new build alone)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { PIC } = require('../map/same.cjs');
const { PORT = 8941, BASE, OUT = __dirname } = process.env, ONLY = process.env.ONLY?.split(',');
// name: [where the kid stands, the eye, what it looks at, dusk 0…1, which build's extra query]
const EYES = {
  'trunk-doors': [[41.2, -27], [38.6, 2.6, -21], [42.6, .3, -29]], 'main-street': [[30, 12.6], [34.6, 2.6, 11], [29, .1, 14]], 'main-street-west': [[-9, 12.6], [-3, 2.8, 10.4], [-14, .2, 14]], 'junction': [[41.2, 12.6], [39.4, 3.2, 10.6], [43.4, 0, 14.4]],
  'lane-mouth': [[8.6, 12.7], [8.4, 3, 10], [12.6, 0, 14]], 'n-street': [[-6.4, -14.6], [-1.4, 2.4, -12.6], [-9, .2, -16]], 'w-street': [[-23.2, -36], [-21.4, 2.6, -31], [-25, .2, -39]], 'w-street-south': [[-20.6, 27], [-22.4, 2.6, 22.4], [-19, .2, 30]],
  'f-street': [[-15, 39.2], [-19.4, 2.8, 36.8], [-13, .1, 41]], 'outfall': [[54, 60.2], [55.0, 2.6, 61.2], [56.4, .1, 58.2]], 'brick-line-l': [[41.2, 28], [39.6, 2.6, 34.4], [42.6, .3, 26.4]], 'water-close': [[41, 25], [41.3, 1.3, 23.2], [42.5, .05, 24.8]],
  'n-street-close': [[-5.4, -14.4], [-3.2, 1.9, -13.2], [-6.6, 0, -15.9]], 'market-verge': [[16.2, 24], [13.6, 2.6, 18.4], [15.6, .2, 25]],
  'dusk-trunk': [[41.2, -5], [39.4, 2.6, 0], [42.6, .3, -7], 1] };
const FLOOD = { 'flood-junction': [[41.2, 12.6], [39.4, 3.2, 10.6], [43.4, 0, 14.4]], 'flood-trunk': [[41.2, 28], [39.6, 2.6, 34.4], [42.6, .3, 26.4]], 'flood-east': [[50, 12.7], [46, 2.6, 10.6], [54, .1, 14]] };
const SHOT = async ([[x, z], eye, to, dusk = 0]) => { const W = zone.W, h = zone.hero.g.position, c = W.cam; h.set(x, W.ground(x, z), z); W.setTime(dusk); W.snapCam(); await __f.step(40);
  c.position.set(...eye); c.lookAt(...to); c.updateMatrixWorld(true); for (const o of W.occluders) for (const m of o.mats) if (!o.low) W.fadeTo(m, 1); const R = W.renderer, gl = R.getContext(); R.shadowMap.needsUpdate = true; W.post.draw(); R.setRenderTarget(null); const w = gl.drawingBufferWidth, hh = gl.drawingBufferHeight, px = new Uint8Array(w * hh * 4); gl.readPixels(0, 0, w, hh, gl.RGBA, gl.UNSIGNED_BYTE, px);
  let s = ''; for (let i = 0; i < px.length; i += 32768) s += String.fromCharCode(...px.subarray(i, i + 32768)); W.setTime(0); return { w, h: hh, px: btoa(s) }; };
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=metal'] }), { open } = require('../map/frozen.cjs')(b); let bad = 0; fs.mkdirSync(OUT, { recursive: true });
  for (const [port, tag] of [[BASE, 'before'], [PORT, 'after']]) { if (!port) continue;
    for (const [set, q] of [[EYES, ''], [FLOOD, '&drain=2']]) { const l = Object.entries(set).filter(([n]) => !ONLY || ONLY.includes(n)); if (!l.length || tag === 'before' && q) continue;
      const p = await open(port, 'new&day=1&step=1-4&q=high' + q); await p.evaluate(async q => { zone.acts.arm(null); await __f.step(30); if (q) { __f.blind(); await __f.step(60 * 36); __f.blind(false); } }, q);
      for (const [n, v] of l) fs.writeFileSync(path.join(OUT, `${n}-${tag}.jpg`), Buffer.from((await p.evaluate(PIC, await p.evaluate(SHOT, v))).split(',')[1], 'base64')); if (p.errs.length) { bad++; console.log(tag, 'page errors:', p.errs.slice(0, 3)); } await p.context().close(); } }
  await b.close(); process.exit(bad ? 1 : 0);
})();
