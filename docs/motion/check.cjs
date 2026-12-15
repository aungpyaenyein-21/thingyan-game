// T21 phase 1 — the motion tuning reaches the bones. Headless Chromium (swiftshader). run: (cd repo) python3 -m http.server 8003 &  NODE_PATH=$(npm root -g) PORT=8003 node docs/motion/check.cjs
// Uses the glb hero's bones when art/private/hero-face.glb exists, else the procedural pivots (the hook is the same). Console must stay clean.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..'), HAS = fs.existsSync(path.join(ROOT, 'art/private/hero-face.glb'));
const URL = `http://localhost:${process.env.PORT || 8003}/motion.html` + (HAS ? '?glb=art/private/hero-face.glb' : '?glb=art/none.glb');
const fails = [], ok = (c, m) => { console.log(c ? '  ok  ' : '  FAIL', m); if (!c) fails.push(m); };
const cons = [], NOISE = /GL Driver Message|Map the dst map|map' has value of undefined/; /* swiftshader + chibi's own start-up warning (same filter as docs/glb/check.cjs) */
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 900, height: 600 } })).newPage();
  p.on('pageerror', e => cons.push('pageerror ' + e.message)); p.on('console', m => ['error', 'warning'].includes(m.type()) && !NOISE.test(m.text()) && cons.push(m.type() + ' ' + m.text()));
  await p.goto(URL); await p.waitForFunction(() => window.ready, null, { timeout: 180000 });
  console.log(HAS ? 'glb hero: bones' : 'no art/private/hero-face.glb: procedural pivots only (glb asserts skipped)');
  const R = await p.evaluate(async () => {
    const L = window.motionLab; L.pause(true);
    const ch = L.ch, hasGlb = L.hasGlb;
    const T = hasGlb ? { leg: ch.glbBones.LeftUpLeg, knee: ch.glbBones.LeftLeg, arm: ch.glbBones.RightArm, elbow: ch.glbBones.RightForeArm }
      : { leg: ch.legs[0].hip, knee: ch.legs[0].knee, arm: ch.arms[1].sh, elbow: ch.arms[1].elbow };
    const fresh = tuning => { ch.tuning = tuning; ch.root.position.y = 0; return new L.ChibiAnimator(ch, () => {}); };
    const settle = a => { a.setLoop('idle'); for (let i = 0; i < 20; i++) a.update(.05); };
    // sampled bone motion in a loop: peak angle from the idle pose, and the sign changes of the x-rotation
    function sample(tuning, loop, secs = 4) {
      const a = fresh(tuning); settle(a); const q0 = {}; for (const k in T) q0[k] = T[k].quaternion.clone();
      a.setLoop(loop); const peak = {}, sign = {}, prev = {}, cross = {}; for (const k in T) { peak[k] = 0; cross[k] = 0; }
      for (let i = 0; i < secs / .05; i++) {
        a.update(.05);
        for (const k in T) { const rel = q0[k].clone().invert().multiply(T[k].quaternion); peak[k] = Math.max(peak[k], 2 * Math.acos(Math.min(1, Math.abs(rel.w)))); const s = Math.sign(rel.x) * (rel.w < 0 ? -1 : 1); if (i > 12 && Math.abs(rel.x) > 1e-3) { if (prev[k] && s !== prev[k]) cross[k]++; prev[k] = s; } }
      }
      return { peak, cross, speed: a.speed, freq: a.freq };
    }
    const W = l => ({ loops: { walk: l } });
    const out = { hasGlb };
    out.base = sample(W({}), 'walk');
    out.leg2 = sample(W({ leg: 2 }), 'walk'); out.knee2 = sample(W({ knee: 2 }), 'walk'); out.arm2 = sample(W({ arm: 2 }), 'walk'); out.elbow2 = sample(W({ elbow: 2 }), 'walk');
    out.cyc = sample(W({ cycle: .5 }), 'walk'); out.spd = sample(W({ speed: .5 }), 'walk');
    // one-shot: the pose at oneT t of dur 1 equals the pose at 2t of dur 2; the release event and the end come at 2x
    function shot(dur, tAt) {
      const a = fresh(dur === 1 ? { oneshots: {} } : { oneshots: { splash: { dur } } }), ev = []; settle(a);
      a.emit = e => ev.push([e, a.oneT]); a.play('splash'); let pose = null, end = null, t = 0;
      for (let i = 0; i < 400 && a.one; i++) { a.update(.02); t += .02; if (!pose && a.oneT >= tAt - 1e-9) pose = [T.arm.quaternion.toArray(), T.elbow.quaternion.toArray()]; }
      return { pose, end: t, release: ev.find(e => e[0] === 'splash')?.[1] };
    }
    out.s1 = shot(1, .6); out.s2 = shot(2, 1.2); out.s1b = shot(1, .3); out.s3 = shot(.5, .3);
    // no tuning == {} == all ones, bit for bit
    function walkQ(tuning) {
      const a = fresh(tuning); settle(a); a.setLoop('walk'); const v = [];
      for (let i = 0; i < 40; i++) { a.update(.05); for (const k in T) v.push(...T[k].quaternion.toArray()); v.push(a.speed, ch.body.position.y); }
      a.setLoop('idle'); a.play('splash'); for (let i = 0; i < 40; i++) { a.update(.05); for (const k in T) v.push(...T[k].quaternion.toArray()); }
      return v;
    }
    const n = walkQ(null), e = walkQ({}), ones = walkQ({ loops: { walk: { cycle: 1, speed: 1, leg: 1, knee: 1, arm: 1, elbow: 1, bounce: 1, lean: 1, sway: 1, head: 1 } }, oneshots: { splash: { dur: 1 } } });
    out.dEmpty = Math.max(...n.map((x, i) => Math.abs(x - e[i]))); out.dOnes = Math.max(...n.map((x, i) => Math.abs(x - ones[i])));
    // the page's own loader: a sample JSON sets the multiplier and the page applies it
    L.load({ version: 1, loops: { walk: { leg: 1.5 } }, oneshots: { jump: { dur: 1.2 } } });
    out.loaded = { leg: L.tuning.loops.walk.leg, jump: L.tuning.oneshots.jump.dur, json: JSON.parse(L.json()).loops.walk.leg };
    L.load({}); out.cleared = Object.keys(L.tuning.loops).length + Object.keys(L.tuning.oneshots).length;
    return out;
  });
  const r = (a, b) => a / b, near = (x, t, tol) => Math.abs(x - t) <= tol;
  const B = R.base.peak;
  ok(near(r(R.leg2.peak.leg, B.leg), 2, .3), `leg x2 -> thigh peak swing x${r(R.leg2.peak.leg, B.leg).toFixed(2)} (want ~2)`);
  ok(R.knee2.peak.knee / B.knee > 1.5, `knee x2 -> shin peak x${r(R.knee2.peak.knee, B.knee).toFixed(2)} (want > 1.5)`);
  ok(R.arm2.peak.arm / B.arm > 1.4, `arm x2 -> upper-arm peak x${r(R.arm2.peak.arm, B.arm).toFixed(2)} (want > 1.4)`);
  ok(R.elbow2.peak.elbow / B.elbow > 1.2, `elbow x2 -> forearm peak x${r(R.elbow2.peak.elbow, B.elbow).toFixed(2)} (want > 1.2)`);
  ok(near(R.cyc.cross.leg / R.base.cross.leg, .5, .15), `cycle x.5 -> thigh zero crossings ${R.cyc.cross.leg} vs ${R.base.cross.leg} (want ~half)`);
  ok(near(R.cyc.freq / R.base.freq, .5, .03), `cycle x.5 -> phase rate ${R.cyc.freq.toFixed(2)} vs ${R.base.freq.toFixed(2)} Hz`);
  ok(near(R.spd.speed / R.base.speed, .5, .01), `speed x.5 -> ground speed ${R.spd.speed.toFixed(2)} vs ${R.base.speed.toFixed(2)} m/s`);
  const d = (a, b) => Math.max(...a.map((q, i) => Math.abs(q - b[i]))), pd = d(R.s1.pose[0].concat(R.s1.pose[1]), R.s2.pose[0].concat(R.s2.pose[1]));
  ok(pd < 2e-3, `splash dur 2: the pose at 1.2 s equals the dur-1 pose at .6 s (max diff ${pd.toExponential(1)})`);
  ok(near(R.s2.end / R.s1.end, 2, .1), `splash dur 2 ends at ${R.s2.end.toFixed(2)} s vs ${R.s1.end.toFixed(2)} s (want ~2x)`);
  ok(R.s1.release > 0 && near(R.s2.release / R.s1.release, 2, .1), `splash dur 2: the water release fires at ${R.s2.release?.toFixed(2)} s vs ${R.s1.release?.toFixed(2)} s (want ~2x)`);
  ok(R.s3.release > 0 && near(R.s3.release / R.s1.release, .5, .1), `splash dur .5: release at ${R.s3.release?.toFixed(2)} s (want ~half)`);
  ok(R.dEmpty === 0 && R.dOnes === 0, `no tuning == {} == all ones (max diff ${R.dEmpty}, ${R.dOnes})`);
  ok(R.loaded.leg === 1.5 && R.loaded.jump === 1.2 && R.loaded.json === 1.5 && R.cleared === 0, `Load JSON: ${JSON.stringify(R.loaded)}, cleared -> ${R.cleared}`);
  const ui = await p.evaluate(() => { const t = [...document.querySelectorAll('button, select, input[type=range]')].map(e => e.getBoundingClientRect().height); return { n: t.length, min: Math.min(...t) }; });
  ok(ui.min >= 40, `${ui.n} controls, smallest height ${ui.min}px (want >= 40)`);
  await p.setViewportSize({ width: 375, height: 667 }); await p.waitForTimeout(300);
  const ph = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth }));
  ok(ph.sw <= ph.iw + 1, `phone 375: no horizontal overflow (${ph.sw} <= ${ph.iw})`);
  const real = cons.filter(c => !(HAS ? false : /glb hero not used/.test(c)));
  ok(real.length === 0, 'console 0 errors / warnings' + (real.length ? ': ' + real.join(' | ') : '') + (HAS ? '' : ' (the one expected glb-absent warning ignored)'));
  await b.close();
  console.log(fails.length ? `\n${fails.length} FAILED` : '\nALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
