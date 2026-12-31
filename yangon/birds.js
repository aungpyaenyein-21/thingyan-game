// yangon/birds.js — T33: the ward's birds (docs/plans/T33-street-life.md §5, §6, §11 L1, L4–L6, L9, L15–L17): pigeons that go up, sit on a wire or a ridge and come down again, the rows that live up there; sparrows that hop, and are gone; the rice you throw them, and two crows after it.
// play.js calls createBirds() once with its own tools and steps it. The rules: dice of its own · no solid, no new person, nobody does anything because of a bird · all pigeons and crows are ONE body and ONE wing mesh,
// written every frame with what is within 35 m · where: layout.js PLAY.PIGEONS (the first two floors) and BIRDS (the rest; perches are numbers there, a wire's height comes from the wire: W.cables).
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PLAY, BIRDS } from './layout.js?v=6';

const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2, c01 = t => Math.min(1, Math.max(0, t));
const DRAW = 35, NEAR = 48, CAST = 19, LATE = .75; // metres round where the camera looks: drawn · stepped (round the hero) · with a shadow · W.dusk() from which they go to roost (17:30)

export function createBirds(W, { hero, debug, later, onThrow, found, spot, emptyHand, turnTo, busy }) {
  const { THREE, scene } = W, h = hero.g.position, ha = hero.anim, V = (x, y, z) => new THREE.Vector3(x, y, z);
  let seed = 44021; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a), pick = a => a[rnd() * a.length | 0];
  const D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), probe = V(0, 0, 0), clear = (x, z) => { probe.set(x, 0, z); W.collide(probe); return Math.hypot(probe.x - x, probe.z - z) < .02; };
  const running = c => c.anim.loop === 'run' || c.anim.loop === 'jog', walking = c => running(c) || c.anim.loop === 'walk';
  const late = () => W.dusk() > LATE || W.night() > 0, look = () => W.orbit?.state.target ?? h;
  const tick = (n, p, f = 'tick') => { for (let i = 0; i < n; i++) later(i * .07, () => W.onFx?.(f, p)); };

  // ---------- one body, one wing ----------
  const paint = (g, c) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, k = new THREE.Color(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
  const flat = (p, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.computeVertexNormals(); return paint(g, c); };
  const PG = mergeGeometries([paint(new THREE.SphereGeometry(.1, 6, 5).scale(.85, .85, 1.5).translate(0, .12, 0), '#8d93a3'), paint(new THREE.SphereGeometry(.058, 5, 4).translate(0, .235, .13), '#5d7a78'), paint(new THREE.ConeGeometry(.018, .05, 3, 1, true).rotateX(Math.PI / 2).translate(0, .23, .205), '#3a3446'),
    flat([-.03, .13, -.1, .03, .13, -.1, .05, .115, -.26, -.03, .13, -.1, .05, .115, -.26, -.05, .115, -.26], '#5b6070'), flat([-.04, 0, .01, -.025, 0, .01, -.03, .06, .01, .04, 0, .01, .025, 0, .01, .03, .06, .01], '#d0675a')]);
  const WG = flat([0, 0, .1, .3, 0, -.03, 0, 0, -.12, 0, 0, .1, .19, 0, .08, .3, 0, -.03], '#a9afbd');
  const MAX = 48, birdM = W.furniture(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); // (lens fade: a bird on a wire right before the lens dissolves with it)
  const make = (g, n, cast) => { const m = W.keep(new THREE.InstancedMesh(g, birdM, n)); m.name = 'ground'; /* (nothing the talking camera looks round: talk.js) */ m.frustumCulled = false; m.castShadow = cast; m.count = 0; scene.add(m); for (let i = 0; i < n; i++) m.setColorAt(i, new THREE.Color(1, 1, 1)); return m; };
  const body = make(PG, MAX, true), wing = make(WG, MAX * 2, true); let nb = 0, shade = 0;
  for (const [m, k] of [[body, 1], [wing, 2]]) { m.onBeforeShadow = () => { m.count = shade * k; }; m.onAfterShadow = () => { m.count = nb * k; }; } // the first `shade` of them cast one
  const m4 = new THREE.Matrix4(), m5 = new THREE.Matrix4(), flip = new THREE.Matrix4().makeScale(-1, 1, 1), qe = new THREE.Euler(0, 0, 0, 'YXZ'), qq = new THREE.Quaternion(), sz = V(1, 1, 1), GREY = ['#ffffff', '#dfe3ee', '#c9ccd8', '#f3e6dc'].map(c => new THREE.Color(c)), CROW = new THREE.Color('#3a3a46');
  function put(b) { if (nb >= MAX) return; qe.set(b.pitch, b.ry, 0); m4.compose(b.p, qq.setFromEuler(qe), sz.setScalar(b.s)); body.setMatrixAt(nb, m4); body.setColorAt(nb, b.c); const w = b.flap ? Math.sin(W.time() * (b.s > 1 ? 13 : 21) + b.k * 2) * .9 + .15 : -1.35;
    for (let s = 0; s < 2; s++) { m5.makeRotationZ(w); if (s) m5.premultiply(flip); m5.setPosition((s ? -1 : 1) * .05, .16, 0); wing.setMatrixAt(nb * 2 + s, m5.premultiply(m4)); wing.setColorAt(nb * 2 + s, b.c); } nb++; }
  let count = 0; const bird = (p, c, s = 1) => ({ p: p.clone(), a: p.clone(), b: p.clone(), to: null, ry: rnd() * 6.283, t: rnd() * 3, peck: 0, pitch: 0, flap: 0, lag: 0, fly: -1, d: 1, lift: 0, c, s, k: count++, guest: null });

  // a flight of its own: from where it is to a point, over a low arc; true while it is under way
  function send(b, x, y, z, { speed = 6, lift = .5, lag = 0, min = .3 } = {}) { b.a.copy(b.p); b.b.set(x, y, z); b.d = Math.max(min, b.a.distanceTo(b.b) / speed); b.lift = lift; b.fly = 0; b.lag = lag; b.to = null; }
  function flying(b, dt) { if (b.fly < 0) return false; if ((b.lag -= dt) > 0) { b.flap = 0; return true; } b.fly += dt; const k = c01(b.fly / b.d), e = ease(k), y = b.p.y; b.p.lerpVectors(b.a, b.b, e); b.p.y += b.lift * 4 * e * (1 - e); b.ry = Math.atan2(b.b.x - b.a.x, b.b.z - b.a.z); b.pitch = Math.max(-.5, Math.min(.5, (y - b.p.y) * 8)); b.flap = 1; if (k >= 1) { b.fly = -1; b.flap = 0; b.pitch = 0; return false; } return true; }
  // on its feet: it walks to b.to, pecks, stands
  function onFoot(b, dt, spot) { b.pitch = b.flap = 0; if ((b.t -= dt) < 0) { b.t = rr(.7, 3); b.to = rnd() < .5 ? spot() : null; b.peck = b.to ? 0 : rr(.6, 1.6); } b.peck -= dt;
    if (b.to) { const dx = b.to.x - b.p.x, dz = b.to.z - b.p.z, d = Math.hypot(dx, dz); if (d < .05) b.to = null; else { b.ry = Math.atan2(dx, dz); const st = Math.min(d, .5 * dt); b.p.x += dx / d * st; b.p.z += dz / d * st; b.p.y = W.ground(b.p.x, b.p.z); b.pitch = Math.sin(W.time() * 16 + b.k) * .1; } } else if (b.peck > 0) b.pitch = .75 * Math.max(0, Math.sin(b.peck * 9)); }
  // up there: it looks about, preens, shuffles
  function sitting(b, dt) { b.flap = 0; if ((b.t -= dt) < 0) { b.t = rr(1.2, 5); b.peck = rnd() < .3 ? rr(.8, 1.8) : 0; b.look = rr(-.5, .5); } b.peck -= dt; const g = b.face + (b.look ?? 0); b.ry += Math.atan2(Math.sin(g - b.ry), Math.cos(g - b.ry)) * Math.min(1, dt * 6); b.pitch = b.peck > 0 ? .55 + .15 * Math.sin(b.peck * 14) : 0; }

  // ---------- perches: { wire: [x, z] of its middle, from, to } the highest cable there · { ridge: [x0, z0, x1, z1, y] } · gap: nobody there (a finial) ----------
  const vec = V(0, 0, 0), curveAt = ([x, z]) => W.cables.reduce((m, c) => { const p = c.getPoint(.5, vec), d = Math.hypot(p.x - x, p.z - z) - p.y * .05; return !m || d < m.d ? { c, d } : m; }, null).c;
  const perch = o => { const seats = n => Array.from({ length: n }, (_, i) => { let k = n > 1 ? i / (n - 1) : .5; if (o.gap) { const [a, b] = o.gap; k *= 1 - b + a; if (k > a) k += b - a; } if (o.wire) { const p = curveAt(o.wire).getPoint((o.from ?? .2) + ((o.to ?? .8) - (o.from ?? .2)) * k); p.y += .014; return p; } const [x0, z0, x1, z1, y] = o.ridge; return V(x0 + (x1 - x0) * k, y, z0 + (z1 - z0) * k); });
    const [a, b] = seats(2), run = Math.hypot(b.x - a.x, b.z - a.z), mid = a.clone().lerp(b, .5), occ = o.ridge ? W.occluders.find(q => q.box.containsPoint(vec.set(mid.x, mid.y - .3, mid.z))) : null;
    return { mid, seats, ax: -(b.z - a.z) / run, az: (b.x - a.x) / run, get clear() { return !occ || occ.a > .9; } }; };
  const facing = p => { const s = p.ax * W.wind.dir.x + p.az * W.wind.dir.y > 0 ? -1 : 1; return Math.atan2(p.ax * s, p.az * s); }; // across it, into the wind (L17)

  // ---------- the flocks: floor → up, one round → on a perch → down again one by one. f.up > 0: not on the floor. The rows have no floor ----------
  const flocks = [...PLAY.PIGEONS, ...BIRDS.FLOORS].map((o, i) => flock(o, BIRDS.PERCHES[i])), rows = BIRDS.ROWS.map(o => flock({ at: null, n: o.n, r: 0 }, o.perches)), all = [...flocks, ...rows];
  function flock({ at, n, r }, perches) { const ps = perches.map(perch), [x, z] = at ?? [ps[0].mid.x, ps[0].mid.z];
    const land = () => { let a, d, k = 0; do { a = rnd() * 6.283; d = Math.sqrt(rnd()) * r; } while (!clear(x + Math.sin(a) * d, z + Math.cos(a) * d) && k++ < 9); return V(x + Math.sin(a) * d, W.ground(x, z), z + Math.cos(a) * d); };
    const f = { x, z, n, r, row: !at, land, perches: ps, on: 0, up: at ? 0 : 1, phase: at ? 'floor' : 'perch', c: V(x, 2.9, z), R: 3.9, goal: null, len: 4, E: 1.6, wait: 0, near: [], look: 0, birds: Array.from({ length: n }, () => bird(at ? land() : V(x, 0, z), pick(GREY))) }; if (!at) settle(f); return f; }
  function seatsOf(f) { return f.perches[f.on].seats(f.n); }
  function settle(f) { const s = seatsOf(f), g = facing(f.perches[f.on]); f.birds.forEach((b, i) => { if (b.guest) return; b.p.copy(s[i]); b.face = b.ry = g; b.fly = -1; b.pitch = b.flap = 0; }); f.phase = 'perch'; f.up = Math.max(f.up, 1); f.wait = rr(14, 26); }
  const nextPerch = f => { const n = f.perches.length; for (let i = 1; i <= n; i++) { const k = (f.on + i) % n; if (f.perches[k].clear) return k; } return f.on; };
  function scare(f, c) { // up they go; c: a point to circle (the stupa's hti, three strokes of the bell)
    if (f.phase === 'round') { if (c) { f.goal = c; f.len = f.up + 11; f.R = 3.7; } return; }
    f.on = f.phase === 'perch' && !c || !f.perches[f.on].clear ? nextPerch(f) : f.on; const m = f.perches[f.on].mid; f.c.set(f.x, 2.9, f.z); if (c) f.c.copy(c); else if (f.phase === 'perch') f.c.copy(f.birds[0].p).setY(f.birds[0].p.y + .5);
    f.E = Math.min(3.2, Math.max(1.6, D(f.c, m) / 8)); f.len = (c ? 11 : 4) + f.E - 1.6; f.R = c ? 3.7 : 3.9; f.goal = null; f.phase = 'round'; f.up = 1e-6; const s = seatsOf(f), g = facing(f.perches[f.on]); f.birds.forEach((b, i) => { if (b.guest) return; b.a.copy(b.p); b.b.copy(s[i]); b.face = g; b.lag = rnd() * .35; b.fly = -1; b.to = null; });
    tick(7, V(f.x, 1, f.z)); }
  function shift(f) { const k = nextPerch(f); if (k === f.on) return; f.on = k; const s = seatsOf(f), g = facing(f.perches[k]); f.birds.forEach((b, i) => { if (!b.guest) { send(b, s[i].x, s[i].y, s[i].z, { speed: 7, lift: .8, lag: rnd() * .6 }); b.face = g; } }); }
  const quiet = f => D(h, f) > f.r + 1.5 && !W.chars.some(c => c.g.visible && D(c.g.position, f) < 6 && running(c));
  let duskWas = null;
  function stepFlock(f, dt, on, cut) {
    if (cut) { if (late()) { f.on = f.perches.findIndex(p => p.clear); if (f.on < 0) f.on = 0; settle(f); } else if (!f.row) { f.phase = 'floor'; f.up = 0; for (const b of f.birds) { b.p.copy(f.land()); b.fly = -1; b.guest = null; } } }
    if (D(h, f) > NEAR) return; if (W.night() > .3) { for (const b of f.birds) b.pitch = b.flap = 0; return; }
    if (f.phase === 'floor' || f.phase === 'down') {
      if ((f.look -= dt) < 0) { f.look = .25; f.near = W.chars.filter(c => c !== hero && c.g.visible && walking(c) && D(c.g.position, f) < f.r + 2.5); }
      if (on && D(h, f) < f.r + 3 && f.birds.some(b => !b.guest && b.p.y < h.y + .6 && b.fly < 0 && D(b.p, h) < (running(hero) ? 1.7 : .7))) { scare(f); found('pigeons'); debug.flown = true; } else if (late() && f.phase === 'floor') scare(f);
    }
    if (f.phase === 'round') { f.up += dt; if (f.goal) f.c.lerp(f.goal, Math.min(1, dt * 1.1));
      f.birds.forEach((b, i) => { if (b.guest) return; const t = Math.max(0, f.up - b.lag), a = i * 6.283 / f.n + t * 1.5, R = f.R + (i % 3) * .45, out = ease(c01((t - f.len + f.E - .2) / f.E)), k = ease(c01(t / 1.3)) * (1 - out), g = t < f.len / 2 ? b.a : b.b, { x, y, z } = b.p;
        b.p.set(g.x + (f.c.x + Math.cos(a) * R - g.x) * k, g.y + (f.c.y + Math.sin(t * 1.3 + i) * .3 + (i % 3) * .25 - g.y) * k, g.z + (f.c.z + Math.sin(a) * R - g.z) * k); if (out > 0 && out < 1) b.p.y += .35 * 4 * out * (1 - out);
        if (Math.hypot(b.p.x - x, b.p.z - z) > 1e-3) b.ry = Math.atan2(b.p.x - x, b.p.z - z); b.pitch = Math.max(-.6, Math.min(.6, (y - b.p.y) * 12)); b.flap = t > 0 && out < 1 ? 1 : 0; if (!b.flap) b.pitch = 0; });
      if (f.up > f.len + .75) { f.birds.forEach(b => { if (!b.guest) b.p.copy(b.b); }); f.phase = 'perch'; f.wait = rr(14, 26); } return; }
    if (f.phase === 'perch') { let still = true; for (const b of f.birds) { if (b.guest) continue; if (flying(b, dt)) still = false; else sitting(b, dt); }
      if (still && !f.perches[f.on].clear) shift(f); f.up += dt;
      if (still && !f.row && !late() && (f.wait -= dt) < 0 && quiet(f)) { f.phase = 'down'; let lag = 0; for (const b of f.birds) { const p = f.land(); send(b, p.x, p.y, p.z, { speed: 5, lift: .5, lag }); lag += lag ? rr(.4, 1.5) : 2; } } return; }
    let left = 0; for (const b of f.birds) { if (b.guest) continue; if (flying(b, dt)) { left++; continue; } onFoot(b, dt, f.land);
      for (const c of f.near) { const p = c.g.position, d = D(p, b.p); if (d < .8) { const x = b.p.x + (b.p.x - p.x) / (d || 1) * 1.1, z = b.p.z + (b.p.z - p.z) / (d || 1) * 1.1; if (clear(x, z)) send(b, x, W.ground(x, z), z, { speed: 2.6, lift: .3 }); break; } } }
    if (f.phase === 'down') { f.up += dt; if (!left) { f.phase = 'floor'; f.up = 0; } }
  }
  onThrow(reach => { const r = hero.g.rotation.y; vec.set(h.x + Math.sin(r) * 1.6, h.y + 1.2, h.z + Math.cos(r) * 1.6); const hit = vec.clone(); // where the water flies: what sits within 3.2 m of it, in three dimensions
    for (const f of all) if (f.phase !== 'round' && D(h, f) < NEAR && f.birds.some(b => !b.guest && (b.p.y < h.y + .6 ? reach(b.p.x, b.p.z, 3.2) : b.p.distanceTo(hit) < 3.2))) later(.35, () => { if (f.phase !== 'round') { scare(f); found('pigeons'); } }); });

  // ---------- sparrows: စာကလေး. One mesh, 20 triangles, no shadow; the wings beat in the shader (aFlap) ----------
  const tri = (c, ...p) => flat(p.flat(), c), T8 = (r, x, y, z, w, up, low, side) => { const P = [[0, r[1], 0], [r[0], 0, 0], [0, 0, r[2]], [-r[0], 0, 0], [0, 0, -r[2]], [0, -r[1], 0]].map(p => [p[0] + x, p[1] + y, p[2] + z]); return [[0, 2, 1, up], [0, 3, 2, up], [0, 4, 3, up], [0, 1, 4, up], [5, 1, 2, side], [5, 2, 3, side], [5, 3, 4, low], [5, 4, 1, low]].map(([a, b, c, k]) => tri(k, P[a], P[b], P[c])); };
  const SG = mergeGeometries([...T8([.06, .055, .095], 0, .062, 0, 0, '#8f6744', '#e6d8c2', '#ddcbb0'), ...T8([.047, .046, .05], 0, .104, .052, 0, '#7a4326', '#f3ead9', '#4a3a34'), tri('#6a4a32', [-.024, .07, -.05], [.024, .07, -.05], [0, .078, -.15]), tri('#3a3030', [-.012, .106, .088], [.012, .106, .088], [0, .1, .122]), tri('#5e4029', [.03, .078, .035], [.03, .074, -.045], [.135, .078, -.03]), tri("#5e4029", [-.03, .078, .035], [-.135, .078, -.03], [-.03, .074, -.045])]);
  const SMAX = 64, sparrowM = W.furniture(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), near1 = sparrowM.onBeforeCompile, aFlap = new THREE.InstancedBufferAttribute(new Float32Array(SMAX), 1).setUsage(THREE.DynamicDrawUsage); SG.setAttribute('aFlap', aFlap);
  sparrowM.onBeforeCompile = (s, r) => { near1(s, r); s.vertexShader = 'attribute float aFlap;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n { float o = max(0., abs(position.x) - .042); if (o > 0.) { if (aFlap > -1.) transformed.y += o * aFlap * 1.3; else { transformed.x -= sign(position.x) * o * .95; transformed.z -= o * .45; transformed.y -= o * .25; } } }'); }; sparrowM.customProgramCacheKey = () => 'near1sparrow';
  const little = W.keep(new THREE.InstancedMesh(SG, sparrowM, SMAX)); little.name = 'ground'; little.frustumCulled = false; little.castShadow = false; little.count = 0; scene.add(little); let ns = 0, chirped = 0;
  const chirp = p => { if (W.time() - chirped < .34) return; chirped = W.time(); W.onFx?.('chirp', p); }; // (at most three a second, L14)
  // st: off (nobody sees it) · ground · cling (on a sheaf) · go (straight, low and fast to b; then `then`)
  const sparrow = home => ({ p: V(0, -9, 0), a: V(0, 0, 0), b: V(0, 0, 0), ry: rnd() * 6.283, pitch: 0, st: 'off', then: null, t: 0, d: 1, lag: 0, wait: rr(0, 2), hops: 0, hop: 0, dir: 0, s: rr(1.15, 1.35), home, flap: -9, k: count++ });
  let hides = null; const hideouts = () => hides ??= [...(W.green?.list ?? []).filter(g => g.h > .8).map(g => V(g.x, W.ground(g.x, g.z) + g.h * .6, g.z)), ...W.trees.map(([x, z, y]) => V(x, y, z)), ...BIRDS.EAVES.map(p => V(...p))];
  const fly9 = (b, x, y, z, then, lag = 0) => { b.a.copy(b.p); b.b.set(x, y, z); b.d = Math.max(.18, b.a.distanceTo(b.b) / 9); b.t = 0; b.lag = lag; b.st = 'go'; b.then = then; b.hop = 0; };
  const away = (b, from) => { let best = null, m = 1e9; for (const q of hideouts()) { const d = D(q, b.p); if (d > 13 || d < 1.2) continue; const v = d + ((q.x - b.p.x) * (from.x - b.p.x) + (q.z - b.p.z) * (from.z - b.p.z) > 0 ? 8 : 0) + rnd() * 2.5; if (v < m) { m = v; best = q; } } return best ?? vec.set(b.p.x * 2 - from.x, 3, b.p.z * 2 - from.z); }; // the nearest bush, crown or eave that is not past whoever comes
  function flee(b, from, lag = rnd() * .25) { const q = away(b, from); b.wait = rr(6, 10); fly9(b, q.x + rr(-.2, .2), q.y, q.z + rr(-.2, .2), 'off', lag); }
  const SH = [V(.13, -.54, .03), V(-.11, -.46, .07), V(.03, -.66, .16), V(-.13, -.62, .06), V(.07, -.42, .08), V(-.02, -.52, .13)]; // where they cling to a sheaf (its own axes)
  const groups = [...BIRDS.SPARROWS.map(([x, z, n, r]) => ({ x, z, r, birds: Array.from({ length: n }, () => sparrow(() => { let a, d, k = 0; do { a = rnd() * 6.283; d = Math.sqrt(rnd()) * r; } while (!clear(x + Math.sin(a) * d, z + Math.cos(a) * d) && k++ < 9); return V(x + Math.sin(a) * d, W.ground(x, z), z + Math.cos(a) * d); })) })),
    ...BIRDS.SHEAVES.map(([x, y, z, ry], i) => ({ x, z, r: .3, sheaf: true, birds: SH.slice(0, 4 + i * 2).map(q => { const c = Math.cos(ry), s = Math.sin(ry), p = V(x + q.x * c + q.z * s, y + q.y, z - q.x * s + q.z * c), b = sparrow(() => p); b.on = Math.atan2(x - p.x, z - p.z); return b; }) }))];
  function hopping(b, dt, g) { // bursts of little hops, six to eight a second, both feet together; then stock-still, or a peck
    if (b.hops > 0) { b.hop += dt * 7; if (b.hop >= 1) { b.hop = 0; b.hops--; } else { const x = b.p.x + Math.sin(b.ry) * dt * .62, z = b.p.z + Math.cos(b.ry) * dt * .62; if (clear(x, z)) { b.p.x = x; b.p.z = z; } else b.hops = 0; } b.p.y = W.ground(b.p.x, b.p.z) + Math.sin(b.hop * Math.PI) * .05; b.pitch = 0; return; }
    b.wait -= dt; b.pitch = b.peck ? .8 * Math.max(0, Math.sin(b.wait * 24)) : 0; if (b.wait < 0) { b.wait = rr(.3, 1.3); b.peck = rnd() < .55; b.hops = 2 + (rnd() * 5 | 0); const out = Math.hypot(b.p.x - g.x, b.p.z - g.z) > g.r; b.ry = out ? Math.atan2(g.x - b.p.x, g.z - b.p.z) + rr(-.5, .5) : b.ry + rr(-1.6, 1.6); } }
  function stepSparrow(b, dt, g) {
    if (b.st === 'go') { if ((b.lag -= dt) > 0) return; b.t += dt; const k = c01(b.t / b.d); b.p.lerpVectors(b.a, b.b, k); b.p.y += Math.sin(k * Math.PI) * .25; b.ry = Math.atan2(b.b.x - b.a.x, b.b.z - b.a.z); b.pitch = 0; b.flap = Math.sin(W.time() * 70 + b.k); if (k >= 1) { b.st = b.then; b.flap = -9; b.wait = b.st === 'off' ? b.wait : rr(0, .6); b.hops = 0; } }
    else if (b.st === 'ground') hopping(b, dt, g); else if (b.st === 'cling') { b.ry = b.on; b.wait -= dt; b.pitch = -.5 + .5 * Math.max(0, Math.sin(b.wait * 20 + b.k)) * (Math.sin(b.wait * 1.7 + b.k) > 0 ? 1 : 0); if (b.wait < -9 && rnd() < dt * .12) { b.wait = rr(3, 7); const q = away(b, h), w = b.wait; fly9(b, q.x, q.y, q.z, 'off'); b.wait = w; } } }
  const feared = (b, stand = 1.5) => { const d = D(b.p, h); return d < 3 && b.p.y < h.y + 2.4 && (running(hero) ? d < 3 : d < stand && walking(hero)); };
  function stepGroup(g, dt, on, cut) {
    if (D(h, g) > NEAR || W.night() > .3) { for (const b of g.birds) b.st = 'off'; return; } const home = !late();
    if ((g.look = (g.look ?? 0) - dt) < 0) { g.look = .2; g.near = W.chars.filter(c => c !== hero && c.g.visible && walking(c) && D(c.g.position, g) < g.r + 2); }
    for (const b of g.birds) { if (b.st === 'ground' || b.st === 'cling') { if (feared(b, g.sheaf ? .9 : 1.5)) { flee(b, h); chirp(b.p); } else { const c = !g.sheaf && g.near.find(c => D(c.g.position, b.p) < .8); if (c) flee(b, c.g.position); else if (!home) flee(b, h, rnd() * 4); } }
      else if (b.st === 'off' && home && (b.wait -= dt) < 0) { const d = D(h, g); if (d < 3.6 && walking(hero)) b.wait = rr(1, 2); else { const p = b.home(); if (b.p.y < -5 || D(b.p, p) > 14) { const q = away(Object.assign(b, { p: b.p.copy(p) }), h); b.p.copy(q); } fly9(b, p.x, p.y, p.z, g.sheaf ? 'cling' : 'ground', rnd() * .5); if (rnd() < .3) chirp(p); } }
      stepSparrow(b, dt, g); }
  }
  // at dusk they gather, loud, in one tree; at night it is silent
  const tree = W.trees.reduce((m, t) => Math.hypot(t[0] - BIRDS.ROOST[0], t[1] - BIRDS.ROOST[1]) < Math.hypot(m[0] - BIRDS.ROOST[0], m[1] - BIRDS.ROOST[1]) ? t : m), roost = { x: tree[0], z: tree[1], r: 1, birds: Array.from({ length: 14 }, () => sparrow(null)) };
  function stepRoost(dt) { const on = late() && W.night() < .3 && D(h, roost) < NEAR; for (const b of roost.birds) { if (!on) { b.st = 'off'; continue; } if (b.st === 'off' || b.st === 'cling' && (b.wait -= dt) < 0) { const a = rnd() * 6.283, r = rr(.7, 1.25), first = b.st === 'off'; if (first) b.p.set(tree[0] + Math.sin(a) * 14, 4, tree[1] + Math.cos(a) * 14); fly9(b, tree[0] + Math.sin(a) * r, tree[2] + rr(-.5, .5), tree[1] + Math.cos(a) * r, 'cling', first ? rnd() * 6 : 0); b.on = a; chirp(b.p); } const w = b.wait, was = b.st; stepSparrow(b, dt, roost); if (b.st === 'cling') b.wait = was === 'go' ? rr(1.5, 7) : w; } }
  function putSparrow(b) { if (ns >= SMAX) return; qe.set(b.pitch, b.ry, 0); little.setMatrixAt(ns, m4.compose(b.p, qq.setFromEuler(qe), sz.setScalar(b.s))); aFlap.setX(ns++, b.st === 'go' && b.lag <= 0 ? b.flap : -9); }

  // ---------- rice: a handful on the ground, and in two or three seconds they pour in from every crown and roof round about. The nearest pigeons come and walk in from the side, two crows steal some.
  // You may stand there; run, or walk into them, and all are up at once. After some twenty seconds they leave in threes ----------
  const crowd = Array.from({ length: 30 }, () => sparrow(null)), GR = 44, grains = W.keep(new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.026), new THREE.MeshLambertMaterial({ color: '#fff6e2' }), GR)); grains.name = 'ground'; grains.frustumCulled = grains.castShadow = grains.visible = false; scene.add(grains);
  const thrown = { t: -1, a: V(0, 0, 0), g: Array.from({ length: GR }, () => ({ p: V(0, 0, 0), h: 0, r: 0 })) }; let feast = null, own = rr(20, 50);
  function call(x, z, n, sec) { // n sparrows to (x, z), for sec seconds
    const src = [...W.trees.filter(t => { const d = Math.hypot(t[0] - x, t[1] - z); return d > 5 && d < 21; }).map(t => V(t[0], t[2], t[1])), ...rows.map(f => f.perches[0].mid).filter(m => { const d = Math.hypot(m.x - x, m.z - z); return d > 5 && d < 21; })]; if (!src.length) src.push(V(x - 14, 5, z - 9), V(x + 14, 5, z - 9));
    feast = { x, z, r: 1.35, t: 0, sec, src, scared: false, n, guests: [], left: 0 }; crowd.forEach((b, i) => { b.st = 'off'; if (i >= n) return; const s = src[i % src.length], a = rnd() * 6.283, d = Math.sqrt(rnd()) * 1.3; b.p.set(s.x + rr(-.6, .6), s.y, s.z + rr(-.6, .6)); const X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d; fly9(b, X, W.ground(X, Z), Z, 'ground'); b.lag = Math.max(.1, rr(.5, 3.5) - b.d); b.due = sec + Math.floor(i / 3) * .7; }); }
  function guests(fe) { const f = all.filter(f => (f.phase === 'floor' || f.phase === 'perch') && D(f, fe) < 26 && !late()).sort((a, b) => D(a, fe) - D(b, fe))[0]; if (!f) return; f.birds.slice(0, 4).forEach((b, i) => { const a = Math.atan2(b.p.x - fe.x, b.p.z - fe.z) + (i - 1.5) * .35, x = fe.x + Math.sin(a) * 2.5, z = fe.z + Math.cos(a) * 2.5; if (!clear(x, z)) return; b.guest = { f, i, st: 'come' }; send(b, x, W.ground(x, z), z, { speed: 6, lift: .3, lag: i * .5 }); fe.guests.push(b); }); }
  const back = b => { if (!b.guest || b.guest.st === 'home') return; const { f, i } = b.guest, p = f.phase === 'floor' || f.phase === 'down' ? f.land() : seatsOf(f)[i]; b.guest.st = 'home'; b.face = facing(f.perches[f.on]); send(b, p.x, p.y, p.z, { speed: 7, lift: .6, lag: rnd() * .3 }); };
  const about = fe => () => { const a = rnd() * 6.283, d = .3 + rnd() * .9; return V(fe.x + Math.sin(a) * d, 0, fe.z + Math.cos(a) * d); }; let guestsOut = [];
  function stepFeast(dt, cut) {
    if (cut || W.night() > .3) { feast = null; for (const b of crowd) b.st = 'off'; for (const b of guestsOut) b.guest = null; guestsOut = []; if (cut) for (const f of all) if (f.phase === 'perch') settle(f); }
    const [ex, ez] = BIRDS.EAST; if (!feast && (own -= dt) < 0 && !late()) { own = rr(60, 120); if (Math.hypot(h.x - ex, h.z - ez) < 30) call(ex, ez, 12, 14); }
    const fe = feast; if (fe) { fe.t += dt; if (fe.guests.length === 0 && fe.t > 2 && !fe.asked && fe.n > 12) { fe.asked = true; guests(fe); guestsOut = fe.guests; }
      if (!fe.scared && fe.t > .3 && crowd.some(b => b.st === 'ground' && (fe.boo || feared(b, .8)))) { fe.scared = true; for (const b of crowd) if (b.st === 'ground' || b.st === 'go' && b.then === 'ground') { const s = pick(fe.src); fly9(b, s.x, s.y, s.z, 'off', rnd() * .22); } tick(9, V(fe.x, 1, fe.z)); chirp(V(fe.x, 0, fe.z)); for (const b of fe.guests) back(b); }
      if (rnd() < dt * 4 && crowd.some(b => b.st === 'ground')) chirp(V(fe.x, 0, fe.z));
      for (const b of crowd) { if (b.st === 'ground' && fe.t > b.due) { const s = fe.src[(b.due * 10 | 0) % fe.src.length]; fly9(b, s.x, s.y, s.z, 'off', rnd() * .25); } }
      if (fe.t > fe.sec + 4) for (const b of fe.guests) back(b); if (fe.t > 3 && crowd.every(b => b.st === 'off') && (fe.scared || fe.t > fe.sec + 9)) feast = null; }
    for (const b of crowd) if (b.st !== 'off') { if (b.st === 'ground' && b.hops <= 0) b.wait -= dt * .6; stepSparrow(b, dt, fe ?? b); }
    guestsOut = guestsOut.filter(b => { const g = b.guest; if (!g) return false; if (flying(b, dt)) return true; if (g.st === 'home') { b.guest = null; return false; } if (g.st === 'come') { g.st = 'eat'; b.to = about(fe)(); b.t = 9; } onFoot(b, dt, about(fe ?? b.p)); if (D(b.p, h) < (running(hero) ? 1.7 : .7)) back(b); return true; });
    // the grains: out of the hand in an arc, then fewer and fewer
    if (thrown.t >= 0) { thrown.t += dt; const k = c01(thrown.t / .45), left = 1 - c01((thrown.t - 3) / 19); grains.visible = left > 0; if (!left) thrown.t = -1; else { thrown.g.forEach((q, i) => { vec.lerpVectors(thrown.a, q.p, k); vec.y += Math.sin(k * Math.PI) * q.h; grains.setMatrixAt(i, m4.makeRotationY(q.r).setPosition(vec)); }); grains.count = Math.ceil(GR * left); grains.instanceMatrix.needsUpdate = true; } }
  }
  for (const o of BIRDS.RICE) { const at = V(o.at[0], 0, o.at[1]), to = V(o.to[0], 0, o.to[1]); let next = 0; o.seat = perch(o.crows).seats(2);
    spot({ at: () => at, r: .85, label: () => busy() || hero.anim.one || late() || feast || W.time() < next ? null : 'ဆန် ကြဲ', run() { next = W.time() + 60; turnTo(hero, to); emptyHand(true); ha.play('rice'); debug.rice = (debug.rice ?? 0) + 1; found('rice'); later(1.3, () => emptyHand(false));
      later(.68, () => { hero.ch.arms[1].hand.getWorldPosition(thrown.a); thrown.t = 0; for (const q of thrown.g) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * 1.05; q.p.set(to.x + Math.sin(a) * d, 0, to.z + Math.cos(a) * d); q.p.y = W.ground(q.p.x, q.p.z) + .015; q.h = rr(.2, .7); q.r = rnd() * 6.28; } call(to.x, to.z, 28, 19); }); } }); }
  const inView = p => { vec.copy(p).project(W.cam); return vec.z < 1 && Math.abs(vec.x) < 1.1 && Math.abs(vec.y) < 1.1; };
  // the two crows: they wait at the rice place that is nearer to you (they change over only where you cannot see it), and hop down when the others are busy
  const crows = [0, 1].map(i => Object.assign(bird(BIRDS.RICE[0].seat[i], CROW, 1.3), { i, st: 'sit', face: 0 })); let place = 0;
  function stepCrows(dt) { const R = BIRDS.RICE, dist = i => Math.hypot(R[i].to[0] - h.x, R[i].to[1] - h.z), o = 1 - place; if (dist(place) > 40 && dist(o) < dist(place) && (dist(o) > 28 || !inView(R[o].seat[0])) && crows.every(b => b.st === 'sit')) { place = o; for (const b of crows) b.p.copy(R[o].seat[b.i]); }
    if (W.night() > .3) { for (const b of crows) { b.p.copy(R[place].seat[b.i]); b.st = 'sit'; b.fly = -1; b.pitch = b.flap = 0; } return; } const fe = feast && !feast.scared && feast.x === R[place].to[0] ? feast : null;
    for (const b of crows) { const s = R[place].seat[b.i]; if (b.st === 'sit') { b.face = Math.atan2(R[place].to[0] - s.x, R[place].to[1] - s.z); sitting(b, dt); if (fe && fe.t > 6 + b.i * 5 && fe.t < 17) { const x = fe.x + (b.i ? -1 : 1) * 1.1, z = fe.z + .5; send(b, x, W.ground(x, z), z, { speed: 6, lift: .4 }); b.st = 'down'; W.onFx?.('caw', b.p); } }
      else if (flying(b, dt)) continue; else if (b.st === 'down') { b.st = 'eat'; b.left = rr(2.5, 4); b.t = 0; } else if (b.st === 'eat') { onFoot(b, dt, about(fe ?? b.p)); b.left -= dt; if (b.left < 0 || !fe || D(b.p, h) < (running(hero) ? 2.5 : 1)) { send(b, s.x, s.y, s.z, { speed: 7, lift: .5 }); b.st = 'up'; } } else b.st = 'done'; if (b.st === 'done' && !feast) b.st = 'sit'; else if (b.st === 'done') sitting(b, dt); } }

  onThrow(reach => later(.35, () => { for (const g of groups) for (const b of g.birds) if ((b.st === 'ground' || b.st === 'cling') && b.p.y < h.y + 2.4 && reach(b.p.x, b.p.z, 3.2)) flee(b, h); if (feast && crowd.some(b => b.st === 'ground' && reach(b.p.x, b.p.z, 3.2))) feast.boo = true; }));

  // ---------- the frame ----------
  function step(dt, on) {
    const d = W.dusk() + W.night(), cut = duskWas === null ? late() : late() !== (duskWas > LATE) && Math.abs(d - duskWas) > .1; duskWas = d;
    for (const f of all) stepFlock(f, dt, on, cut); for (const g of groups) stepGroup(g, dt, on); stepRoost(dt); stepFeast(dt, cut); stepCrows(dt);
    const o = look(); nb = 0; for (const cast of [true, false]) { for (const f of all) if (D(f, o) < DRAW + 30) for (const b of f.birds) { const q = D(b.p, o); if (q < DRAW && q < CAST === cast) put(b); } for (const b of crows) { const q = D(b.p, o); if (q < DRAW && q < CAST === cast) put(b); } if (cast) shade = nb; }
    body.count = nb; wing.count = nb * 2; body.visible = wing.visible = nb > 0; if (nb) for (const m of [body, wing]) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
    ns = 0; for (const g of [...groups, roost]) if (D(g, o) < DRAW + 14) for (const b of g.birds) if (b.st !== 'off' && D(b.p, o) < DRAW) putSparrow(b); for (const b of crowd) if (b.st !== 'off' && D(b.p, o) < DRAW) putSparrow(b); little.count = ns; little.visible = ns > 0; if (ns) little.instanceMatrix.needsUpdate = aFlap.needsUpdate = true;
  }
  return { flocks, rows, scare, step, body, wing, groups, roost, little, crowd, crows, grains, call, get feast() { return feast; } };
}
