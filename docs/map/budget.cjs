// docs/map/budget.cjs — T27 P1: what the ward costs to draw, by counting (never by the clock: other programs run on this Mac). The clock is frozen (frozen.cjs).
// Day 1 at step 1-4, 844×390, default distance: in every 8 m square the free spot nearest its middle (W.collide leaves the hero there) × the 8 turns of the camera.
// A frame = everything W.post.draw() draws: the shadow pass, the town and its people, the glow and the last pass to the screen.
//   NODE_PATH=$(npm root -g) PORT=8902 nice -n 15 node docs/map/budget.cjs     (Q=high,low · ARGS='crowd=3' · JSON=file: every frame's numbers · BASE=file: a JSON of the start commit, "not worse than" · SOFT=1: print, never fail · FAR=0: everybody full and awake)
// The rule (docs/MAP.md §8, T27 review of P1): the 95th percentile no more than the median of the ward before T27 P1 (e0de803), the heaviest frame no more than its 90th percentile:
// p95 1,233 draws and 1.36 M triangles, max 2,042 and 2.71 M. GOAL, printed only: 800 draws and 1.2 M triangles at p95, for the finished ward (its far cells give the room).
const { chromium } = require('playwright'), fs = require('fs');
const { PORT = 8902, Q = 'high,low', ARGS = '', JSON: OUT, BASE, SOFT, STEP = '1-4', FAR } = process.env, LIMIT = { calls: { p95: 1233, max: 2042 }, tris: { p95: 1.36e6, max: 2.71e6 } }, GOAL = { calls: 800, tris: 1.2e6 };
const stat = (rows, k) => { const s = rows.map(r => r[k]).sort((a, b) => a - b), q = p => s[Math.min(s.length - 1, Math.floor(s.length * p))]; return { min: s[0], median: q(.5), p95: q(.95), max: s.at(-1) }; };
const n = v => Math.round(v).toLocaleString('en-US'), MB = v => (v / 1048576).toFixed(1) + ' MB';

const SPOTS = () => { const W = zone.W, B = W.bounds, v = new W.THREE.Vector3(), out = []; // (in the page)
  const free = (x, z) => { v.set(x, 0, z); W.collide(v); return Math.hypot(v.x - x, v.z - z) < 1e-6; };
  for (let x = B.x0 + 4; x < B.x1; x += 8) for (let z = B.z0 + 4; z < B.z1; z += 8) { let best = null, bd = 9; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const d = Math.hypot(i, j); if (d < bd && free(x + i, z + j)) { bd = d; best = [x + i, z + j]; } } if (best) out.push(best.map(k => +k.toFixed(2))); }
  return out; };
const LOOK = async ([x, z, k]) => { // stand there, look that way, .4 s for the see-through houses, count one frame
  const W = zone.W, h = zone.hero.g.position, R = W.renderer, I = R.info; h.set(x, W.ground(x, z), z); const az = k * Math.PI / 4; W.orbit.face(az); W.snapCam(); if (Math.abs(Math.sin((W.orbit.state.azGoal - az) / 2)) > .01) { W.orbit.face(az); W.orbit.snap(W.orbit.state.target.clone()); } // (snapCam turns away from a house in the way: here every turn counts)
  const r0 = R.render; R.render = s => { if (s === W.scene) { s.updateMatrixWorld(); W.cam.updateMatrixWorld(); } }; await __f.step(24); R.render = r0; await __f.step(1); // (three keeps render as the renderer's own property: __f.blind could not give it back)
  let sh = [0, 0]; const s0 = R.shadowMap.render; R.shadowMap.render = function (...a) { const c = I.render.calls, t = I.render.triangles; s0.apply(this, a); sh[0] += I.render.calls - c; sh[1] += I.render.triangles - t; };
  I.autoReset = false; R.shadowMap.needsUpdate = true; I.reset(); W.post.draw(); const r = { calls: I.render.calls, tris: I.render.triangles, shadow: sh[0], shadowTris: sh[1] }; I.autoReset = true; R.shadowMap.render = s0;
  const fr = new W.THREE.Frustum().setFromProjectionMatrix(new W.THREE.Matrix4().multiplyMatrices(W.cam.projectionMatrix, W.cam.matrixWorldInverse)), sp = new W.THREE.Sphere(), seen = c => { for (let q = c.g; q; q = q.parent) if (!q.visible) return false; c.g.getWorldPosition(sp.center); sp.center.y += .6 * c.g.scale.x; sp.radius = .7 * c.g.scale.x; return fr.intersectsSphere(sp); };
  r.people = W.chars.filter(c => c.ch.body.visible && !c.asleep && seen(c)).length; r.pets = W.pets.filter(c => !c.asleep && seen(c)).length; r.awake = W.chars.filter(c => { if (c.asleep) return false; for (let q = c.g; q; q = q.parent) if (!q.visible) return false; return true; }).length; return r; };
