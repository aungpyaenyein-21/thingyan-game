// docs/map/move.cjs — T27 P0: can a district be moved from the table alone? One build, as it is and with ?shift= (layout.js), both on a frozen clock.
//   whole    every district moved by the same (3, 5): the ward must be the same ward 3 m further east and 5 m further south — each solid, landmark, person, area — and the day must play
//            exactly as before, that much further: a place still written as a number stays behind and shows up here
//   parts    market 10 m south, school 6 m north: what stands in those two (by the block that built it, or by where it stood) moves that far, the rest not at all; 1-7 and 1-6 still play through
//   NODE_PATH=$(npm root -g) NEW=8898 nice -n 15 node docs/map/move.cjs     (ONLY=whole,parts · SHIFT=market:10,school:-6 · STEPS=1-7,1-6 · WSTEPS=1-4,…)
const { chromium } = require('playwright'), { DATA, PLAY } = require('./same.cjs');
const { NEW = 8898, SHIFT = 'market:10,school:-6' } = process.env, ONLY = process.env.ONLY?.split(','), want = k => !ONLY || ONLY.includes(k);
const STEPS = (process.env.STEPS ?? '1-7,1-6,1-7:slow').split(',').filter(Boolean), WSTEPS = (process.env.WSTEPS ?? 'pro,1-2,1-4,1-5,1-6,1-7,1-8,1-9,1-10,1-11').split(',').filter(Boolean), DX = 3, DZ = 5;
let fails = 0; const ok = (c, m) => { if (!c) fails++; console.log(c ? '  ok  ' : '  FAIL', m); };
const near = (a, b, e = .001) => Math.abs(a - b) <= e, STEP = s => `new&day=1&step=${s.split(':')[0]}&q=low${s.includes(':') ? '&autotalk' : ''}`;

