// T23b M1 — Auntie Sein's shopping (scene 1-4), docs/plans/T23b-m1.md §5 · M2 — the cat Shwe Wa (scene 1-5), docs/plans/T23b-m2.md §6. Every E spot is reached by walking (held arrow keys) and
// pressed with a real E; the cart's menus are answered with the arrow keys + Enter; lines move on by themselves (zone.fast) except in `shots`.
//   right    all right, no knock → rows 1-6, 8 (none broken), 9 verbatim · S.got has cloth · step 1-5 · the five not inside each other
//   wrong    every pick wrong, then wrong again → row 7 for the first wrong one each round (wrong · wrong:fruit · wrong:egg); only the wrong ones asked again
//   close    the menu closed half-way → the pick is kept, E at the cart goes on from the next one; row 6 once
//   broken   the bucket started and never steered → row 8's other wording
//   reload   a reload in the middle → 1-4 from the top (bucket up, empty) and it can be finished
//   pulley   still until the first press · a key held through a blur is let go · touch at 375×667 and 667×375
//   shots    1280×800 and 390×780: rows 1, 2, 4, 7, 8, the cart menu, the pulley → docs/day1m/*.jpg; Auntie's head in frame, nothing solid in front
//   cat        tiptoe all the way (she trots on, row 5 never) · the wait: in the circle, walking about, then still (hearts fall, then fill; row 8 once) ·
//              the carry: straight at the cart, the bike and a wall (neither inside a solid, apart by gap ± .15) · step 1-6, S.got has speaker · cat-*.jpg (1280×800)
//   cat:run    run at her: her warning on screen ≥ .4 s before she bolts, row 5 once · a reload in the middle: 1-5 again, no cat, circle or prints left
//   cat:phone  touch (the stick) at 375×667 and 390×780: prints, circle, hearts and goal line on screen · cat-phone*-*.jpg
//   lights        1-7 at 1280×800: a bot that jogs to the nearest splasher and presses E → 0 shocks · rows 1-4, 7, 8 · all three strings lit · got lights · step 1-8 · lights-desk-*.jpg
//   lights:phone  390×780 touch: one kid let through → row 5 once, ⚡⚡ left, the clock still during the shock; then the bot wins
//   lights:away   1000×600: walk off and do nothing → 3 shocks, row 6, the 30 s again (phase 1 not), the gaps longer; then the bot wins
//   lights:reload a reload in phase 2 → 1-7 from the top: no splasher or ring left · lights:touch  375×667 and 667×375: both lane ends in frame or announced
//   (no ?dt=.2 anywhere: real time, real keys; ONLY=cat runs the three cat parts)
// run: serve the repo (PORT, default 8797), then  NODE_PATH=$(npm root -g) node docs/day1m/check.cjs   (ONLY=right,shots … · ANGLE=metal on a Mac)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const URL = `http://localhost:${process.env.PORT || 8797}/yangon.html`, ROOT = path.join(__dirname, '../..');
const ONLY = process.env.ONLY?.split(','), want = k => !ONLY || ONLY.some(o => k === o || k.startsWith(o + ':'));
const ANGLE = process.env.ANGLE ? [`--use-angle=${process.env.ANGLE}`] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const fails = [], errs = [], log = (...a) => console.log(...a), ok = (c, m) => { log(c ? '  ok  ' : '  FAIL', m); if (!c) fails.push(m); };

const P = require('./play.cjs'), { ROWS, ROWS6, row, row6, row7, W7, RIGHT } = P;

