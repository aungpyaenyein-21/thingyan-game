// T26 part A (docs/plans/T26-day1-better.md): missions, marks, end of day, menu. Parts run alone (ONLY=cat8) or side by side (two shells, two ONLY lists), each about a minute.
//   cat8     1-5: she hears you from 8 sides of her first perch (running → the alarm rises; walking → he tiptoes by himself inside her circle)
//   wait     1-5's wait, 10 times: the fish down, step out, keep still → she comes in under 6 s; May Thu's row 8 is a bubble (no tap, no line box)
//   menu     ⚙: the game stands still under it (debug: W.paused, the clock); without ?debug no scene / model picker; the level kept; Escape closes
//   play:1-4 … play:1-7   each mission played by bots on both levels (perfect, careless, idle, child — see BOT): everyone finishes, careful = 3 flowers, careless / idle = 1 flower and ≥ 20 % longer (game time) · J= pages at once (4)
//   mode     A1: the level card on a fresh save (?askmode under ?debug), saved, asked once, kept over a restart
//   end      A5: the picture from cardHour, the end card, a real replay of 1-6 and back (better mark kept, pandal untouched), a reload, a worse try
//   marbles  A6: walk over all twelve: clink, toast 1.5 s, saved over a reload
//   fail     A8: main.js 404 → the card, its button reloads
//   shots    pictures at 844×390 and 1280×800 into SHOTS (default the system's temp folder, t26a-shots): mode card, flowers, list, ⚙, controls, end card
//   teach    1-7: the first kid comes at half speed, stops ~1 m outside the ring under 「💦 ပက်လိုက်!」 until splashed (or 6 s)
// run: serve the repo (PORT, default 8871), then  nice -n 15 NODE_PATH=$(npm root -g) node docs/t26/a.cjs   (ONLY=cat8,wait …) · one page at a time (J=1 default),
//   one script at a time: on the creator's Mac parallel pages made it unusable. RUN=careless:easy plays one bot of a matrix; TRACE=1 logs it every 2 s.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const PORT = process.env.PORT || 8871, URL = `http://localhost:${PORT}/yangon.html`;
const ONLY = process.env.ONLY?.split(','), want = k => !ONLY || ONLY.some(o => k === o || k.startsWith(o + ':'));
const fails = [], errs = [], log = (...a) => console.log(...a), ok = (c, m) => { log(c ? '  ok  ' : '  FAIL', m); if (!c) fails.push(m); };
const P = require('../day1m/play.cjs');

