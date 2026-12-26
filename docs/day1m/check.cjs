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
//   (no ?dt=.2 anywhere: real time, real keys; ONLY=cat runs the three cat parts)
// run: serve the repo (PORT, default 8797), then  NODE_PATH=$(npm root -g) node docs/day1m/check.cjs   (ONLY=right,shots … · ANGLE=metal on a Mac)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const URL = `http://localhost:${process.env.PORT || 8797}/yangon.html`, ROOT = path.join(__dirname, '../..');
const ONLY = process.env.ONLY?.split(','), want = k => !ONLY || ONLY.some(o => k === o || k.startsWith(o + ':'));
const ANGLE = process.env.ANGLE ? [`--use-angle=${process.env.ANGLE}`] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const fails = [], errs = [], log = (...a) => console.log(...a), ok = (c, m) => { log(c ? '  ok  ' : '  FAIL', m); if (!c) fails.push(m); };

// DAY1.md §၅'s rows: [n, id, text]
const MMN = s => +s.replace(/[၀-၉]/g, d => '၀၁၂၃၄၅၆၇၈၉'.indexOf(d));
const rowsOf = sec => { const L = fs.readFileSync(path.join(ROOT, 'docs/script/DAY1.md'), 'utf8').split('\n'), a = L.findIndex(l => l.startsWith(`### ${sec}။`)), z = L.findIndex((l, i) => i > a && l.startsWith('### '));
  return L.slice(a, z).filter(l => /^\| [၀-၉]/.test(l)).map(l => { const c = l.split('|').slice(1, -1).map(s => s.trim()); return [MMN(c[0]), c[2], c[4].replace('{နာမည်}', 'မောင်မောင်').replace('[ဗျ/ရှင်]', 'ဗျ')]; }); };
const ROWS = rowsOf('၅'), ROWS6 = rowsOf('၆');
const row = (n, occ = 1) => ROWS.filter(r => r[0] === n)[occ - 1], row6 = n => ROWS6.find(r => r[0] === n);
const W7 = { fruit: 'ဟဲ့ ဒါ ခရမ်းသီးလေ! ပြန်လဲခဲ့။', egg: 'ဟဲ့ ဒါ ဘဲဥလေ! ပြန်လဲခဲ့။' }; // the two row-7 variants (design §3)
const RIGHT = [1, 0, 1]; // the right button of each menu (m1.js VEG)

