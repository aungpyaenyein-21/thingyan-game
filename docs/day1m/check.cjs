// T23b M1 — Auntie Sein's shopping (scene 1-4), docs/plans/T23b-m1.md §5 · M2 — the cat Shwe Wa (scene 1-5), docs/plans/T23b-m2.md §6. Every E spot is reached by walking (held arrow keys) and
// pressed with a real E; the cart's menus are answered with the arrow keys + Enter; lines move on by themselves (zone.fast) except in `shots`.
//   right    all right, no knock → rows 1-6, 8 (none broken), 9 verbatim · S.got has cloth · step 1-5 · the five not inside each other
//   wrong    every pick wrong, then wrong again → row 7 for the first wrong one each round (wrong · wrong:fruit · wrong:egg); only the wrong ones asked again
//   close    the menu closed half-way → the pick is kept, E at the cart goes on from the next one; row 6 once
//   broken   the bucket started and never steered → row 8's other wording
//   reload   a reload in the middle → 1-4 from the top (bucket up, empty) and it can be finished
//   pulley   still until the first press · a key held through a blur is let go · touch at 375×667 and 667×375
//   shots    1280×800 and 390×780: rows 1, 2, 4, 7, 8, the cart menu, the pulley → docs/day1m/*.jpg; Auntie's head in frame, nothing solid in front
//   cat        (T34: the search) 1-5 from his door to the tick on the frozen clock, by the keys: one clue asked, the look up, the fish, her coming down, the walk home (he runs once: row 4), U Ba Tin, the carry ·
//              rows 1 2 3 6 7 4 9 10 11 in the box, row 8 the bubble · step 1-6, S.got has speaker, 3 flowers · cat-desk-*.jpg (1280×800)
//   cat:run    run with her: she sits, row 4 once; something takes her: row 5 once · a reload in the middle of the search: 1-5 again, no cat, no stamps left
//   cat:phone  the same play at 390×780 (the keys, not the stick) · cat:small 375×667: the goal line, the call's button, her chip, the hearts on screen · cat-phone-*.jpg, cat-small-*.jpg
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

const P = require('./play.cjs'), { ROWS, ROWS6, row, row6, row7, W7, RIGHT } = P, M2 = require('../m2/bot.cjs'); // (M2: T34, mission 2's frame-stepped bot)