(async () => {
  const b = await chromium.launch({ args: ['--use-angle=metal'] }), { open } = require('./frozen.cjs')(b), errs = [], close = async p => { errs.push(...p.errs); await p.context().close(); };
  const data = async q => { const p = await open(NEW, 'new&day=1&step=1-4&q=high' + q); await p.evaluate(() => zone.acts.arm(null)); const d = await p.evaluate(DATA); d.layout = await p.evaluate(async () => { const m = await import(performance.getEntriesByType('resource').map(r => r.name).find(n => /yangon\/layout\.js/.test(n))); return { D: m.DISTRICTS, blocks: zone.L.blocks, cam: m.CAM_BOUNDS, walker: zone.W.pets.findIndex(p => p.role === 'walker' || p.kind === 'walker' || p.mode === 'walker') }; }); await close(p); return d; };
  const play = async (s, q) => { const p = await open(NEW, STEP(s) + q), r = await p.evaluate(PLAY, s.split(':')[1]); await close(p); return r; };
  const base = await data(''), { D, blocks } = base.layout, away = k => { const n = k.replace(/\.(home|[xyz][01]?|ry)(\.[xz])?$/, ''); return (base[n + '.x'] ?? base[n + '.x0']) > 100 || /^char/.test(n) && base[n + '.z'] === 0 && Math.abs(base[n + '.x']) < .2 || n === walker; }, /* not the ward: the rooms (x > 100), people put away or sitting on a trishaw (their numbers are the seat's), and the dog that wanders at random over the whole island */
    walker = 'pet' + base.layout.walker, keys = Object.keys(base).filter(k => k !== 'layout' && !/^(ground |meshes)/.test(k) && !away(k)); /* (meshes: world.js bake() merges by squares of the world, so their number changes) */

  if (want('whole')) {
    const q = '&shift=' + Object.keys(D).map(k => `${k}:${DX}/${DZ}`).join(','), c = await data(q), bad = [], still = [];
    for (const k of keys) { const e = c[k] - base[k], end = k.split('.').at(-1);
      if (/^(x|x0|x1)$/.test(end)) { if (!near(e, DX)) bad.push(`${k} ${e.toFixed(3)}`); } else if (/^(z|z0|z1)$/.test(end)) { if (!near(e, DZ)) bad.push(`${k} ${e.toFixed(3)}`); }
      else if (!near(e, 0) && !near(e, DX) && !near(e, DZ)) bad.push(`${k} ${e.toFixed(3)}`); else if (near(e, 0) && !/\.(y|ry|y0|y1|h|c|id|r|top|t|w|d|s|u|f|v|slow|sprint)$|solids|^dice/.test(k)) still.push(k); }
    ok(!bad.length, `whole: ${keys.length} numbers, ${bad.length} not moved by (${DX}, ${DZ}): ${bad.slice(0, 14).join(' · ')}`); console.log(`        ${still.length} others that did not move (sizes, not places?): ${still.slice(0, 40).join(' ')}`);
    for (const s of WSTEPS) { const a = await play(s, ''), m = await play(s, q); let at = -1, gap = 0, col = -1; const n = Math.min(a.log.length, m.log.length);
      let part = -1; for (let i = 0; i < n && at < 0; i++) { const x = a.log[i], y = m.log[i], miss = (k, w, what) => { const e = Math.abs(y[k] - x[k] - w); if (e <= .05) { gap = Math.max(gap, e); return; } at = i; col = `${what}: ${x[k]} | ${y[k]}`; };
        if (x[0] !== y[0] || x.length !== y.length) { at = i; col = 'the step'; break; } let j = 1;
        for (const id of a.ids) { if (x[j] === '-') { if (y[j] !== '-') { at = i; col = id + ' is there'; } j++; continue; } const stay = x[j] > 100 || Math.abs(x[j]) < .2 && x[j + 1] === 0 && y[j + 1] === 0; /* in a room · on a seat */ miss(j, stay ? 0 : DX, id + ' x'); miss(j + 1, stay ? 0 : DZ, id + ' z'); if (Math.abs(Math.sin((y[j + 2] - x[j + 2]) / 2)) > .02) { at = i; col = `${id} faces ${x[j + 2]} | ${y[j + 2]}`; } j += 3; }
        const cam = x.length - 3, inn = x[cam] > 100; miss(cam, inn ? 0 : DX, 'camera x'); miss(cam + 1, 0, 'camera y'); miss(cam + 2, inn ? 0 : DZ, 'camera z');
        if (part < 0) for (; j < cam; j++) { const e = y[j] - x[j]; if (Math.min(Math.abs(e), Math.abs(e - DX - 3 * DZ)) > .05) { part = i; break; } } } /* everybody else and the pets */
      ok(at < 0 && a.step === m.step && a.log.length === m.log.length, `whole: play ${s} → ${m.step} (${a.step}): ${m.frames} / ${a.frames} frames, ${at < 0 ? `the cast and the camera the same all the way, ${gap.toFixed(4)} m at most` : `apart from frame ${at * 6}, ${col}`}${part < 0 ? ', the passers-by too' : ` (the passers-by till frame ${part * 6})`}`); }
  }
  if (want('parts')) {
    const S = Object.fromEntries(SHIFT.split(',').map(s => { const [k, v] = s.split(':'), m = v.split('/').map(Number); return [k, [m.length > 1 ? m[0] : 0, m.at(-1)]]; })), c = await data('&shift=' + SHIFT);
    const inBox = (x, z) => Object.keys(D).filter(k => !D[k].empty).filter(k => { const [x0, z0, x1, z1] = D[k].box, dx = D[k].at[0] - D[k].sheet[0], dz = D[k].at[1] - D[k].sheet[1]; /* (the boxes are the sheet's: the south town stands elsewhere, T27 R) */ return x >= x0 + dx - .6 && x <= x1 + dx + .6 && z >= z0 + dz - .6 && z <= z1 + dz + .6; }), sh = k => k?.includes(',') ? k.split(',').map((d, i) => sh(d)[i]) : S[k] ?? [0, 0];
    const owner = new Map(); for (const bl of blocks) for (let i = bl.solids[0]; i < bl.solids[1]; i++) owner.set(i, bl.in);
    const JOINT = { 'PERCH.3.base': ['street', 'street'], 'marbles.3': ['cross', 'street'] }; // where two districts meet, by the table (whose x, whose z): the lot side of the bus stop · the crossing between the two roads
    const stat = {}, bad = []; // each thing: a point (its x / z, x0 / z0 of a box) and the shift it should have
    const names = new Set(keys.filter(k => /\.(x|x0)$/.test(k)).map(k => k.replace(/\.x0?$/, '')));
    for (const n of names) { const box = `${n}.x0` in base, [X, Z] = box ? ['.x0', '.z0'] : ['.x', '.z']; if (!(n + Z in base) || /^(AREAS|LANES|BOUNDS|ROAD|occ)/.test(n)) continue;
      const x = base[n + X], z = base[n + Z], e = [c[n + X] - x, c[n + Z] - z], kind = n.replace(/\d+.*|\..*/, ''), i = kind === 'solid' ? +n.slice(5) : -1;
      const own = owner.get(i) ? [owner.get(i)] : JOINT[n] ? [JOINT[n].join()] : i >= 0 && !owner.has(i) ? [...inBox(x, z), 'cross,street'] /* (the street's middle blocks stop short of the market street) */ : inBox(box ? (x + base[n + '.x1']) / 2 : x, box ? (z + base[n + '.z1']) / 2 : z), good = (own.length ? own : [null]).some(k => near(e[0], sh(k)[0]) && near(e[1], sh(k)[1])); const st = stat[kind] ??= { moved: 0, stay: 0 };
      if (Math.abs(e[0]) + Math.abs(e[1]) > .001) st.moved++; else st.stay++; if (!good) bad.push(`${n} (${x.toFixed(2)}, ${z.toFixed(2)}) in ${own} by ${e.map(v => v.toFixed(2))}`); }
    ok(!bad.length, `parts ${SHIFT}: ${Object.entries(stat).map(([k, v]) => `${k} ${v.moved} moved / ${v.stay} stayed`).join(' · ')}; wrong: ${bad.length}`); for (const t of bad.slice(0, 40)) console.log('        ' + t);
    const show = d => keys.filter(k => /^(BOUNDS|AREAS)/.test(k) && !near(c[k], base[k])).map(k => `${k} ${base[k]} → ${c[k]}`); console.log('        areas and the island: ' + show().join(' · ')); console.log('        camera: ' + JSON.stringify(base.layout.cam) + ' → ' + JSON.stringify(c.layout.cam));
    for (const s of STEPS) { const m = await play(s, '&shift=' + SHIFT), from = s.split(':')[0]; ok(m.step !== from, `parts: play ${s} → ${m.step}, ${m.frames} frames`); }
  }
  ok(!errs.length, `page errors: ${errs.length} ${[...new Set(errs)].slice(0, 3).join(' | ')}`);
  await b.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
