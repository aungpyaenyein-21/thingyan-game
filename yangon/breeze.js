// yangon/breeze.js — T33: what the wind and running feet lift (docs/plans/T33-street-life.md §3, §4, §11 L4, L8, L10, L12): the petals a gust shakes off the padauk in flower, fallen leaves.
// main.js calls createBreeze() once, behind play.js. The rules: dice of its own, never the town's W.rnd(), nothing in the drops' pool (W.spawn) · no solid, no see-through box · everything is stepped in W.tick,
// near the camera only (30 m) · nobody does anything because of it · where: layout.js.

import { LEAVES } from './layout.js?v=4';

export function createBreeze(W, { hero }) {
  const { THREE, scene, wind } = W, eye = W.cam.position;
  let seed = 33501; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a), pick = a => a[rnd() * a.length | 0];
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(0, 0, 0, 'YXZ'), p4 = new THREE.Vector3(), s4 = new THREE.Vector3(), dye = new THREE.Color();

  // ---------- one mesh of little leaf shapes: fallen leaves, the petals of a gust ----------
  const PETALS = W.flowerSpots.length ? (W.low ? 14 : 28) : 0, LYING = W.low ? 36 : 60, N = PETALS + LYING;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.1, .02, 0, .005, 0, .05, .1, .006, 0, -.1, .02, 0, .1, .006, 0, .005, 0, -.05], 3)); g.computeVertexNormals();
  const mesh = W.keep(new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), Math.max(1, N))); mesh.name = 'ground'; /* (nothing the talking camera has to look round: talk.js) */ mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = true; mesh.count = 0; scene.add(mesh);
  for (let i = 0; i < N; i++) mesh.setColorAt(i, dye.set('#ffffff'));
  let n = 0; const draw = (o, x, y, z, rx, ry, rz, s) => { mesh.setMatrixAt(n, m4.compose(p4.set(x, y, z), q4.setFromEuler(e4.set(rx, ry, rz)), s4.setScalar(s))); mesh.setColorAt(n, o.c); n++; };

  // ---------- petals: while a gust shakes the padauk in flower they come down three times as fast as they always do (world.js has the others, on the town's dice) ----------
  const petals = Array.from({ length: PETALS }, () => ({ on: false, p: new THREE.Vector3(), c: new THREE.Color(pick(['#f2b62e', '#ffc83d'])), t: 0, k: rnd() * 6 })), T0 = W.flowerSpots[0]; let shed = 0;
  function stepPetals(dt) {
    if (!T0 || Math.hypot(T0.x - eye.x, T0.z - eye.z) > 34) return; const a = wind.at(T0.x, T0.z); shed += Math.max(0, a - .3) * dt * 9;
    while (shed > 1) { shed--; const f = petals.find(f => !f.on); if (f) { f.on = true; f.t = 0; f.p.copy(pick(W.flowerSpots)); } }
    for (const f of petals) { if (!f.on) continue; f.t += dt; const y0 = W.ground(f.p.x, f.p.z) + .012, up = f.p.y > y0; if (up) { const w = wind.at(f.p.x, f.p.z); f.p.y = Math.max(y0, f.p.y - dt * .6); f.p.x += (wind.dir.x * w * 1.3 + Math.sin(f.t * 2.1 + f.k) * .4) * dt; f.p.z += (wind.dir.y * w * 1.3 + Math.cos(f.t * 1.7 + f.k) * .3) * dt; f.end = f.t + 7; }
      const s = .55 * Math.min(1, (f.end - f.t) / 1.5); if (s <= 0) { f.on = false; continue; } draw(f, f.p.x, f.p.y, f.p.z, up ? f.t * 2 + f.k : 0, f.t * up + f.k, up ? f.t : 0, s); }
  }

  // ---------- leaves: at most LYING of them, in the areas near the camera. The front of a gust takes them 1–3 m along in two or three hops; feet that run kick them aside; walls and kerbs stop them.
  // Who has strayed goes home when nobody can see him. ----------
  const TINT = { m: ['#8a5a34', '#a8743c', '#9c6a30', '#7d6a3a'], p: ['#e2a92c', '#c9963a', '#d8b04a', '#a98a3c'] }, FAR = 30, leaves = [], view = new THREE.Vector3(), h = hero.g.position;
  const walled = (x, z) => W.solids.some(s => s.x1 > s.x0 && x > s.x0 - .06 && x < s.x1 + .06 && z > s.z0 - .06 && z < s.z1 + .06), seen = p => { view.copy(p).project(W.cam); return view.z < 1 && Math.abs(view.x) < 1.05 && Math.abs(view.y) < 1.05; };
  const areas = LEAVES.map(([x, z, w, d, k, kind]) => ({ x, z, w, d, kind, k, on: false, blew: 0 }));
  function home(l) { const { x, z, w, d } = l.a; for (let i = 0; i < 9; i++) { l.p.set(x + rr(-w, w), 0, z + rr(-d, d)); if (!walled(l.p.x, l.p.z)) break; } l.p.y = W.ground(l.p.x, l.p.z); l.hop = null; l.left = 0; }
  function hop(l, dx, dz, up) { // one short hop: as far as nothing is in the way
    let x = l.p.x, z = l.p.z; const y = W.ground(x, z); for (let i = 1; i <= 5; i++) { const a = l.p.x + dx * i / 5, b = l.p.z + dz * i / 5; if (walled(a, b) || W.ground(a, b) > y + .03) break; x = a; z = b; }
    l.hop = { x0: l.p.x, z0: l.p.z, x, z, t: 0, d: rr(.28, .45), up, y0: y, y1: W.ground(x, z), spin: rr(-5, 5) }; }
  const drop = a => { a.on = false; for (let i = leaves.length - 1; i >= 0; i--) if (leaves[i].a === a) leaves.splice(i, 1); };
  function stepLeaves(dt) {
    const running = hero.anim.loop === 'run' || hero.anim.loop === 'jog';
    for (const a of areas) { const d = a.far = Math.hypot(a.x - eye.x, a.z - eye.z); if (a.on && d > FAR + 4) drop(a); else if (!a.on && d < FAR) { let q; while (leaves.length + a.k > LYING && (q = areas.reduce((m, b) => b.on && b.far > (m?.far ?? d + 6) ? b : m, null))) drop(q); if (leaves.length + a.k > LYING) continue; /* (the near ones first) */ a.on = true; for (let i = 0; i < a.k; i++) { const l = { a, p: new THREE.Vector3(), c: new THREE.Color(pick(TINT[a.kind])), ry: rr(0, 6.28), s: rr(.8, 1.25) * (a.kind === 'm' ? 1.3 : 1), left: 0, hop: null, gust: wind.gusts }; home(l); leaves.push(l); } } }
    for (const l of leaves) { const p = l.p;
      if (wind.at(p.x, p.z) > .5 && l.gust !== wind.gusts) { l.gust = wind.gusts; l.left = 2 + (rnd() < .5); l.far = rr(1, 3) / l.left; l.wait = rr(0, .7); }
      if (running && !l.hop) { const dx = p.x - h.x, dz = p.z - h.z, d = Math.hypot(dx, dz); if (d < .6 && Math.abs(h.y - p.y) < .3) hop(l, dx / (d || 1) * rr(.3, .7), dz / (d || 1) * rr(.3, .7), .14); }
      if (l.left && !l.hop && (l.wait -= dt) < 0) { l.left--; l.wait = rr(.05, .3); const q = rr(-.5, .5), c = Math.cos(q), s = Math.sin(q); hop(l, (wind.dir.x * c - wind.dir.y * s) * l.far, (wind.dir.x * s + wind.dir.y * c) * l.far, rr(.08, .2)); }
      if (l.hop) { const o = l.hop, k = Math.min(1, (o.t += dt) / o.d); p.set(o.x0 + (o.x - o.x0) * k, o.y0 + (o.y1 - o.y0) * k + Math.sin(k * Math.PI) * o.up, o.z0 + (o.z - o.z0) * k); l.ry += o.spin * dt; l.tip = Math.sin(k * Math.PI) * 1.2; if (k >= 1) { l.hop = null; l.tip = 0; } }
      else if (!l.left && (Math.abs(p.x - l.a.x) > l.a.w + 1.2 || Math.abs(p.z - l.a.z) > l.a.d + 1.2) && !seen(p)) { home(l); if (seen(p)) l.p.y -= 9; } else if (p.y < -5 && !seen(view.set(p.x, 0, p.z))) p.y = W.ground(p.x, p.z);
      if (Math.hypot(p.x - eye.x, p.z - eye.z) < FAR + 2) draw(l, p.x, p.y + .008, p.z, l.tip ?? 0, l.ry, (l.tip ?? 0) * .6, l.s); }
  }

  W.tick(dt => {
    n = 0; stepPetals(dt); stepLeaves(dt); if (n) mesh.instanceColor.needsUpdate = mesh.instanceMatrix.needsUpdate = true;
    mesh.count = n; mesh.visible = n > 0;
  });
  return W.breeze = { mesh, petals, leaves, areas };
}