(async () => {
  const b = await chromium.launch({ args: ANGLE }), { open: open5 } = require('../map/frozen.cjs')(b), PORT5 = +(process.env.PORT || 8797);
  // T34: 1-5 played from his door to the tick at one size, a picture of each beat (cat-<tag>-*.jpg): the search (one clue asked, the prints read), the look up, the fish, her coming down, the walk home (he runs once: row 4; a piece before each zone), U Ba Tin, the carry
  async function catNew(tag, vp) {
    const p = await M2.start(open5, PORT5, { vp }), snap = n => M2.shot(p, path.join(__dirname, `cat-${tag}-${n}.jpg`)), until = (f, s) => M2.until(p, f, s); await p.evaluate(() => { window.__cue = []; new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) if (n.classList?.contains('cuebub')) __cue.push(n.textContent); }).observe(document.body, { childList: true }); });
    await M2.step(p, 120); await snap('1-search'); await M2.walk(p, [-3.6, -1.6], { r: .5 }); await M2.walk(p, [-4.6, 21.6], { r: 1.2 }); const ask = await M2.press(p); await M2.step(p, 110); await snap('2-ask'); await until(() => zone.m2.M.read.includes('ball'), 8);
    await M2.walk(p, () => [zone.m2.AT.tree[0] + 1.6, zone.m2.AT.tree[1] + 3.0], { r: .6, run: true }); const up = await M2.press(p); await M2.step(p, 230); await snap('3-lookup'); await until(() => !document.getElementById('dlg').hidden, 8); await M2.step(p, 40); await snap('4-row6'); const fnd = await M2.found(p);
    await M2.walk(p, [-1.7, -2.3], { r: .9, run: true }); const beg = await M2.press(p); await until(() => !document.getElementById('dlg').hidden, 8); await M2.step(p, 40); await snap('5-row7'); await until(() => (__m.tick(), zone.m2.M.phase === 'back' && !zone.hud.busy() && !zone.story.playing), 30);
    await M2.walk(p, () => zone.m2.AT.put, { r: .9, run: true }); const put = await M2.press(p); await until(() => !!document.querySelector('.cuebub'), 10); await M2.step(p, 30); await snap('6-row8'); await M2.step(p, 200); await snap('7-eat'); await until(() => zone.m2.M.phase === 'home' && !zone.hud.busy(), 60);
    await M2.walk(p, [-42.2, -18], { run: true, each: () => zone.m2.H.sat || null }); await until(() => !document.getElementById('dlg').hidden, 8); await M2.step(p, 40); await snap('8-row4'); await M2.free(p); await M2.walk(p, () => [zone.m2.cat.g.position.x, zone.m2.cat.g.position.z + 1.4], { r: .6 }); await M2.step(p, 20);
    await M2.walk(p, [-42.3, -15.5], {}); await snap('9-hearts'); const ev = await M2.walkHome(p, M2.WAYS.west, { before: ['wallcat', 'dog'] }); await snap('10-door'); const s = await M2.st(p), unc = await M2.finish(p), L = await p.evaluate(() => __m.lines.map(l => l[1])), cue = await p.evaluate(() => __cue), end = await M2.st(p);
    const exp = [1, 2, 3, 6, 7, 4, 9, 10, 11].map(n => row6(n)[2]); ok(L.join('|') === exp.join('|') && cue.join() === row6(8)[2], `cat ${tag}: rows 1 2 3 6 7 4 9 10 11 in the box in that order, row 8 the bubble (${L.length} lines, ${cue.length} bubble)`);
    ok([ask, up, beg, put, unc].join() === 'မေးမယ်,အပေါ် ကြည့်,ငါးခြောက် တောင်း,ငါးခြောက် ချ,ဦးဘတင်' && fnd, `cat ${tag}: the presses ${[ask, up, beg, put, unc].join(' · ')}`);
    const st = await p.evaluate(() => ({ step: zone.S().step, got: zone.S().got, last: zone.acts.last, five: ['hero', 'ngazwe', 'maythu', 'phoekyaw', 'chocho'].map(k => zone.people[k].g.position) })), close = Math.min(...st.five.flatMap((a, i) => st.five.slice(i + 1).map(b => Math.hypot(a.x - b.x, a.z - b.z))));
    ok(st.step === '1-6' && st.got.includes('speaker') && st.last?.mark === 3 && s.left === 0 && close > .3, `cat ${tag}: step ${st.step}, got ${st.got}, she never left (${ev.join(' · ')}): ${st.last?.mark} flowers, the five ${close.toFixed(2)} m apart at least`); await snap('11-done'); await p.context().close();
  }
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
    // T34: 1-5 is the search now (docs/plans/T34-m2-search.md). Its four parts run on the frozen clock, frame-stepped, the hero walked by the keys (docs/m2/bot.cjs); the whole of it is docs/m2/check.cjs
    async cat() { await catNew('desk', { width: 1280, height: 800 }); },
    async 'cat:phone'() { await catNew('phone', { width: 390, height: 780 }); },
    async 'cat:small'() { // 375 × 667: the goal line, the call's button, her chip, the hearts and the pieces on screen and readable
      const p = await M2.start(open5, PORT5, { vp: { width: 375, height: 667 }, skip: true }), box = sel => p.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { in: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && r.width > 0, px: parseFloat(getComputedStyle(e).fontSize), text: e.textContent }; }, sel);
      await M2.until(p, () => zone.m2.M.phase === 'trip' && !zone.hud.busy()); let g = await box('#gtext'); ok(g.in && g.px >= 12, `cat:small 375×667: the goal line 「${g.text}」 in (${g.px}px)`);
      await p.evaluate(() => { zone.m2.M.phase = 'search'; zone.m2.M.finding = false; __m.put(-40.4, -19.4); }); await M2.step(p, 30); const pr = await box('#ptext'); await M2.press(p); await M2.step(p, 70); const chip = await box('.m2c'); ok(pr?.in && pr.text === 'ရွှေဝါ!' && pr.px >= 12 && chip?.in, `cat:small: the button says ရွှေဝါ! (${pr?.px}px) and her chip is on screen`); await M2.shot(p, path.join(__dirname, 'cat-small-call.jpg'));
      await p.evaluate(() => { zone.m2.M.phase = 'trip'; }); await M2.toHome(p); await M2.walk(p, [-42.2, -19], {}); g = await box('#gtext'); const tag = await p.evaluate(() => { const c = zone.m2.cat.g.position; return !!__m.onScreen(c, .9) && zone.m2.tag.visible; }); ok(g.in && g.text.includes('🐟🐟🐟') && tag, `cat:small: 「${g.text}」 in, the hearts over her on screen`); await M2.shot(p, path.join(__dirname, 'cat-small-hearts.jpg')); await p.context().close();
    },
    async 'cat:run'() { // run with her: she sits, row 4 once · something takes her: row 5 once · a reload in the middle of the search: 1-5 again, nothing of the mission left
      const p = await M2.start(open5, PORT5, { skip: true }); await M2.toHome(p); await M2.walk(p, [-42.2, -13], { run: true, each: () => zone.m2.H.sat || null }); let s = await M2.st(p); ok(s.sat, `cat:run: she sits down when he runs (${s.walked} m)`); await M2.free(p);
      await M2.walk(p, () => [zone.m2.cat.g.position.x, zone.m2.cat.g.position.z + 1.4], { r: .6 }); await M2.step(p, 20); const ev = await M2.walkHome(p, M2.WASH, { stay: ['washing'] }), L = await p.evaluate(() => __m.lines.map(l => l[1]));
      ok(L.filter(t => t === row6(4)[2]).length === 1 && L.filter(t => t === row6(5)[2]).length === 1 && ev.includes('taken:washing'), `cat:run: row 4 once, row 5 once (${ev.join(' · ')})`); await p.context().close();
      const q = await M2.start(open5, PORT5); await M2.walk(q, [-3.6, -1.6], { r: .5 }); await q.evaluate(() => { __m.put(-4.6, 21.4); }); await M2.step(q, 30); await M2.press(q); await M2.until(q, () => zone.m2.M.read.includes('ball'), 10); const before = await M2.st(q);
      await q.reload(); await q.waitForFunction(() => window.zone?.W, null, { timeout: 60000, polling: 200 }); await q.waitForTimeout(1500); await q.evaluate(() => { __f.begin(); __f.blind(); }); await q.evaluate(() => __f.step(60));
      const r = await q.evaluate(() => ({ step: zone.S().step, armed: zone.acts.armed, running: zone.acts.running, m: zone.m2.state(), stamps: zone.hud.stamps().length, m2: zone.S().m2 ?? null }));
      ok(before.read.length === 2 && r.step === '1-5' && r.armed === '1-5' && !r.running && !r.m.cat && r.m.phase === 'off' && !r.stamps && !r.m2, 'cat:run reload in the search: 1-5 armed again, no cat, no stamps, no checkpoint: ' + JSON.stringify({ step: r.step, armed: r.armed, phase: r.m.phase, cat: r.m.cat, stamps: r.stamps })); await q.context().close();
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