(async () => {
  const b = await chromium.launch({ args: [`--use-angle=${process.env.ANGLE || 'metal'}`] }) /* (a Mac: real time; swiftshader runs at ~5 %) */;
  const H = P({ b, URL, errs, log, ok }), { hold, steer } = H;
  // a page at a step: ?debug, lines tapped through after .3 s (a quick reader), no zone.fast (the games are played)
  async function open(q, o = {}) {
    const ctx = await b.newContext({ viewport: o.viewport ?? { width: 1000, height: 600 }, hasTouch: !!o.touch, isMobile: !!o.touch }), p = await ctx.newPage();
    p.on('pageerror', e => errs.push('pageerror ' + e.message)); p.on('console', m => { const t = m.text(); if ((m.type() === 'error' || m.type() === 'warning') && !t.includes("'map'") && !t.includes('GPU stall')) errs.push(t.slice(0, 200)); });
    for (let k = 0; ; k++) { await p.goto(URL + '?' + q + '&debug&q=low'); if (await p.waitForFunction(() => window.zone, null, { timeout: 60000 }).then(() => true, () => false)) break; if (k) throw new Error('the page never loaded'); errs.length = 0; } /* (python's http.server now and then resets a connection: one more try) */
    await p.evaluate(() => { window.__L = []; zone.hud.onLine((n, t, o) => { if (!o?.closed && t) __L.push({ who: o?.who, text: t }); });
      let t = 0; zone.W.tick(dt => { const h = zone.hud; if (window.__tap === false || !h.talking()) { t = 0; return; } if ((t += dt) > .3) { t = 0; if (!h.finish()) h.next(); } }); });
    return p;
  }
  // walk into an activity's spot (zone.next) and wait for its mission to hand you the controls
  async function startAct(p, id, before) {
    for (let i = 0; i < 300; i++) { const r = await p.evaluate(id => { if (zone.acts.running === id) return true; if (!zone.hud.busy() && !zone.story.playing) zone.next(); return false; }, id); if (r) break; await p.waitForTimeout(100); }
    if (before) await p.evaluate(before);
    await p.waitForFunction(() => zone.acts.running && !zone.story.playing && !zone.hud.busy() && document.getElementById('gtext').textContent, null, { timeout: 60000 });
  }
  const m2 = p => p.evaluate(() => zone.m2.state());
  const go = p => p.evaluate(() => { if (zone.hud.busy() || zone.story.playing || !zone.SPOTS.some(s => s.goal() && (s.label() || s.auto))) return; zone.next(); }); // to the spot the goal points at, E (never zone.next's win(): that plays a mission through)

  // ---------- the four missions played by bots: perfect (careful) · careless (rushes: wrong picks, runs at the cat, presses without looking) · idle (as little as the mission lets you) · child (looks 600 ms late, 30 % wrong) ----------
  // the frame-exact parts (the timing game, the pulley, the splashes) play inside the page; walking and the vegetable menu from here
  const BOT = style => {
    const key = (c, down) => dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code: c, bubbles: true })), tap = c => { key(c, true); setTimeout(() => key(c, false), 40); };
    const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), late = [];
    let since = 0, entered = -1;
    zone.W.tick(dt => { // the timing game (1-6)
      const m = zone.mini(); if (!m) { entered = -1; return; } since += dt;
      const x = (Math.sin(m.T * m.speed - Math.PI / 2) + 1) / 2, inB = Math.abs(x - .5) < m.band / 2, press = () => { since = 0; document.getElementById('mini').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); };
      if (style === 'perfect') { if (Math.abs(x - .5) < m.band / 5 && since > .4) press(); }
      else if (style === 'careless') { if (since > .5) press(); } // (mashes)
      else if (style === 'idle') { if (since > 2.5) press(); }
      else { if (inB && entered < 0) entered = m.T; if (entered >= 0 && m.T - entered >= .6) { entered = -1; press(); } else if (!inB && entered >= 0 && m.T - entered > .6) entered = -1; if (since > .4 && Math.random() < dt * .25) press(); }
    });
    let k = 0, held = null; const hold = c => { if (held === c) return; if (held) key(held, false); held = c; if (c) key(c, true); };
    setInterval(() => { // the pulley (1-4): it runs with the world paused, so from a timer
      const h = zone.m1.pulley; if (!h || h.done()) { hold(null); return; } const s = h.state(); k++;
      if (style === 'perfect') { h.auto(); return; }
      if (style === 'idle') { if (!s.started) tap('KeyD'); return; }
      if (style === 'careless') { if (k % 16 === 1) hold(Math.random() < .5 ? 'KeyA' : 'KeyD'); return; }
      if (k % 12 === 1) { const n = s.next; let want = 0; if (n) { const gx = n.x0 > 1 - n.x1 ? Math.max(.08, n.x0 / 2) : Math.min(.92, (n.x1 + 1) / 2); want = Math.abs(gx - s.x) < .04 ? 0 : Math.sign(gx - s.x); } if (Math.random() < .3) want = want ? -want : 1; hold(want > 0 ? 'KeyD' : want < 0 ? 'KeyA' : null); }
    }, 50);
    let cool = 0, rnd = 1;
    zone.W.tick(dt => { // the splashes at the plug box (1-7)
      const M = zone.m3.M; if (M.phase !== 'guard' || zone.hud.busy() || zone.story.playing) return; cool -= dt; rnd -= dt;
      const h = zone.hero.g.position, near = zone.m3.K.find(s => (s.st === 'in' || s.st === 'swing') && dist(s.k.g.position, h) < 2.4);
      if (style === 'perfect') { if (near && cool <= 0) { cool = 1; tap('KeyE'); } }
      else if (style === 'careless') { if (near && near.k.g.position.x < zone.m3.PLUG.x && cool <= 0) { cool = 1; tap('KeyE'); } } // (watches one side only)
      else if (style === 'child') { if (near && !near.seen) { near.seen = true; late.push(zone.W.time() + .6); } if (late.length && zone.W.time() >= late[0]) { late.shift(); if (Math.random() < .7) tap('KeyE'); } if (rnd <= 0) { rnd = 2 + Math.random() * 3; if (Math.random() < .4) tap('KeyE'); } }
    });
    zone.W.tick(() => { for (const s of zone.m3.K) if (!s.st) s.seen = false; });
  };
  async function play(id, style, easy) { // → acts.last plus how it went
    const p = await open(`new&day=1&step=${id}${easy ? '&mode=easy' : ''}`); await p.evaluate(BOT, style);
    await startAct(p, id); const t0 = Date.now(); let asked = [0, 0, 0], waitStart = 0, info = '';
    while (Date.now() - t0 < 420000) {
      const s = await p.evaluate(() => ({ last: zone.acts.last, running: zone.acts.running, menu: !document.getElementById('menu').hidden, mt: document.getElementById('mtitle').textContent, busy: zone.hud.busy() || !!zone.story.playing, m2: zone.m2.M.on && zone.m2.state(), goal: document.getElementById('gtext').textContent }));
      if (s.last?.id === id) { await p.context().close(); return { ...s.last, info }; }
      if (process.env.TRACE && Date.now() - (play.tr ?? 0) > 2000) { play.tr = Date.now(); log(`     ${((Date.now() - t0) / 1000).toFixed(0)}s ${JSON.stringify({ goal: s.goal, busy: s.busy, ...(s.m2 ? { ph: s.m2.phase, at: s.m2.at, al: s.m2.alarm, w: s.m2.wary, inC: s.m2.inC, mv: s.m2.moving, sc: s.m2.scares } : {}) })} hero ${await p.evaluate(() => [zone.hero.g.position.x.toFixed(1), zone.hero.g.position.z.toFixed(1), zone.hero.anim.loop])}`); }
      if (s.menu && id === '1-4') { // the vegetable cart: which of the two
        const i = ['…ရွက်', '…သီး', '…ဥ'].findIndex(e => s.mt.endsWith(e)); await p.waitForTimeout(300);
        const wrong = style === 'careless' ? asked[i] === 0 : style === 'child' ? Math.random() < .3 : false; asked[i]++;
        await p.evaluate(w => { const r = zone.m1.right; document.querySelectorAll('#mlist button')[w ? 1 - r : r]?.click(); }, wrong); await p.waitForTimeout(200); continue;
      }
      if (s.m2 && !s.busy && ['search', 'stand'].includes(s.m2.phase) && !s.m2.moving && !s.goal.includes('ငါးခြောက်')) { // (still 'stand' while he fetches the fish: then the goal leads) // walk up to her perch: careful at a walk (he tiptoes by himself in her circle), careless running in, the child running 30 % of the time
        const [base, pre] = await p.evaluate(() => { const P = zone.m2.PERCH[zone.m2.M.at], q = P.base, h = zone.hero.g.position, dx = q.x - P.at.x, dz = q.z - P.at.z, l = Math.hypot(dx, dz) || 1;
          return [[q.x, q.z], ((h.x - q.x) * dx + (h.z - q.z) * dz) / l < .3 ? [q.x + dx / l * 1.2, q.z + dz / l * 1.2] : null]; }); // (in by her open side, the way a player walks round the car / the bench: the sticks push straight)
        if (s.m2.wary > 0 && s.m2.inC) { for (let k = 0; k < 3 && (await m2(p)).inC; k++) { const out = await p.evaluate(k => { const P = zone.m2.PERCH[zone.m2.M.at], q = P.base, dx = q.x - P.at.x, dz = q.z - P.at.z, l = Math.hypot(dx, dz) || 1, a = Math.atan2(dz, dx) + [0, .7, -.7][k]; return [q.x + Math.cos(a) * 4.4, q.z + Math.sin(a) * 4.4]; }, k); await steer(p, out, { r: .4, max: 6000 }); } /* (out by her open side: the way in, backwards) */
          await p.waitForFunction(() => !(zone.m2.M.wary > 0), null, { timeout: 9000 }).catch(() => {}); if (style === 'child') await p.waitForTimeout(600); continue; } // (she's wary: out of her circle and wait, as the bubble says)
        const run = style === 'careless' ? s.m2.alarm < .99 && !(p.__scared ??= new Set()).has(s.m2.at) : style === 'child' ? Math.random() < .3 : false; // careless runs till she is scared stiff (on easy, after her one bolt, she then stays, so he walks) · the child runs 30 % of the time
        const stop0 = async () => { const m = await m2(p); return m.moving || !!m.out || m.phase !== s.m2.phase || (run && m.alarm >= .99); };
        const far = () => p.evaluate(() => { const P = zone.m2.PERCH[zone.m2.M.at].base, h = zone.hero.g.position; return !zone.m2.M.moving && zone.m2.M.alarm < .05 && Math.hypot(h.x - P.x, h.z - P.z) > 6; });
        const h0 = await p.evaluate(() => [zone.hero.g.position.x, zone.hero.g.position.z]);
        if (!run && await far()) await steer(p, pre ?? base, { r: .5, run: true, max: 4000, stop: async () => await stop0() || !await far() }); // (everyone runs the long way; only near her circle the careful walk)
        if (pre) await steer(p, pre, { r: .5, run, max: 4000, stop: stop0 });
        await steer(p, base, { r: s.m2.phase === 'stand' ? 1.5 : .9, run, max: 4000, stop: stop0 });
        if (style === 'careless' && run && (await m2(p)).alarm >= .99) p.__scared.add(s.m2.at); // (scared her stiff at this perch once: then he walks, or he'd never get on)
        if (style === 'careless' && run && !await stop0()) await steer(p, '() => { const q = zone.m2.PERCH[zone.m2.M.at].base, t = zone.W.time() * 1.6; return [q.x + Math.cos(t) * 1.6, q.z + Math.sin(t) * 1.6]; }', { r: .05, run: true, max: 4000, stop: stop0 }); // (careless: keeps running about under her)
        const moved = await p.evaluate(([x, z]) => Math.hypot(zone.hero.g.position.x - x, zone.hero.g.position.z - z), h0);
        if (style === 'careless' && run && (await m2(p)).alarm >= .99) p.__scared.add(s.m2.at);
        if (moved < .3 && !run && !(await m2(p)).moving) { const a = Math.random() * 6.28; await steer(p, [h0[0] + Math.cos(a) * 2, h0[1] + Math.sin(a) * 2], { r: .4, max: 2000 }); } // (against a sign or a stall: a step round it, as a player would)
        if (!run) await p.waitForTimeout(300); continue;
      }
      if (s.m2 && s.m2.phase === 'wait' && !s.busy) { // careless and the child walk about inside the fish's circle first
        if (!waitStart) { waitStart = await p.evaluate(() => [zone.hero.g.position.x, zone.hero.g.position.z]); if (style !== 'perfect') { await steer(p, s.m2.fish, { r: .8, max: 2500 }); await p.waitForTimeout(800); } } // (where the game set him down: outside the circle)
        if (style !== 'perfect' && await p.evaluate(([x, z]) => Math.hypot(zone.hero.g.position.x - x, zone.hero.g.position.z - z) > .5, waitStart)) await steer(p, waitStart, { r: .3, max: 5000 }); // back out to it, as the goal line says
        await p.waitForTimeout(200); continue;
      }
      await go(p); await p.waitForTimeout(150);
    }
    const st = await p.evaluate(() => ({ hero: [+zone.hero.g.position.x.toFixed(2), +zone.hero.g.position.z.toFixed(2)], running: zone.acts.running, goal: document.getElementById('gtext').textContent, m1: zone.m1.pulley && zone.m1.pulley.state(), m2: zone.m2.M.on && zone.m2.state(), m3: zone.m3.M.on && zone.m3.state(), pad: zone.padauk.state(), mini: !!zone.mini() }));
    await p.context().close(); return { stuck: true, info: JSON.stringify(st).slice(0, 400) };
  }
  const MATRIX = { '1-4': ['perfect', 'careless', 'idle', 'child'], '1-5': ['perfect', 'careless', 'child'], '1-6': ['perfect', 'careless', 'idle', 'child'], '1-7': ['perfect', 'careless', 'idle', 'child'] };
  async function matrix(id) {
    const runs = []; for (const easy of [false, true]) for (const style of MATRIX[id]) if ((style !== 'child' || easy) && (!process.env.RUN || process.env.RUN === `${style}:${easy ? 'easy' : 'normal'}`)) runs.push({ easy, style }); // (RUN=careless:easy → that one only)
    const J = +(process.env.J || 1), out = []; for (let i = 0; i < runs.length; i += J) out.push(...await Promise.all(runs.slice(i, i + J).map(async r => ({ ...r, ...await play(id, r.style, r.easy).catch(e => ({ stuck: true, info: e.message.split('\n')[0] })) }))));
    for (const lv of ['normal', 'easy']) {
      const R = out.filter(r => (r.easy ? 'easy' : 'normal') === lv), P0 = R.find(r => r.style === 'perfect');
      log(`   ${id} ${lv}: ` + R.map(r => r.stuck ? `${r.style} STUCK ${r.info}` : `${r.style} ${'🌼'.repeat(r.mark)} ${r.t}s 「${r.why}」`).join(' · '));
      ok(R.every(r => !r.stuck), `${id} ${lv}: every bot finishes (${R.filter(r => r.stuck).map(r => r.style).join(', ') || 'all'})`);
      if (!P0 || P0.stuck) continue;
      ok(P0.mark === 3, `${id} ${lv}: careful play gets 3 flowers (${P0.mark})`);
      for (const r of R.filter(r => ['careless', 'idle'].includes(r.style) && !r.stuck)) ok(r.mark === 1 && r.t >= P0.t * 1.2, `${id} ${lv}: ${r.style} gets 1 flower (${r.mark}) and takes ≥ 20 % longer (${r.t} s vs ${P0.t} s)`);
    }
  }
  const SHOTS = process.env.SHOTS || path.join(require('os').tmpdir(), 't26a-shots'); fs.mkdirSync(SHOTS, { recursive: true }); // pictures to look at (never the repo)
  const prep = p => p.evaluate(() => { zone.fast = false; window.__L = []; let t = 0; zone.W.tick(dt => { const h = zone.hud; if (window.__tap === false || !h.talking()) { t = 0; return; } if ((t += dt) > .3) { t = 0; if (!h.finish()) h.next(); } }); });
  const reloaded = async p => { await p.waitForFunction(() => window.zone && !window.__old, null, { timeout: 60000 }); await prep(p); };
  const saved = p => p.evaluate(() => JSON.parse(localStorage.getItem('thingyan.v6')));
  const parts = {
    async mode() { // A1: a fresh save asks once, before the prologue; ?debug only with ?askmode; the choice is saved, asked no more, kept over a restart
      const p = await open('new&day=1&step=pro&askmode'); await p.waitForTimeout(800);
      const vis = x => x.evaluate(() => !!document.getElementById('mode') && !document.getElementById('mode').hidden);
      ok(await vis(p) && await p.evaluate(() => !zone.story.playing && !document.getElementById('title').classList.contains('gone')), 'mode: a fresh save shows 「ဘယ်လို ကစားမလဲ」 over the title, the prologue waits');
      await p.click('#mode button[data-mode="easy"]'); await p.waitForTimeout(300); const s1 = await saved(p);
      ok(!await vis(p) && s1.mode === 'easy' && s1.asked === true, `mode: 「ကလေး — လွယ်လွယ်」 → saved easy (${s1.mode}, asked ${s1.asked}), the card gone`);
      ok(await p.waitForFunction(() => document.getElementById('title').classList.contains('gone'), null, { timeout: 20000 }).then(() => true, () => false), 'mode: then the prologue goes on (the title lifts)');
      const q = await open('new&day=1&step=pro'); await q.waitForTimeout(800); ok(!await vis(q) && await q.evaluate(() => zone.S().mode) === 'normal', 'mode: under ?debug without ?askmode no card, and the level is normal');
      const r = await open('new&day=1&step=1-5&mode=easy'); ok(await r.evaluate(() => zone.S().mode) === 'easy', 'mode: ?mode=easy plays easy');
      // a player's page (no ?debug): asked on a fresh save, then never again — not after a reload, not after 「အစက ပြန်ကစားမယ်」
      const n = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })).newPage(); n.on('pageerror', e => errs.push('pageerror ' + e.message));
      await n.goto(URL + '?new'); await n.waitForFunction(() => document.getElementById('mode') && !document.getElementById('mode').hidden, null, { timeout: 60000 });
      await n.tap('#mode button[data-mode="easy"]'); await n.waitForTimeout(2500); await n.reload(); await n.waitForFunction(() => document.querySelector('canvas'), null, { timeout: 60000 }); await n.waitForTimeout(2500);
      ok(!await vis(n) && (await saved(n)).mode === 'easy', 'mode: a player\'s page — not asked again after a reload, still easy');
      await n.evaluate(() => document.getElementById('cyes').click()); await n.waitForTimeout(1500); // (the ⚙ is hidden in the prologue's cinematic; the same button the ⚙ card's 「အစက ပြန်ကစားမယ်」 confirms — the tapping is in docs/restart)
      await n.waitForFunction(() => document.querySelector('canvas'), null, { timeout: 60000 }); await n.waitForTimeout(2500); const s2 = await saved(n);
      ok(!await vis(n) && s2.step === 'pro' && s2.mode === 'easy' && s2.asked, `mode: a restart starts the day over (${s2.step}), keeps the level (${s2.mode}) and asks no more`);
      for (const x of [p, q, r, n]) await x.context().close();
    },
    async end() { // A5: the end card — page, flowers, picture, marbles; one mission again (a real replay) and back, the better mark kept, the pandal untouched; again after a reload
      const p = await open('new&day=1&step=1-9'); await p.evaluate(() => { zone.fast = true; });
      for (let i = 0; i < 900 && !(await p.evaluate(() => zone.S().photo)); i++) { if (await p.evaluate(() => { const m = document.getElementById('menu'); if (m.hidden) return false; document.querySelector('#mlist button')?.click(); return true; })) { await p.waitForTimeout(300); continue; } await go(p); await p.waitForTimeout(100); } // (the floor's 「ဆောက်」 menu first) // 1-9 plays to 「တစ်နာရီ အကြာ」 (cardHour takes the picture)
      const ph = await p.evaluate(() => zone.S().photo || ''); ok(ph.startsWith('data:image/jpeg') && ph.length < 80000, `end: cardHour took the pandal's picture (${(ph.length * .75 / 1024).toFixed(1)} KB jpeg)`);
      const lit = await p.evaluate(src => new Promise(r => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; let n = 0, s = 0; for (let k = 0; k < d.length; k += 40) { s++; if (d[k] + d[k + 1] + d[k + 2] > 60) n++; } r(n / s); }; i.onerror = () => r(0); i.src = src; }), ph);
      ok(lit > .5, `end: the picture is a picture, not a blank (${(lit * 100) | 0} % lit)`);
      await p.evaluate(ph => { const S = zone.S(); Object.assign(S, { step: 'done', photo: ph, marks: { '1-4': 3, '1-5': 2, '1-6': 1, '1-7': 2 }, marbles: ['road', 'lane'] }); localStorage.setItem('thingyan.v6', JSON.stringify(S)); }, ph);
      const q = p; await q.goto(URL + '?x&debug&q=low'); await reloaded(q); // (same page, the save as it is: ?step= would set it up afresh, a new context has no save) await q.waitForFunction(() => !document.getElementById('end').hidden, null, { timeout: 60000 }); await q.waitForTimeout(400);
      const c = await q.evaluate(() => ({ head: document.getElementById('ehead').textContent, rows: [...document.querySelectorAll('#epage>*')].map(e => e.textContent), won: [...document.querySelectorAll('#epage .fl')].map(f => f.querySelectorAll('i:not(.no)').length).join(''), img: !document.querySelector('#ephoto img').hidden && document.querySelector('#ephoto img').naturalWidth, marb: document.getElementById('emarb').textContent, one: !document.getElementById('eone').hidden, again: !document.getElementById('eagain').hidden }));
      ok(c.head === 'ရက် ၂ — မကြာခင်' && c.rows.length === 6 && c.rows.every(r => r.endsWith('✓')) && c.img > 0 && c.marb.includes('၂/၁၂') && c.one && c.again, `end: the card — 「${c.head}」, six rows all ✓, the picture (${c.img}px), 「${c.marb}」, both buttons`);
      ok(c.won === '3212', `end: the four missions carry their flowers (${c.won}, want 3212)`);
      await q.screenshot({ path: path.join(SHOTS, 'end-1000.jpg'), type: 'jpeg', quality: 80 });
      // one mission again: 1-6 (zone.fast picks the three: 3 flowers over the 1 on the card)
      await q.click('#eone'); await q.screenshot({ path: path.join(SHOTS, 'end-pick-1000.jpg'), type: 'jpeg', quality: 80 }); await q.evaluate(() => { window.__old = 1; }); await q.click('#epage button[data-act="1-6"]'); await reloaded(q);
      const r0 = await q.evaluate(() => ({ step: zone.S().step, replay: zone.S().replay, saved: JSON.parse(localStorage.getItem('thingyan.v6')).step, parts: zone.S().parts.length, end: !document.getElementById('end').hidden }));
      ok(r0.step === '1-6' && r0.replay === '1-6' && r0.saved === 'done' && r0.parts === 6 && !r0.end, `end: 「ပိတောက်ပန်း」 again — at 1-6 now (${r0.step}), the save still on the ended day (${r0.saved}), the pandal kept (${r0.parts} parts)`);
      await q.evaluate(() => { zone.fast = true; window.__lines = 0; zone.hud.onLine(() => { window.__lines++; }); });
      for (let i = 0; i < 600 && await q.evaluate(() => !!window.zone && !window.__old && zone.S().replay); i++) { await q.evaluate(() => { if (zone.acts.last?.id === '1-6') window.__old = 1; }); await go(q).catch(() => {}); await q.waitForTimeout(150); }
      await reloaded(q); await q.waitForFunction(() => !document.getElementById('end').hidden, null, { timeout: 60000 });
      const r1 = await q.evaluate(() => ({ step: zone.S().step, replay: zone.S().replay, mark: zone.S().marks['1-6'], parts: zone.S().parts.length, got: zone.S().got.length, row: [...document.querySelectorAll('#epage>*')][2].textContent }));
      ok(r1.step === 'done' && !r1.replay && r1.mark === 3 && r1.parts === 6 && r1.got === 0 && /🌼🌼🌼/u.test(r1.row), `end: back on the card after it — the better mark kept (${r1.mark}), ${r1.parts} parts, nothing new delivered (${r1.got})`);
      await q.evaluate(() => { window.__old = 1; }); await q.reload(); await reloaded(q); await q.waitForFunction(() => !document.getElementById('end').hidden, null, { timeout: 60000 });
      ok(await q.evaluate(() => zone.S().step === 'done' && zone.S().marks['1-6'] === 3 && !!zone.S().photo), 'end: after a reload the card is there again, mark and picture kept');
      // a worse try keeps the better mark: 1-6 careless (the BOT mashes)
      await q.evaluate(() => { window.__old = 1; }); await q.click('#eone'); await q.click('#epage button[data-act="1-6"]'); await reloaded(q); await q.evaluate(BOT, 'careless');
      for (let i = 0; i < 1200 && await q.evaluate(() => !!window.zone && !window.__old && zone.S().replay); i++) { await q.evaluate(() => { if (zone.acts.last?.id === '1-6') window.__old = 1; }); await go(q).catch(() => {}); await q.waitForTimeout(150); }
      await reloaded(q); await q.waitForFunction(() => !document.getElementById('end').hidden, null, { timeout: 60000 });
      ok(await q.evaluate(() => zone.S().marks['1-6']) === 3, 'end: a worse try (careless) leaves the 3 flowers');
      await q.context().close();
    },
    async marbles() { // A6: walk over each of the twelve: clink, 「ဂေါ်လီ n/၁၂」, gone and saved; after a reload they stay found
      const p = await open('new&day=1&step=1-4', { viewport: { width: 844, height: 390 } }); const at = await p.evaluate(() => zone.marbles.at); const got = [];
      for (const [i, m] of at.entries()) {
        await p.evaluate(m => { const h = zone.hero.g.position; h.set(m.x - 1.6, zone.W.ground(m.x - 1.6, m.z), m.z); zone.W.collide(h); zone.W.snapCam(); }, m); await p.waitForTimeout(1300);
        await p.screenshot({ path: path.join(SHOTS, `marble-${m.id}.jpg`), type: 'jpeg', quality: 80 });
        await steer(p, [m.x, m.z], { r: .2, max: 6000 }); await p.waitForTimeout(400);
        const r = await p.evaluate(() => ({ n: zone.S().marbles.length, toast: document.getElementById('toast').hidden ? '' : document.getElementById('toast').textContent, left: zone.marbles.left() }));
        got.push(`${m.id}: ${r.toast || '—'}`); ok(r.n === i + 1 && r.toast === `ဂေါ်လီ ${String(i + 1).replace(/\d/g, d => '၀၁၂၃၄၅၆၇၈၉'[d])}/၁၂` && r.left === 11 - i, `marbles: walked over 「${m.id}」 → ${r.toast || 'no toast'}, ${r.left} left`);
      }
      await p.waitForTimeout(1300); ok(await p.evaluate(() => document.getElementById('toast').hidden), 'marbles: the toast goes after 1.5 s');
      await p.evaluate(() => { window.__old = 1; }); await p.reload(); await reloaded(p);
      ok(await p.evaluate(() => zone.marbles.left() === 0 && zone.S().marbles.length === 12), 'marbles: after a reload all twelve stay found');
      await p.context().close();
    },
    async shots() { // pictures to look at: the mode card, the flowers, the list, the end card, ⚙, the controls page — 844×390 (touch) and 1280×800
      for (const [w, h, t] of [[844, 390, true], [1280, 800, false]]) {
        const p = await open('new&day=1&step=pro&askmode', { viewport: { width: w, height: h }, touch: t }); await p.waitForTimeout(1500); await p.screenshot({ path: path.join(SHOTS, `mode-${w}.jpg`), type: 'jpeg', quality: 80 }); await p.context().close();
        const q = await open('new&day=1&step=1-7', { viewport: { width: w, height: h }, touch: t }); await q.waitForTimeout(2500);
        await q.evaluate(() => { const S = zone.S(); S.marks = { '1-4': 3, '1-5': 1, '1-6': 2 }; S.got = ['cloth', 'speaker', 'blossom']; zone.list.marks(2, 'လွဲ ၂ ခါ'); }); await q.waitForTimeout(1600);
        await q.screenshot({ path: path.join(SHOTS, `flowers-${w}.jpg`), type: 'jpeg', quality: 80 });
        await q.waitForTimeout(2600); await q.evaluate(() => { zone.list.open(); }); await q.waitForTimeout(500); await q.screenshot({ path: path.join(SHOTS, `list-${w}.jpg`), type: 'jpeg', quality: 80 });
        await q.evaluate(() => zone.list.close()); await q.waitForTimeout(300); await q.click('#opt'); await q.waitForTimeout(300); await q.screenshot({ path: path.join(SHOTS, `cfg-${w}.jpg`), type: 'jpeg', quality: 80 });
        await q.click('#ctl'); await q.waitForTimeout(300); await q.screenshot({ path: path.join(SHOTS, `ctls-${w}.jpg`), type: 'jpeg', quality: 80 }); await q.context().close();
        const r = await open('new&day=1&step=done', { viewport: { width: w, height: h }, touch: t }); await r.waitForFunction(() => !document.getElementById('end').hidden, null, { timeout: 60000 }); await r.waitForTimeout(600);
        await r.screenshot({ path: path.join(SHOTS, `end-${w}.jpg`), type: 'jpeg', quality: 80 }); await r.click('#eone'); await r.waitForTimeout(200); await r.screenshot({ path: path.join(SHOTS, `end-pick-${w}.jpg`), type: 'jpeg', quality: 80 }); await r.context().close();
      }
      ok(true, 'shots: written to ' + SHOTS);
    },
    async fail() { // A8: the game can't load (main.js missing) → a card with 「ပြန်ဖွင့်မယ်」 that reloads; once it loads, the game
      const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }), p = await ctx.newPage(); let block = true;
      await p.route(/yangon\/main\.js/, r => block ? r.fulfill({ status: 404, body: 'nope' }) : r.continue());
      await p.goto(URL + '?new&debug'); await p.waitForSelector('#fail', { timeout: 30000 }).catch(() => {});
      const c = await p.evaluate(() => { const f = document.getElementById('fail'); if (!f) return null; const r = f.getBoundingClientRect(); return { text: f.textContent, inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight }; });
      ok(c && c.text.includes('ပြန်ဖွင့်မယ်') && c.inside, `fail: a card when main.js can't load (${c ? c.text : 'none'}), inside 844×390 (${c?.inside})`);
      await p.screenshot({ path: path.join(SHOTS, 'fail-844.jpg'), type: 'jpeg', quality: 80 });
      block = false; await p.tap('#fail button'); await p.waitForFunction(() => window.zone, null, { timeout: 60000 }).catch(() => {});
      ok(await p.evaluate(() => !!window.zone && !document.getElementById('fail')), 'fail: 「ပြန်ဖွင့်မယ်」 reloads, and the game comes up');
      await ctx.close();
    },
    'play:1-4': () => matrix('1-4'), 'play:1-5': () => matrix('1-5'), 'play:1-6': () => matrix('1-6'), 'play:1-7': () => matrix('1-7'),
    async cat8() { // her first perch, from 8 sides: running in raises the alarm; walking, he tiptoes inside the circle
      const p = await open('new&day=1&step=1-5'); await startAct(p, '1-5');
      await p.evaluate(() => { zone.m2.M.phase = 'stand'; window.__a = 0; window.__g = 0; window.__n = 99; zone.W.tick(() => { const M = zone.m2.M, q = zone.m2.PERCH[0], h = zone.hero.g.position; __a = Math.max(__a, M.alarm); if (zone.hero.anim.loop === 'sneak') __g++;
        __n = Math.min(__n, Math.hypot(h.x - q.base.x, h.z - q.base.z), Math.hypot(h.x - q.at.x, h.z - q.at.z)); }); }); // (stand: she never leaves this perch)
      const at = await p.evaluate(() => { const q = zone.m2.PERCH[0].at; return [q.x, q.z]; });
      let heard = 0, sneaks = 0; const rows = [];
      const put = xz => p.evaluate(([x, z]) => { const h = zone.hero.g.position; h.set(x, zone.W.ground(x, z), z); zone.W.collide(h); zone.W.snapCam(); zone.m2.M.alarm = 0; __a = 0; __g = 0; __n = 99; return [h.x, h.z]; }, xz);
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4; let st; /* the nearest point that side you can stand on, 3.8 m out or less (west of her is a block of flats) */
        for (const r of [3.8, 3.2, 2.6, 2.0]) { st = await put([at[0] + Math.sin(a) * r, at[1] + Math.cos(a) * r]); if (Math.hypot(st[0] - at[0], st[1] - at[1]) < r + .4) break; }
        await p.waitForTimeout(300); await steer(p, at, { run: true, r: .9, max: 2500 }); const run = await p.evaluate(() => [__a, __n]); await hold(p, []);
        await put(st); await p.waitForTimeout(300); await steer(p, at, { r: .9, max: 5000 }); const g = await p.evaluate(() => [__g, __n]);
        rows.push(`${k * 45}°: from (${st.map(v => v.toFixed(1))}) ran to ${run[1].toFixed(1)} m, alarm ${run[0].toFixed(2)} · walked to ${g[1].toFixed(1)} m, ${g[0]} tiptoe frames`);
        if (run[0] >= .4) heard++; if (g[0] > 5) sneaks++;
      }
      log('   ' + rows.join('\n   '));
      ok(heard === 8, `cat8: running in from 8 sides, she stands up with 「❗」 ${heard}/8`);
      ok(sneaks === 8, `cat8: walking in from 8 sides, he tiptoes by himself inside her circle ${sneaks}/8`);
      await p.context().close();
    },
    async wait() { // 10 waits, five pages at a time: from the moment he has stepped back, keeping still, to her coming down
      const one = async n => {
        const p = await open('new&day=1&step=1-5'); await startAct(p, '1-5', () => { zone.m2.skip = true; });
        for (let i = 0; i < 400; i++) { const s = await m2(p); if (s.phase === 'wait') break; await go(p); await p.waitForTimeout(100); }
        const r = await p.evaluate(() => new Promise(res => { const t0 = zone.W.time(); let box = false; const id = setInterval(() => { box ||= !document.getElementById('dlg').hidden; if (zone.m2.M.phase !== 'wait') { clearInterval(id); res({ t: zone.W.time() - t0, box, bub: !!document.querySelector('.cuebub') || window.__bub }); } }, 50);
          const o = zone.W.tick; window.__bub = false; zone.W.tick(() => { if (document.querySelector('.cuebub')) __bub = true; }); }));
        await p.context().close(); return r;
      };
      const R = []; for (let i = 0; i < 10; i++) R.push(await one(i)); // (one page at a time: the creator's Mac stays usable)
      log('   ' + R.map(r => r.t.toFixed(1) + ' s').join(' · '));
      ok(R.filter(r => r.t < 6).length === 10, `wait: she came down in under 6 s ${R.filter(r => r.t < 6).length}/10`);
      ok(R.every(r => r.bub && !r.box), `wait: row 8 a bubble every time (${R.filter(r => r.bub).length}/10), no line box (${R.filter(r => r.box).length} with one)`);
    },
    async menu() {
      const p = await open('new&day=1&step=1-4');
      await p.click('#opt'); await p.waitForTimeout(300);
      const t0 = await p.evaluate(() => [zone.W.paused, zone.W.time(), !document.getElementById('cfg').hidden, getComputedStyle(document.getElementById('cfgdbg')).display !== 'none']);
      await p.waitForTimeout(800); const t1 = await p.evaluate(() => zone.W.time());
      ok(t0[0] && t0[2] && t1 === t0[1], `menu: ⚙ opens the card and the game stands still (paused ${t0[0]}, clock ${t0[1].toFixed(2)} → ${t1.toFixed(2)})`);
      ok(t0[3], 'menu: with ?debug the scene / model pickers are in it');
      await p.click('#lvE'); const m = await p.evaluate(() => zone.S().mode); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
      const after = await p.evaluate(() => [zone.W.paused, document.getElementById('cfg').hidden]);
      ok(m === 'easy' && !after[0] && after[1], `menu: easy picked (${m}); Escape closes it and the game goes on (paused ${after[0]})`);
      ok((await saved(p)).mode === 'easy', 'menu: the level is saved (a reload under ?debug plays normal on purpose: part mode checks a player\'s page)');
      const q = await (await b.newContext({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true })).newPage();
      await q.goto(URL + '?new&day=1&step=1-4'); await q.waitForFunction(() => document.getElementById('opt') && document.querySelector('canvas'), null, { timeout: 60000 }); await q.waitForTimeout(3000);
      if (await q.evaluate(() => !document.getElementById('mode').hidden)) { await q.tap('#mode button[data-mode="normal"]'); await q.waitForTimeout(500); } // (a fresh player's save asks the level first)
      await q.tap('#opt'); await q.waitForTimeout(300);
      const r = await q.evaluate(() => { const vis = id => { const e = document.getElementById(id); return !!e && !e.hidden && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0; };
        const c = document.getElementById('cfg').getBoundingClientRect(); return { scn: vis('scn'), mdl: vis('mdl'), cfg: vis('cfg'), inside: c.left >= 0 && c.top >= 0 && c.right <= innerWidth && c.bottom <= innerHeight, ctrls: ['splash', 'jump', 'tool', 'opt', 'where', 'goal'].filter(vis) }; });
      ok(r.cfg && !r.scn && !r.mdl, `menu: without ?debug no scene / model picker (${r.scn}, ${r.mdl})`);
      ok(r.inside && r.ctrls.length === 0, `menu: 667×375 the card inside the screen (${r.inside}), nothing of the game's controls beside it (${r.ctrls.join(' ') || 'none'})`);
      await p.context().close(); await q.context().close();
    },
    async teach() { // 1-7's first kid
      const p = await open('new&day=1&step=1-7'); await startAct(p, '1-7', () => { zone.m3.skip = true; });
      for (let i = 0; i < 300 && (await p.evaluate(() => zone.m3.state().phase)) !== 'guard'; i++) { await go(p); await p.waitForTimeout(100); }
      await p.evaluate(() => { const h = zone.hero.g.position, q = zone.m3.PLUG; h.set(q.x - .3, h.y, q.z - .9); });
      const tr = await p.evaluate(() => new Promise(res => { const out = []; let t0 = zone.W.time(); zone.W.tick(() => { const s = zone.m3.K.find(s => s.st); if (!s) return; const q = s.k.g.position, P = zone.m3.PLUG;
        out.push({ t: zone.W.time() - t0, d: Math.hypot(q.x - P.x, q.z - P.z), st: s.st, sign: zone.m3.K.indexOf(s), teach: !!s.teach }); if (zone.W.time() - t0 > 16 || s.st === 'swing') res(out); }); }));
      const ins = tr.filter(r => r.st === 'in'), v = ins.length > 10 ? (ins[0].d - ins[8].d) / (ins[8].t - ins[0].t) : 0, stopped = ins.filter(r => Math.abs(r.d - 2.5) < .05), wait = stopped.length ? stopped.at(-1).t - stopped[0].t : 0;
      ok(v > .35 && v < .55, `teach: the first kid walks at half speed (${v.toFixed(2)} m/s; the others .9)`);
      ok(wait > 5.5 && wait < 6.6, `teach: he stops 1 m outside the ring and waits ${wait.toFixed(1)} s, then comes on (${tr.at(-1).st})`);
      // and splashed while he waits: he is hit
      const p2 = await open('new&day=1&step=1-7'); await startAct(p2, '1-7', () => { zone.m3.skip = true; });
      for (let i = 0; i < 300 && (await p2.evaluate(() => zone.m3.state().phase)) !== 'guard'; i++) { await go(p2); await p2.waitForTimeout(100); }
      await p2.waitForFunction(() => zone.m3.K.some(s => s.st === 'in' && s.wait > .5), null, { timeout: 20000 });
      const sh = await p2.evaluate(() => { const s = zone.m3.K.find(s => s.st === 'in'), q = s.k.g.position, P = zone.m3.PLUG, side = Math.sign(q.x - P.x), h = zone.hero.g.position; h.set(P.x + side * 1.0, h.y, P.z - .7); return { prompt: zone.m3.K.indexOf(s) >= 0 && s.k.g.children.some(c => c.isSprite && c.visible && c.scale.x > 1) }; });
      await p2.keyboard.press('KeyE'); await p2.waitForTimeout(1500);
      const hit = await p2.evaluate(() => zone.m3.state().hits);
      ok(sh.prompt && hit >= 1, `teach: the prompt is over him while he waits (${sh.prompt}); one splash and he is hit (${hit})`);
      await p.context().close(); await p2.context().close();
    },
  };
  for (const [k, f] of Object.entries(parts)) if (want(k)) { log('— ' + k); try { await f(); } catch (e) { ok(false, `${k}: ${e.message.split('\n')[0]}`); } }
  const E = [...new Set(errs)]; ok(E.length === 0, `no page errors / warnings${E.length ? ': ' + E.slice(0, 5).join(' | ') : ''}`);
  log(fails.length ? `\n${fails.length} FAIL` : '\nALL PASS'); await b.close(); process.exit(fails.length ? 1 : 0);
})();
