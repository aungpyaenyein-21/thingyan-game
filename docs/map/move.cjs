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
  const base = await data(''), { D, blocks } = base.layout, away = k => { const n = k.replace(/\.(home|[xyz][01]?|ry)(\.[xz])?$/, ''); return (base[n + '.x'] ?? base[n + '.x0']) > 100 || n === walker; }, /* not the ward: the rooms (x > 100), and the dog that wanders at random over the whole island */
    walker = 'pet' + base.layout.walker, keys = Object.keys(base).filter(k => k !== 'layout' && !k.startsWith('ground ') && !away(k));

  if (want('whole')) {
    const q = '&shift=' + Object.keys(D).map(k => `${k}:${DX}/${DZ}`).join(','), c = await data(q), bad = [], still = [];
    for (const k of keys) { const e = c[k] - base[k], end = k.split('.').at(-1);
      if (/^(x|x0|x1)$/.test(end)) { if (!near(e, DX)) bad.push(`${k} ${e.toFixed(3)}`); } else if (/^(z|z0|z1)$/.test(end)) { if (!near(e, DZ)) bad.push(`${k} ${e.toFixed(3)}`); }
      else if (!near(e, 0) && !near(e, DX) && !near(e, DZ)) bad.push(`${k} ${e.toFixed(3)}`); else if (near(e, 0) && !/\.(y|ry|y0|y1|h|c|id|r|top|t|w|d|s)$|solids|^(meshes|dice)/.test(k)) still.push(k); }
    ok(!bad.length, `whole: ${keys.length} numbers, ${bad.length} not moved by (${DX}, ${DZ}): ${bad.slice(0, 14).join(' · ')}`); console.log(`        ${still.length} others that did not move (sizes, not places?): ${still.slice(0, 40).join(' ')}`);
    for (const s of WSTEPS) { const a = await play(s, ''), m = await play(s, q); let at = -1, gap = 0, col = -1; const n = Math.min(a.log.length, m.log.length);
      for (let i = 0; i < n && at < 0; i++) { const x = a.log[i], y = m.log[i]; if (x[0] !== y[0] || x.length !== y.length) { at = i; break; }
        let j = 1; while (j < x.length) { const cam = j >= x.length - 3; if (cam) { const e = [DX, 0, DZ].map((v, k) => Math.abs(y[j + k] - x[j + k] - v)); gap = Math.max(gap, ...e); if (Math.max(...e) > .05) { at = i; col = j; } break; }
          const e = y[j] - x[j]; const v = typeof x[j] !== 'number' ? (x[j] === y[j] ? 0 : 9) : Math.min(...[0, DX, DZ, DX + 3 * DZ, 2 * Math.PI, -2 * Math.PI].map(w => Math.abs(e - w))); gap = Math.max(gap, v); if (v > .05) { at = i; col = j; break; } j++; } }
      ok(at < 0 && a.step === m.step && a.log.length === m.log.length, `whole: play ${s} → ${m.step} (${a.step}): ${m.frames} / ${a.frames} frames, ${at < 0 ? `the same all the way, ${gap.toFixed(4)} m at most` : `apart from frame ${at * 6}, column ${col}: ${a.log[at][0]} | ${m.log[at][0]} · ${a.log[at][col]} | ${m.log[at][col]}`}`); }
  }
  if (want('parts')) {
    const S = Object.fromEntries(SHIFT.split(',').map(s => { const [k, v] = s.split(':'), m = v.split('/').map(Number); return [k, [m.length > 1 ? m[0] : 0, m.at(-1)]]; })), c = await data('&shift=' + SHIFT);
    const inBox = (x, z) => Object.keys(D).filter(k => { const [x0, z0, x1, z1] = D[k].box; return x >= x0 - .15 && x <= x1 + .15 && z >= z0 - .15 && z <= z1 + .15; }), sh = k => S[k] ?? [0, 0];
    const owner = new Map(); for (const bl of blocks) for (let i = bl.solids[0]; i < bl.solids[1]; i++) owner.set(i, bl.in);
    const stat = {}, bad = [], cross = []; // each thing: a point (its x / z, x0 / z0 of a box) and the shift it should have
    const names = new Set(keys.filter(k => /\.(x|x0)$/.test(k)).map(k => k.replace(/\.x0?$/, '')));
    for (const n of names) { const box = `${n}.x0` in base, [X, Z] = box ? ['.x0', '.z0'] : ['.x', '.z']; if (!(n + Z in base) || /^(AREAS|LANES|BOUNDS|ROAD|occ)/.test(n)) continue;
      const x = base[n + X], z = base[n + Z], e = [c[n + X] - x, c[n + Z] - z], kind = n.replace(/\d+.*|\..*/, ''), i = kind === 'solid' ? +n.slice(5) : -1;
      const own = owner.get(i) ? [owner.get(i)] : inBox(box ? (x + base[n + '.x1']) / 2 : x, box ? (z + base[n + '.z1']) / 2 : z), good = (own.length ? own : [null]).some(k => near(e[0], sh(k)[0]) && near(e[1], sh(k)[1])); const st = stat[kind] ??= { moved: 0, stay: 0 };
      if (Math.abs(e[0]) + Math.abs(e[1]) > .001) st.moved++; else st.stay++; if (!good) bad.push(`${n} (${x.toFixed(2)}, ${z.toFixed(2)}) in ${own} by ${e.map(v => v.toFixed(2))}`); }
    ok(!bad.length, `parts ${SHIFT}: ${Object.entries(stat).map(([k, v]) => `${k} ${v.moved} moved / ${v.stay} stayed`).join(' · ')}; wrong: ${bad.length}`); for (const t of bad.slice(0, 40)) console.log('        ' + t);
    const show = d => keys.filter(k => /^(BOUNDS|AREAS)/.test(k) && !near(c[k], base[k])).map(k => `${k} ${base[k]} → ${c[k]}`); console.log('        areas and the island: ' + show().join(' · ')); console.log('        camera: ' + JSON.stringify(base.layout.cam) + ' → ' + JSON.stringify(c.layout.cam));
    for (const s of STEPS) { const m = await play(s, '&shift=' + SHIFT), from = s.split(':')[0]; ok(m.step !== from, `parts: play ${s} → ${m.step}, ${m.frames} frames`); }
  }
  ok(!errs.length, `page errors: ${errs.length} ${[...new Set(errs)].slice(0, 3).join(' | ')}`);
  await b.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
