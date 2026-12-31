// docs/day1m's play helpers (T23b), shared with docs/talkcam/check.cjs: open a page, play 1-4 (play) and 1-5 (catPlay) by real keys / touch.
//   require('./play.cjs')({ b, URL, errs, log, ok }) → { open, play, catPlay, steer, toSpot, lines, … } · .ROWS / .row / .row6 / .W7 / .RIGHT
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../..');
// DAY1.md §၅'s rows: [n, id, text]
const MMN = s => +s.replace(/[၀-၉]/g, d => '၀၁၂၃၄၅၆၇၈၉'.indexOf(d));
const rowsOf = sec => { const L = fs.readFileSync(path.join(ROOT, 'docs/script/DAY1.md'), 'utf8').split('\n'), a = L.findIndex(l => l.startsWith(`### ${sec}။`)), z = L.findIndex((l, i) => i > a && l.startsWith('### '));
  return L.slice(a, z).filter(l => /^\| [၀-၉]/.test(l)).map(l => { const c = l.split('|').slice(1, -1).map(s => s.trim()); return [MMN(c[0]), c[2], c[4].replace('{နာမည်}', 'မောင်မောင်').replace('[ဗျ/ရှင်]', 'ဗျ')]; }); };
const ROWS = rowsOf('၅'), ROWS6 = rowsOf('၆'), ROWS7 = rowsOf('၇');
const row = (n, occ = 1) => ROWS.filter(r => r[0] === n)[occ - 1], row6 = n => ROWS6.find(r => r[0] === n), row7 = n => ROWS7.find(r => r[0] === n);
const W7 = { fruit: 'ဟဲ့ ဒါ ခရမ်းသီးလေ! ပြန်လဲခဲ့။', egg: 'ဟဲ့ ဒါ ဘဲဥလေ! ပြန်လဲခဲ့။' }; // the two row-7 variants (design §3)
const RIGHT = [1, 0, 1]; // the right button of each menu (m1.js VEG)

