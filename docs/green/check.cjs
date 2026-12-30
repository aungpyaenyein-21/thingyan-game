// docs/green/check.cjs — T30: the plants of yangon/green.js: how many of each, that every row of its tables went down, and, measured again here without green.js's own rules, that nobody has
// one in the way: the streets, courts, what you can use (PLAY), people who stay in one place, the rounds and rides, the marbles, solids that came before.
//   NODE_PATH=$(npm root -g) PORT=8911 nice -n 15 node docs/green/check.cjs
const { chromium } = require('playwright'), { PORT = 8911 } = process.env;
const LOOK = async () => {
  const W = zone.W, { list, skip } = W.green, R = await import(performance.getEntriesByType('resource').map(r => r.name).find(n => /yangon\/layout\.js/.test(n))), bad = [], count = {};
  const out = (p, b) => Math.hypot(Math.max(b.x0 - p.x, 0, p.x - b.x1), Math.max(b.z0 - p.z, 0, p.z - b.z1)), say = (p, t) => bad.push(`${p.part} (${p.x.toFixed(1)}, ${p.z.toFixed(1)}) ${t}`);
  const seg = (p, [a, b], [c, d]) => { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((p.x - a) * u + (p.z - b) * v) / (u * u + v * v || 1))); return Math.hypot(p.x - a - u * t, p.z - b - v * t); };
  const F = R.LIFE.FOLK, P = R.PLAY, spots = [...P.PUMPS, ...P.DRINK, ...P.BIKES, ...P.ICE].map(o => ['PLAY', ...o.at]).concat([P.BALLOONS, P.STONE, P.SWINGSET, P.KADAW, ...P.PUDDLES, ...P.TYRES, ...P.SEESAWS, ...P.SLABS, ...P.LINES, ...Object.values(P.SEATS).flat()].map(a => ['PLAY', a[0], a[1]]), Object.values(F.STILL).flatMap(o => o.l).map(a => ['who stands there', a[1], a[2]]), F.STATIONS.flatMap(s => s.kids.map(k => ['a station kid', k[0], k[1]])), R.MARBLES.map(m => ['a marble', m[1], m[2]]));
  const spotsNow = zone.SPOTS.map(s => { try { const v = s.at(); return v && ['SPOTS', v.x, v.z]; } catch { return null; } }).filter(Boolean);
  for (const p of list) { count[p.part] = (count[p.part] ?? 0) + 1; if (p.old) continue; const water = p.part === 'hyacinth';
    for (const r of R.RECTS) if (!r.bare && r.h !== .12 && out(p, r) <= 0) say(p, `on a road or lane (${r.x0}, ${r.z0})`);
    if (p.x > -18 && p.x < 10 && p.z > 16 && p.z < 34) say(p, 'on the football ground'); if (Math.hypot(p.x - P.ROUND.at[0], p.z - P.ROUND.at[1]) < P.ROUND.r1 + .1 && p.x > 16.6) say(p, 'on the round of the stupa');
    for (const [t, x, z] of [...spots, ...spotsNow]) if (Math.hypot(p.x - x, p.z - z) < 1.2) say(p, `${Math.hypot(p.x - x, p.z - z).toFixed(2)} m from ${t} (${x.toFixed(1)}, ${z.toFixed(1)})`);
    for (const { way } of [...F.ROUNDS, ...F.RIDES]) way.forEach((a, i) => { const d = seg(p, a, way[(i + 1) % way.length]); if (d < .45) say(p, `${d.toFixed(2)} m from a round`); });
    if (p.h > 1.25 && !p.wall && !water) for (const r of R.RECTS) if (!r.bare && r.h !== .12 && out(p, r) < 1.95) say(p, `${p.h.toFixed(1)} m high, ${out(p, r).toFixed(1)} m from a road`); }
  // nobody of the ward stands inside a solid now
  for (const c of [...W.chars, ...W.pets]) { if (c.g.parent !== W.scene || !c.g.visible) continue; const { x, z } = c.g.position; for (const p of list) if (p.h > .9 && !p.old && Math.hypot(p.x - x, p.z - z) < .4) say(p, 'somebody stands in it'); }
  return { count, n: list.length, skip, bad, low: W.occluders.filter(o => o.low).length, solids: W.solids.length };
};
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=metal'] }), { open } = require('../map/frozen.cjs')(b), p = await open(PORT, 'new&day=1&step=1-4&q=low'); let fails = 0; const ok = (c, m) => { if (!c) fails++; console.log(c ? '  ok  ' : '  FAIL', m); };
  await p.evaluate(() => __f.step(30)); const r = await p.evaluate(LOOK);
  console.log(Object.entries(r.count).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(' · ')); console.log(`${r.n} plants · ${r.low} low see-through boxes · ${r.solids} solids`);
  ok(!r.skip.length, 'every row of the tables stands' + r.skip.map(s => '\n         ' + s).join('')); ok(!r.bad.length, 'nothing in the way' + r.bad.map(s => '\n         ' + s).join('')); ok(Object.keys(r.count).length === 40, `${Object.keys(r.count).length} of the 40 parts`); ok(!p.errs.length, 'no page errors ' + p.errs.slice(0, 3).join(' | '));
  await b.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
