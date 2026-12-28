// docs/t26/b.cjs — T26 part B (day 1 better to play), played with real keys / a real touch stick (bot.cjs).
//   PORT=8000 NODE_PATH=$(npm root -g) node docs/t26/b.cjs <part …>    parts run alone and side by side, ~1 min each; none = all, one after the other
//   first   from the title, no jumps: how soon and how much you can move, up to the end of May Thu's list
//   meet    1-2: you stroll about, the friends come and stay with you; a splashed friend flinches and laughs
//   build   1-9: the six things by hand, the finished mandat clear in the hold, a reload half way
//   chase   1-10: run · still · jump (three pages)
//   d14 d15 d16 d17 d18 d19   that step with real walking: hero behind a building < 5 % of the control time (or under 2 s in all); exactly one marked place when control comes back; no hard cut on a lit picture
// OUT=<folder>: frames of build and chase there. The server must take ~10 connections at once (python's http.server drops some: run parts one by one with it).
const { chromium } = require('playwright'), fs = require('fs');
const URL = `http://127.0.0.1:${process.env.PORT || 8000}/yangon.html`, OUT = process.env.OUT, READ = 1, errs = []; let bad = 0, P, b, AT; // AT: the places (yangon/layout.js CHECKS)
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FAIL ') + t); if (!c) bad++; };
const walkable = s => !s.frozen && !s.steer && !s.arrive && s.vis, control = s => walkable(s) && !s.busy;
const page = (q, vp = { width: 844, height: 390 }) => P.open(q, { vp });
const shot = (p, n) => OUT && p.screenshot({ path: `${OUT}/t26b-${n}.jpg`, type: 'jpeg', quality: 70 });

