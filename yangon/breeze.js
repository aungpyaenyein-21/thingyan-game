// yangon/breeze.js — T33: what the wind and running feet lift (docs/plans/T33-street-life.md §3, §4, §11 L4, L8, L10, L12): the petals a gust shakes off the padauk in flower.
// main.js calls createBreeze() once, behind play.js. The rules: dice of its own, never the town's W.rnd(), nothing in the drops' pool (W.spawn) · no solid, no see-through box · everything is stepped in W.tick,
// near the camera only · nobody does anything because of it · where: layout.js.

export function createBreeze(W, { hero }) {
  const { THREE, scene, wind } = W, eye = W.cam.position;
  let seed = 33501; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a), pick = a => a[rnd() * a.length | 0];
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(0, 0, 0, 'YXZ'), p4 = new THREE.Vector3(), s4 = new THREE.Vector3(), dye = new THREE.Color();

  // ---------- one mesh of little leaf shapes: the petals of a gust ----------
  const PETALS = W.flowerSpots.length ? (W.low ? 14 : 28) : 0, N = PETALS;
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

  W.tick(dt => {
    n = 0; stepPetals(dt); if (n) mesh.instanceColor.needsUpdate = mesh.instanceMatrix.needsUpdate = true;
    mesh.count = n; mesh.visible = n > 0;
  });
  return W.breeze = { mesh, petals };
}
