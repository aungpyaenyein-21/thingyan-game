// yangon/breeze.js — T33: what the wind and running feet lift (docs/plans/T33-street-life.md §3, §4, §11 L4, L8, L10, L12): the petals a gust shakes off the padauk in flower, fallen leaves, dust.
// main.js calls createBreeze() once, behind play.js. The rules: dice of its own, never the town's W.rnd(), nothing in the drops' pool (W.spawn) · no solid, no see-through box · everything is stepped in W.tick,
// near the camera only (30 m) · nobody does anything because of it · where: layout.js.

import { LEAVES, DUSTY, RECTS, LIFE, PLAY } from './layout.js?v=6';

export function createBreeze(W, { hero, GANG, kick, pools }) {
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
  function stepLeaves(dt, T) {
    const running = hero.anim.loop === 'run' || hero.anim.loop === 'jog';
    for (const a of areas) { const d = a.far = Math.hypot(a.x - eye.x, a.z - eye.z); if (a.on && d > FAR + 4) drop(a); else if (!a.on && d < FAR) { let q; while (leaves.length + a.k > LYING && (q = areas.reduce((m, b) => b.on && b.far > (m?.far ?? d + 6) ? b : m, null))) drop(q); if (leaves.length + a.k > LYING) continue; /* (the near ones first) */ a.on = true; for (let i = 0; i < a.k; i++) { const l = { a, p: new THREE.Vector3(), c: new THREE.Color(pick(TINT[a.kind])), ry: rr(0, 6.28), s: rr(.8, 1.25) * (a.kind === 'm' ? 1.3 : 1), left: 0, hop: null, gust: wind.gusts }; home(l); leaves.push(l); } } }
    for (const l of leaves) { const p = l.p;
      if (wind.at(p.x, p.z) > .5 && l.gust !== wind.gusts) { l.gust = wind.gusts; l.left = 2 + (rnd() < .5); l.far = rr(1, 3) / l.left; l.wait = rr(0, .7); }
      if (running && !l.hop && T > (l.rest ?? 0)) { const dx = p.x - h.x, dz = p.z - h.z; if (Math.hypot(dx, dz) < .6 && Math.abs(h.y - p.y) < .3) { const r = hero.g.rotation.y, fx = Math.sin(r), fz = Math.cos(r), side = dx * fz - dz * fx < 0 ? -1 : 1, a = rr(.3, .6) * side, b = rr(.1, .35); hop(l, fz * a + fx * b, -fx * a + fz * b, .14); l.rest = T + 1; } } // aside, and a little along
      if (!l.hop && lifted(l)) hop(l, wind.dir.x * rr(.4, 1.6) + rr(-.6, .6), wind.dir.y * rr(.4, 1.6) + rr(-.6, .6), rr(.5, 1.3));
      if (l.left && !l.hop && (l.wait -= dt) < 0) { l.left--; l.wait = rr(.05, .3); const q = rr(-.5, .5), c = Math.cos(q), s = Math.sin(q); hop(l, (wind.dir.x * c - wind.dir.y * s) * l.far, (wind.dir.x * s + wind.dir.y * c) * l.far, rr(.08, .2)); }
      if (l.hop) { const o = l.hop, k = Math.min(1, (o.t += dt) / o.d); p.set(o.x0 + (o.x - o.x0) * k, o.y0 + (o.y1 - o.y0) * k + Math.sin(k * Math.PI) * o.up, o.z0 + (o.z - o.z0) * k); l.ry += o.spin * dt; l.tip = Math.sin(k * Math.PI) * 1.2; if (k >= 1) { l.hop = null; l.tip = 0; } }
      else if (!l.left && (Math.abs(p.x - l.a.x) > l.a.w + 1.2 || Math.abs(p.z - l.a.z) > l.a.d + 1.2) && !seen(p)) { home(l); if (seen(p)) l.p.y -= 9; } else if (p.y < -5 && !seen(view.set(p.x, 0, p.z))) p.y = W.ground(p.x, p.z);
      if (Math.hypot(p.x - eye.x, p.z - eye.z) < FAR + 2) draw(l, p.x, p.y + .008, p.z, l.tip ?? 0, l.ry, (l.tip ?? 0) * .6, l.s); }
  }

  // ---------- dust: soft discs in one draw, only on bare earth that is dry. A puff at every footfall of whoever jogs or runs there; where the football starts and lands; a low sheet with two gusts in three;
  // and every 3–5 minutes the gust on the football ground is a small dust devil (လေပွေ) that crosses it and lifts the leaves. ?q=low: half of it, none of the wind's. ----------
  const PUFFS = W.low ? 30 : 60, puffs = Array.from({ length: PUFFS }, () => ({ on: false, p: new THREE.Vector3(), v: new THREE.Vector3(), c: new THREE.Color() })), disc = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(.45, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return x; })();
  const dg = new THREE.PlaneGeometry(2, 2), dk = new THREE.InstancedBufferAttribute(new Float32Array(PUFFS), 1).setUsage(THREE.DynamicDrawUsage), dm = new THREE.MeshLambertMaterial({ map: disc, transparent: true, depthWrite: false }); dg.setAttribute('aK', dk);
  dm.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aK; varying float vK;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vK = aK;').replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal = normalMatrix * vec3(0., 1., 0.);'); /* (lit like the ground it comes from, however it is turned) */
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vK;').replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.a *= vK;'); }; dm.customProgramCacheKey = () => 'dust1';
  const dust = W.keep(new THREE.InstancedMesh(dg, dm, PUFFS)); dust.name = 'ground'; dust.frustumCulled = false; dust.castShadow = dust.receiveShadow = false; dust.renderOrder = 2; /* (behind it in the order: puddles, walls that are see-through) */ dust.count = 0; dust.visible = false; scene.add(dust); for (let i = 0; i < PUFFS; i++) dust.setColorAt(i, dye.set('#ffffff'));
  const within = (b, x, z) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1, WET = [...PLAY.PUMPS.map(p => [...p.at, 2.5]), ...LIFE.FOLK.STATIONS.flatMap(s => [[s.at[0], s.at[1], 2.5], [...s.drum, 2.5]]), ...pools.map(p => [p.x, p.z, p.r + .3])];
  function floorAt(x, z) { // the bare, dry earth at (x, z), or null
    const f = DUSTY.floors.find(b => within(b, x, z)); if (!f) return null; const r = RECTS.find(b => !b.bare && within(b, x, z)); if (r && r.c !== DUSTY.worn) return null;
    return WET.some(([a, b, q]) => Math.hypot(a - x, b - z) < q) || W.drains?.at(x, z) ? null : f; }
  const pale = new THREE.Color('#f6e6cc'), tints = new Map(), tintOf = f => tints.get(f.c) ?? tints.set(f.c, new THREE.Color(f.c).lerp(pale, .55)).get(f.c); let puffed = 0;
  function puff(f, x, y, z, { r0 = .09, r1 = .24, k = .5, life = .5, vx = 0, vy = .4, vz = 0, why = 'foot' } = {}) { const p = puffs.find(p => !p.on); if (!p) return null; p.on = true; p.t = 0; p.p.set(x, y, z); p.v.set(vx, vy, vz); p.c.copy(tintOf(f)); Object.assign(p, { r0, r1, k, life, why }); puffed++; return p; }
  const feet = [hero, ...GANG, ...kick.side].map(c => ({ c, s: 0, side: 1 })), MANY = W.low ? 1 : 3, ball = { p: kick.ball.position.clone(), y: 0, up: false };
  function stepFeet() {
    for (const f of feet) { const { c } = f, an = c.anim, s = Math.cos(an.phi) > 0 ? 1 : -1, fell = s !== f.s; f.s = s; if (!fell || an.loop !== 'run' && an.loop !== 'jog' || an.one === 'jump' || c.asleep || !c.g.visible || (c.ch.wet ?? 0) > .3) continue; const p = c.g.position; if (c === hero && !W.steer && !c.arrive || Math.hypot(p.x - eye.x, p.z - eye.z) > 26) continue;
      const e = floorAt(p.x, p.z); if (!e || p.y - W.ground(p.x, p.z) > .05) continue; const r = c.g.rotation.y, far = an.loop === 'run' ? 1.35 : 1, x = p.x + Math.cos(r) * .08 * s - Math.sin(r) * .1, z = p.z - Math.sin(r) * .08 * s - Math.cos(r) * .1, w = wind.at(x, z);
      for (let i = 0; i < MANY; i++) puff(e, x + rr(-.07, .07), p.y + .06, z + rr(-.07, .07), { r1: rr(.18, .27) * far, k: rr(.4, .6), vx: -Math.sin(r) * rr(.1, .5) + rr(-.25, .25) + wind.dir.x * w, vz: -Math.cos(r) * rr(.1, .5) + rr(-.25, .25) + wind.dir.y * w, vy: rr(.25, .5) }); }
    const b = kick.ball; if (!b.visible) return; const y = b.position.y, vy = y - ball.y, moved = Math.hypot(b.position.x - ball.p.x, b.position.z - ball.p.z); if (y < .4 && (vy > .008 && !ball.up || vy < 0 && ball.up && y < .24 || moved > .04 && !ball.roll)) { const e = Math.hypot(b.position.x - eye.x, b.position.z - eye.z) < 26 && floorAt(b.position.x, b.position.z); if (e) puff(e, b.position.x, W.ground(b.position.x, b.position.z) + .07, b.position.z, { r1: .3, k: .55, why: 'ball' }); ball.up = vy > 0; }
    ball.roll = moved > .04; ball.y = y; ball.p.copy(b.position);
  }
  const YARD = DUSTY.floors.find(f => f.ball), devil = { next: rr(180, 300), t: -1, x: 0, z: 0 }; let sheet = null, seenGust = 0;
  function stepGusts(dt) {
    if (W.low) return; devil.next -= dt;
    if (wind.gusts !== seenGust) { seenGust = wind.gusts; const f = DUSTY.floors.reduce((m, f) => { const d = Math.hypot(Math.max(f.x0 - h.x, 0, h.x - f.x1), Math.max(f.z0 - h.z, 0, h.z - f.z1)); return d < 14 && (!m || d < m.d || f.ball && d < m.d + 4) ? { f, d } : m; }, null)?.f; sheet = null;
      if (f && f.ball && devil.next < 0) sheet = { f, devil: true }; else if (f && rnd() < .667) sheet = { f, left: 8 + (rnd() * 5 | 0), gap: 0 }; }
    if (sheet) { const f = sheet.f, px = Math.min(f.x1, Math.max(f.x0, h.x)), pz = Math.min(f.z1, Math.max(f.z0, h.z));
      if (sheet.devil) { const x = f.x0 + 2.5, z = f.z1 - 1.5; if (wind.behind(x, z) > 0) { sheet = null; Object.assign(devil, { t: 0, x, z, next: rr(180, 300) }); } }
      else if (wind.behind(px, pz) > -4 && (sheet.gap -= dt) < 0) { sheet.gap = .11; const s = rr(-7, 7), b = wind.behind(px, pz), x = px + wind.dir.x * (b - 1) - wind.dir.y * s, z = pz + wind.dir.y * (b - 1) + wind.dir.x * s; if (b > 16) sheet = null; else if (within(f, x, z) && floorAt(x, z)) { puff(f, x, W.ground(x, z) + .22, z, { r0: .45, r1: rr(.95, 1.4), k: rr(.42, .55), life: rr(1.6, 2), vx: wind.dir.x * rr(3, 4.5), vz: wind.dir.y * rr(3, 4.5), vy: .12, why: 'gust' }); if (--sheet.left <= 0) sheet = null; } } }
    if (devil.t >= 0) { devil.t += dt; devil.x += wind.dir.x * 2.3 * dt + Math.sin(devil.t * 1.7) * .5 * dt; devil.z += wind.dir.y * 1.5 * dt; if (devil.t > 8 || !within(YARD, devil.x, devil.z)) { devil.t = -1; return; }
      if ((devil.gap = (devil.gap ?? 0) - dt) < 0) { devil.gap = .045; const p = puff(YARD, devil.x, .08, devil.z, { r0: .16, r1: .55, k: .8, life: 1.5, vy: 1.3, why: 'devil' }); if (p) p.spin = rr(0, 6.28); } }
  }
  function stepDust(dt) {
    stepFeet(); stepGusts(dt); let i = 0;
    for (const p of puffs) { if (!p.on) continue; if ((p.t += dt) >= p.life) { p.on = false; p.spin = undefined; continue; } const k = p.t / p.life; if (p.spin !== undefined) { p.p.y += p.v.y * dt; const a = p.spin + p.t * 7, r = .12 + p.p.y * .32; p.p.x = devil.x + Math.cos(a) * r; p.p.z = devil.z + Math.sin(a) * r; } else { p.p.addScaledVector(p.v, dt); p.v.multiplyScalar(1 - dt * (p.why === 'gust' ? .35 : 2.4)); }
      dk.setX(i, p.k * Math.min(1, k * 7) * (1 - k) ** 1.3); dust.setMatrixAt(i, m4.compose(p.p, W.cam.quaternion, s4.setScalar(p.r0 + (p.r1 - p.r0) * Math.sqrt(k)))); dust.setColorAt(i++, p.c); }
    dust.count = i; dust.visible = i > 0; if (i) dk.needsUpdate = dust.instanceMatrix.needsUpdate = dust.instanceColor.needsUpdate = true;
  }
  let rang = 0; const RD = PLAY.ROUND.at, chime = []; function stepHti(dt) { if (rang !== wind.gusts && wind.behind(...RD) > 4) { rang = wind.gusts; for (let i = 0; i < 6; i++) chime.push(rr(0, 3.2)); } for (let i = chime.length - 1; i >= 0; i--) if ((chime[i] -= dt) < 0) { chime.splice(i, 1); W.onFx?.('hti', { x: RD[0], z: RD[1] }); } } // the hti's little bells, when a gust gets there
  const lifted = l => devil.t >= 0 && Math.hypot(l.p.x - devil.x, l.p.z - devil.z) < 1.5;

  W.tick((dt, T) => {
    n = 0; stepPetals(dt); stepDust(dt); stepLeaves(dt, T); stepHti(dt); if (n) mesh.instanceColor.needsUpdate = mesh.instanceMatrix.needsUpdate = true;
    mesh.count = n; mesh.visible = n > 0;
  });
  return W.breeze = { mesh, petals, leaves, areas, dust, puffs, floorAt, devil, get puffed() { return puffed; } };
}