const parts = {
  async first() {
    const p = await page('new'); let listed = null; const e = await P.drive(p, s => s.paper && (listed = s), { max: 200000, read: READ }); await p.waitForTimeout(300); const R = await P.rec(p); ok(!!e, 'the list is reached');
    const t0 = R[0].t, end = R.at(-1).t, len = end - t0, dur = f => { let t = 0; for (let i = 1; i < R.length; i++) if (f(R[i])) t += R[i].t - R[i - 1].t; return t; };
    let run = 0, worst = 0, at = 0; for (let i = 1; i < R.length; i++) { if (walkable(R[i])) run = 0; else { run += R[i].t - R[i - 1].t; if (run > worst) { worst = run; at = R[i].t; } } }
    const first = (R.find(walkable)?.t ?? 1e9) / 1000, w = dur(walkable) / len, c = dur(control) / len;
    console.log(`     ${(len / 1000).toFixed(0)} s to the list · first control ${first.toFixed(1)} s · can walk ${(w * 100).toFixed(0)} % (of it without a line up ${(c * 100).toFixed(0)} %) · longest without ${(worst / 1000).toFixed(1)} s, up to ${(at / 1000).toFixed(0)} s`);
    ok(first < 25, 'you can move within 25 s of the title'); ok(worst < 25000, 'never more than 25 s without'); ok(w >= .35, 'can walk ≥ 35 % of the time');
  },
  async meet() {
    const p = await page('new&day=1&step=1-2'); const far = []; let k = 0, spl = 0;
    await p.evaluate(() => { window.__one = []; zone.W.tick(() => { const o = zone.people.ngazwe.anim.one; if (o && o !== __one.at(-1)) __one.push(o); }); });
    const e = await P.drive(p, s => s.frozen && s.step === '1-2' && s.n > 18, { max: 180000, read: READ, onLine: async p => far.push(await p.evaluate(() => Math.max(...['ngazwe', 'maythu', 'chocho', 'phoekyaw'].map(k => zone.people[k]).filter(q => q.g.visible).map(q => Math.hypot(q.g.position.x - zone.hero.g.position.x, q.g.position.z - zone.hero.g.position.z))))),
      free: async (p, s) => {
        if (s.talking) { await P.stop(p); return false; }
        if (spl < 2 && s.goal.includes('မေသူ')) { spl++; await P.stop(p); await p.evaluate(() => { const h = zone.hero.g, n = zone.people.ngazwe.g.position; h.rotation.y = Math.atan2(n.x - h.position.x, n.z - h.position.z); }); await P.press(p); await p.waitForTimeout(700); return true; }
        const T = AT.lotWalk[Math.floor(k++ / 25) % 4]; if (Math.hypot(T[0] - s.x, T[1] - s.z) > .6) await P.push(p, ...T, false); else await P.stop(p); await p.waitForTimeout(40); return true; } });
    ok(!!e, 'the huddle comes'); ok(Math.max(...far.slice(0, -1)) < 5, `at every line the friends are with you: farthest ${Math.max(...far).toFixed(1)} m`);
    const one = await p.evaluate(() => __one); ok(one.includes('startle') && one.includes('laugh'), 'splashed: flinches, laughs (' + one.join(' ') + ')');
  },
  async build() {
    const p = await page('new&day=1&step=1-9'); const n = await p.evaluate(() => { window.__put = []; const a = zone.mandat.add; zone.mandat.add = (k, o) => { if (o?.fly) __put.push([k, zone.W.time()]); return a(k, o); }; return 0; });
    let hold = null; const e = await P.drive(p, s => { if (s.goal.endsWith('၆/၆') && s.frozen && !hold) hold = s; return !!hold; }, { max: 100000, read: READ }); await p.waitForTimeout(1300); await shot(p, 'hold');
    const clear = () => p.evaluate(() => { // the share of the mandat (a grid through its body) on the screen and not behind something else
      const { W, L } = zone, T = W.THREE, ray = Object.assign(new T.Raycaster(), { camera: W.cam }), C = W.cam.position, v = new T.Vector3(), q = new T.Vector3(); let seen = 0, all = 0; W.scene.updateMatrixWorld();
      const mine = o => { for (; o; o = o.parent) if (o === zone.mandat.g || zone.mandat.parts?.[o.name]) return true; return false; };
      for (let i = 0; i <= 5; i++) for (let j = 0; j <= 4; j++) for (const z of [-.9, .9]) { v.set(L.STAGE.x - 1.5 + i * .6, .4 + j * .55, L.STAGE.z + z); all++; q.copy(v).project(W.cam); if (Math.abs(q.x) > 1 || Math.abs(q.y) > 1) continue;
        ray.set(C, q.copy(v).sub(C).normalize()); const d = C.distanceTo(v); ray.far = d; let hit = false; for (const h of ray.intersectObjects(W.scene.children, true)) { const o = h.object; if (!o.visible || o.isPoints || o.isSprite) continue; let vis = true; for (let u = o; u; u = u.parent) if (!u.visible) vis = false; if (!vis) continue; if (Math.abs(h.point.x - L.STAGE.x) < 2 && Math.abs(h.point.z - L.STAGE.z) < 1.6) continue; hit = true; break; } if (!hit) seen++; }
      return seen / all; });
    const c = await clear(), put = await p.evaluate(() => __put); ok(!!e && put.length === 6 && put[0][0] === 'floor', `six presses, the floor first: ${put.map(x => x[0]).join(' ')}`); console.log(`     ${(put.at(-1)[1] - put[0][1]).toFixed(0)} s from the first to the last`);
    ok(c >= .8, `the finished mandat clear in the hold: ${(c * 100).toFixed(0)} %`);
    const e2 = await P.drive(p, s => s.step === '1-10', { max: 50000, read: .1 }); ok(!!e2, 'on to 1-10');
    // a reload with half of it up
    const q = await page('new&day=1&step=1-9'); let two = null; await P.drive(q, s => { two = s.goal.endsWith('၂/၆') && !s.frozen; return two; }, { max: 60000, read: .1 }); await q.evaluate(() => { history.replaceState(null, '', location.pathname + '?debug&q=low'); }); await q.reload(); await q.waitForFunction(() => window.zone, null, { timeout: 45000 }); await q.waitForTimeout(1500);
    const s = await q.evaluate(() => ({ step: zone.S().step, parts: zone.S().parts.length, goal: document.getElementById('gtext').textContent, frozen: zone.W.frozen })); ok(s.step === '1-9' && s.parts === 2 && !s.frozen && s.goal.endsWith('၂/၆'), 'a reload goes on where you were: ' + JSON.stringify(s));
  },
  async chase() {
    await Promise.all(['run', 'still', 'jump'].map(async mode => {
      const p = await page('new&day=1&step=1-10', mode === 'jump' ? { width: 1280, height: 800 } : undefined), D = []; let k = 0;
      const e = await P.drive(p, s => s.goal.startsWith('ဟို') && s.talking && D.length > 0, { max: 90000, read: .1, free: async (p, s) => {
        if (!s.goal.startsWith('ဟို')) return false;
        const q = await p.evaluate(() => { const t = zone.thura.g, h = zone.hero.g.position; return { T: zone.W.time(), vis: t.visible, on: __on(t.position.clone().setY(.7)), x: h.x, z: h.z, d: Math.hypot(t.position.x - h.x, t.position.z - h.z) }; }); D.push(q); if (k++ % 6 === 0) await shot(p, `chase-${mode}-${k}`);
        if (mode === 'still') { await p.waitForTimeout(50); return true; } if (mode === 'jump' && q.x > AT.puddleJump[0] && q.x < AT.puddleJump[1]) await p.keyboard.press('Space');
        await P.push(p, q.x + 3, q.x < AT.runEast[0] ? q.z : AT.runEast[mode === 'jump' ? 1 : 2], true); await p.waitForTimeout(25); return true; } });
      await P.stop(p); const V = D.filter(d => d.vis), t = D.at(-1).T - D[0].T, on = V.filter(d => d.on).length / V.length, near = Math.min(...V.map(d => d.d));
      console.log(`     ${mode}: ${t.toFixed(1)} s · in picture ${(on * 100).toFixed(0)} % · nearest ${near.toFixed(1)} m · ${(D.at(-1).x - D[0].x).toFixed(0)} m run`);
      ok(!!e, mode + ': Mum calls'); ok(on >= .9, mode + ': Thura in the picture ≥ 90 %'); ok(V[0].d > 4.5 && V[0].d < 8, `${mode}: he starts ${V[0].d.toFixed(1)} m ahead`);
      if (mode === 'still') ok(t > 8 && t < 14.5, 'still: it ends by itself after ~10 s'); else ok(t >= 6 && t <= 9.6, mode + ': 6–9 s of running'); if (mode === 'jump') ok(near < 3.5, 'a clean run nearly has him');
    }));
  },
};
const cat = async (p, s) => { // 1-5: look at every perch in turn (she is not there, or bolts); after the round she is brought home (win)
  if (s.step !== '1-5' || s.run !== '1-5') return false; if (s.goal.endsWith('သယ်')) { const T = s.x < AT.bikeRound[0] + .9 && s.z > AT.bikeRound[1] + .3 ? AT.bikeRound : s.x < AT.laneMid[0] - 1 ? AT.laneMid : null; if (!T) return false; await P.push(p, ...T, false); await p.waitForTimeout(50); return true; } /* the two with the speaker: round the parked bike */ if (!await p.evaluate(() => !!zone.m2.M.on)) return false; const N = await p.evaluate(() => zone.m2.PERCH.length); p.__i ??= 0; if (p.__i >= N) { if (p.__i++ === N) await p.evaluate(() => zone.m2.win()); return false; }
  await P.walk(p, `() => { const q = zone.m2.PERCH[${p.__i}].base; return { x: q.x, z: q.z }; }`, { r: 1.2, run: true, max: 7000 }); p.__i++; return true; };