function helpers({ b, URL, errs, log, ok }) {
  async function open(q, o = {}) {
    const ctx = await b.newContext({ viewport: o.viewport ?? { width: 1000, height: 600 }, hasTouch: !!o.touch, isMobile: !!o.touch }), p = await ctx.newPage();
    p.on('pageerror', e => errs.push('pageerror ' + e.message)); p.on('console', m => { const t = m.text(); if ((m.type() === 'error' || m.type() === 'warning') && !t.includes("'map'") && !t.includes('GPU stall')) errs.push(t.slice(0, 200)); });
    await p.goto(URL + '?' + q + '&debug&upright&q=low'); await p.waitForFunction(() => window.zone, null, { timeout: 120000 });
    await p.evaluate(fast => { zone.fast = fast; window.__L = []; zone.hud.onLine((n, t, o) => { if (!o?.closed) __L.push({ who: o?.who, text: t, o: o ?? {}, at: performance.now() }); }); }, o.fast ?? true);
    return p;
  }
  const state = p => p.evaluate(() => ({ step: zone.S().step, busy: zone.hud.busy(), playing: zone.story.playing, talking: zone.hud.talking(), typing: zone.hud.typing(), menu: !document.getElementById('menu').hidden,
    mt: document.getElementById('mtitle').textContent, pulley: !!document.getElementById('pulley'), press: zone.acts.pressing?.label ?? null, goal: document.getElementById('gtext').textContent, n: __L.length }));
  const hold = async (p, want) => { const keys = p.__keys ??= new Set(); for (const k of keys) if (!want.includes(k)) { await p.keyboard.up(k); keys.delete(k); } for (const k of want) if (!keys.has(k)) { await p.keyboard.down(k); keys.add(k); } };
  async function walkTo(p, r) { // hold the arrow keys (camera-relative) until the goal spot is under you, then let go
    const t0 = Date.now();
    while (Date.now() - t0 < 20000) {
      const g = await p.evaluate(() => { const s = zone.SPOTS.find(s => s.goal() && (s.label() || s.auto)); if (!s || zone.hud.busy() || zone.story.playing) return null; const a = s.at(), h = zone.hero.g.position, az = zone.W.moveAz ?? zone.W.orbit.az /* T35: the angle the keys are read against */;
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
      const g = await p.evaluate(a => { const [x, z] = typeof a === 'string' ? eval(a)() : a, h = zone.hero.g.position, az = zone.W.moveAz ?? zone.W.orbit.az /* T35: the angle the keys are read against */, dx = x - h.x, dz = z - h.z; return { d: Math.hypot(dx, dz), f: -(dx * Math.sin(az) + dz * Math.cos(az)), rt: dx * Math.cos(az) - dz * Math.sin(az) }; }, at);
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
  async function catPlay(tag, viewport, touch, onLine = null, { page = null } = {}) { // the whole of 1-5 by keys (or the touch stick), tiptoeing every time; a screenshot of every step (onLine(p, line): instead, every line to the caller, no cat-*.jpg)
    const p = page ?? await open('new&day=1&step=1-5', { viewport, touch }); p.__touch = !!touch; /* page: go on in it (a whole day in one page) */
    await p.evaluate(() => document.querySelector('#rot:not([hidden]) button')?.click());
    const snap = n => onLine ? null : p.screenshot({ path: path.join(__dirname, `cat-${tag}-${n}.jpg`), type: 'jpeg', quality: 70 });
    p.__onLine = onLine ?? (async (q, l) => { const n = { [row6(1)[2]]: 'row1', [row6(4)[2]]: 'row4', [row6(6)[2]]: 'row6', [row6(7)[2]]: 'row7', [row6(8)[2]]: 'row8', [row6(9)[2]]: 'row9', [row6(11)[2]]: 'row11' }[l.text]; if (n) { await p.waitForTimeout(500); await snap(n); } });
    await p.evaluate(() => { zone.fast = false; }); /* (lines wait for E / a tap, so each can be photographed) */
    await startM2(p); await steer(p, '() => zone.at.prints', { r: .5 }); await snap('1-search'); /* (by his door, where the prints start) */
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
    for (const q of ['cartEast', 'cartWest']) await steer(p, `() => zone.at.${q}`, { r: .5 }); /* (round the cart) */
    await toSpot(p, 'ဦးဘတင်'); for (let k = 0; k < 300 && await lines(p); k++) await p.waitForTimeout(90);
    await toSpot(p, 'မ');
    await p.waitForFunction(() => zone.m2.state().carry && !zone.hud.busy(), null, { timeout: 20000 }); await snap('12-carry');
    await p.evaluate(() => { const z = zone, w = window.__pair = { n: 0, inside: 0, lo: 9, hi: 0 }, S = z.W.solids, inS = q => S.some(s => q.x > s.x0 + 1e-3 && q.x < s.x1 - 1e-3 && q.z > s.z0 + 1e-3 && q.z < s.z1 - 1e-3);
      (function f() { if (!z.m2.state().carry) return; const a = z.hero.g.position, b = z.people.phoekyaw.g.position, g = Math.hypot(a.x - b.x, a.z - b.z); w.n++; if (inS(a) || inS(b)) w.inside++; w.lo = Math.min(w.lo, g); w.hi = Math.max(w.hi, g); requestAnimationFrame(f); })(); });
    await steer(p, '() => zone.at.flatsWall', { r: .2, max: 2500 }); // into the flats' wall
    await steer(p, '() => zone.at.laneWest', { r: .4 }); await steer(p, '() => zone.at.laneCart', { r: .4 });
    await steer(p, '() => zone.at.cart', { r: .2, max: 2500 }); await snap('13-cart'); // straight at the cart
    await steer(p, '() => zone.at.laneCart', { r: .4, max: 4000 }); await steer(p, '() => zone.at.pastCart', { r: .4 }); /* (back, and round the cart: the two of them don't fit between it and the sign) */
    await toSpot(p, 'ချ'); for (let k = 0; k < 300 && (await lines(p) || (await p.evaluate(() => zone.S().step)) === '1-5'); k++) await p.waitForTimeout(90);
    const w = await p.evaluate(() => __pair);
    ok(w.n > 30 && !w.inside && w.lo >= .75 && w.hi <= 1.05, `cat ${tag}: the carry: ${w.n} frames, neither inside a solid (${w.inside}), apart ${w.lo.toFixed(2)}–${w.hi.toFixed(2)} m (gap .9 ± .15)`);
    const L = await p.evaluate(() => __L), st = await p.evaluate(() => ({ step: zone.S().step, got: zone.S().got, m: zone.m2.state() }));
    const exp = [1, 2, 3, 4, 6, 7, 9, 10, 11].map(row6); /* row 8 is a bubble (T26 A4): docs/t26/a.cjs wait */
    ok(L.length === exp.length && exp.every((e, i) => L[i].who === e[1] && L[i].text === e[2]), `cat ${tag}: rows 1-4, 6, 7, 9-11 verbatim, row 5 never — ${L.length} lines` + (L.length !== exp.length ? ' ' + JSON.stringify(texts(L)) : ''));
    ok(st.step === '1-6' && st.got.includes('speaker') && !st.m.ring && !st.m.prints && !st.m.carry, `cat ${tag}: step ${st.step}, got ${st.got}, nothing of the mission left`);
    await snap('14-done');
    if (!page) await p.close();
  }
  const pk = p => p.evaluate(() => zone.padauk.state());
  const HTOO = "() => { const s = zone.padauk.state(), a = s.follow === 'htoo' ? zone.people.htoohtoo.g.position : zone.padauk.DAD; return [a.x, a.z]; }";
  async function timingPress(p, hit) { // wait till the cursor is (hit) well inside the golden band, or (miss) well out of it, and press
    for (const t = Date.now(); Date.now() - t < 15000; await p.waitForTimeout(15)) {
      const m = await p.evaluate(() => { const m = zone.hud.mini(); return m && { x: (Math.sin(m.T * m.speed - Math.PI / 2) + 1) / 2, band: m.band, T: m.T, hits: m.hits }; }); if (!m) return null;
      if (m.T < .35) continue; const d = Math.abs(m.x - .5);
      if (hit ? d < m.band * .2 : d > m.band / 2 + .15) { if (p.__touch) { const b = await p.evaluate(() => { const r = document.getElementById('mini').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await p.touchscreen.tap(...b); } else await p.keyboard.press('KeyE'); await p.waitForTimeout(120); return m; }
    }
    throw new Error('timing: no press');
  }
  async function padaukPlay(tag, viewport, touch, onLine = null, { misses = 0, page = null } = {}) { // the whole of 1-6 by keys (or the touch stick): after Htoo Htoo on foot, the carry, the climb, the presses (onLine: every line to the caller, no padauk-*.jpg)
    const p = page ?? await open('new&day=1&step=1-6', { viewport, touch }); p.__touch = !!touch;
    await p.evaluate(() => document.querySelector('#rot:not([hidden]) button')?.click());
    const snap = n => onLine ? null : p.screenshot({ path: path.join(__dirname, `padauk-${tag}-${n}.jpg`), type: 'jpeg', quality: 70 });
    p.__onLine = onLine ?? (async (q, l) => { const n = { [row7(1)[2]]: 'row1', [row7(5)[2]]: 'row5' }[l.text]; if (n) { await p.waitForTimeout(700); await snap(n); log(`   padauk ${tag} ${n}`, JSON.stringify(await p.evaluate(() => { const r = v => [+v.x.toFixed(1), +v.y.toFixed(1), +v.z.toFixed(1)], P = zone.people; return { cam: r(zone.W.cam.position), um: r(P.umyint.g.position), umRy: +P.umyint.g.rotation.y.toFixed(2), umLoop: P.umyint.anim.loop, htoo: r(P.htoohtoo.g.position), log: zone.director.log.at(-1) }; }))); } });
    await p.evaluate(() => { zone.fast = false; }); /* (lines wait for E / a tap) */
    const seat = () => p.evaluate(() => { const k = zone.W.chars.find(c => c.g.parent === zone.L.SWING); return k ? k.g.visible : null; }), seatOn = () => p.evaluate(() => { const k = zone.W.chars.find(c => c.g.parent === zone.L.SWING); if (k) k.g.visible = true; });
    const seatLog = []; { const f0 = p.__onLine; p.__onLine = async (q, l) => { seatLog.push(await seat()); return f0(q, l); }; } /* the girl on Htoo Htoo's seat: forced back on before and as 1-6 starts; she must be off it at every line */
    await seatOn();
    if (!page) await p.evaluate(() => { zone.hero.g.position.set(zone.at.schoolGate[0], 0, zone.at.schoolGate[1]); zone.crew.snap?.(); zone.W.snapCam?.(); }); /* (inside the school gate: the walk there from home is not 1-6) */
    await steer(p, SPOT, { r: 2.0, stop: () => p.evaluate(() => !!zone.acts.running), max: 60000 }); if (!await p.evaluate(() => zone.acts.running)) await press(p);
    await p.waitForFunction(() => zone.acts.running === '1-6', null, { timeout: 30000 }); await seatOn();
    await until(p, () => zone.padauk.state().follow === 'htoo' && !zone.hud.busy(), null, 60000);
    const t0 = Date.now(), following = () => p.evaluate(() => !!zone.padauk.state().follow);
    const WAY = await p.evaluate(() => zone.padauk.HOME_WAY); let k = 0; /* along his way (a straight line at him cuts across the yard into its corner) */
    const trail = [], PTS = []; WAY.forEach((w, i) => { const a = i ? WAY[i - 1] : w, n = Math.max(1, Math.ceil(Math.hypot(w[0] - a[0], w[1] - a[1]) / 2)); for (let j = 1; j <= n; j++) PTS.push([a[0] + (w[0] - a[0]) * j / n, a[1] + (w[1] - a[1]) * j / n, j === n]); }); /* every 2 m: with keys (8 ways, camera-relative) a long leg drifts off his line into a corner */
    for (const w of PTS) { if (!await following()) break; await steer(p, w.slice(0, 2), { r: w[2] ? .7 : .9, run: true, max: 8000, stop: async () => !await following() }); if (!w[2]) { trail.push(await p.evaluate(() => { const h = zone.hero.g.position; return [+h.x.toFixed(1), +h.z.toFixed(1), Math.round(zone.W.time())]; })); continue; } if (++k === 2) await snap('run'); log(`   padauk ${tag} follow`, JSON.stringify(await p.evaluate(() => { const r = v => [+v.x.toFixed(1), +v.z.toFixed(1)]; return { hero: r(zone.hero.g.position), htoo: r(zone.people.htoohtoo.g.position) }; }))); }
    while (Date.now() - t0 < 50000 && await following()) await steer(p, HTOO, { r: 1.6, run: true, max: 1500, stop: async () => !await following() });
    const walked = (Date.now() - t0) / 1000, faded = await p.evaluate(() => zone.padauk.M.faded); if (faded) log(`   padauk ${tag} follow trail (x, z, game s)`, JSON.stringify(trail));
    await toSpot(p, 'မ'); await p.waitForFunction(() => zone.padauk.state().carry && !zone.hud.busy(), null, { timeout: 20000 }); await p.waitForTimeout(500); await snap('carry');
    await p.evaluate(() => { const z = zone, w = window.__pair = { n: 0, inside: 0, lo: 9, hi: 0 }, S = z.W.solids, inS = q => S.some(s => q.x > s.x0 + 1e-3 && q.x < s.x1 - 1e-3 && q.z > s.z0 + 1e-3 && q.z < s.z1 - 1e-3);
      (function f() { if (!z.padauk.state().carry) return; const a = z.hero.g.position, b = z.people.ngazwe.g.position, g = Math.hypot(a.x - b.x, a.z - b.z); w.n++; if (inS(a) || inS(b)) w.inside++; w.lo = Math.min(w.lo, g); w.hi = Math.max(w.hi, g); requestAnimationFrame(f); })(); });
    await steer(p, '() => zone.at.inYard', { r: .5, max: 6000 }); log(`   padauk ${tag} carried into the yard`, JSON.stringify(await p.evaluate(() => { const h = zone.hero.g.position; return [+h.x.toFixed(1), +h.z.toFixed(1)]; })));
    await steer(p, '() => zone.at.swing', { r: .2, max: 2500 }); await snap('swing'); /* straight at the swing, then from against it straight at the tree (toSpot below): no other way out tried, a child would not either */
    await toSpot(p, 'ထောင်'); const w = await p.evaluate(() => __pair);
    await toSpot(p, 'တက်');
    await p.waitForFunction(() => !!zone.hud.mini(), null, { timeout: 20000 }); await p.waitForTimeout(300); await snap('ladder'); log(`   padauk ${tag} on the ladder: camera`, JSON.stringify(await p.evaluate(() => { const r = v => [+v.x.toFixed(1), +v.y.toFixed(1), +v.z.toFixed(1)], P = zone.people; return { cam: r(zone.W.cam.position), az: +zone.W.orbit.az.toFixed(2), hero: r(P.hero.g.position), ry: +P.hero.g.rotation.y.toFixed(2), maythu: r(P.maythu.g.position), chocho: r(P.chocho.g.position), phoekyaw: r(P.phoekyaw.g.position), ngazwe: r(P.ngazwe.g.position), htoo: r(P.htoohtoo.g.position), screen: Object.fromEntries(Object.entries(P).filter(([, c]) => c?.g?.visible).map(([k, c]) => { const v = c.g.position.clone(); v.y += .9; const d = v.distanceTo(zone.W.cam.position); v.project(zone.W.cam); return [k, [+v.x.toFixed(2), +v.y.toFixed(2), +d.toFixed(1)]]; }).filter(([, a]) => Math.abs(a[0]) < 1.1 && Math.abs(a[1]) < 1.1)) }; })));
    const bands = [];
    for (let i = 0; i < misses; i++) { const m = await timingPress(p, false); bands.push(+m.band.toFixed(3)); if (!i) { await p.waitForTimeout(700); await snap('miss'); } }
    if (misses) bands.push(+(await p.evaluate(() => zone.hud.mini().band)).toFixed(3));
    for (let i = 0; i < 9 && await p.evaluate(() => !!zone.hud.mini()); i++) { /* (a press that came late on a busy machine misses: again) */ await timingPress(p, true); if (!i) { await p.waitForTimeout(1900); await snap('hit'); } } /* hit: the look round to the camera */
    for (let k = 0; k < 600 && (await lines(p) || (await p.evaluate(() => zone.S().step)) === '1-6'); k++) await p.waitForTimeout(90);
    const L = await p.evaluate(() => __L), st = await p.evaluate(() => ({ step: zone.S().step, got: zone.S().got, s: zone.padauk.state(), lift: zone.W.lift, gait: !!zone.W.gait }));
    if (!page) await p.close();
    return { L, st, w, bands, walked, faded, seatLog };
  }
  // ---------- T23c M3 (1-7): three coils up the ladder, then 30 s by the plug box ----------
  // how: 'bot' (jogs to the nearest splasher and presses E) · 'one' (stands still till the first shock, then the bot) · 'idle' (walks off to the lane's west end and does nothing: 3 shocks, row 6, then the bot)
  // stop: 'guard' returns the page once part 2 has begun (the caller reloads it) · onLine: every line to the caller, no lights-*.jpg
  async function lightsPlay(tag, viewport, touch, onLine = null, { how = 'bot', stop = null, page = null } = {}) {
    const p = page ?? await open('new&day=1&step=1-7', { viewport, touch }); p.__touch = !!touch;
    await p.evaluate(() => document.querySelector('#rot:not([hidden]) button')?.click());
    const snap = n => onLine ? null : p.screenshot({ path: path.join(__dirname, `lights-${tag}-${n}.jpg`), type: 'jpeg', quality: 70 });
    const R8 = rowsOf('၈'), r8 = n => R8.find(r => r[0] === n)[2];
    p.__onLine = onLine ?? (async (q, l) => { const n = { [r8(1)]: 'row1', [r8(4)]: 'row4', [r8(5)]: 'shock', [r8(6)]: 'reset', [r8(7)]: 'row7' }[l.text]; if (n) { await p.waitForTimeout(700); await snap(n); } });
    await p.evaluate(() => { zone.fast = false; }); /* (lines wait for E / a tap) */
    if (!page) await p.evaluate(() => { zone.hero.g.position.set(zone.at.stallWest[0], 0, zone.at.stallWest[1]); zone.crew.snap?.(); zone.W.snapCam?.(); }); /* (in the back lane, west of his stall: the walk there is not 1-7) */
    await steer(p, SPOT, { r: 2.0, stop: () => p.evaluate(() => !!zone.acts.running), max: 60000 }); if (!await p.evaluate(() => zone.acts.running)) await press(p);
    await p.waitForFunction(() => zone.acts.running === '1-7', null, { timeout: 30000 });
    const t1 = Date.now(), moved = [];
    for (let i = 0; i < 3; i++) {
      await toSpot(p, 'မီးကြိုးခွေ ယူ'); const w0 = Date.now();
      await toSpot(p, 'ကမ်းပေး'); moved.push((Date.now() - w0) / 1000); /* (fetch + walk back + any wait for him to be up) */
      if (!i) { await p.waitForTimeout(900); await snap('hand'); }
    }
    const part1 = (Date.now() - t1) / 1000;
    await until(p, () => zone.m3.state().phase === 'guard' && !zone.hud.busy() && !zone.story.playing, null, 40000);
    await p.waitForTimeout(1300); await snap('guard');
    const view = await p.evaluate(() => { const T = zone.W.THREE, v = new T.Vector3(), P = zone.m3.PLUG, on = x => { v.set(x, 1.2, zone.at.lane2).project(zone.W.cam); return v.z < 1 && Math.abs(v.x) < .95 && Math.abs(v.y) < .95; }; return { west: on(P.x - 6), east: on(P.x + 6), plug: on(P.x) }; });
    if (stop === 'guard') return { p, view, part1, moved };
    const rec = { maxKids: 0, clockInShock: [], gaps: [], edges: 0, offKid: 0, spawnedAt: [], shocks: 0, restarted: false, part1again: false };
    let lastSp = 0, t0 = Date.now(), lastHit = 0, shot3 = false;
    while (Date.now() - t0 < 150000) {
      if (await lines(p)) { const c = await p.evaluate(() => zone.m3.state()); if (c.phase === 'guard' && c.shocks && !c.restarts) rec.clockInShock.push(c.clock); /* (row 5 and its shock: the clock stands) */
        await hold(p, []); await touchOn(p, null); await p.waitForTimeout(90); continue; }
      const s = await p.evaluate(() => { const s = zone.m3.state(), h = zone.hero.g.position; s.h = [h.x, h.z]; s.edge = [...document.body.children].filter(e => e.textContent === '❗' && e.style.display === 'block').length;
        const T = zone.W.THREE, v = new T.Vector3(); s.off = zone.m3.K.filter(k => k.st === 'in' && (v.copy(k.k.g.position).setY(1.2).project(zone.W.cam), Math.abs(v.x) > .92 || Math.abs(v.y) > .92 || v.z > 1)).length; return s; });
      if (s.phase !== 'guard') break;
      const act = s.kids.filter(k => k && (k.st === 'in' || k.st === 'swing'));
      rec.maxKids = Math.max(rec.maxKids, act.length); if (s.off) { rec.offKid++; if (s.edge) rec.edges++; }
      if (s.spawned > lastSp) { rec.spawnedAt.push([s.restarts, +(30 - s.clock).toFixed(1)]); lastSp = s.spawned; }
      if (s.shocking && !s.restarts) rec.clockInShock.push(s.clock); if (s.shocks === 1 && !s.shocking && rec.zapsAfter === undefined) rec.zapsAfter = s.zaps;
      if (s.restarts && !rec.restarted) { rec.restarted = true; lastSp = 0; rec.afterReset = s; }
      if (s.restarts && s.hung !== 3) rec.part1again = true;
      rec.shocks = s.shocks;
      const idle = (how === 'one' && s.shocks < 1) || (how === 'idle' && s.restarts < 1);
      if (idle) { if (how === 'idle') await steer(p, '() => zone.at.idle', { r: .4, max: 600 }); else await p.waitForTimeout(150); continue; }
      if (!act.length) { await steer(p, '() => [zone.m3.PLUG.x, zone.at.plugLane]', { r: .6, max: 400 }); continue; }
      const k = act.sort((a, b) => a.d - b.d)[0], d = Math.hypot(k.x - s.h[0], k.z - s.h[1]);
      if (d > 1.9) await steer(p, [k.x, k.z], { r: 1.9, run: true, max: 500 });
      else if (Date.now() - lastHit > 700) { lastHit = Date.now(); await press(p); if (!shot3) { shot3 = true; await p.waitForTimeout(500); await snap('splash'); } }
      await p.waitForTimeout(40);
    }
    for (let k = 0; k < 600 && (await lines(p) || (await p.evaluate(() => zone.S().step)) === '1-7'); k++) await p.waitForTimeout(90);
    await p.waitForTimeout(400); await snap('lit');
    const L = await p.evaluate(() => __L), st = await p.evaluate(() => ({ step: zone.S().step, got: zone.S().got, s: zone.m3.state(), gait: !!zone.W.gait, kids: zone.m3.K.some(k => k.k.g.visible), lane: zone.W.orbit?.focused ?? null }));
    if (!page) await p.close();
    return { L, st, rec, part1, moved, view };
  }
  return { open, state, hold, walkTo, play, texts, five, touchOn, press, lines, steer, SPOT, toSpot, m2, until, perch, startM2, tiptoe, solidsIn, seen, catPlay, padaukPlay, timingPress, lightsPlay, rowsOf };
}
module.exports = Object.assign(helpers, { ROWS, ROWS6, ROWS7, row, row6, row7, W7, RIGHT });
