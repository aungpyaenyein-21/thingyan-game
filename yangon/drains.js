// yangon/drains.js — T32: the ward's drains and the water in them (docs/plans/T32-drains.md; where they run: layout.js DRAINS). main.js calls buildDrains() once, before play.js.
// Four draws for the whole net, none of them through bake(): the kerbs, slabs, grates and headwalls in one mesh; the water; what floats on it; the paper boats.
// It is only a picture: no solid, no height (W.ground knows nothing of it), no see-through box, dice of its own. You walk through it; play.js asks at() whether your feet are wet.
//   W.drains.set({ level, speed, where })   the water: how high over the ground (m), how many times day 1's speed; where: 'festival' = only what the big road's water takes: `east`, then the trunk down to the pond
//   W.drains.flood(on)                      day 2's water comes in from the big road as a front and runs down the trunk (?debug&drain=2 shows it)
//   W.drains.at(x, z)                       in open water? { line, s } · near(p, r): the nearest open water within r · launch(line, s): a boat goes on its way, → { on, p, done }
import { has, parts } from '../props.js?v=8';
import { weld } from '../lean.js?v=2';
import { DRAINS as N, PLAY } from './layout.js?v=6';

const P = 12, FRONT = 2.6; // the streaks repeat every 12 m (so their phase can be wrapped on the CPU) · how fast the front of day 2's water comes on, m/s
const LANE = .1;           // a streak is this wide (m): thinner ones do not live through the last blur

