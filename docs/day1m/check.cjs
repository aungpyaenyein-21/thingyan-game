// T23b M1 — Auntie Sein's shopping (scene 1-4), docs/plans/T23b-m1.md §5. Every E spot is reached by walking (held arrow keys) and
// pressed with a real E; the cart's menus are answered with the arrow keys + Enter; lines move on by themselves (zone.fast) except in `shots`.
//   right    all right, no knock → rows 1-6, 8 (none broken), 9 verbatim · S.got has cloth · step 1-5 · the five not inside each other
//   wrong    every pick wrong, then wrong again → row 7 for the first wrong one each round (wrong · wrong:fruit · wrong:egg); only the wrong ones asked again
//   close    the menu closed half-way → the pick is kept, E at the cart goes on from the next one; row 6 once
//   broken   the bucket started and never steered → row 8's other wording
//   reload   a reload in the middle → 1-4 from the top (bucket up, empty) and it can be finished
//   pulley   still until the first press · a key held through a blur is let go · touch at 375×667 and 667×375
//   shots    1280×800 and 390×780: rows 1, 2, 4, 7, 8, the cart menu, the pulley → docs/day1m/*.jpg; Auntie's head in frame, nothing solid in front
// run: serve the repo (PORT, default 8797), then  NODE_PATH=$(npm root -g) node docs/day1m/check.cjs   (ONLY=right,shots … · ANGLE=metal on a Mac)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const URL = `http://localhost:${process.env.PORT || 8797}/yangon.html`, ROOT = path.join(__dirname, '../..');
const ONLY = process.env.ONLY?.split(','), want = k => !ONLY || ONLY.includes(k);
const ANGLE = process.env.ANGLE ? [`--use-angle=${process.env.ANGLE}`] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const fails = [], errs = [], log = (...a) => console.log(...a), ok = (c, m) => { log(c ? '  ok  ' : '  FAIL', m); if (!c) fails.push(m); };

// DAY1.md §၅'s rows: [n, id, text]
const MMN = s => +s.replace(/[၀-၉]/g, d => '၀၁၂၃၄၅၆၇၈၉'.indexOf(d));
const ROWS = (() => { const L = fs.readFileSync(path.join(ROOT, 'docs/script/DAY1.md'), 'utf8').split('\n'), a = L.findIndex(l => l.startsWith('### ၅။')), z = L.findIndex((l, i) => i > a && l.startsWith('### '));
  return L.slice(a, z).filter(l => /^\| [၀-၉]/.test(l)).map(l => { const c = l.split('|').slice(1, -1).map(s => s.trim()); return [MMN(c[0]), c[2], c[4].replace('{နာမည်}', 'မောင်မောင်').replace('[ဗျ/ရှင်]', 'ဗျ')]; }); })();
const row = (n, occ = 1) => ROWS.filter(r => r[0] === n)[occ - 1];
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
