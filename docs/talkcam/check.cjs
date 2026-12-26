// T23b — the talk camera, as the player sees it: every spoken line of the whole of day 1, at 1280×800 and 390×780, held ~1.5 s, then read
// from the LIVE camera (W.cam, not the director's log): the speaker's head is in frame, above the text box (#dlg), and no other character's
// head or body is in front of it. Off-screen voices (o.voice, nobody visible) are exempt. Real time: no ?dt, no zone.fast (the camera glides,
// friends walk in as in play); missions are played through by zone.next() (zone.mission.win(), the pulley's auto).
// Parts (3 at a time, N=): desk:a desk:b desk:c phone:a phone:b phone:c — a = 1-1…1-3, b = 1-4…1-6, c = 1-7…the day-2 card.
// run: serve the repo (PORT, default 8797), then  NODE_PATH=$(npm root -g) node docs/talkcam/check.cjs   (ONLY=desk,phone:b … · ANGLE=metal on a Mac)
const { chromium } = require('playwright');
const URL = `http://localhost:${process.env.PORT || 8797}/yangon.html`, HOLD = 1500;
const ONLY = process.env.ONLY?.split(','), want = k => !ONLY || ONLY.some(o => k === o || k.startsWith(o + ':'));
const ANGLE = process.env.ANGLE ? [`--use-angle=${process.env.ANGLE}`] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const RANGES = { a: ['1-1', '1-4'], b: ['1-4', '1-7'], c: ['1-7', null] }, SIZES = { desk: [1280, 800], phone: [390, 780] };
const fails = [], errs = [], log = (...a) => console.log(...a), ok = (c, m) => { log(c ? '  ok  ' : '  FAIL', m); if (!c) fails.push(m); };

