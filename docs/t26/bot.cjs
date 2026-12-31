// docs/t26/bot.cjs — a player for docs/t26/b.cjs: opens a page, records every ~50 ms what the player could do and what the camera showed, and plays with
// real keys / a real touch stick (a flood-filled way round the walls, E or a tap to press, a line read before it is tapped on).
//   require('./bot.cjs')({ b, URL, errs }) → { open, drive, rec, walk, stick, press, tap }
const D = 180 / Math.PI, CDN = new Map();
module.exports = ({ b, URL, errs }) => {
  async function open(q, { vp = { width: 844, height: 390 }, touch = vp.height < 500, video } = {}) {
    const ctx = await b.newContext({ viewport: vp, hasTouch: touch, isMobile: touch, ...(video ? { recordVideo: { dir: video, size: vp } } : {}) }), p = await ctx.newPage(); p.__touch = touch;
    p.on('pageerror', e => errs.push('pageerror ' + e.message)); p.on('console', m => { const t = m.text(); if ((m.type() === 'error' || m.type() === 'warning') && !t.includes("'map'") && !t.includes('GPU stall')) errs.push(t.slice(0, 200)); });
    await ctx.route('https://cdn.jsdelivr.net/**', async r => { const u = r.request().url(); const h = CDN.get(u) ?? await r.fetch().then(async f => ({ status: f.status(), headers: f.headers(), body: await f.body() })); CDN.set(u, h); await r.fulfill(h); }); // (three.js once per run)
    await p.goto(URL + '?' + q + '&debug&q=low'); await p.waitForFunction(() => window.zone, null, { timeout: 45000 });
    await p.evaluate(hook); return p;
  }
  const hook = () => {
    const z = zone, W = z.W, T = W.THREE; window.__L = []; window.__R = []; window.__marks = []; const t0 = performance.now(), v = new T.Vector3(), ray = new T.Ray(), hit = new T.Vector3();
    z.hud.onLine((n, t, o) => { if (!o?.closed) __L.push({ who: o?.who, text: t, at: performance.now(), hold: Math.min(8, t.length / 40 + Math.max(1.6, t.length * .035)) * 1000 }); }); /* hold: typing + a reading pause (story.js hold(), by length) */
    // is a building between the camera and the hero (feet .25 / head 1.1), faded or not
    window.__hid = () => { const p = z.hero.g.position; let n = 0; for (const y of [.25, 1.1]) { ray.origin.set(p.x, p.y + y, p.z); ray.direction.copy(W.cam.position).sub(ray.origin); const d = ray.direction.length(); ray.direction.divideScalar(d); for (const o of W.occluders) if (ray.intersectBox(o.box, hit) && hit.distanceTo(ray.origin) < d) { n++; break; } } return n > 0; };
    window.__on = p => { v.copy(p).project(W.cam); return Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && v.z < 1 ? [+v.x.toFixed(2), +v.y.toFixed(2)] : null; };
    window.__free = (x, zz) => { v.set(x, 0, zz); W.collide(v); return Math.hypot(v.x - x, v.z - zz) < .02; };
    window.__way = (to, near = .6) => { // a flood fill over the solids, straightened
      const G = .3, h = z.hero.g.position, k = (i, j) => i * 10000 + j, s = [Math.round(h.x / G), Math.round(h.z / G)], prev = new Map([[k(...s), null]]), q = [s]; let end = null, bd = 1e9, be = s;
      for (let n = 0; n < q.length && n < 60000; n++) { const [i, j] = q[n], d = Math.hypot(i * G - to.x, j * G - to.z); if (d < bd) { bd = d; be = q[n]; } if (d < near) { end = q[n]; break; }
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = i + di, c = j + dj; if (prev.has(k(a, c)) || !__free(a * G, c * G) || !__free((i + di / 2) * G, (j + dj / 2) * G)) continue; prev.set(k(a, c), q[n]); q.push([a, c]); } }
      const out = []; for (let c = end ?? be; c; c = prev.get(k(...c))) out.unshift([c[0] * G, c[1] * G]);
      const line = (a, c) => { const n = Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / .15); for (let i = 1; i < n; i++) for (const e of [[0, 0], [.12, .12], [-.12, -.12]]) if (!__free(a[0] + (c[0] - a[0]) * i / n + e[0], a[1] + (c[1] - a[1]) * i / n + e[1])) return false; return true; };
      const r = [out[0]]; for (let i = 0; i < out.length - 1;) { let j = out.length - 1; while (j > i + 1 && !line(out[i], out[j])) j--; r.push(out[j]); i = j; } return r.slice(1); };
    window.__st = () => { const el = document.getElementById.bind(document), on = i => { const e = el(i); return !!e && !e.hidden; }, L = __L.at(-1), hp = z.hero.g.position; return {
      t: performance.now() - t0, T: W.time(), step: z.S().step, frozen: !!W.frozen, busy: z.hud.busy(), playing: z.story.playing || null, talking: z.hud.talking(), typing: z.hud.typing(), menu: on('menu'), mt: el('mtitle').textContent, mini: !!z.hud.mini(), pulley: !!el('pulley'), paper: z.list.isOpen, end: on('end'),
      run: z.acts.running || null, press: el('prompt').hidden ? null : el('ptext').textContent, goal: el('goal').hidden ? '' : el('gtext').textContent, n: __L.length, who: L?.who, left: L ? L.at + L.hold - performance.now() : 0, black: +getComputedStyle(el('fade')).opacity, card: el('title').classList.contains('gone') ? null : el('title').textContent, steer: !!z.day.steering, arrive: !!z.hero.arrive, inside: z.inside(), x: +hp.x.toFixed(2), z: +hp.z.toFixed(2) }; };
    const cam = W.cam, lp = new T.Vector3(), lq = new T.Quaternion(); let last = 0;
    W.tick(() => { const now = performance.now(); if (now - last < 50) return; const s = __st(); last = now; s.goals = z.goals?.()?.length ?? null; s.hid = s.inside ? false : __hid(); s.hero = __on(v.copy(z.hero.g.position).setY(z.hero.g.position.y + .7).clone()); s.az = +W.orbit.az.toFixed(2); s.dist = +cam.position.distanceTo(W.orbit.state.target).toFixed(2);
      s.jump = +cam.position.distanceTo(lp).toFixed(2); s.turn = +(2 * Math.acos(Math.min(1, Math.abs(cam.quaternion.dot(lq)))) * 180 / Math.PI).toFixed(1); lp.copy(cam.position); lq.copy(cam.quaternion); s.vis = z.hero.g.visible; __R.push(s); });
  };
  const cdp = async p => p.__cdp ??= await p.context().newCDPSession(p);
  async function stick(p, dx, dy) { // the touch stick: a finger down left, dragged; null: let go
    const c = await cdp(p), h = p.viewportSize().height, o = { x: 110, y: h * .62 };
    if (dx === null) { if (p.__down) { p.__down = false; await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); } return; }
    if (!p.__down) { p.__down = true; await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [o] }); }
    await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: o.x + dx, y: o.y + dy }] });
  }
  const hold = async (p, want) => { const ks = p.__keys ??= new Set(); for (const k of [...ks]) if (!want.includes(k)) { await p.keyboard.up(k); ks.delete(k); } for (const k of want) if (!ks.has(k)) { await p.keyboard.down(k); ks.add(k); } };
  const stop = async p => { await hold(p, []); await stick(p, null); };
  async function push(p, x, z, run) { // towards a point, relative to the camera on the screen now
    const g = await p.evaluate(([x, z]) => { const h = zone.hero.g.position, az = zone.W.moveAz ?? zone.W.orbit.az /* T35: the angle the keys are read against */, dx = x - h.x, dz = z - h.z; return { d: Math.hypot(dx, dz), f: -(dx * Math.sin(az) + dz * Math.cos(az)), r: dx * Math.cos(az) - dz * Math.sin(az) }; }, [x, z]); if (g.d < .05) return g.d;
    if (p.__touch) await stick(p, g.r / g.d * (run ? 50 : 34), -g.f / g.d * (run ? 50 : 34));
    else { const a = Math.atan2(g.r, g.f) * D, ks = run ? ['ShiftLeft'] : []; if (Math.abs(a) < 67.5) ks.push('KeyW'); if (Math.abs(a) > 112.5) ks.push('KeyS'); if (a > 22.5 && a < 157.5) ks.push('KeyD'); if (a < -22.5 && a > -157.5) ks.push('KeyA'); await hold(p, ks); }
    return g.d;
  }
  const press = async p => { if (p.__touch) { await stick(p, null); const r = await p.evaluate(() => { const r = document.getElementById('splash').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await p.touchscreen.tap(...r); } else await p.keyboard.press('KeyE'); };
  const tap = async p => { if (p.__touch) { await stick(p, null); const v = p.viewportSize(); await p.touchscreen.tap(v.width * .7, v.height * .4); } else await p.keyboard.press('KeyE'); }; // on with a line: anywhere on the screen / E
  // walk to a place (a function in the page → {x, z}, asked again every step: it may move); ends within r, on stop(), or when control goes
  async function walk(p, where, { r = 1, run = false, max = 40000, until, onStep } = {}) {
    const t0 = Date.now(); let way = null, at = 0, aim = null;
    while (Date.now() - t0 < max) {
      const s = await p.evaluate(w => { const s = __st(), q = eval(w)(); s.to = q && { x: q.x, z: q.z }; return s; }, where); await onStep?.(s);
      if (!s.to || s.frozen || s.steer || (until && await until(s))) break; const d = Math.hypot(s.to.x - s.x, s.to.z - s.z); if (d < r) { await stop(p); return true; }
      if (!way || !aim || Math.hypot(aim.x - s.to.x, aim.z - s.to.z) > .8 || Date.now() - at > 2500) { way = await p.evaluate(([q, r]) => __way(q, r), [s.to, Math.max(.35, r * .8)]); at = Date.now(); aim = s.to; }
      while (way.length > 1 && Math.hypot(way[0][0] - s.x, way[0][1] - s.z) < .35) way.shift();
      const w = way[0] ?? [s.to.x, s.to.z]; await push(p, w[0], w[1], run); await p.waitForTimeout(40);
    }
    await stop(p); return false;
  }
  const GOAL = `() => { const s = zone.SPOTS.find(s => s.goal() && (s.label() || s.auto)); return s ? (s.stand?.() ?? s.at()) : null; }`;
  // drive: play on until until(s): reads and taps the lines, closes the paper, answers menus, walks to the goal and presses. o.free(p, s): what to do with control instead (true = it did something)
  async function drive(p, until, { max = 240000, free, onLine, react = 350, run = false, read = 1 } = {}) {
    const t0 = Date.now(); let seen = 0, idle = 0;
    while (Date.now() - t0 < max) {
      const s = await p.evaluate(() => __st()); if (until(s)) return s;
      if (s.paper) { await p.waitForTimeout(2500 * read); if (p.__touch) { const r = await p.evaluate(() => { const r = zone.list.el.paper.querySelector('button.x').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await p.touchscreen.tap(...r); } else await p.keyboard.press('KeyE'); await p.waitForTimeout(200); continue; }
      if (s.pulley) { await p.evaluate(() => zone.m1.pulley?.auto()); await p.waitForTimeout(500); continue; }
      if (s.menu) { await p.waitForTimeout(900 * read); await p.evaluate(() => zone.choose('yes')); await p.waitForTimeout(200); continue; }
      if (s.mini) { const m = await p.evaluate(() => { const m = zone.hud.mini(); return m && { x: (Math.sin(m.T * m.speed - Math.PI / 2) + 1) / 2, band: m.band, T: m.T }; }); if (m && m.T > .35 && Math.abs(m.x - .5) < m.band * .2) await press(p); await p.waitForTimeout(15); continue; }
      if (s.talking) { if (s.n > seen && !s.typing) { seen = s.n; if (onLine) await onLine(p, s); } if (!s.frozen && free && await free(p, s)) continue; if (!s.typing && s.left * read <= 0 || s.left < -9000) { await stop(p); await tap(p); await p.waitForTimeout(120); } else await p.waitForTimeout(60); continue; }
      if (s.frozen || s.busy || s.steer) { await stop(p); await p.waitForTimeout(60); continue; }
      if (free && await free(p, s)) continue;
      if (!await p.evaluate(g => !!eval(g)(), GOAL)) { if (++idle % 40 === 0) { const w = await p.evaluate(() => zone.mission?.win?.()); if (process.env.V) console.log('    no goal', s.step, s.goal, w); } await p.waitForTimeout(80); continue; }
      await p.waitForTimeout(idle ? 0 : react); idle = 0; const got = await walk(p, GOAL, { r: 1.05, run, until: async s => s.busy || s.press && await p.evaluate(() => { const s = zone.SPOTS.find(s => s.goal() && s.label() && !s.auto); return !!s && s.at().distanceTo(zone.hero.g.position.clone().setY(s.at().y)) < s.r - .15; }) });
      const q = await p.evaluate(() => __st()); if (!q.busy && q.press) { await p.waitForTimeout(120); await press(p); await p.waitForTimeout(250); }
    }
    return null;
  }
  const rec = p => p.evaluate(() => __R);
  return { open, drive, rec, walk, stick, press, tap, push, stop, GOAL };
};