const WEIGHT = () => { const S = zone.W.scene, arrays = new Set(), who = new Map(), tex = new Map(), mats = new Set(), T = { town: 0, people: 0, idx: 0 }; let meshes = 0, geos = new Set();
  const limbs = new Set([...zone.W.chars, ...zone.W.pets].flatMap(c => c.limbs ?? [])), living = new Set([...zone.W.chars, ...zone.W.pets].map(c => c.g)); const own = o => { for (let q = o; q; q = q.parent) if (living.has(q) || limbs.has(q)) return 'people'; return 'town'; };
  const take = (a, w) => { a = (a?.isInterleavedBufferAttribute ? a.data : a)?.array; if (!a || arrays.has(a)) return; arrays.add(a); T[w] += a.byteLength; };
  const mapped = { town: new Set(), people: new Set() }, texB = { town: 0, people: 0 };
  const all = f => { S.traverse(f); for (const c of [...zone.W.chars, ...zone.W.pets]) for (const k of c.limbs ?? []) k.traverse(f); }; // (somebody asleep has his body taken off the scene: world.js sleep)
  all(o => { if (!o.isMesh && !o.isSprite) return; const w = own(o); if (o.isMesh) meshes++; if (o.isMesh) { const g = o.geometry; geos.add(g); for (const a of Object.values(g.attributes)) take(a, w); take(g.index, w); take(o.instanceMatrix, w); }
    for (const m of [o.material].flat()) { mats.add(m); if (m.map) mapped[w].add(m); for (const t of [m.map, m.emissiveMap, m.normalMap, m.alphaMap]) if (t?.image && !tex.has(t.source)) { const b = t.image.width * t.image.height * 4 * (t.generateMipmaps ? 1.33 : 1); tex.set(t.source, b); texB[w] += b; } } });
  return { geoTown: T.town, geoPeople: T.people, geometries: geos.size, meshes, materials: mats.size, mappedTown: mapped.town.size, mappedPeople: mapped.people.size, textures: tex.size, texTown: texB.town, texPeople: texB.people, heap: performance.memory?.usedJSHeapSize ?? 0, chars: zone.W.chars.length, pets: zone.W.pets.length }; };

(async () => {
  const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-precise-memory-info', '--js-flags=--expose-gc'] }), { open } = require('./frozen.cjs')(b); let fails = 0; const all = {}, base = BASE ? JSON.parse(fs.readFileSync(BASE)) : null;
  for (const q of Q.split(',')) {
    const p = await open(PORT, `new&day=1&step=${STEP}&q=${q}${ARGS ? '&' + ARGS : ''}`); await p.evaluate(async () => { zone.acts.arm(null); await __f.step(60); }); if (FAR === '0') await p.evaluate(() => { zone.W.far.on = false; });
    const spots = await p.evaluate(SPOTS), rows = [], w = await p.evaluate(() => { globalThis.gc?.(); return 0; }).then(() => p.evaluate(WEIGHT));
    for (const [x, z] of spots) for (let k = 0; k < 8; k++) rows.push({ x, z, k, ...await p.evaluate(LOOK, [x, z, k]) });
    console.log(`\n── q=${q} ${ARGS} · ${spots.length} spots × 8 turns = ${rows.length} frames · ${w.chars} people, ${w.pets} pets in the ward`); console.log('               min      median         p95         max');
    const st = {}; for (const [k, name] of [['calls', 'draws'], ['tris', 'triangles'], ['shadow', ' of it shadow'], ['shadowTris', ' … triangles'], ['people', 'people seen'], ['pets', 'pets seen'], ['awake', 'people awake']]) { const s = st[k] = stat(rows, k); console.log(name.padEnd(14) + [s.min, s.median, s.p95, s.max].map(v => n(v).padStart(11)).join(' ')); }
    console.log('worst ten: ' + [...rows].sort((a, b) => b.calls / 2042 + b.tris / 2.71e6 - a.calls / 2042 - a.tris / 2.71e6).slice(0, 10).map(r => `(${r.x}, ${r.z}) ${r.k * 45}° ${n(r.calls)} / ${(r.tris / 1e6).toFixed(2)} M, ${r.people} p`).join(' · '));
    console.log(`geometry ${MB(w.geoTown + w.geoPeople)} (town ${MB(w.geoTown)}, people ${MB(w.geoPeople)}; ${w.geometries} geometries, ${w.meshes} meshes) · textures ${w.textures}, ${MB(w.texTown + w.texPeople)} (town ${MB(w.texTown)}) · materials ${w.materials}, with a map: town ${w.mappedTown}, people ${w.mappedPeople} · heap ${MB(w.heap)}`);
    for (const k of ['calls', 'tris']) for (const m of ['p95', 'max']) { const lim = base ? Math.max(LIMIT[k][m], base[q].stats[k][m]) : LIMIT[k][m], ok = st[k][m] <= lim; if (!ok) fails++; console.log(`${ok ? '  ok  ' : '  FAIL'} ${k} ${m} ${n(st[k][m])} ≤ ${n(lim)}${base ? ' (or the start commit)' : ''}`); }
    console.log('  goal for the finished ward: ' + ['calls', 'tris'].map(k => `${k} p95 ${n(st[k].p95)} of ${n(GOAL[k])}, ${st[k].p95 > GOAL[k] ? n(st[k].p95 - GOAL[k]) + ' over' : 'reached'}`).join(' · '));
    all[q] = { stats: st, weight: w, rows }; if (p.errs.length) { fails++; console.log('  FAIL page errors: ' + p.errs.slice(0, 3).join(' | ')); } await p.context().close();
  }
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(all)); await b.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails && !SOFT ? 1 : 0);
})();
