// T26 part A (docs/plans/T26-day1-better.md): missions, marks, end of day, menu. Parts run alone (ONLY=cat8) or side by side (two shells, two ONLY lists), each about a minute.
//   cat8     1-5: she hears you from 8 sides of her first perch (running → the alarm rises; walking → he tiptoes by himself inside her circle)
//   wait     1-5's wait, 10 times: the fish down, step out, keep still → she comes in under 6 s; May Thu's row 8 is a bubble (no tap, no line box)
//   menu     ⚙: the game stands still under it (debug: W.paused, the clock); without ?debug no scene / model picker; the level kept; Escape closes
//   teach    1-7: the first kid comes at half speed, stops ~1 m outside the ring under 「💦 ပက်လိုက်!」 until splashed (or 6 s)
// run: serve the repo (PORT, default 8871), then  NODE_PATH=$(npm root -g) node docs/t26/a.cjs   (ONLY=cat8,wait …)
const { chromium } = require('playwright');
const path = require('path');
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

  const parts = {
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
      const R = []; for (let i = 0; i < 10; i += 5) R.push(...await Promise.all([0, 1, 2, 3, 4].map(k => one(i + k))));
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
      await p.reload(); await p.waitForFunction(() => window.zone, null, { timeout: 60000 }); ok(await p.evaluate(() => zone.S().mode) === 'easy', 'menu: the level is kept over a reload');
      const q = await (await b.newContext({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true })).newPage();
      await q.goto(URL + '?new&day=1&step=1-4'); await q.waitForFunction(() => document.getElementById('opt') && document.querySelector('canvas'), null, { timeout: 60000 }); await q.waitForTimeout(3000);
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
