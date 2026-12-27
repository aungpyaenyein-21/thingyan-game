// T24 look check: in one page and one instant, the old post chain (EffectComposer: RenderPass → UnrealBloomPass → the look ShaderPass →
// OutputPass, built here from the addons, its look shader copied from main e385dd0 with the grain off) and the new one pass (world.js
// W.post.draw, grain 0) draw the same frozen scene. Prints the mean difference per scene (≤ 1/255 to pass) and writes both pictures.
//   NODE_PATH=$(npm root -g) PORT=8852 OUT=/some/dir node docs/perf/look.cjs     (ONLY=lane,market,…)
const { chromium } = require('playwright'), fs = require('fs');
const PORT = process.env.PORT || 8852, OUT = process.env.OUT || __dirname, ONLY = process.env.ONLY?.split(',');
const OLD_FRAG = "uniform sampler2D tDiffuse; uniform vec2 res, focus; uniform float time, blur, sat; varying vec2 vUv;\n      void main(){\n        float d = length((vUv - focus) * vec2(res.x / res.y, 1.));\n        float r = smoothstep(.15, .6, d) * blur;                // sharp round you, softening the further away it is\n        vec3 c;\n        if (r < .3) c = texture2D(tDiffuse, vUv).rgb;\n        else {\n          vec4 col = vec4(0.);\n          for (int i = 0; i < 16; i++) { float fi = float(i); float a = fi * 2.39996; vec2 o = vec2(cos(a), sin(a)) * sqrt((fi + .5) / 16.) * r / res; col += texture2D(tDiffuse, vUv + o); }\n          c = col.rgb / 16.;\n        }\n        float l = dot(c, vec3(.2126, .7152, .0722));\n        c = mix(vec3(l), c, sat);                                 // PALETTE: an April world, a little faded (orbit mode .9); the water is brighter than 1 going in, so it still reads\n        c += vec3(.018, .004, .03) * (1. - smoothstep(0., .5, l)); // lilac lift in the darks (lo-fi)\n        float v = smoothstep(.98, .35, length((vUv - .5) * vec2(1.15, 1.)));\n        c *= mix(.84, 1., v);                                     // warm vignette\n        float n = fract(sin(dot(vUv * res + time * 61.7, vec2(12.9898, 78.233))) * 43758.5453);\n        c += (n - .5) * 0.;                                     // film grain\n        gl_FragColor = vec4(c, 1.);\n      }";
const DESK = { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 }, PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true };
const CASES = {
  lane: { ctx: DESK, url: 'yangon.html?new&day=1&step=1-4&q=high' },
  market: { ctx: DESK, url: 'yangon.html?new&day=1&step=1-7&q=high', fade: [[4.0, 21.6], [3.0, 21.4], [6.0, 21.6], [4.0, 25.4], [2.0, 25.6]] }, // under a stall roof: it fades
  evening: { ctx: DESK, url: 'yangon.html?new&day=1&step=1-11&q=high', out: true }, // night: out of the room to the lane, the lamps lit
  water: { ctx: DESK, url: 'yangon.html?new&day=1&step=1-4&q=high', splash: true },
  phone: { ctx: PHONE, url: 'yangon.html?new&day=1&step=1-4' },
  war: { ctx: DESK, url: 'war.html?q=high' },
};
let fail = 0;
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=metal'] });
  for (const [name, C] of Object.entries(CASES)) {
    if (ONLY && !ONLY.includes(name)) continue;
    const ctx = await b.newContext(C.ctx), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(`http://127.0.0.1:${PORT}/${C.url}&debug&upright`); await p.waitForFunction(() => window.W?.post, null, { timeout: 120000 }); await p.waitForTimeout(6000);
    await p.evaluate(() => document.querySelector('#rot:not([hidden]) button')?.click());
    let faded = null;
    if (C.fade) for (const [x, z] of C.fade) { await p.evaluate(([x, z]) => { const W = window.W; W.player.g.position.set(x, W.ground(x, z), z); W.snapCam(); }, [x, z]); await p.waitForTimeout(1500);
      faded = await p.evaluate(() => { let n = 0; window.W.scene.traverse(o => { const m = o.material; if (o.visible && m && !Array.isArray(m) && m.userData?.base && m.opacity < .99) n++; }); return n; }); if (faded) break; }
    if (C.out) { await p.evaluate(() => { const W = window.W; W.setRoom?.(null); const x = zone.L?.HOME?.x ?? 0, z = (zone.L?.HOME?.z ?? 0) + 3; W.player.g.position.set(x, W.ground(x, z), z); W.snapCam(); }).catch(e => console.log('out:', e.message)); await p.waitForTimeout(2000); }
    if (C.splash) { await p.evaluate(() => window.W.act('splash')); await p.waitForTimeout(350); }
    const r = await p.evaluate(async OLD_FRAG => {
      const W = window.W, T = W.THREE, R = W.renderer, gl = R.getContext(); W.paused = true;
      const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { ShaderPass }, { OutputPass }] = await Promise.all(['EffectComposer', 'RenderPass', 'UnrealBloomPass', 'ShaderPass', 'OutputPass'].map(n => import(`three/addons/postprocessing/${n}.js`)));
      const nb = W.post.bloom, L = W.post.look.uniforms, rt0 = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples: W.post.rt.samples });
      const comp = new EffectComposer(R, rt0); comp.addPass(new RenderPass(W.scene, W.cam));
      if (nb) { const ob = new UnrealBloomPass(new T.Vector2(1, 1), nb.strength, nb.radius, nb.threshold); if (nb.renderTargetBright.width < W.post.rt.width / 3) { const set = ob.setSize.bind(ob); ob.setSize = (w, h) => set(Math.round(w / 2), Math.round(h / 2)); } ob.enabled = nb.enabled; comp.addPass(ob); }
      comp.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null }, res: { value: L.res.value.clone() }, time: { value: 0 }, focus: { value: L.focus.value.clone() }, blur: { value: L.blur.value }, sat: { value: L.sat.value } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: OLD_FRAG }));
      comp.addPass(new OutputPass()); comp.setPixelRatio(R.getPixelRatio()); comp.setSize(innerWidth, innerHeight);
      const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, read = () => { R.setRenderTarget(null); const px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
      comp.render(); const A = read();
      const g0 = L.grain.value; L.grain.value = 0; W.post.draw(); const B = read(); L.grain.value = g0;
      let sum = 0, big = 0, max = 0; for (let i = 0; i < A.length; i += 4) { let d = 0; for (let k = 0; k < 3; k++) { const e = Math.abs(A[i + k] - B[i + k]); d += e; if (e > max) max = e; } sum += d; if (d > 24) big++; }
      const pic = px => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h); for (let y = 0; y < h; y++) im.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); x.putImageData(im, 0, 0); return c.toDataURL('image/jpeg', .92); };
      return { w, h, mean: sum / (w * h * 3), max, big: big / (w * h), glow: !!nb?.enabled, old: pic(A), now: pic(B) };
    }, OLD_FRAG);
    for (const k of ['old', 'now']) fs.writeFileSync(`${OUT}/look-${name}-${k}.jpg`, Buffer.from(r[k].split(',')[1], 'base64'));
    const ok = r.mean <= 1 && !errs.length; /* (r.mean is in 0-255 steps) */ if (!ok) fail++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${name.padEnd(8)} ${r.w}×${r.h} mean ${r.mean.toFixed(3)}/255 · max ${r.max} · pixels over 8/ch ${(r.big * 100).toFixed(2)}% · glow ${r.glow}${C.fade ? ' · faded materials ' + faded : ''}${errs.length ? ' · page errors ' + errs.slice(0, 2) : ''}`);
    await ctx.close();
  }
  await b.close(); console.log(fail ? `${fail} FAILED` : 'ALL PASS');
})();