const day = (from, to) => async () => {
  const p = await page(`new&day=1&step=${from}`); const e = await P.drive(p, s => s.step === to || s.end, { max: 300000, read: .2, free: cat }); const R = await P.rec(p); if (OUT) fs.writeFileSync(`${OUT}/t26b-${from}.json`, JSON.stringify(R)); ok(!!e, `${from} → ${to}`);
  const C = R.filter(s => control(s) && !s.inside && s.step !== 'pro'), H = C.filter(s => s.hid); ok(H.length / C.length < .05 || H.length < 40 /* 2 s: 1-4 and 1-8 have only 5-8 s of walking */, `behind a building ${(H.length / C.length * 100).toFixed(1)} % of ${C.length} control samples`);
  const back = []; for (let i = 1; i < R.length; i++) if (control(R[i]) && !control(R[i - 1])) { const s = R.slice(i).find(q => q.t > R[i].t + 1500); if (s && control(s) && s.goal === (R.slice(i).find(q => q.t > R[i].t + 700) ?? s).goal) back.push(s); }
  const none = back.filter(s => s.goals !== 1 || !s.goal), known = s => s.goal.startsWith('ပလပ်ခုံ') || s.goal.startsWith('ကိုဇော် ကူ') || s.goals === 0 && s.run === '1-5'; // m2 / m3 (part A): the cat to be found, the plug's ring to be guarded: no one place by design
  ok(!none.filter(s => !known(s)).length, `one marked place and a goal line at ${back.length} hand-backs${none.length ? ' — not: ' + [...new Set(none.map(s => `${s.step} 「${s.goal}」 ${s.goals}`))].join(' · ') : ''}`);
  const cuts = []; for (let i = 1; i < R.length; i++) { const s = R[i], q = R[i - 1]; if (s.t - q.t < 140 && s.black < .4 && q.black < .4 && s.jump > 9) cuts.push(`${s.step} ${(s.t / 1000).toFixed(1)}s ${s.jump} m`); } ok(!cuts.length, 'no hard cut of 9 m on a lit picture' + (cuts.length ? ': ' + cuts.join(' · ') : ''));
};
Object.assign(parts, { d14: day('1-4', '1-5'), d15: day('1-5', '1-6'), d16: day('1-6', '1-7'), d17: day('1-7', '1-8'), d18: day('1-8', '1-9'), d19: day('1-9', 'done') });
(async () => {
  b = await chromium.launch({ args: ['--use-angle=' + (process.platform === 'darwin' ? 'metal' : 'swiftshader'), '--enable-unsafe-swiftshader'] }); P = require('./bot.cjs')({ b, URL, errs }); AT = (await import('../../yangon/layout.js')).CHECKS;
  for (const k of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(parts)) { console.log('== ' + k); try { await parts[k](); } catch (e) { ok(false, k + ' threw ' + e.message.slice(0, 200)); } }
  ok(!errs.length, 'no errors on the page' + (errs.length ? ': ' + [...new Set(errs)].slice(0, 4).join(' | ') : '')); await b.close(); console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
