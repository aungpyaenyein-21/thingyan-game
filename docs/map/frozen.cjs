// docs/map/frozen.cjs — T27 P0: the game with its clock in our hand, shared by same.cjs and move.cjs. performance.now, requestAnimationFrame, setTimeout,
// setInterval and Math.random are ours from the first script on: nothing moves until step(n) runs n frames of 1/60 s, so two pages that got the same steps
// have done exactly the same things — two builds can be compared pixel by pixel, and person by person.
// T33: every page stands in ?calm (no wind: pictures of two builds compare like with like) unless its query says `wind`.
//   const { open } = require('./frozen.cjs')(browser)  ·  const p = await open(port, 'new&day=1&step=1-4')  ·  await p.evaluate(n => __f.step(n), 30)
const INIT = () => {
  let t = 1000, id = 1, virtual = false, raf = [], timers = []; const real = { st: window.setTimeout.bind(window), si: window.setInterval.bind(window), ct: window.clearTimeout.bind(window) };
  const own = {}; Error.stackTraceLimit = 10; Math.random = () => { const E = Error, l = E.stackTraceLimit; E.stackTraceLimit = 2; const f = /([\w.-]+)\.js/.exec(new E().stack.split('\n')[2])?.[1] ?? ''; E.stackTraceLimit = l; /* each file has a sequence of its own: three.js draws four numbers for the uuid of every mesh it makes, the passers-by (life.js) as many as there are of them: neither turns the gang's heads (crew.js) */
    const k = f in own ? own[f] : 777 + [...f].reduce((n, c) => n * 31 + c.charCodeAt(0) & 0xfffff, 7); return (own[f] = (k * 16807) % 2147483647) / 2147483647; }; performance.now = () => t; Date.now = () => 1.8e12 + t;
  window.requestAnimationFrame = f => { raf.push([++id, f]); return id; }; window.cancelAnimationFrame = i => { raf = raf.filter(r => r[0] !== i); };
  window.setTimeout = (f, ms = 0, ...a) => { if (!virtual) return real.st(f, ms, ...a); timers.push({ id: ++id, at: t + ms, f: () => f(...a) }); return id; }; // (real while the page loads)
  window.setInterval = (f, ms = 0, ...a) => { if (!virtual) return real.si(f, ms, ...a); timers.push({ id: ++id, at: t + ms, every: Math.max(1, ms), f: () => f(...a) }); return id; };
  window.clearTimeout = window.clearInterval = i => { if (timers.some(x => x.id === i)) timers = timers.filter(x => x.id !== i); else real.ct(i); };
  const ch = new MessageChannel(), wake = []; ch.port1.onmessage = () => wake.shift()?.(); const breathe = () => new Promise(r => { wake.push(r); ch.port2.postMessage(0); });
  window.__f = {
    begin() { virtual = true; for (const k in own) delete own[k]; }, get t() { return t; },
    async step(n = 1, each) { for (let i = 0; i < n; i++) { t += 1000 / 60;
      for (const x of timers.filter(x => x.at <= t).sort((a, b) => a.at - b.at || a.id - b.id)) { if (!timers.includes(x)) continue; if (x.every) x.at += x.every; else timers = timers.filter(y => y !== x); x.f(); }
      const q = raf; raf = []; for (const [, f] of q) f(t); await breathe(); if (await each?.(i)) break; } },
    blind(on = true) { const R = zone.W.renderer, S = zone.W.scene; R.__own ??= R.render; if (on) R.render = s => { if (s === S) { S.updateMatrixWorld(); zone.W.cam.updateMatrixWorld(); } }; else R.render = R.__own; }, // play on without drawing
  };
};
module.exports = b => ({
  async open(port, q, { patch, ...o } = {}) { // patch: { 'talk.js': text => text } — a file changed on its way to the page
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, ...o }), p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    p.on('console', m => { if (m.type() === 'warning' && /unknown cue|not loaded|keeping the stand-in/.test(m.text())) p.errs.push(m.text()); });
    for (const [f, fn] of Object.entries(patch ?? {})) await p.route(new RegExp('/' + f.replace('.', '\\.')), async r => { const x = await r.fetch({ maxRetries: 4 }); await r.fulfill({ response: x, body: fn(await x.text()) }); });
    await p.addInitScript(INIT); for (let k = 0; ; k++) { await p.goto(`http://127.0.0.1:${port}/yangon.html?${q}${/(^|&)wind\b/.test(q) ? '' : '&calm'}&debug&upright`); try { await p.waitForFunction(() => window.zone?.W, null, { timeout: 40000, polling: 200 }); break; } catch (e) { if (k > 1) throw e; } } // (python's http.server drops a file now and then: load again)
    await p.waitForLoadState('networkidle'); await p.waitForTimeout(1500); await p.evaluate(() => __f.begin()); return p;
  },
});