(async () => {
  const b = await chromium.launch({ args: ANGLE });
  async function part(size, range) {
    const [w, h] = SIZES[size], [from, to] = RANGES[range], tag = `${size}:${range}`;
    const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
    p.on('pageerror', e => errs.push(tag + ' pageerror ' + e.message)); p.on('console', m => { const t = m.text(); if ((m.type() === 'error' || m.type() === 'warning') && !t.includes("'map'") && !t.includes('GPU stall')) errs.push(tag + ' ' + t.slice(0, 160)); });
    await p.goto(`${URL}?new&day=1&step=${from}&debug&q=low`); await p.waitForFunction(() => window.zone, null, { timeout: 120000 });
    await p.evaluate(() => { const z = zone; z.fast = false; window.__L = []; z.hud.onLine((n, t, o) => { if (!o?.closed) __L.push({ o: o ?? {}, text: t, step: z.S().step, at: performance.now() }); });
      const T = z.W.THREE, ray = new T.Ray(), sp = new T.Sphere(), v = new T.Vector3();
      const head = c => { if (!c.ch?.head) return c.g.position.clone().setY(c.g.position.y + 1.2); const b = c.ch.body, a = b.matrixWorldAutoUpdate; b.matrixWorldAutoUpdate = true; const p = c.ch.head.getWorldPosition(new T.Vector3()); b.matrixWorldAutoUpdate = a; return p; }; /* the true head, also off screen */
            window.__measure = l => { // the live frame now
        const S = l.o.who && z.people[l.o.who]; if (!S || l.o.voice || !S.g.visible || !S.g.parent) return { exempt: true };
        const cam = z.W.cam, hs = head(S), p = hs.clone().project(cam), box = document.getElementById('dlg').getBoundingClientRect();
        const px = { x: (p.x * .5 + .5) * innerWidth, y: (-p.y * .5 + .5) * innerHeight };
        const inFrame = p.z < 1 && px.x > innerWidth * .04 && px.x < innerWidth * .96 && px.y > innerHeight * .04, above = px.y < box.top - 12;
        const D = cam.position.distanceTo(hs); ray.set(cam.position, hs.clone().sub(cam.position).normalize()); let by = null;
        for (const c of z.W.chars) { if (c === S || !c.g.visible || !c.g.parent) continue; let q = c.g; let vis = true; for (; q; q = q.parent) if (!q.visible) vis = false; if (!vis) continue;
          const k = c.ch?.scale ?? 1, g = c.g.getWorldPosition(new T.Vector3());
          for (const [ctr, r] of [[head(c), .24 * k], [g.clone().setY(g.y + .5 * k), .22 * k], [g.clone().setY(g.y + .85 * k), .22 * k]]) {
            sp.set(ctr, r); const hit = ray.intersectSphere(sp, v); if (hit && cam.position.distanceTo(hit) < D - .3) { by = Object.keys(z.people).find(k => z.people[k] === c) ?? 'extra'; break; } }
          if (by) break; }
        const lg = z.director?.log.at(-1); const sc = z.director?.scene; return { dir: sc && { again: !!sc.again, tries: sc.tries, open: z.director.open, sp: !!sc.speaker, t: +(z.W.time() - sc.checkAt).toFixed(2) }, talking: z.W.orbit?.talking, shot: lg && [lg.want, lg.kind, lg.free, lg.dist, lg.elev, lg.who], who: l.o.who, step: l.step, text: l.text.slice(0, 24), x: +p.x.toFixed(2), y: +p.y.toFixed(2), headY: Math.round(px.y), boxTop: Math.round(box.top), inFrame, above, by, bad: !inFrame || !above || !!by, cam: [cam.position.toArray().map(v => +v.toFixed(2)), cam.getWorldDirection(new T.Vector3()).toArray().map(v => +v.toFixed(2))], head: hs.toArray().map(v => +v.toFixed(2)) };
      }; });
    const seen = [], t0 = Date.now(); let measured = 0;
    while (Date.now() - t0 < 900000) {
      const s = await p.evaluate(() => ({ step: zone.S().step, playing: zone.story.playing, busy: zone.hud.busy(), talking: zone.hud.talking(), typing: zone.hud.typing(), menu: !document.getElementById('menu').hidden,
        pulley: !!document.getElementById('pulley'), paper: zone.list.isOpen, end: !document.getElementById('end').hidden, n: __L.length }));
      if ((to && s.step === to) || (s.end && s.step === 'done')) break;
      if (s.pulley) await p.evaluate(() => zone.m1.pulley?.auto());
      else if (s.menu) await p.evaluate(() => zone.choose('yes'));
      else if (s.talking) {
        if (s.typing || s.n === 0) { await p.waitForTimeout(80); continue; }
        const wait = await p.evaluate(h => Math.max(0, __L.at(-1).at + h - performance.now()), HOLD); if (wait > 0) await p.waitForTimeout(wait);
        if (s.n > measured) { measured = s.n; seen.push(await p.evaluate(() => __measure(__L.at(-1)))); }
        await p.keyboard.press('KeyE'); await p.waitForTimeout(120); continue;
      }
      else if (s.paper) await p.evaluate(() => zone.hud.action());
      else if (!s.busy && !s.playing) await p.evaluate(() => zone.next());
      await p.waitForTimeout(150);
    }
    const end = await p.evaluate(() => zone.S().step), M = seen.filter(m => !m.exempt), bad = M.filter(m => m.bad);
    log(`== ${tag}: ${M.length} lines measured (${seen.length - M.length} exempt), ${bad.length} bad, ended at ${end}`);
    for (const m of bad) log('     ', JSON.stringify(m));
    ok(M.length > 10 && (to ? end === to : end === 'done'), `${tag}: played ${from} → ${to ?? 'the day-2 card'} (${end})`);
    ok(bad.length === 0, `${tag}: every speaker's head in frame, above the text box, nobody in front (${bad.length} of ${M.length} not)`);
    await p.close(); return { tag, n: M.length, bad: bad.length };
  }
  const todo = []; for (const s of Object.keys(SIZES)) for (const r of Object.keys(RANGES)) if (want(`${s}:${r}`)) todo.push([s, r]);
  const running = new Set(), N = +(process.env.N || 3), out = [];
  for (const [s, r] of todo) { while (running.size >= N) await Promise.race(running); const t = part(s, r).then(x => out.push(x), e => ok(false, `${s}:${r} threw ${e.message.split('\n')[0]}`)); running.add(t); t.finally(() => running.delete(t)); }
  await Promise.all(running);
  log('\nbad lines:', out.map(o => `${o.tag} ${o.bad}/${o.n}`).join(' · '), '· total', out.reduce((a, o) => a + o.bad, 0), '/', out.reduce((a, o) => a + o.n, 0));
  log('console errors/warnings:', errs.length ? '\n' + [...new Set(errs)].slice(0, 10).join('\n') : 'none'); ok(errs.length === 0, '0 console errors');
  log(fails.length ? '\nFAILURES: ' + fails.length + '\n' + fails.join('\n') : '\nALL PASS'); await b.close(); process.exit(fails.length ? 1 : 0);
})();
