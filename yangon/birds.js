// yangon/birds.js — T33: the ward's birds (docs/plans/T33-street-life.md §5, §6, §11 L1, L4–L6, L9, L15–L17): pigeons that go up, sit on a wire or a ridge and come down again, the rows that live up there, two crows.
// play.js calls createBirds() once with its own tools and steps it. The rules: dice of its own · no solid, no new person, nobody does anything because of a bird · all pigeons and crows are ONE body and ONE wing mesh,
// written every frame with what is within 35 m · where: layout.js PLAY.PIGEONS (the first two floors) and BIRDS (the rest; perches are numbers there, a wire's height comes from the wire: W.cables).
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PLAY, BIRDS } from './layout.js?v=4';

const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2, c01 = t => Math.min(1, Math.max(0, t));
const DRAW = 35, NEAR = 48, CAST = 19, LATE = .75; // metres round where the camera looks: drawn · stepped (round the hero) · with a shadow · W.dusk() from which they go to roost (17:30)

export function createBirds(W, { hero, debug, later, onThrow, found }) {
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

  // ---------- the frame ----------
  function step(dt, on) {
    const d = W.dusk() + W.night(), cut = duskWas === null ? late() : late() !== (duskWas > LATE) && Math.abs(d - duskWas) > .1; duskWas = d;
    for (const f of all) stepFlock(f, dt, on, cut);
    const o = look(); nb = 0; for (const cast of [true, false]) { for (const f of all) if (D(f, o) < DRAW + 30) for (const b of f.birds) { const q = D(b.p, o); if (q < DRAW && q < CAST === cast) put(b); } if (cast) shade = nb; }
    body.count = nb; wing.count = nb * 2; body.visible = wing.visible = nb > 0; if (nb) for (const m of [body, wing]) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
  }
  return { flocks, rows, scare, step, body, wing };
}