export function buildDrains(W) {
  if (!has('drain_run')) return null; // without the kit there is only the ground
  const { THREE, scene } = W, OLD = [...[44, 48, 52, 56, 60].map(x => [x, 13.6]), ...[44, 48, 52].map(x => [x, 58.4])]; // (the drain_slabs of plots.js: under each one's slab nobody's feet get wet)
  let sd = 32032; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a);

  // ---------- the lines: s runs with the water, from 0 to len ----------
  const L = {}, BARE = { old: 1 };
  for (const [id, l] of Object.entries(N.lines)) { const [[a, b], [c, d]] = l.way, len = Math.hypot(c - a, d - b), ux = (c - a) / len, uz = (d - b) / len, from = ux ? a : b, sg = ux || uz, S = v => (v - from) * sg;
    const cross = l.cross.map(([p, q, kind, why]) => { const [s0, s1] = [S(p), S(q)].sort((x, y) => x - y); return { s0: Math.max(0, s0), s1: Math.min(len, s1), kind, why }; }).sort((x, y) => x.s0 - y.s0), open = []; let p = 0;
    for (const k of [...cross, { s0: len, s1: len, kind: 'end' }]) { if (k.s0 - p > .02) open.push({ s0: p, s1: k.s0 }); if (BARE[k.kind]) open.push({ s0: k.s0, s1: k.s1, old: true }); p = k.s1; }
    L[id] = { id, len, ux, uz, a, b, w: l.w ?? .8, to: l.to, run: l.run, ry: Math.atan2(-uz, ux), cross, open, at: s => [a + ux * s, b + uz * s] }; }
  for (const l of Object.values(L)) l.in = l.to ? (([x, z]) => { const t = L[l.to]; return (x - t.a) * t.ux + (z - t.b) * t.uz; })(l.at(l.len)) : 0; // where on the next line it comes in
  const isOpen = (l, s) => l.open.find(o => s >= o.s0 && s <= o.s1), fest = (l, s) => l.id === 'east' ? s : l.id === 'trunk' ? s - L.east.in + L.east.len : l.id === 'pocket' ? L.trunk.len - L.east.in + L.east.len + s : -1; // how far the big road's water has come to be there; < 0: it never comes there
  const ground = (x, z) => W.ground(x, z);

  // ---------- kerbs, slabs, grates, headwalls: one mesh, no shadow of its own ----------
  const list = [], o3 = new THREE.Object3D(); o3.rotation.order = 'YXZ';
  const put = (n, x, z, ry = 0, { y = ground(x, z), sx = 1, sz = 1, k = 1, rx = 0 } = {}) => { o3.position.set(x, y, z); o3.rotation.set(rx, ry, 0); o3.scale.set(sx, 1, sz); o3.updateMatrix(); const m = o3.matrix.clone(); for (const p of parts(n)) list.push({ g: p.geo, m, color: new THREE.Color(p.color).multiplyScalar(k) }); };
  for (const l of Object.values(L)) { const thin = l.w / .8, place = (n, s, o, turn = 0) => put(n, ...l.at(s), l.ry + turn, { sz: thin, ...o });
    for (const o of l.open) { if (o.old) continue; const len = o.s1 - o.s0, n = Math.max(1, Math.round(len / 4)); for (let i = 0; i < n; i++) place('drain_run', o.s0 + (i + .5) * len / n, { sx: len / n / 4, k: rr(.92, 1.04) }, rnd() < .5 ? Math.PI : 0); }
    for (const c of l.cross) { const len = c.s1 - c.s0, n = Math.max(1, Math.round(len)), each = f => { for (let i = 0; i < n; i++) f(c.s0 + (i + .5) * len / n, len / n, i); };
      if (c.kind === 'slab') each((s, w) => { const broken = rnd() < .06; place(broken ? 'drain_cover_broken' : 'drain_cover', s, { sx: w, k: rr(.86, 1.03) }, rr(-.025, .025) + (rnd() < .5 ? Math.PI : 0)); });
      else if (c.kind === 'grate') each((s, w) => place('drain_grate', s, { sx: w })); else if (c.kind === 'plank') each((s, w) => place('drain_plank', s, { sx: w })); }
    // a headwall where an open stretch meets a road, or the end of its line (what is only slabs has none)
    for (const o of l.open) { if (o.old) continue; const hard = s => s <= .02 || s >= l.len - .02 || l.cross.some(c => c.kind === 'road' && (Math.abs(c.s0 - s) < .05 || Math.abs(c.s1 - s) < .05)); if (hard(o.s0)) place('drain_end', o.s0 + .16, {}); if (hard(o.s1)) place('drain_end', o.s1 - .16, {}, Math.PI); } }
  // the covers where lines meet: one bigger slab each, however many lines name it
  const lids = []; for (const l of Object.values(L)) for (const c of l.cross) if (c.kind === 'lid') { const e = l.to && c.s1 >= l.len - .02 ? L[l.to].at(l.in) : c.s0 <= .02 ? l.at(0) : l.at((c.s0 + c.s1) / 2); if (!lids.some(([x, z]) => Math.hypot(x - e[0], z - e[1]) < .6)) lids.push(e); }
  for (const [x, z] of lids) put('drain_cover', x, z, 0, { y: ground(x, z) + .002, sx: 1.04, sz: 1.12, k: .9 });
  const WALLX = 43.6; for (const z of N.PIPES) put('drain_pipe', WALLX, z, -Math.PI / 2, { sz: 1.15, y: .01 }); // the brick lines' front walls stand there
  for (const [x, z, r] of N.SLUDGE) put('drain_sludge', x, z, r); for (const [x, z, r] of N.SLIPPERS) put('drain_slipper', x, z, r, { y: .01 + N.level });
  const add = (g, mat) => { const m = W.keep(new THREE.Mesh(g, mat)); m.name = 'ground'; /* (nothing the talking camera has to look round: talk.js) */ m.castShadow = false; m.receiveShadow = true; scene.add(m); return m; };
  const net = add(weld(list, { color: true }), new THREE.MeshLambertMaterial({ vertexColors: true }));

  // ---------- the water: ribbons of one mesh. flow = [how far along, how far from the middle (m), 0 side drain / 1 trunk, the way of the big road's water]; lift: 0 open, 1 over a slab (seen only when the water is high), 2 where it stands ----------
  const pos = [], flow = [], lift = [], foam = [], ix = [];
  const quad = (a, b) => { const i = pos.length / 3; for (const v of [...a, ...b]) { pos.push(...v.p); flow.push(...v.f); lift.push(v.l); foam.push(v.m); } ix.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); };
  for (const l of Object.values(L)) { const half = .262 * l.w / .8, nx = -l.uz, nz = l.ux, row = (s, k, m) => { const [x, z] = l.at(s), y = ground(x, z); return [-1, 1].map(e => ({ p: [x + nx * e * half, k === 1 ? y : .01, z + nz * e * half], f: [s, e * half, l.id === 'trunk' || l.id === 'pocket' ? 1 : 0, fest(l, s)], l: k, m })); };
    // cut every 2 m, and where the foam of the high water begins and ends: it stands .6 m before and behind whatever the water goes under
    const run = (s0, s1, kind) => { const knots = kind ? [] : l.cross.filter(c => c.kind !== 'old').flatMap(c => [c.s0, c.s1]).filter(s => s > s0 - .05 && s < s1 + .05).concat(OLD.filter(([x, z]) => Math.abs(z - l.b) < .1 && l.ux).flatMap(([x]) => [-.5, .5].map(d => (x + d - l.a) * l.ux)).filter(s => s > s0 && s < s1));
      const m = s => kind ? 1 : Math.max(0, 1 - Math.min(...knots.map(k => Math.abs(k - s)), 9) / .6), n = Math.max(1, Math.ceil((s1 - s0) / 2)), far = fest(l, s0) >= 0 || fest(l, s1) >= 0 ? knots.flatMap(k => [k - .6, k, k + .6]) : [];
      const cut = kind ? [s0, Math.min(s0 + .2, (s0 + s1) / 2), Math.max(s1 - .2, (s0 + s1) / 2), s1] : [...Array.from({ length: n + 1 }, (_, i) => s0 + (s1 - s0) * i / n), ...far.filter(s => s > s0 && s < s1)].sort((a, b) => a - b).filter((s, i, a) => !i || s - a[i - 1] > .02);
      const lifts = s => kind && s !== s0 && s !== s1 ? kind : 0; for (let i = 0; i + 1 < cut.length; i++) quad(row(cut[i], lifts(cut[i]), m(cut[i])), row(cut[i + 1], lifts(cut[i + 1]), m(cut[i + 1]))); };
    for (const o of l.open) run(o.s0, o.s1, 0); for (const c of l.cross) if (['slab', 'plank', 'lid'].includes(c.kind) && fest(l, (c.s0 + c.s1) / 2) >= 0 && ground(...l.at(c.s0)) < .02) run(c.s0, c.s1, 1); }
  // out of the pipe into the pond, and a thread from each house's pipe
  { const [px, pz] = N.pond, z = 58.4, f = fest(L.pocket, L.pocket.len), v = (x, y, e, s, w) => ({ p: [x, y, z + e * w], f: [s, e * w, 1, f], l: 2, m: 1 }); quad([v(N.pipe - .02, .4, -1, 0, .12), v(N.pipe - .02, .4, 1, 0, .12)], [v(N.pipe + .16, .3, -1, .2, .13), v(N.pipe + .16, .3, 1, .2, .13)]); quad([v(N.pipe + .16, .3, -1, .2, .13), v(N.pipe + .16, .3, 1, .2, .13)], [v(N.pipe + .26, .045, -1, .45, .18), v(N.pipe + .26, .045, 1, .45, .18)]); quad([v(N.pipe + .26, .045, -1, .45, .18), v(N.pipe + .26, .045, 1, .45, .18)], [v(px + .9, .04, -1, 1.7, .5), v(px + .9, .04, 1, 1.7, .5)]); }
  { const [px, pz] = N.pond, i0 = pos.length / 3, n = 14; for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, r = i ? 1.49 : 0; pos.push(px + Math.sin(a) * r, .036, pz + Math.cos(a) * r); flow.push(0, 0, 1, -1); lift.push(2); foam.push(-1); if (i) ix.push(i0, i0 + i, i0 + i % n + 1); } } // the pond: the same water, still (foam < 0: no streaks)
  for (const z of N.PIPES) { const x = 42.64, v = (y, e) => ({ p: [x, y, z + e * .022], f: [1 - y * 2, .15 + e * .02, 1, -1], l: 2, m: 0 }); quad([v(.225, -1), v(.225, 1)], [v(.06, -1), v(.06, 1)]); }
  const wg = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', pos, 3], ['aFlow', flow, 4], ['aLift', lift, 1], ['aFoam', foam, 1]]) wg.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); wg.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => +(i % 3 === 1)), 3)); wg.setIndex(ix);
  const U = { uLevel: { value: N.level }, uHigh: { value: N.flood }, uFront: { value: -99 }, uPhase: { value: new THREE.Vector3() }, uBase: { value: new THREE.Color('#648f93') }, uPale: { value: new THREE.Color('#cde6e2') }, uRich: { value: new THREE.Color('#6fa9ab') }, uFoamC: { value: new THREE.Color('#eaf4ef') } };
  const wm = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); // the town's own light, fog, dusk and night; the streaks are drawn into its colour
  wm.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.vertexShader = 'attribute vec4 aFlow; attribute float aLift; attribute float aFoam; uniform float uLevel, uHigh, uFront; varying vec4 vFlow; varying float vFoam;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float high = aFlow.w < 0. ? 0. : smoothstep(0., 3., uFront - aFlow.w);
      if (aLift < .5) transformed.y += mix(uLevel, uHigh, high); else if (aLift < 1.5) transformed.y += mix(-.1, .072, high); // (over a slab a thin sheet, by day 1 nothing)
      vFlow = vec4(aFlow.xyz, high); vFoam = aFoam;`);
    sh.fragmentShader = `uniform vec3 uPhase, uBase, uPale, uRich, uFoamC; varying vec4 vFlow; varying float vFoam;
      float dHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float streaks(float u, float v, float ph, float much) { v += .025 * sin(u * 1.7) + 4.; float lane = floor(v / ${LANE.toFixed(2)}), q = (u - ph) / 1.2 + 10. * dHash(vec2(lane, 7.)), cell = floor(q), f = fract(q), h = dHash(vec2(mod(cell, 10.), lane)), e = abs(fract(v / ${LANE.toFixed(2)}) * 2. - 1.);
        return step(1. - much, h) * smoothstep(0., .2, f) * (1. - smoothstep(.45 + .3 * h, .98, f)) * (1. - e * e * e); }
      float bubbles(float u, float v, float ph, float much) { vec2 q = vec2((u - ph) / .16, v / .12 + 40.), c = floor(q); c.x = mod(c.x, 75.); float h = dHash(c), r = .5 * smoothstep(1. - much, 1.3 - much * .5, h + .12); return r < .06 ? 0. : 1. - smoothstep(r - .14, r, length(fract(q) - .5 - .18 * vec2(h - .5, dHash(c + 9.) - .5))); } // round flecks, more of them the nearer to a slab
      ` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { float d = streaks(vFlow.x, vFlow.y, vFlow.z < .5 ? uPhase.x : uPhase.y, .5), n = streaks(vFlow.x, vFlow.y, uPhase.z, .72), high = vFlow.w;
        if (vFoam < -.5) d = n = 0.; float side = smoothstep(.12, .27, abs(vFlow.y)); vec3 slow = mix(uBase * (1. - .22 * side), uPale, d * .75), fast = mix(uRich * (1. - .1 * side), uPale, n);
        fast = mix(fast, uFoamC, bubbles(vFlow.x, vFlow.y, uPhase.z, vFoam) * .9);
        diffuseColor.rgb = mix(slow, fast, high); }`); };
  wm.customProgramCacheKey = () => 'drains1';
  const water = add(wg, wm);

  // ---------- what floats: leaves and petals near you, in one instanced mesh; the paper boats in another ----------
  const paint = (l, c) => l.map(([a, b, d]) => [a, b, d, c]);
  const inst = (tris, n, name) => { const p = [], c = [], col = new THREE.Color(); for (const [a, b, d, k] of tris) { p.push(...a, ...b, ...d); col.set(k); for (let i = 0; i < 3; i++) c.push(col.r, col.g, col.b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
    const m = W.keep(new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), n)); m.name = name; m.frustumCulled = false; m.receiveShadow = true; m.castShadow = false; scene.add(m); return m; };
  const FLOATS = 21, LOOKS = ['#f2b92e', '#f2b92e', '#c9963a', '#7f9a4a', '#b8653d'], tip = [.1, .016, 0], tail = [-.1, .026, 0], lo = [.005, .002, .048], hi = [.005, .002, -.048], leaf = inst(paint([[tail, lo, tip], [tail, tip, hi]], '#ffffff'), FLOATS, 'ground');
  const boatTris = parts('paper_boat').flatMap(({ geo, color }) => { const a = geo.attributes.position, i = geo.index.array, out = []; for (let k = 0; k < i.length; k += 3) out.push([...[0, 1, 2].map(j => [a.getX(i[k + j]), a.getY(i[k + j]), a.getZ(i[k + j])]), color]); return out; }), BOATS = PLAY.BOATS.length, craft = inst(boatTris, BOATS * 2, 'boats'); // the ones that lie on their slabs, then the ones on the water
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(0, 0, 0, 'YXZ'), p4 = new THREE.Vector3(), s4 = new THREE.Vector3(), dye = new THREE.Color();
  const set = (m, i, x, y, z, ry, rz, s) => m.setMatrixAt(i, m4.compose(p4.set(x, y, z), q4.setFromEuler(e4.set(0, ry, rz)), s4.setScalar(s)));

  const S = { level: N.level, speed: 1, high: 1, where: 'all' }; let front = -99, coming = false;
  const highAt = (l, s) => { const f = fest(l, s); return f < 0 ? 0 : THREE.MathUtils.smoothstep(front - f, 0, 3); }, speedAt = (l, s) => { const k = highAt(l, s); return l.run * (S.speed * (1 - k) + S.high * k); }, levelAt = (l, s) => { const k = highAt(l, s); return .01 + U.uLevel.value * (1 - k) + U.uHigh.value * k; };
  // a thing goes downstream by dt; under a slab or a road it is not seen; false: it has come to the pond
  function drift(o, dt) { o.s += speedAt(o.l, o.s) * (o.k ?? 1) * dt; if (o.s < o.l.len) return true; if (!o.l.to) return false; o.s = o.l.in + (o.s - o.l.len); o.l = L[o.l.to]; return true; }
  const show = (o, dt) => { const w = isOpen(o.l, o.s), under = !w || o.s - w.s0 < .22 || w.s1 - o.s < .22 || w.old && OLD.some(([x, z]) => { const [a, b] = o.l.at(o.s); return Math.hypot(a - x, b - z) < .62; }); o.size = Math.min(1, Math.max(0, (o.size ?? 0) + (under ? -dt : dt) * 5)); return o.size; };
  const opens = Object.values(L).flatMap(l => l.open.filter(o => o.s1 - o.s0 > .8).map(o => ({ l, o })));
  const things = Array.from({ length: FLOATS }, (_, i) => ({ i, l: null, s: 0, v: 0, ry: rr(0, 6), k: rr(.85, 1.1), rich: i >= 12 }));
  for (const t of things) { leaf.setColorAt(t.i, dye.set(LOOKS[t.rich ? t.i % 2 : t.i % LOOKS.length])); set(leaf, t.i, 0, -9, 0, 0, 0, 0); }
  function sow(t, h) { // somewhere on open water 3–24 m from you (once the big road's water comes, the last nine only on that)
    const by = opens.filter(({ l, o }) => { const s = Math.min(o.s1, Math.max(o.s0, (h.x - l.a) * l.ux + (h.z - l.b) * l.uz)), [x, z] = l.at(s); return Math.hypot(x - h.x, z - h.z) < 22 && (!t.rich || front < 0 || highAt(l, s) > .9); });
    if (by.length) for (let i = 0; i < 12; i++) { const { l, o } = by[(rnd() * by.length) | 0], s = rr(o.s0 + .3, o.s1 - .3), [x, z] = l.at(s), d = Math.hypot(x - h.x, z - h.z); if (d < 3 || d > 24 || t.rich && front > 0 && highAt(l, s) < .9) continue; Object.assign(t, { l, s, v: rr(-.14, .14) * l.w / .8, size: 0 }); return; } t.l = null; t.wait = 1; }
  const boats = PLAY.BOATS.map(([x, z], i) => { const l = Object.values(L).find(l => l.cross.some(c => c.kind === 'slab' && Math.hypot(l.at((c.s0 + c.s1) / 2)[0] - x, l.at((c.s0 + c.s1) / 2)[1] - z) < .3)), c = l.cross.find(c => { const [a, b] = l.at((c.s0 + c.s1) / 2); return Math.hypot(a - x, b - z) < .3; }); return { i, x, z, l, s: c.s1 + .3, there: 1, sail: null }; });

  const splash = new THREE.Vector3(); let t0 = 0;
  W.tick(dt => {
    if (coming) front = U.uFront.value = Math.min(front + FRONT * dt, 200); const T = W.time(), ph = U.uPhase.value; t0 += dt;
    ph.x = (ph.x + .5 * S.speed * dt) % P; ph.y = (ph.y + .7 * S.speed * dt) % P; ph.z = (ph.z + .7 * S.high * dt) % P; // each speed has a phase of its own, wrapped: a new speed never makes a streak jump
    const h = W.player.g.position;
    for (const t of things) { if (!t.l) { if ((t.wait = (t.wait ?? 0) - dt) < 0) sow(t, h); if (!t.l) { set(leaf, t.i, 0, -9, 0, 0, 0, 0); continue; } }
      if (!drift(t, dt)) { t.l = null; continue; } const [x, z] = t.l.at(t.s), k = show(t, dt); if (Math.hypot(x - h.x, z - h.z) > 28) { t.l = null; continue; } t.ry += dt * .25 * (t.i % 2 ? 1 : -1); set(leaf, t.i, x - t.l.uz * t.v, levelAt(t.l, t.s), z + t.l.ux * t.v, t.ry, 0, k); }
    leaf.instanceMatrix.needsUpdate = true;
    for (const b of boats) { b.there = Math.min(1, b.there + (b.sail ? 0 : dt * 2)); set(craft, b.i, b.x, W.ground(b.x, b.z) + .085, b.z, .5 + b.i, 0, b.sail ? 0 : b.there); const o = b.sail; if (!o) { set(craft, BOATS + b.i, 0, -9, 0, 0, 0, 0); continue; }
      if (o.pond === undefined && !drift(o, dt)) { o.pond = 0; o.done?.(); } let x, z, y, ry = o.l.ry, k = 1; if (o.pond !== undefined) { o.pond += dt; const q = Math.min(1, o.pond / 2.5); x = 56.75 + q * .75; z = 58.4 + q * .25; y = .05; ry = o.pond * .3; k = Math.min(1, o.pond * 3, Math.max(0, 14 - o.pond)); if (o.pond > 14) { b.sail = null; b.there = 0; } } else { [x, z] = o.l.at(o.s); y = levelAt(o.l, o.s); k = show(o, dt); }
      o.p.set(x, y, z); set(craft, BOATS + b.i, x, y + Math.sin(T * 3 + b.i) * .006, z, ry + Math.sin(T * 1.7 + b.i) * .14, Math.sin(T * 2.3 + b.i) * .07, k); }
    craft.instanceMatrix.needsUpdate = true;
  });

  const at = (x, z) => { for (const l of Object.values(L)) { const s = (x - l.a) * l.ux + (z - l.b) * l.uz, off = Math.abs((x - l.a) * -l.uz + (z - l.b) * l.ux); if (off > .262 * l.w / .8 + .06 || !isOpen(l, s)) continue; if (OLD.some(([a, b]) => Math.abs(b - z) < .5 && Math.abs(a - x) < .5)) return null; return { line: l.id, s }; } return null; };
  const near = (p, r = 3) => { let best = null, d0 = r; for (const { l, o } of opens) { const s = Math.min(o.s1, Math.max(o.s0, (p.x - l.a) * l.ux + (p.z - l.b) * l.uz)), [x, z] = l.at(s), d = Math.hypot(x - p.x, z - p.z); if (d < d0) { d0 = d; best = { x, z, d, line: l.id, s }; } } return best; };
  const api = { lines: L, net, water, leaf, craft, things, boats, uniforms: U, state: S, at, near, lids, highAt, levelAt, speedAt, get front() { return front; },
    set({ level, speed, where = 'all' } = {}) { const f = where === 'festival'; if (level !== undefined) { if (f) U.uHigh.value = level; else U.uLevel.value = S.level = level; } if (speed !== undefined) S[f ? 'high' : 'speed'] = speed; if (f) { S.where = where; coming = false; front = U.uFront.value = 200; } },
    flood(on = true) { S.where = on ? 'festival' : 'all'; U.uHigh.value = N.flood; S.high = 3; coming = on; front = U.uFront.value = on ? 0 : -99; },
    launch(i) { const b = boats[i]; if (b.sail) return null; return b.sail = { l: b.l, s: b.s, k: 1.1, size: 1, p: new THREE.Vector3(b.x, .06, b.z) }; } };
  if (/[?&]debug\b.*[?&]drain=2|[?&]drain=2.*[?&]debug\b/.test(location.search)) api.flood();
  return W.drains = api;
}