(async () => {
  const b = await chromium.launch({ args: ANGLE });
  async function open(q, o = {}) {
    const ctx = await b.newContext({ viewport: o.viewport ?? { width: 1000, height: 600 }, hasTouch: !!o.touch, isMobile: !!o.touch }), p = await ctx.newPage();
    p.on('pageerror', e => errs.push('pageerror ' + e.message)); p.on('console', m => { const t = m.text(); if ((m.type() === 'error' || m.type() === 'warning') && !t.includes("'map'") && !t.includes('GPU stall')) errs.push(t.slice(0, 200)); });
    await p.goto(URL + '?' + q + '&debug&q=low'); await p.waitForFunction(() => window.zone, null, { timeout: 120000 });
    await p.evaluate(fast => { zone.fast = fast; window.__L = []; zone.hud.onLine((n, t, o) => { if (!o?.closed) __L.push({ who: o?.who, text: t }); }); }, o.fast ?? true);
    return p;
  }
  const state = p => p.evaluate(() => ({ step: zone.S().step, busy: zone.hud.busy(), playing: zone.story.playing, talking: zone.hud.talking(), typing: zone.hud.typing(), menu: !document.getElementById('menu').hidden,
    mt: document.getElementById('mtitle').textContent, pulley: !!document.getElementById('pulley'), press: zone.acts.pressing?.label ?? null, goal: document.getElementById('gtext').textContent, n: __L.length }));
  const hold = async (p, want) => { const keys = p.__keys ??= new Set(); for (const k of keys) if (!want.includes(k)) { await p.keyboard.up(k); keys.delete(k); } for (const k of want) if (!keys.has(k)) { await p.keyboard.down(k); keys.add(k); } };
  async function walkTo(p, r) { // hold the arrow keys (camera-relative) until the goal spot is under you, then let go
    const t0 = Date.now();
    while (Date.now() - t0 < 20000) {
      const g = await p.evaluate(() => { const s = zone.SPOTS.find(s => s.goal() && (s.label() || s.auto)); if (!s || zone.hud.busy() || zone.story.playing) return null; const a = s.at(), h = zone.hero.g.position, az = zone.W.orbit.az;
        const dx = a.x - h.x, dz = a.z - h.z; return { d: Math.hypot(dx, dz), r: s.r, auto: !!s.auto, f: -(dx * Math.sin(az) + dz * Math.cos(az)), rt: dx * Math.cos(az) - dz * Math.sin(az) }; });
      if (!g) { await hold(p, []); return null; }
      if (g.d < g.r - .5) { await hold(p, []); return g; }
      const ks = []; if (g.f > .25 * g.d) ks.push('ArrowUp'); if (g.f < -.25 * g.d) ks.push('ArrowDown'); if (g.rt > .25 * g.d) ks.push('ArrowRight'); if (g.rt < -.25 * g.d) ks.push('ArrowLeft');
      await hold(p, ks); await p.waitForTimeout(80);
    }
    await hold(p, []); return null;
  }
  // plan: { picks: [[...], [...], [...]] 'right' | 'wrong' | 'close' per time each menu is asked, pulley: 'auto' | 'tap', until(s), onLine(p, line), onMenu(p, title), onPulley(p) }
  async function play(p, plan) {
    const asked = [], t0 = Date.now(), cnt = [0, 0, 0]; let lastN = 0;
    while (Date.now() - t0 < (plan.max ?? 90000)) {
      const s = await state(p);
      if ((plan.until ?? (s => s.step === '1-5'))(s)) return { asked, s };
      if (s.n > lastN && plan.onLine) { const L = await p.evaluate(() => __L); for (; lastN < L.length; lastN++) await plan.onLine(p, L[lastN], lastN); } else lastN = s.n;
      if (s.pulley) {
        await plan.onPulley?.(p);
        if ((plan.pulley ?? 'auto') === 'auto') await p.evaluate(() => zone.m1.pulley?.auto());
        else { await p.keyboard.down('ArrowRight'); await p.waitForTimeout(60); await p.keyboard.up('ArrowRight'); }
        await p.waitForFunction(() => !document.getElementById('pulley'), null, { timeout: 90000 }); await p.evaluate(f => { zone.fast = f; }, plan.fast ?? true);
      } else if (s.menu) {
        const i = ['…ရွက်', '…သီး', '…ဥ'].findIndex(e => s.mt.endsWith(e)); if (i < 0) { log('   ? menu', s.mt); return { asked, s }; }
        asked.push(i); await plan.onMenu?.(p, s.mt);
        await p.waitForTimeout(320); // (an Enter right after a menu opens is ignored — 250 ms)
        const what = plan.picks?.[i]?.[cnt[i]++] ?? 'right';
        if (what === 'close') { asked.push('close'); await p.keyboard.press('Escape'); }
        else { if ((what === 'right') === (RIGHT[i] === 1)) await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); }
        await p.waitForTimeout(150);
      } else if (s.talking) { if (!s.typing) await p.keyboard.press('KeyE'); } // (zone.fast moves a line on by itself, unless it began while fast was off)
      else if (!s.busy && !s.playing) { const g = await walkTo(p); if (g && !g.auto) { if (plan.pulley === 'tap' && s.press === 'ပုံးထဲ ထည့်') await p.evaluate(() => { zone.fast = false; }); /* (zone.fast steers the pulley) */ await p.waitForTimeout(100); await p.keyboard.press('KeyE'); } }
      await p.waitForTimeout(120);
    }
    log('   timeout', JSON.stringify(await state(p))); return { asked, s: null };
  }
  const texts = L => L.map(l => l.text);
  const five = p => p.evaluate(() => { const c = ['hero', 'ngazwe', 'maythu', 'chocho', 'phoekyaw'].map(k => zone.people[k].g.position); let m = 9; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) m = Math.min(m, Math.hypot(c[i].x - c[j].x, c[i].z - c[j].z)); return +m.toFixed(2); });

  // ---------- M2 (1-5): walking by keys or by the touch stick, E by key or the round button ----------
  const touchOn = async (p, dx, dy) => { // the stick: a finger down left of centre, dragged dx, dy px (null: let go)
    const c = p.__cdp ??= await p.context().newCDPSession(p), vp = p.viewportSize(), o = { x: 110, y: vp.height * .62 };
    if (dx === null) { if (p.__down) { await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); p.__down = false; } return; }
    if (!p.__down) { await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: o.x, y: o.y }] }); p.__down = true; }
    await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: o.x + dx, y: o.y + dy }] });
  };
  const press = async p => { if (p.__touch) { const b = await p.evaluate(() => { const r = document.getElementById('splash').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await p.touchscreen.tap(...b); } else await p.keyboard.press('KeyE'); };
  async function lines(p) { // a typed line: its hook, then on; true while the story / a menu has the screen
    const s = await p.evaluate(() => ({ talking: zone.hud.talking(), typing: zone.hud.typing(), busy: zone.hud.busy() || !!zone.story.playing, n: __L.length }));
    if (s.talking && !s.typing) { if (p.__onLine && s.n > (p.__seen ?? 0)) { p.__seen = s.n; await p.__onLine(p, (await p.evaluate(() => __L.at(-1)))); }
      if (p.__touch) { await touchOn(p, null); await p.touchscreen.tap(p.viewportSize().width * .7, p.viewportSize().height * .4); } else await p.keyboard.press('KeyE'); }
    return s.busy;
  }
  async function steer(p, at, { r = .5, run = false, max = 25000, stop, push = 34 } = {}) { // at: [x, z] or () => [x, z] in the page; holds the keys / the stick that way
    const t0 = Date.now();
    while (Date.now() - t0 < max) {
      if (await lines(p)) { await hold(p, []); await touchOn(p, null); await p.waitForTimeout(90); continue; }
      const g = await p.evaluate(a => { const [x, z] = typeof a === 'string' ? eval(a)() : a, h = zone.hero.g.position, az = zone.W.orbit.az, dx = x - h.x, dz = z - h.z; return { d: Math.hypot(dx, dz), f: -(dx * Math.sin(az) + dz * Math.cos(az)), rt: dx * Math.cos(az) - dz * Math.sin(az) }; }, at);
      if (g.d < r || (stop && await stop())) break;
      if (p.__touch) await touchOn(p, g.rt / g.d * (run ? 50 : push), -g.f / g.d * (run ? 50 : push));
      else { const ks = run ? ['ShiftLeft'] : []; if (g.f > .25 * g.d) ks.push('ArrowUp'); if (g.f < -.25 * g.d) ks.push('ArrowDown'); if (g.rt > .25 * g.d) ks.push('ArrowRight'); if (g.rt < -.25 * g.d) ks.push('ArrowLeft'); await hold(p, ks); }
      await p.waitForTimeout(60);
    }
    await hold(p, []); await touchOn(p, null);
  }
  const SPOT = "() => { const s = zone.SPOTS.find(s => s.goal() && s.label()); const a = s ? s.at() : zone.hero.g.position; return [a.x, a.z]; }";
  async function toSpot(p, label) { // walk to the E spot that says `label` and press E there
    for (const t = Date.now(); ;) { if (!await lines(p) && await p.evaluate(l => zone.acts.pressing?.label === l, label)) break; if (Date.now() - t > 60000) throw new Error('no E spot ' + label); await p.waitForTimeout(90); }
    await steer(p, SPOT, { r: 1.3 }); await p.waitForTimeout(150); await press(p);
    await p.waitForFunction(l => zone.acts.pressing?.label !== l, label, { timeout: 4000 }).catch(() => {});
    if (await p.evaluate(l => zone.acts.pressing?.label === l, label)) log('   E did not take at', label, JSON.stringify(await p.evaluate(() => { const s = zone.SPOTS.find(s => s.goal() && s.label()), h = zone.hero.g.position; return { h: [h.x, h.z], ry: zone.hero.g.rotation.y, pk: zone.people.phoekyaw.g.position, at: s?.at(), busy: zone.hud.busy(), pl: zone.story.playing, frozen: zone.W.frozen, arrive: zone.hero.arrive }; })));
  }
  const m2 = p => p.evaluate(() => zone.m2.state());
  const until = async (p, f, arg, ms = 30000) => { for (const t = Date.now(); Date.now() - t < ms; await p.waitForTimeout(90)) { await lines(p); if (await p.evaluate(f, arg)) return; } throw new Error('timeout: ' + f.toString().slice(0, 80)); }; // (lines move on meanwhile)
  const perch = (p, i) => p.evaluate(i => { const q = zone.m2.PERCH[i].base; return [q.x, q.z]; }, i);
  async function startM2(p) { // walk up to U Ba Tin: the opening, then the mission
    await steer(p, SPOT, { r: 2.0, stop: () => p.evaluate(() => !!zone.acts.running) }); if (!await p.evaluate(() => zone.acts.running)) await press(p);
    await p.waitForFunction(() => zone.acts.running === '1-5', null, { timeout: 20000 });
    for (let k = 0; k < 600; k++) { if (!await lines(p) && (await m2(p)).phase === 'search') break; await p.waitForTimeout(90); }
    await p.waitForTimeout(1200); /* the camera glides back from the last talk shot (.5 s) to following him */
  }
  async function tiptoe(p, i) { // up to her perch at a walk: inside the circle he sneaks by himself; she trots on
    const P = await perch(p, i); let sneak = 0, fast = 0, sum = 0;
    await steer(p, P, { r: .9, max: 40000, stop: async () => { const s = await m2(p), sp = await p.evaluate(() => zone.W.move.speed()); if (s.inC && sp > .1 && s.gait !== 'idle') { if (s.gait === 'sneak') { sneak++; sum += sp; } else fast++; } /* (idle: easing to a stop) */ return s.moving || !!s.out; } });
    for (let k = 0; k < 100 && !(await m2(p)).moving; k++) await p.waitForTimeout(60);
    return { sneak, fast, speed: sneak ? sum / sneak : 0 };
  }
  const solidsIn = p => p.evaluate(() => { const z = zone, inS = q => z.W.solids.some(s => q.x > s.x0 + 1e-3 && q.x < s.x1 - 1e-3 && q.z > s.z0 + 1e-3 && q.z < s.z1 - 1e-3);
    const a = z.hero.g.position, b = z.people.phoekyaw.g.position; return { inside: inS(a) || inS(b), gap: Math.hypot(a.x - b.x, a.z - b.z) }; });

  const seen = p => p.evaluate(() => { const z = zone, T = z.W.THREE, cam = z.W.cam, v = new T.Vector3(), m = new T.Matrix4(), on = q => { v.copy(q).project(cam); return v.z < 1 && Math.abs(v.x) < .97 && Math.abs(v.y) < .97; };
    let prints = 0; for (let i = 0; i < z.m2.paws.count; i++) { z.m2.paws.getMatrixAt(i, m); if (on(v.setFromMatrixPosition(m))) prints++; }
    const g = document.getElementById('gtext'), r = g.getBoundingClientRect();
    let ring = 0; for (let a = 0; a < 6.28; a += .26) if (z.m2.ring.visible && on(v.set(Math.sin(a), 0, Math.cos(a)).multiplyScalar(3.4 * z.m2.ring.scale.x).add(z.m2.ring.position))) ring++; /* (points on the circle on screen) */
    return { prints, ring: ring >= 5, hearts: z.m2.tag.visible && on(z.m2.tag.getWorldPosition(new T.Vector3())),
      goal: { in: r.width > 0 && r.right <= innerWidth && r.bottom <= innerHeight && r.left >= 0, px: parseFloat(getComputedStyle(g).fontSize) } }; });
  async function catPlay(tag, viewport, touch) { // the whole of 1-5 by keys (or the touch stick), tiptoeing every time; a screenshot of every step
    const p = await open('new&day=1&step=1-5', { viewport, touch }); p.__touch = !!touch;
    await p.evaluate(() => document.querySelector('#rot:not([hidden]) button')?.click());
    const snap = n => p.screenshot({ path: path.join(__dirname, `cat-${tag}-${n}.jpg`), type: 'jpeg', quality: 70 });
    p.__onLine = async (q, l) => { const n = { [row6(1)[2]]: 'row1', [row6(4)[2]]: 'row4', [row6(6)[2]]: 'row6', [row6(7)[2]]: 'row7', [row6(8)[2]]: 'row8', [row6(9)[2]]: 'row9', [row6(11)[2]]: 'row11' }[l.text]; if (n) { await p.waitForTimeout(500); await snap(n); } };
    await p.evaluate(() => { zone.fast = false; }); /* (lines wait for E / a tap, so each can be photographed) */
    await startM2(p); await steer(p, [-4.4, -.4], { r: .5 }); await snap('1-search'); /* (by his door, where the prints start) */
    let v = await seen(p); ok(v.prints >= 3 && v.goal.in, `cat ${tag}: the prints from his door on screen (${v.prints}), goal 「${await p.evaluate(() => document.getElementById('gtext').textContent)}」`);
    const [x0, z0] = await perch(p, 0); await steer(p, [x0 + 3.9, z0 - 1.8], { r: .6 }); await snap('2-circle');
    for (let i = 0; i < 2; i++) {
      await until(p, i => zone.m2.state().at === i && zone.m2.state().perched, i);
      const t = await tiptoe(p, i);
      ok(t.sneak > 3 && t.fast === 0 && t.speed >= .6, `cat ${tag}: perch ${i + 1}: inside her circle he tiptoes by himself (${t.sneak} sneak samples at ${t.speed.toFixed(2)} m/s, ${t.fast} not)`);
      await p.waitForTimeout(300); await snap(`${3 + i}-trot${i + 1}`);
    }
    await until(p, () => zone.m2.state().at === 2 && zone.m2.state().perched);
    const [x2, z2] = await perch(p, 2); await steer(p, [x2 - 3.2, z2 + .3], { r: .6, stop: () => p.evaluate(() => !!zone.story.playing) });
    for (let k = 0; k < 200 && await lines(p); k++) await p.waitForTimeout(90);
    await snap('5-stand');
    await toSpot(p, 'ငါးခြောက် တောင်း'); for (let k = 0; k < 200 && await lines(p); k++) await p.waitForTimeout(90); await snap('6-fish');
    await toSpot(p, 'ငါးခြောက် ချ');
    await p.waitForFunction(() => zone.m2.state().phase === 'wait' && !zone.hud.busy(), null, { timeout: 20000 }); await snap('7-wait');
    // the wait: still → one heart; into the fish's circle → they fall; out and walking about → they fall; still → they fill
    const H = () => m2(p).then(s => s.hearts);
    await p.waitForFunction(() => zone.m2.state().hearts >= .3, null, { timeout: 10000 }); const h0 = await H();
    const F = (await m2(p)).fish, out = await p.evaluate(([x, z]) => { const h = zone.hero.g.position, d = Math.hypot(h.x - x, h.z - z) || 1; return [x + (h.x - x) / d * 3.6, z + (h.z - z) / d * 3.6]; }, F);
    for (let k = 0; k < 2; k++) await steer(p, [out[0] + (k % 2 ? .8 : -.8), out[1]], { r: .3, max: 1200 }); const h1 = await H();
    await steer(p, F, { r: 1.4 }); await snap('8-too-close'); const h2 = await H();
    ok(h1 < h0 && h2 < h1, `cat ${tag}: the hearts fall walking about outside (${h0} → ${h1}) and in the fish's circle (→ ${h2})`);
    await steer(p, out, { r: .4 });
    const t0 = Date.now(); let r8 = false;
    while (Date.now() - t0 < 30000) { if (await lines(p)) r8 = true; const s = await m2(p); if (s.phase !== 'wait') break; if (s.hearts >= .6 && !p.__s6) { p.__s6 = 1; await snap('9-hearts'); } await p.waitForTimeout(100); }
    ok((await m2(p)).phase !== 'wait', `cat ${tag}: standing still outside, the hearts fill and she comes down`);
    await p.waitForTimeout(1800); await snap('10-eat');
    await until(p, () => zone.m2.state().phase === 'follow'); await p.waitForTimeout(600); await snap('11-follow');
    for (const q of [[-.5, -2.6], [-4, -2.6]]) await steer(p, q, { r: .5 }); /* (round the cart) */
    await toSpot(p, 'ဦးဘတင်'); for (let k = 0; k < 300 && await lines(p); k++) await p.waitForTimeout(90);
    await toSpot(p, 'မ');
    await p.waitForFunction(() => zone.m2.state().carry && !zone.hud.busy(), null, { timeout: 20000 }); await snap('12-carry');
    await p.evaluate(() => { const z = zone, w = window.__pair = { n: 0, inside: 0, lo: 9, hi: 0 }, S = z.W.solids, inS = q => S.some(s => q.x > s.x0 + 1e-3 && q.x < s.x1 - 1e-3 && q.z > s.z0 + 1e-3 && q.z < s.z1 - 1e-3);
      (function f() { if (!z.m2.state().carry) return; const a = z.hero.g.position, b = z.people.phoekyaw.g.position, g = Math.hypot(a.x - b.x, a.z - b.z); w.n++; if (inS(a) || inS(b)) w.inside++; w.lo = Math.min(w.lo, g); w.hi = Math.max(w.hi, g); requestAnimationFrame(f); })(); });
    await steer(p, [-8.6, -1.0], { r: .2, max: 2500 }); // into the flats' wall
    await steer(p, [-4.2, -2.8], { r: .4 }); await steer(p, [-2.0, -2.8], { r: .4 });
    await steer(p, [-2.0, -1.0], { r: .2, max: 2500 }); await snap('13-cart'); // straight at the cart
    await steer(p, [-2.0, -2.8], { r: .4, max: 4000 }); await steer(p, [-.4, -2.8], { r: .4 }); /* (back, and round the cart: the two of them don't fit between it and the sign) */
    await toSpot(p, 'ချ'); for (let k = 0; k < 300 && (await lines(p) || (await p.evaluate(() => zone.S().step)) === '1-5'); k++) await p.waitForTimeout(90);
    const w = await p.evaluate(() => __pair);
    ok(w.n > 30 && !w.inside && w.lo >= .75 && w.hi <= 1.05, `cat ${tag}: the carry: ${w.n} frames, neither inside a solid (${w.inside}), apart ${w.lo.toFixed(2)}–${w.hi.toFixed(2)} m (gap .9 ± .15)`);
    const L = await p.evaluate(() => __L), st = await p.evaluate(() => ({ step: zone.S().step, got: zone.S().got, m: zone.m2.state() }));
    const exp = [1, 2, 3, 4, 6, 7, 8, 9, 10, 11].map(row6);
    ok(L.length === exp.length && exp.every((e, i) => L[i].who === e[1] && L[i].text === e[2]), `cat ${tag}: rows 1-4, 6-11 verbatim, row 5 never — ${L.length} lines` + (L.length !== exp.length ? ' ' + JSON.stringify(texts(L)) : ''));
    ok(st.step === '1-6' && st.got.includes('speaker') && !st.m.ring && !st.m.prints && !st.m.carry, `cat ${tag}: step ${st.step}, got ${st.got}, nothing of the mission left`);
    await snap('14-done');
    await p.close();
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
        const [x, z] = await perch(p, i); for (const q of i ? [[x + 4.5, z]] : [[-4, -2.6], [.5, -2.6], [.5, 2.3]]) await steer(p, q, { r: .5 }); /* (round the cart, to just outside her circle) */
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
  };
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