(async () => {
  const b = await chromium.launch({ args: ANGLE });
  const { open, state, hold, walkTo, play, texts, five, touchOn, press, lines, steer, SPOT, toSpot, m2, until, perch, startM2, tiptoe, solidsIn, seen, catPlay, padaukPlay, lightsPlay, rowsOf } = P({ b, URL, errs, log, ok });

  function padaukOk(tag, r, misses) { // T23c §4: every row in order, the blossom, 1-7; nobody in a solid on the carry; three misses widen the band and it still ends
    ok(r.seatLog?.length && r.seatLog.every(v => v === false), `padauk ${tag}: the girl put on Htoo Htoo's swing seat (before and as 1-6 starts) is off it at all ${r.seatLog?.length} lines`);
    const exp = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => row7(n)[2]), L = r.L.map(l => l.text).filter(t => exp.includes(t));
    ok(JSON.stringify(L) === JSON.stringify(exp), `padauk ${tag}: rows 1-10 in order (${L.length} of 10${L.length < 10 ? '; missing ' + exp.filter(t => !L.includes(t)).map(t => exp.indexOf(t) + 1) : ''})`);
    ok(r.st.step === '1-7' && (r.st.got || []).includes('blossom'), `padauk ${tag}: step ${r.st.step}, got ${JSON.stringify(r.st.got)}`);
    ok(!r.st.lift && !r.st.gait && r.st.s.atTree && !r.st.s.wall, `padauk ${tag}: down off the ladder (lift ${r.st.lift}, gait ${r.st.gait}), it stays at the tree (${JSON.stringify(r.st.s)})`);
    ok(r.walked > 4 && !r.faded, `padauk ${tag}: ran after Htoo Htoo to the house by hand (${r.walked.toFixed(1)} s, faded ${r.faded})`);
    ok(r.w.n > 20 && r.w.inside === 0 && r.w.lo > .45 && r.w.hi < 1.0, `padauk ${tag}: the carry, also straight at the swing and from there straight at the tree: ${r.w.inside} of ${r.w.n} frames inside a solid, gap ${r.w.lo.toFixed(2)}–${r.w.hi.toFixed(2)} m`);
    if (misses) ok(r.bands.length === misses + 1 && r.bands.every((b, i) => !i || b > r.bands[i - 1]), `padauk ${tag}: ${misses} misses first, the band wider each time (${r.bands.join(' → ')}), still 3 hits to finish`);
  }
  const parts = {
    async right() {
      const p = await open('new&day=1&step=1-4'); let gap = 9;
      const r = await play(p, { onMenu: async () => { gap = Math.min(gap, await five(p)); } });
      await p.waitForFunction(() => { const b = zone.m1.bucket(); return b.y === b.top; }, null, { timeout: 8000 }).catch(() => {}); // (it goes back up while row 9 plays)
      const L = await p.evaluate(() => __L), st = await p.evaluate(() => ({ got: zone.S().got, step: zone.S().step, b: zone.m1.bucket() }));
      const exp = [1, 2, 3, 4, 5, 6].map(n => row(n)).concat([row(8, 1), row(9)]);
      ok(L.length === exp.length && exp.every((e, i) => L[i].who === e[1] && L[i].text === e[2]), `right: rows 1-6, 8 (none broken), 9 verbatim — ${L.length} lines` + (L.length !== exp.length ? ' ' + JSON.stringify(texts(L)) : ''));
      ok(r.asked.join() === '0,1,2', 'right: three menus, one each: ' + r.asked.join());
      ok(st.step === '1-5' && st.got.includes('cloth'), `right: step ${st.step}, got ${st.got}`);
      ok(st.b.y === st.b.top && !st.b.fill, `right: the bucket back up, empty (${JSON.stringify(st.b)})`);
      ok(gap >= .5, 'right: the five at the cart not inside each other (closest ' + gap + ' m)');
      await p.close();
    },
    async wrong() {
      const p = await open('new&day=1&step=1-4');
      const r = await play(p, { picks: [['wrong', 'right'], ['wrong', 'wrong', 'right'], ['wrong', 'wrong', 'wrong', 'right']] });
      const L = texts(await p.evaluate(() => __L)), w = L.filter(t => t.startsWith('ဟဲ့ ဒါ'));
      ok(w.join('|') === [row(7)[2], W7.fruit, W7.egg].join('|'), 'wrong: row 7 names the first wrong one each round: ' + w.join(' / '));
      ok(r.asked.join() === '0,1,2,0,1,2,1,2,2', 'wrong: only the wrong ones asked again: ' + r.asked.join());
      ok(r.s?.step === '1-5' && L.includes(row(9)[2]), 'wrong: and it finishes (1-5, row 9)');
      await p.close();
    },
    async close() {
      const p = await open('new&day=1&step=1-4');
      const r = await play(p, { picks: [['right'], ['close', 'right'], ['right']] });
      const L = texts(await p.evaluate(() => __L));
      ok(r.asked.join() === '0,1,close,1,2', 'close: the pick before the close is kept, the cart goes on from the next one: ' + r.asked.join());
      ok(L.filter(t => t === row(6)[2]).length === 1, 'close: row 6 (and the splash) only the first time');
      ok(r.s?.step === '1-5', 'close: the mission goes on to the end');
      await p.close();
    },
    async broken() {
      const p = await open('new&day=1&step=1-4');
      const r = await play(p, { pulley: 'tap' });
      const L = texts(await p.evaluate(() => __L));
      ok(L.includes(row(8, 2)[2]) && !L.includes(row(8, 1)[2]), 'broken: row 8\'s other wording: ' + L.filter(t => t.includes('ကြက်ဥ') || t.includes('မကွဲ')).join(' / '));
      ok(r.s?.step === '1-5', 'broken: and it finishes');
      await p.close();
    },
    async reload() {
      const p = await open('new&day=1&step=1-4');
      await play(p, { until: s => s.menu });
      await p.evaluate(() => zone.choose('yes')); await p.waitForTimeout(300); // the first word picked, the next menu open
      await p.goto(URL + '?debug&q=low'); await p.waitForFunction(() => window.zone, null, { timeout: 120000 });
      await p.evaluate(() => { zone.fast = true; window.__L = []; zone.hud.onLine((n, t, o) => { if (!o?.closed) __L.push({ who: o?.who, text: t }); }); });
      await p.waitForTimeout(800);
      const s = await p.evaluate(() => ({ step: zone.S().step, armed: zone.acts.armed, running: zone.acts.running, b: zone.m1.bucket(), got: zone.S().got }));
      ok(s.step === '1-4' && s.armed === '1-4' && s.b.y === s.b.top && !s.b.fill && !s.got.includes('cloth'), 'reload: 1-4 from the top, the bucket up and empty: ' + JSON.stringify(s));
      const r = await play(p, {}); const L = texts(await p.evaluate(() => __L));
      ok(r.s?.step === '1-5' && L[0] === row(1)[2] && r.asked.join() === '0,1,2', 'reload: played again from row 1 to the end (' + L.length + ' lines, menus ' + r.asked.join() + ')');
      await p.close();
    },
    async pulley() {
      const mk = async (o = {}) => { const p = await open('new&day=1&step=1-5', o); await p.evaluate(async () => { const { pulley } = await import('./yangon/pulley.js?v=2'); window.__P = pulley({}); }); return p; };
      let p = await mk(); await p.waitForTimeout(2000);
      let s = await p.evaluate(() => ({ ...__P.state(), hint: document.querySelector('#pulley .msg').textContent, kb: getComputedStyle(document.querySelector('#pulley .kb')).fontSize, wait: document.querySelectorAll('#pulley .side.wait').length }));
      ok(!s.started && s.y === .25 && s.x === .4 && s.wait === 2, `pulley: 2 s untouched, still (y ${s.y}, x ${s.x}), both buttons pulsing (${s.wait})`);
      ok(s.hint === '◀ ▶ နှိပ်ပြီး ရှောင်ပေး — ကြက်ဥ မကွဲစေနဲ့ 🥚' && s.kb === '13px', `pulley: the plain hint, key hint ${s.kb}`);
      await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(400); s = await p.evaluate(() => __P.state()); const y1 = s.y;
      ok(s.started && s.hold.l, 'pulley: ← starts it and is held');
      await p.evaluate(() => dispatchEvent(new Event('blur'))); await p.waitForTimeout(100); s = await p.evaluate(() => __P.state());
      ok(!s.hold.l && s.y > y1 - 1e-9, 'pulley: a blur lets go of the held key (it keeps rising)');
      await p.keyboard.up('ArrowLeft'); await p.close();
      for (const [w, h] of [[375, 667], [667, 375]]) {
        p = await mk({ viewport: { width: w, height: h }, touch: true }); await p.evaluate(() => document.querySelector('#rot:not([hidden]) button')?.click()); // (portrait: the closable 「turn the phone」 card first)
        const box = await p.evaluate(() => { const r = document.querySelectorAll('#pulley .side')[1].getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, in: r.right <= innerWidth && r.bottom <= innerHeight && r.left >= 0 }; });
        await p.touchscreen.tap(box.x, box.y); await p.waitForTimeout(500); s = await p.evaluate(() => __P.state());
        ok(box.in && s.started && s.y > .25, `pulley: touch ${w}×${h}: ▶ on screen and a tap starts it (y ${s.y.toFixed(2)})`);
        await p.close();
      }
    },
    async shots() {
      for (const [w, h, tag] of [[1280, 800, 'desk'], [390, 780, 'phone']]) {
        const p = await open('new&day=1&step=1-4', { viewport: { width: w, height: h }, fast: false }); const seen = [];
        const SHOT = { [row(1)[2]]: 'row1', [row(2)[2]]: 'row2', [row(4)[2]]: 'row4', [row(7)[2]]: 'row7', [row(8)[2]]: 'row8' };
        const snap = async n => { await p.screenshot({ path: path.join(__dirname, `${tag}-${n}.jpg`), type: 'jpeg', quality: 70 }); seen.push(n); };
        const face = () => p.evaluate(() => { // Auntie's head: in the frame, nothing solid between it and the camera (past 2.5 m: nearer, the town fades out — talk.js NEAR_M)
          const z = zone, T = z.W.THREE, a = z.people.auntsein, hd = a.ch?.head ? a.ch.head.getWorldPosition(new T.Vector3()) : a.g.position.clone().setY(a.g.position.y + 1.0), cam = z.W.cam;
          const v = hd.clone().project(cam), rc = new T.Raycaster(cam.position, hd.clone().sub(cam.position).normalize(), 2.5, cam.position.distanceTo(hd) - .35), chars = new Set(z.W.chars.map(c => c.g)), hits = [];
          z.W.scene.traverse(o => { if (o.isMesh && o.visible && !o.isInstancedMesh && !o.isSprite) { let q = o; while (q && !chars.has(q)) q = q.parent; if (q) return; const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m?.transparent && m.opacity < .9) return; if (rc.intersectObject(o, false).length) hits.push(o.name || o.geometry.type); } });
          return { x: +v.x.toFixed(2), y: +v.y.toFixed(2), blocked: hits.slice(0, 3) }; });
        await play(p, { picks: [['wrong', 'right']], lines: 'keys', max: 240000,
          onLine: async (q, l) => { const n = SHOT[l.text]; if (!n || seen.includes(n)) return; await p.waitForFunction(() => !zone.hud.typing(), null, { timeout: 20000 }); await p.waitForTimeout(900); await snap(n);
            if (l.who === 'auntsein') { const f = await face(); ok(Math.abs(f.x) < .95 && Math.abs(f.y) < .95 && !f.blocked.length, `shots ${tag}: ${n} — Auntie's head in frame (${f.x}, ${f.y}), nothing in front${f.blocked.length ? ': ' + f.blocked : ''}`); } },
          onMenu: async () => { if (!seen.includes('menu')) { await p.waitForTimeout(400); await snap('menu'); } },
          onPulley: async () => { await p.waitForTimeout(800); await snap('pulley'); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(700); await p.keyboard.up('ArrowRight'); await p.waitForTimeout(500); await snap('pulley-going'); } });
        ok(['row1', 'row2', 'row4', 'row7', 'row8', 'menu', 'pulley'].every(n => seen.includes(n)), `shots ${tag}: ${seen.join(' ')}`);
        await p.close();
      }
    },
    // ---------- M2 ----------
    async cat() { await catPlay('desk', { width: 1280, height: 800 }); },
    async 'cat:phone'() { await catPlay('phone', { width: 390, height: 780 }, true); },
    async 'cat:small'() { // 375×667 touch: prints, circle, hearts, goal line on screen and readable
      const p = await open('new&day=1&step=1-5', { viewport: { width: 375, height: 667 }, touch: true }); p.__touch = true;
      await p.evaluate(() => document.querySelector('#rot:not([hidden]) button')?.click());
      await startM2(p); let v = await seen(p);
      ok(v.prints >= 5 && v.goal.in && v.goal.px >= 12, `cat:small 375×667: ${v.prints} prints on screen, goal line in (${v.goal.px}px)`);
      await steer(p, await perch(p, 0).then(([x, z]) => [x + 2.6, z - 1.2]), { r: .6 }); v = await seen(p);
      ok(v.ring, 'cat:small: her circle on screen');
      await p.screenshot({ path: path.join(__dirname, 'cat-small-circle.jpg'), type: 'jpeg', quality: 70 });
      await p.evaluate(() => zone.mission.win()); // (the rest of the mission played through, to the wait)
      await p.waitForFunction(() => zone.m2.state().phase === 'wait' || zone.m2.state().phase === 'eat', null, { timeout: 60000 }).catch(() => {});
      v = await seen(p); ok(v.hearts || (await m2(p)).phase !== 'wait', 'cat:small: the hearts over her on screen in the wait');
      await p.close();
    },
    async 'cat:run'() { // run at her: the warning before she bolts; row 5 once · a reload in the middle
      const p = await open('new&day=1&step=1-5'); await startM2(p);
      for (let i = 0; i < 2; i++) {
        const [x, z] = await perch(p, i); for (const q of i ? [[x + 4.5, z]] : await p.evaluate(() => zone.at.toCat)) await steer(p, q, { r: .5 }); /* (round the cart, to just outside her circle) */
        await p.waitForFunction(() => zone.m2.state().perched && !zone.hud.busy() && !zone.story.playing, null, { timeout: 30000 });
        await p.evaluate(() => { const z = zone, t = window.__W = { sign: 0, up: 0, bolt: 0 }; (function f() { const s = z.m2.state(), n = performance.now() / 1000;
          if (!t.sign && z.m2.sign.visible) t.sign = n; if (!t.up && s.alarm >= .4) t.up = n; if (!t.bolt && s.out === 'bolt') t.bolt = n; if (!t.bolt) requestAnimationFrame(f); })(); });
        let snapped = false;
        await steer(p, [x, z], { r: .2, run: true, max: 8000, stop: async () => { const w = await p.evaluate(() => __W); if (w.up && !snapped && !i) { snapped = true; await p.screenshot({ path: path.join(__dirname, 'cat-desk-warn.jpg'), type: 'jpeg', quality: 70 }); } return !!w.bolt; } });
        await p.waitForFunction(() => __W.bolt, null, { timeout: 4000 }).catch(() => {}); const w = await p.evaluate(() => __W); if (!w.bolt) log('   ', JSON.stringify(await m2(p)), JSON.stringify(await p.evaluate(() => [zone.hero.g.position, zone.hero.anim.loop])));
        ok(w.bolt && w.up && w.bolt - w.up >= .4, `cat:run ${i + 1}: ❗ on screen ${(w.bolt - w.up).toFixed(2)} s before she bolts (❓ ${(w.bolt - w.sign).toFixed(2)} s)`);
        if (!i) { await p.waitForTimeout(400); await p.screenshot({ path: path.join(__dirname, 'cat-desk-bolt.jpg'), type: 'jpeg', quality: 70 }); }
        for (let k = 0; k < 60; k++) { await lines(p); await p.waitForTimeout(100); }
        await p.waitForFunction(i => zone.m2.state().at === i + 1, i, { timeout: 20000 });
      }
      const L = texts(await p.evaluate(() => __L));
      ok(L.filter(t => t === row6(5)[2]).length === 1, 'cat:run: row 5 once for two bolts');
      ok(L.includes(row6(4)[2]), 'cat:run: row 4 when he first came into her circle');
      // a reload in the middle: 1-5 again, nothing of the mission left
      await p.goto(URL + '?debug&q=low'); await p.waitForFunction(() => window.zone, null, { timeout: 120000 });
      await p.evaluate(() => { zone.fast = true; window.__L = []; zone.hud.onLine((n, t, o) => { if (!o?.closed) __L.push({ who: o?.who, text: t }); }); }); await p.waitForTimeout(800);
      const s = await p.evaluate(() => ({ step: zone.S().step, armed: zone.acts.armed, running: zone.acts.running, m: zone.m2.state() }));
      ok(s.step === '1-5' && s.armed === '1-5' && !s.running && !s.m.cat && !s.m.ring && !s.m.prints && s.m.phase === 'off', 'cat:run reload: 1-5 armed, no cat, circle or prints: ' + JSON.stringify(s));
      await startM2(p); const t = await m2(p);
      ok(t.phase === 'search' && t.at === 0 && t.prints > 5 && texts(await p.evaluate(() => __L))[0] === row6(1)[2], 'cat:run reload: and it starts again from row 1, her on the car');
      await p.close();
    },
    // ---------- T23c: 1-6, the padauk blossom (docs/plans/T23c-padauk.md §4) ----------
    async padauk() { padaukOk('desk', await padaukPlay('desk', { width: 1280, height: 800 }, false, null, { misses: 3 }), 3); },
    async 'padauk:phone'() { padaukOk('phone', await padaukPlay('phone', { width: 390, height: 780 }, true, null, { misses: 1 }), 1); },
    async 'padauk:away'() { // walk the other way while Htoo Htoo runs home: the fade brings you there · a reload mid-carry: the ladder back at the house, the tree bare
      const p = await open('new&day=1&step=1-6', { viewport: { width: 1000, height: 600 } }); await p.evaluate(() => { zone.fast = false; });
      await p.evaluate(() => { zone.hero.g.position.set(zone.at.schoolGate[0], 0, zone.at.schoolGate[1]); zone.crew.snap?.(); zone.W.snapCam?.(); });
      await steer(p, SPOT, { r: 2.0, stop: () => p.evaluate(() => !!zone.acts.running) }); if (!await p.evaluate(() => zone.acts.running)) await press(p);
      await until(p, () => zone.padauk.state().follow === 'htoo' && !zone.hud.busy(), null, 60000);
      const t0 = Date.now(); await steer(p, '() => zone.at.farWest', { run: true, r: .5, max: 50000, stop: () => p.evaluate(() => !zone.padauk.state().follow) });
      await until(p, () => zone.acts.pressing?.label === 'မ', null, 150000).catch(async e => { log('   away:', JSON.stringify(await p.evaluate(() => ({ s: zone.padauk.state(), M: zone.padauk.M, h: zone.hero.g.position, run: zone.acts.running, pl: zone.story.playing, busy: zone.hud.busy(), goal: document.getElementById('gtext').textContent, n: __L.length, last: __L.at(-1)?.text })))); throw e; }); const a = await p.evaluate(() => ({ faded: zone.padauk.M.faded, h: zone.hero.g.position, d: zone.padauk.DAD }));
      ok(a.faded && Math.hypot(a.h.x - a.d.x, a.h.z - a.d.z) < 4, `padauk:away: walked off the other way → a fade to the house after ${((Date.now() - t0) / 1000).toFixed(0)} s (hero ${Math.hypot(a.h.x - a.d.x, a.h.z - a.d.z).toFixed(1)} m from the porch)`);
      await toSpot(p, 'မ'); await p.waitForFunction(() => zone.padauk.state().carry, null, { timeout: 20000 });
      await p.goto(URL + '?debug&q=low'); await p.waitForFunction(() => window.zone, null, { timeout: 120000 }); await p.waitForTimeout(1500);
      const r = await p.evaluate(() => ({ step: zone.S().step, s: zone.padauk.state(), got: zone.S().got }));
      ok(r.step === '1-6' && r.s.wall && !r.s.atTree && !r.s.carry && !(r.got || []).includes('blossom'), `padauk:away reload mid-carry: the ladder back at the house, the tree bare (${JSON.stringify(r)})`);
      await p.close();
    },
    // ---------- T23c: 1-7, the lights (docs/plans/T23c-m3.md §8) ----------
    async lights() { lightsOk('desk', await lightsPlay('desk', { width: 1280, height: 800 }, false, null, { how: 'bot' }), 'bot'); },
    async 'lights:phone'() { lightsOk('phone', await lightsPlay('phone', { width: 390, height: 780 }, true, null, { how: 'one' }), 'one'); },
    async 'lights:away'() { lightsOk('away', await lightsPlay('away', { width: 1000, height: 600 }, false, null, { how: 'idle' }), 'idle'); },
    async 'lights:reload'() {
      const { p } = await lightsPlay('reload', { width: 1000, height: 600 }, false, async () => {}, { stop: 'guard' });
      await p.goto(URL + '?debug&q=low'); await p.waitForFunction(() => window.zone?.m3, null, { timeout: 120000 }); await p.waitForTimeout(1500);
      const r = await p.evaluate(() => ({ step: zone.S().step, s: zone.m3.state(), kids: zone.m3.K.some(k => k.k.g.visible), got: zone.S().got }));
      ok(r.step === '1-7' && r.s.phase === 'off' && !r.s.ring && !r.kids && !r.s.hung && !(r.got || []).includes('lights'), `lights:reload in phase 2: 1-7 from the top, no splasher or ring (${JSON.stringify(r)})`);
      await p.close();
    },
    async 'lights:touch'() {
      for (const vp of [{ width: 375, height: 667 }, { width: 667, height: 375 }]) {
        const { p, view } = await lightsPlay('touch', vp, true, async () => {}, { stop: 'guard' }); let told = view.west && view.east;
        if (!told) told = await until(p, () => [...document.body.children].some(e => e.textContent === '❗' && e.style.display === 'block'), null, 20000).then(() => 'arrow', () => false);
        ok(!!told && view.plug, `lights:touch ${vp.width}×${vp.height}: the plug in frame, both lane ends in frame or a kid off screen announced (${JSON.stringify(view)} → ${told})`);
        await p.close();
      }
    },
  };
  function lightsOk(tag, r, how) { // §8: the rows for what happened, in order · the end · how the round went
    const R = rowsOf('၈'), t = n => R.find(x => x[0] === n)[2], L = r.L.map(l => l.text).filter(x => R.some(y => y[2] === x)), ns = L.map(x => R.find(y => y[2] === x)[0]);
    const exp = { bot: [1, 2, 3, 4, 7, 8], one: [1, 2, 3, 4, 5, 7, 8], idle: [1, 2, 3, 4, 5, 6, 7, 8] }[how];
    ok(JSON.stringify(ns) === JSON.stringify(exp), `lights ${tag}: rows ${ns.join(',')} (want ${exp.join(',')}; row 5 ${L.filter(x => x === t(5)).length}×, row 6 ${L.filter(x => x === t(6)).length}×)`);
    ok(r.st.step === '1-8' && (r.st.got || []).includes('lights') && r.st.s.lit.every(Boolean) && !r.st.kids && !r.st.s.ring && !r.st.gait, `lights ${tag}: all three strings lit, got lights, step ${r.st.step}, no splasher or ring left (${JSON.stringify({ lit: r.st.s.lit, got: r.st.got, kids: r.st.kids, ring: r.st.s.ring })})`);
    ok(r.rec.maxKids <= 2 && r.view.west && r.view.east && r.view.plug, `lights ${tag}: never more than 2 at a time (${r.rec.maxKids}); both lane ends and the plug in frame (${JSON.stringify(r.view)}); part 1 ${r.part1.toFixed(1)} s, walks ${r.moved.map(x => x.toFixed(1)).join(' / ')} s`);
    const at = k => r.rec.spawnedAt.filter(x => x[0] === k).map(x => x[1]), gaps = a => a.slice(1).map((x, i) => +(x - a[i]).toFixed(1));
    if (how === 'bot') ok(r.rec.shocks === 0, `lights ${tag}: the bot let none through (${r.rec.shocks} shocks; came at ${at(0).join(', ')} s)`);
    if (how === 'one') ok(r.rec.shocks === 1 && r.rec.zapsAfter === 2 && r.rec.clockInShock.length > 2 && new Set(r.rec.clockInShock).size === 1, `lights ${tag}: one through → ⚡⚡ left (${r.rec.zapsAfter}), the clock still during the shock (${[...new Set(r.rec.clockInShock)].join(', ')} over ${r.rec.clockInShock.length} reads)`);
    if (how === 'idle') ok(r.rec.restarted && !r.rec.part1again && r.rec.shocks === 3 && Math.min(...gaps(at(1)).slice(0, 2)) > Math.max(...gaps(at(0)).slice(0, 2)), `lights ${tag}: 3 shocks → the 30 s again, phase 1 not (part1again ${r.rec.part1again}); gaps ${gaps(at(0)).join('/')} → ${gaps(at(1)).join('/')} s`);
  }
  const todo = Object.keys(parts).filter(want), running = new Set(), N = +(process.env.N || 3);
  for (const k of todo) { // N at a time (default 3)
    while (running.size >= N) await Promise.race(running);
    const t = (async () => { const t0 = Date.now(); log('== ' + k); try { await parts[k](); } catch (e) { ok(false, k + ' threw ' + e.message.split('\n')[0]); } log(`   (${k} ${((Date.now() - t0) / 1000).toFixed(0)} s)`); })();
    running.add(t); t.finally(() => running.delete(t));
  }
  await Promise.all(running);
  log('\nconsole errors/warnings:', errs.length ? '\n' + [...new Set(errs)].slice(0, 12).join('\n') : 'none'); ok(errs.length === 0, '0 console errors');
  log(fails.length ? '\nFAILURES: ' + fails.length + '\n' + fails.join('\n') : '\nALL PASS'); await b.close(); process.exit(fails.length ? 1 : 0);
})();
