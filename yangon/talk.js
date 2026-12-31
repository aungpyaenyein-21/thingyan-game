// yangon/talk.js — the talk director (T10 · issue #35 · docs/plans/T10.md · CAMERA.md §၆-ခ): every line of a conversation gets
// its own shot (camera.js talkShot), the speaker talks (chibi.js anim.talking → the mouth flaps while the text types), turns to
// whoever they're talking to and now and then gestures (cast.js point / hips / scratch / nod); the others look at them and nod
// along (chibi.js's chat = 'listen' layer, the same one life.js's knots use). After the last line: everything back as it was.
//
// Fed by hud.onLine(name, text, opts) — story.js lines carry the cast id (opts.who) and { face, act, cue, voice, shot, react, to };
// a shop's talk() has no id: the speaker is W.talkWith unless the line's name is yours.
//   begin() / end()  a story scene (main.js wraps story.play); a talk outside the story begins and ends by itself
//   cue(k)           a story cue ran (main.js): one that moves people (MOVES) makes the next line a `wide` once
// Shots: `shot` if the line says, else: the line after a cue that moved people → wide (once) · a scene's first line with 3+ people → wide · else ots.
// Same speaker again (and the camera still ours) → hold. voice (off screen) → no cut. Listener: `to` · the last other speaker ·
// the nearest cast member. Your own lines frame you. The scene's side of the line of action is picked at its first shot and kept.
// A wide too spread out for wideMax is an ots instead (camera.js). The mouth flaps while the line types, and at least .6 s.
// zone.fast: cuts, no glide, no gestures, turns at once.
import { TALK } from '../camera.js?v=11';

const TURNS = ['idle', 'shoulder', 'handsback', 'munch']; // loops a body may turn in (not sitting, peeking, walking, on a bike)
const LISTEN = ['idle', 'sit']; // loops the chat 'listen' layer suits (it folds the arms of a standing one)
const MOVES = ['bike', 'peek', 'polish', 'huddle', 'bwabwaOut', 'bwabwaLeave', 'chochoRun', 'gangRun', 'cutHouse', 'cutTree', 'cutMonastery', 'setdown', 'cardHour', 'thura', 'whistle', 'far', 'chase', 'startle', 'toRoom']; // main.js cues that bring people on / move them / move the camera: the next line re-establishes
const FLAP = .6, LOG = 200, WIDE_CAP = 7, NEAR_M = 2.5, OTS_COV = .15; // a single speaker's wide never goes further than this (m) · nearer than this a thing is near-faded // the mouth flaps at least this long (s) · the shot log keeps the last LOG
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// who(k) → person { g, ch, anim } · cast() → the people who may be in a scene (incl. you) · room() → null | { open, x0, z0 }
// shots: { name: { target (Vector3), dist, az, elev } } — a line whose `shot` is one of them takes that fixed framing (T23b: 1-4's balcony and cart · 1-5's uncle)
export function createDirector({ W, hud, who, cast, room = () => null, fast = () => false, playerName = () => '', shots = {} }) {
  const { THREE } = W, orbit = W.orbit;
  let sc = null, open = false, closedAt = null, lineAt = 0;
  const turns = new Map(), log = [];
  const head = c => { if (!c.ch?.head) return c.g.position.clone().setY(c.g.position.y + 1.2);
    const b = c.ch.body, a = b.matrixWorldAutoUpdate; b.matrixWorldAutoUpdate = true; const p = c.ch.head.getWorldPosition(new THREE.Vector3()); b.matrixWorldAutoUpdate = a; return p; }; // (off screen world.js stops the body's matrix: a speaker who walked there would be framed where they were)
  const here = c => c && c.g.visible && c.g.parent;
  const wp = c => c.g.getWorldPosition(new THREE.Vector3()); // where they are in the ward: a rider's g.position is his place on the seat (T27 R3)
  const dist = (a, b) => { const p = wp(a), q = wp(b); return Math.hypot(p.x - q.x, p.z - q.z); };
  const hero = () => W.player;
  const member = c => { if (c && !sc.members.has(c)) sc.members.set(c, { chat: c.anim.chat }); return c; };
  const nearest = (c, max = 9) => { let best = null, bd = max; for (const o of cast()) if (o !== c && here(o) && dist(o, c) < bd) { bd = dist(o, c); best = o; } return best; };
  const group = (S, L, r = 4.5) => { const g = [S]; if (L && L !== S) g.push(L); for (const o of cast()) if (here(o) && !g.includes(o) && dist(o, S) < r) g.push(o); return g; };
  const yawTo = (c, to) => { const p = wp(c), q = wp(to); return Math.atan2(q.x - p.x, q.z - p.z); };
  // T16: is the line of sight from a shot's camera to a head free? camCollide only knows walls; trees, awnings and stalls hang in the way too. A near-lens-faded thing
  // (< NEAR_M from the camera) is see-through and does not count; characters, the ground and transparent things are skipped.
  const rc = new THREE.Raycaster(), sph = new THREE.Sphere(), cp = new THREE.Vector3(), dir = new THREE.Vector3();
  // an ots shot's foreground: the listener's head box (≈ .5 × .5 × .5 m round the head) as the shot would frame it — share of the viewport, and whether it covers the speaker's
  const tc = new THREE.PerspectiveCamera(), bx = [-1, 1];
  function ots(r, hl, hs) {
    tc.fov = W.cam.fov; tc.aspect = W.cam.aspect; tc.near = .1; tc.far = 100; tc.updateProjectionMatrix();
    tc.position.copy(r.target).add(dir.set(Math.sin(r.az) * Math.cos(r.elev), Math.sin(r.elev), Math.cos(r.az) * Math.cos(r.elev)).multiplyScalar(effD(r))); tc.lookAt(r.target); tc.updateMatrixWorld(true);
    const rect = (h, k = 1) => { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const a of bx) for (const b of bx) for (const c of bx) { const v = cp.copy(h).add(dir.set(a * .26 * k, b * .24 * k, c * .26 * k)).project(tc); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } return { x0, x1, y0, y1 }; };
    const L = rect(hl), S = rect(hs), L2 = rect(hl, 1.4), S2 = rect(hs, 1.4), cl = (a, b) => Math.max(0, Math.min(1, b) - Math.max(-1, a));
    return { cov: cl(L.x0, L.x1) * cl(L.y0, L.y1) / 4, ov: Math.max(0, Math.min(L2.x1, S2.x1) - Math.max(L2.x0, S2.x0)) * Math.max(0, Math.min(L2.y1, S2.y1) - Math.max(L2.y0, S2.y0)) }; /* (overlap with a margin: the real heads carry hair) */
  }
  const effD = r => r.pull > 0 ? Math.max(2.5, r.dist * (1 - r.pull)) : r.dist; // the camera is pulled in by a wall (camera.js place) — that is where it really is
  let by = null;
  function clear(r, to) {
    by = null;
    const e = r.elev, dd = effD(r); cp.copy(r.target).add(dir.set(Math.sin(r.az) * Math.cos(e), Math.sin(e), Math.cos(r.az) * Math.cos(e)).multiplyScalar(dd));
    const D = cp.distanceTo(to), h = soupHit(cp, to, NEAR_M, D - 1.6, 0); /* (something right beside the speaker — a bench, a low wall — does not hide them) */
    if (h) { by = { name: h.m.name || h.m.parent?.name || h.m.parent?.parent?.name || '', type: h.m.geometry.type, d: +h.t.toFixed(1), col: h.m.material?.color?.getHexString?.() }; return false; }
    return true;
  }
  let solidsAt = -1, solidsCache = [];
  function solidsList() { // opaque meshes of the scene (not people, not the ground level), rebuilt at most once a frame-ish · T23b A2: a building that fades out when it stands between the camera and you (world.js occluder: userData.base) counts as solid even while faded — once the camera has moved it may well be back
    if (solidsAt === lineAt) return solidsCache; solidsAt = lineAt; solidsCache = [];
    const skip = new Set(W.chars.map(c => c.g)); const walk = o => {
      if (!o.visible || skip.has(o)) return;
      if (o.isMesh) { const mt = Array.isArray(o.material) ? o.material[0] : o.material; o.geometry.boundingSphere || o.geometry.computeBoundingSphere(); sph.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);
        if (mt && (mt.userData.base || (mt.depthWrite !== false && !(mt.transparent && mt.opacity < .9))) && mt.side !== THREE.BackSide && sph.center.y + sph.radius > .4 && o.name !== 'ground' && o.name !== 'sky') solidsCache.push(o); }
      for (const c of o.children) walk(c);
    }; walk(W.scene); return solidsCache;
  }
  // T23a: the framing guarantee. Whatever shot the plan chose, the camera must see the speaker's head (and the listener's, when there is one) with nothing solid in
  // between — the strict test: no "near-lens" slack, only the see-through (faded) things are skipped — the speaker's head in the middle 80 % of the frame, and no listener
  // head over the speaker. If the plan's shot fails, try a ring of angles × distances × heights round the same target and take the best (the closest two-shots first).
  const camAt = (r, o = {}) => { const az = o.az ?? r.az, e = o.elev ?? r.elev, T = o.target ?? r.target; let d = o.dist ?? effD(r); dir.set(Math.sin(az) * Math.cos(e), Math.sin(e), Math.cos(az) * Math.cos(e));
    const hit = orbit?.collide?.(T, cp.copy(T).addScaledVector(dir, d)); if (hit != null && hit < d) d = Math.max(2.5, hit - .3); /* pulled in by a wall, as camera.js place() will */ return cp.copy(T).addScaledVector(dir, d); };
  // T23b A2: what is drawn between the camera and a point. The opaque meshes round the speaker (solidsList, within SR m) go into one triangle soup in a
  // 1 m grid, once a line (soupAt); a ray tests only the triangles of the cells it crosses — a three.js raycast against a merged town block walks every
  // triangle of it, which made a line's framing search take seconds. Single-sided triangles count from their front only, as they are drawn. Near-lens
  // furniture (world.js furniture()) counts unless it really is faded at that distance — under half its pixels drawn, nearer than the middle of
  // uNearIn … uNearOut; instanced spray / petals never.
  const SR = 11, SK = 1, SN = Math.ceil(2 * SR / SK); let soup = null, soupAt = -2;
  const fadeAt = () => W.near ? (W.near.uNearIn.value + W.near.uNearOut.value) / 2 : 3.75;
  function soupOf(c) { // → { o (grid origin), T (Float32Array, 9 a tri), F (flags: 1 double-sided, 2 near-fade), M (mesh a tri), cells: Map(key → [tri]) }
    if (soup && soupAt === solidsAt) return soup; /* (one a line, round the speaker's head: a listener far off is only seen within it) */ const all = solidsList(); soupAt = solidsAt;
    const o = c.clone().subScalar(SR), T = [], F = [], M = [], cells = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), sp = new THREE.Sphere();
    const cl = v => Math.max(0, Math.min(SN - 1, Math.floor(v / SK)));
    for (const m of all) { if (m.isInstancedMesh) continue; const g = m.geometry; g.boundingSphere || g.computeBoundingSphere(); sp.copy(g.boundingSphere).applyMatrix4(m.matrixWorld); if (sp.center.distanceTo(c) - sp.radius > SR) continue;
      const mt = Array.isArray(m.material) ? m.material[0] : m.material, fl = (mt.side === THREE.DoubleSide ? 1 : 0) | (mt.userData?.near ? 2 : 0), P = g.attributes.position, I = g.index, n = I ? I.count : P.count, mw = m.matrixWorld;
      for (let i = 0; i + 2 < n; i += 3) {
        a.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(mw).sub(o); b.fromBufferAttribute(P, I ? I.getX(i + 1) : i + 1).applyMatrix4(mw).sub(o); d.fromBufferAttribute(P, I ? I.getX(i + 2) : i + 2).applyMatrix4(mw).sub(o);
        const x0 = Math.min(a.x, b.x, d.x), x1 = Math.max(a.x, b.x, d.x), y0 = Math.min(a.y, b.y, d.y), y1 = Math.max(a.y, b.y, d.y), z0 = Math.min(a.z, b.z, d.z), z1 = Math.max(a.z, b.z, d.z);
        if (x1 < 0 || y1 < 0 || z1 < 0 || x0 > 2 * SR || y0 > 2 * SR || z0 > 2 * SR) continue;
        const t = F.length; T.push(a.x, a.y, a.z, b.x, b.y, b.z, d.x, d.y, d.z); F.push(fl); M.push(m);
        for (let ix = cl(x0); ix <= cl(x1); ix++) for (let iy = cl(y0); iy <= cl(y1); iy++) for (let iz = cl(z0); iz <= cl(z1); iz++) { const k = ix + SN * (iy + SN * iz); let q = cells.get(k); if (!q) cells.set(k, q = []); q.push(t); }
      } }
    const at = new Float32Array(all.length * 3); all.forEach((m, i) => at.set(m.matrixWorld.elements.slice(12, 15), i * 3)); /* where everything stood: see moved() */
    return soup = { c: c.clone(), o, T: new Float32Array(T), F, M, cells, seen: new Int32Array(F.length), ray: 0, all, at };
  }
  const seg = new THREE.Line3(), sq = new THREE.Vector3(); // T23b A2: has something solid (a trishaw coming home, a cart) moved onto the camera → face line since the soup was made? (only then is it rebuilt: ~30 ms)
  const moved = (S, a, b) => { seg.set(a, b); return S.all.some((m, i) => { const e = m.matrixWorld.elements, j = i * 3; if (Math.abs(e[12] - S.at[j]) + Math.abs(e[13] - S.at[j + 1]) + Math.abs(e[14] - S.at[j + 2]) < .05) return false;
    sph.copy(m.geometry.boundingSphere).applyMatrix4(m.matrixWorld); return seg.closestPointToPoint(sph.center, true, sq).distanceTo(sph.center) < sph.radius + .6; }); };
  // the first drawn triangle on from → to between minT and maxT m from `from` (near-fade ones only past fadeAt): { t, m } or null — a 3D-DDA walk of the grid
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), pq = new THREE.Vector3(), tq = new THREE.Vector3(), qq = new THREE.Vector3(), ro = new THREE.Vector3(), rv = new THREE.Vector3();
  function soupHit(from, to, minT, maxT, fade = fadeAt(), S = soupOf(to)) { /* (the first call of a line builds it round `to`: refine() asks for the speaker first) */
    const D = from.distanceTo(to); if (maxT <= minT) return null; ro.copy(from).sub(S.o); rv.copy(to).sub(from).divideScalar(D); const ray = ++S.ray, T = S.T;
    let ix = Math.floor(ro.x / SK), iy = Math.floor(ro.y / SK), iz = Math.floor(ro.z / SK); const sx = Math.sign(rv.x), sy = Math.sign(rv.y), sz = Math.sign(rv.z);
    const nx = (sx > 0 ? (ix + 1) * SK - ro.x : ro.x - ix * SK) / Math.abs(rv.x || 1e-9), ny = (sy > 0 ? (iy + 1) * SK - ro.y : ro.y - iy * SK) / Math.abs(rv.y || 1e-9), nz = (sz > 0 ? (iz + 1) * SK - ro.z : ro.z - iz * SK) / Math.abs(rv.z || 1e-9);
    let tx = nx, ty = ny, tz = nz, t = 0; const dx = SK / Math.abs(rv.x || 1e-9), dy = SK / Math.abs(rv.y || 1e-9), dz = SK / Math.abs(rv.z || 1e-9);
    while (t <= maxT) {
      if (ix >= 0 && iy >= 0 && iz >= 0 && ix < SN && iy < SN && iz < SN) { const q = S.cells.get(ix + SN * (iy + SN * iz));
        if (q) for (const k of q) { if (S.seen[k] === ray) continue; S.seen[k] = ray; const j = k * 9; /* Möller–Trumbore */
          e1.set(T[j + 3] - T[j], T[j + 4] - T[j + 1], T[j + 5] - T[j + 2]); e2.set(T[j + 6] - T[j], T[j + 7] - T[j + 1], T[j + 8] - T[j + 2]); pq.crossVectors(rv, e2); const det = e1.dot(pq);
          if (Math.abs(det) < 1e-9 || (!(S.F[k] & 1) && det < 0)) continue; /* (single-sided: from the back it is not drawn) */
          const inv = 1 / det; tq.set(ro.x - T[j], ro.y - T[j + 1], ro.z - T[j + 2]); const u = tq.dot(pq) * inv; if (u < 0 || u > 1) continue; qq.crossVectors(tq, e1); const v = rv.dot(qq) * inv; if (v < 0 || u + v > 1) continue;
          const h = e2.dot(qq) * inv; if (h < minT || h > maxT || ((S.F[k] & 2) && h < fade)) continue; return { t: h, m: S.M[k] }; } }
      if (tx < ty && tx < tz) { t = tx; tx += dx; ix += sx; } else if (ty < tz) { t = ty; ty += dy; iy += sy; } else { t = tz; tz += dz; iz += sz; }
    }
    return null;
  }
  function strictBlock(pos, to, margin = .3) { const h = soupHit(pos, to, .1, pos.distanceTo(to) - margin); return h ? h.m : null; }
  const pv = new THREE.Vector3(), pw = new THREE.Vector3(), ray = new THREE.Ray(), ball = new THREE.Sphere(), rd = new THREE.Vector3(), hv = new THREE.Vector3(), mid = new THREE.Vector3();
  // T23b: the free part of the frame — above the dialogue box (NDC y), within the sides — and who stands in front of the speaker's head (head and body as balls)
  const boxY = () => { const b = document.getElementById('dlg'), q = b && !b.hidden && b.getBoundingClientRect(); return (q && q.height ? -(q.top / innerHeight * 2 - 1) : -.62) + .14; };
  const outside = (p, by) => p.z > 1 ? 9 : Math.max(0, Math.abs(p.x) - (W.cam.aspect < 1 ? .72 : .8), p.y - .85, by - p.y);
  function inFront(pos, hs, S, bodies = bodiesOf(S)) {
    const D = pos.distanceTo(hs); ray.set(pos, rd.copy(hs).sub(pos).normalize());
    for (const [box, c] of bodies) if (ray.intersectBox(box, hv) && pos.distanceTo(hv) < D - .2) return c;
    return null;
  }
  const tb = new THREE.Box3(), bodyBox = c => { const b = c.ch.body, a = b.matrixWorldAutoUpdate; b.matrixWorldAutoUpdate = true; c.g.updateMatrixWorld(true); b.matrixWorldAutoUpdate = a; const x = new THREE.Box3();
    const all = o => { if (o.visible || o.userData.far0) { if (o.isMesh && o.geometry && !o.userData.lite) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); x.union(tb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } for (const k of o.children) all(k); } }; all(c.g); return x; }; /* (T27 P1: as if everybody were the full body, however far off: far0 = hidden only by the distance) */ /* (meshes only: an emote or a bubble over a head is no wall) */
  const bodiesOf = S => W.chars.filter(c => c !== S && here(c) && c.ch.body.visible !== false).map(c => [bodyBox(c), c]); // T23b A2: everyone else as the box round all of him — hat brims, a basket, an arm out (balls missed an adult's chest and a wide hat)
  // T23b A2: the speaker's face = 9 points over the face part of the head's box (hat and hair included) as the camera sees it; behind something drawn (a prop, a wall, another
  // character) the centre costs 10, each other point 3. A head under MIN px tall (short side ≥ 600: 56 px, else 44) costs 8+; another head nearer than the
  // speaker taking more than FG_MAX of the frame, 6.
  const fcv = new THREE.Vector3(), FG_MAX = .2, fbox = new THREE.Box3(), fpt = Array.from({ length: 26 }, () => new THREE.Vector3()), fr = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  let face = null; // per line: { S, off: box centre − head(), w, h, balls }
  function faceOf(S, hs) { if (face?.S === S && face.at === solidsAt) return face; const b = S.ch.body, a = b.matrixWorldAutoUpdate; b.matrixWorldAutoUpdate = true; S.g.updateMatrixWorld(true); fbox.setFromObject(S.ch.head); b.matrixWorldAutoUpdate = a;
    const sz = fbox.getSize(new THREE.Vector3()), ctr = fbox.getCenter(new THREE.Vector3()); return face = { S, at: solidsAt, off: ctr.clone().sub(hs), w: sz.x, h: sz.y, /* (w: the box's x size, as docs/talkcam measures it) */ box: fbox.clone().translate(ctr.negate()), bodies: bodiesOf(S), heads: headsOf(S) }; }
  const headBox = c => { const b = c.ch.body, a = b.matrixWorldAutoUpdate; b.matrixWorldAutoUpdate = true; c.g.updateMatrixWorld(true); const x = new THREE.Box3().setFromObject(c.ch.head); b.matrixWorldAutoUpdate = a; return x; }; /* (off screen the body's matrix is stopped) */
  const headsOf = S => W.chars.filter(c => c !== S && here(c) && c.ch.body.visible !== false).map(headBox); // T23b A2: everyone else's head as a box (a hat or a bun is part of what fills the frame)
  const rq = new THREE.Vector3(), rect = (b, cam, at = null) => { let x0 = 9, x1 = -9, y0 = 9, y1 = -9, z = 0; for (let i = 0; i < 8; i++) { rq.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z); if (at) rq.add(at); rq.project(cam); x0 = Math.min(x0, rq.x); x1 = Math.max(x1, rq.x); y0 = Math.min(y0, rq.y); y1 = Math.max(y1, rq.y); z = Math.max(z, rq.z); } return { x0, x1, y0, y1, z }; };
  const minPx = () => Math.min(innerWidth, innerHeight) >= 600 ? 56 : 44;
  function faceCost(pos, hs, F, cam, cap = Infinity) { // → { v, hid (points hidden), px (head height on screen), fg (share of the biggest head in front) }
    const c = fpt[0].copy(hs).add(F.off); fr.copy(c).sub(pos).cross(UP).normalize(); let k = 1;
    for (const u of [-.4, -.2, 0, .2, .4]) for (const w of [-.35, -.2, -.07, .07, .2]) fpt[k++].copy(c).addScaledVector(fr, u * F.w).addScaledVector(UP, w * F.h);
    let v = 0, hid = 0, centre = false;
    const lo = boxY() - .14 + 28 / innerHeight; /* the box's top, 14 px above it */
    for (let i = 0; i < 26 && v < cap; i++) { const q = pv.copy(fpt[i]).project(cam), off = q.z > 1 || Math.abs(q.x) > .92 || q.y > .92 || q.y < lo; /* in the free part of the frame */
      if (off || strictBlock(pos, fpt[i], .03) || /* (.03: a box an inch off his face hides it too — the check counts it) */ inFront(pos, fpt[i], F.S, F.bodies)) { hid++; v += i ? 2 : 10; if (!i) centre = true; } } /* (5 × 5 + the centre: a spoke or a tyre slips between 9) */
    const R = rect(F.box, cam, c), px = (Math.min(1, R.y1) - Math.max(-1, R.y0)) / 2 * innerHeight, mp = minPx(); /* the head's box on screen, as tall as it shows */
    if (px < mp) v += 8 + (mp - px) / mp * 10;
    let fg = 0; const dS = pos.distanceTo(c);
    for (const b of F.heads) { if (pos.distanceTo(b.getCenter(rq)) > dS) continue; /* heads nearer than the speaker's: the share of the frame each covers */
      if (rq.project(cam).z > 1) continue; /* behind the camera */ const r = rect(b, cam); if (r.z > 1) { fg = 1; continue; } /* part of it behind the lens: it fills the frame */ const cl = (a, b) => Math.max(0, Math.min(1, b) - Math.max(-1, a)); fg = Math.max(fg, cl(r.x0, r.x1) * cl(r.y0, r.y1) / 4); }
    if (fg > FG_MAX) v += 6;
    return { v, hid, centre, px, fg };
  }
  function score0(r, o, hs, hl, fy = null, S = null, cap = Infinity) {
    const pos = pw.copy(camAt(r, o)); let v = 0;
    tc.fov = W.cam.fov; tc.aspect = W.cam.aspect; tc.near = .1; tc.far = 100; tc.updateProjectionMatrix(); tc.position.copy(pos); tc.lookAt(o.target ?? r.target); tc.updateMatrixWorld(true);
    const F = S ? faceOf(S, hs) : null, fc = F ? fcv.copy(hs).add(F.off) : hs, by = boxY();
    const out = outside(pv.copy(fc).project(tc), by); if (out > 0) v += 30 + out; /* a frame without the speaker's head never beats one with it */
    if (Math.abs(pv.copy(hs).project(tc).y) > .79) v += 30; /* T27 P1b: and the head itself in the middle 80 % (docs/day1b): the free part above goes up to .85, so a frame with Auntie Sein's head at .83 won whenever the balcony shot missed the smallest head by a pixel or two */
    if (F) for (const sy of [1, -1]) if (outside(pv.copy(fc).addScaledVector(UP, sy * F.h * .4).project(tc), by) > 0) v += 4; /* the top of the head or the chin cut off / under the box */
    if (v >= cap) return v;
    if (F) v += faceCost(pos, hs, F, tc, cap - v).v; else if (strictBlock(pos, hs)) v += 10; if (v >= cap) return v;
    if (hl && strictBlock(pos, hl)) v += 9;
    if (fy !== null) v += Math.max(0, Math.abs(wrap((o.az ?? r.az) - fy)) - 1.5) * 3; /* not from behind the speaker */
    if (hl) { const pl = pv.copy(hl).project(tc); if (Math.abs(pl.x) > .95 || Math.abs(pl.y) > .95) v += 1.5; const rr = { ...r, ...o, pull: 0 }; const q = ots(rr, hl, hs); if (q.ov > 0) v += 4; if (q.cov > OTS_COV * 1.3) v += 2; }
    return v;
  }
  function refine0(r, hs, hl, S, rm, fy, force = false) { // force: the live frame is bad whatever the plan says (a wall pulled the camera in, someone walked in): take the best candidate
    solidsAt = -1; /* a fresh list: people and props moved since the last line (zone.fast puts lines at the same game time) */
    const v0 = force ? Infinity : score(r, {}, hs, hl, fy, S); if (v0 === 0) return null;
    const span = rm ? THREE.MathUtils.degToRad(45) : Math.PI, azs = [0, .35, -.35, .7, -.7, 1.05, -1.05, 1.4, -1.4, 1.75, -1.75, 2.2, -2.2, Math.PI].map(a => r.az + a).filter(a => !rm || Math.abs(wrap(a - rm.open)) <= span);
    let best = { v: v0, o: {} }; const tv = Math.tan(THREE.MathUtils.degToRad(W.cam.fov) / 2), yc = (boxY() + .85) / 2; /* the middle of the free part, in NDC */
    find: for (const d of [Math.min(r.dist, 4.2), 3.2, 4.6, 6, 7.5]) for (const e of [Math.max(r.elev, .4), .25, .4, .55, .72]) for (const a of azs) for (const aim of [0, 1]) {
      /* every candidate aims the speaker's head into the free part: the shot's own target, or one under the head that puts it at yc */
      const o = { az: wrap(a), dist: d, elev: e }; if (aim) o.target = hs.clone().setY(hs.y - yc * d * tv / Math.cos(e));
      const extra = .15 * Math.abs(wrap(a - r.az)) + .05 * d + (rm && d > 5 ? 1 : 0) + aim * .2, v = score(r, o, hs, hl, fy, S, best.v - extra) + extra;
      if (v < best.v - 1e-6) best = { v, o }; if (best.v < .3) break find;
    }
    return best.v < v0 ? { moved: true, shot: { ...best.o, kind: 'free' } } : null;
  }
  const perf = { score: 0, refine: 0, live: 0 }, timed = (k, f) => (...a) => { const t = performance.now(), v = f(...a); perf[k] = Math.max(perf[k], performance.now() - t); return v; }, score = timed('score', score0), refine = timed('refine', refine0); // worst ms per call (docs/talkcam)
  const gazes = new Map(); // T16: c → who the head looks at (chibi.js anim.gaze = the head's turn off the body, eased)
  const look = (c, t) => { if (c && t) gazes.set(c, t); };
  const unlook = c => { gazes.delete(c); if (c.anim) c.anim.gaze = 0; };
  const turn = (c, a) => { if (!c || a === null || !TURNS.includes(c.anim.loop)) return; if (fast()) c.g.rotation.y = a; else turns.set(c, a); };
  // the speaker faces the listener — "cheated" round towards the camera when it would see less than a three-quarter face (a two
  // or a wide side-on, a room's open side behind them), at most CHEAT off the listener
  const speakerYaw = (S, L, camAz) => { // TALK.cheat / TALK.face (?tune 「စကားပြော」)
    const a = L ? yawTo(S, L) : S.g.rotation.y; if (camAz === null) return a;
    const d = wrap(camAz - a); if (Math.abs(d) <= TALK.face) return a;
    return a + Math.sign(d) * Math.min(TALK.cheat, Math.abs(d) - TALK.face);
  };

  function begin(explicit = true) { end(); sc = { again: null, tries: 0, checkAt: 0, lineMs: 0, explicit, side: null, camAz: null, last: null, prev: null, n: 0, afterCue: false, members: new Map(), started: new Set(), speaker: null, gesture: null }; }
  function cue(k) { if (sc && MOVES.includes(k)) sc.afterCue = true; }
  function line(name, text, o = {}) {
    if (!sc) begin(false);
    open = true; closedAt = null; lineAt = W.time();
    for (const c of sc.members.keys()) c.anim.talking = false;
    if (sc.gesture && sc.gesture.c.anim.one === sc.gesture.name) sc.gesture.c.anim.skip(99); // a tap-through: the last line's gesture goes
    sc.gesture = null;
    slow = false; const story = 'who' in o, me = hero();
    let S, L = null;
    if (story) { S = o.who ? who(o.who) : null; }
    else if (!name) S = null; // a narrator's line: nobody talks
    else { S = name === playerName() ? me : W.talkWith ?? me; L = S === me ? W.talkWith : me; }
    sc.speaker = S && here(S) ? member(S) : null;
    if (!S || o.voice || !here(S)) { sc.again = null; return; } // off screen (or nobody): the camera stays where it is
    if (story) L = (o.to && who(o.to)) || (sc.last && sc.last !== S && here(sc.last) ? sc.last : null) || nearest(S);
    if (L === S) L = null; member(L);
    const addr = story && !!o.to && !!L && L === who(o.to); // T16: a line with `to` — the speaker faces the addressee (the camera moves, not them) and everyone present listens
    const g = group(S, L, addr ? 8 : 4.5); g.forEach(member);
    // the shot
    const same = S === sc.prev && !o.shot && !sc.afterCue && orbit?.talking;
    const kind = o.shot ?? (sc.afterCue ? 'wide' : sc.n === 0 && g.length >= 3 ? 'wide' : 'ots');
    sc.afterCue = false;
    const roam = hud.loose?.() && performance.now() - walkedAt < 1200; if (roam) sc.again = null; // T26 B2, a loose scene: while you walk about the view stays yours; the shots are back with the first line after you have stood still
    if (orbit && !same && !roam) {
      const fy = addr ? yawTo(S, L) : S.g.rotation.y; // (the yaw they will have, not the one they have)
      const hs = head(S), hl = L ? head(L) : hs.clone().add(new THREE.Vector3(Math.sin(S.g.rotation.y) * 1.6, 0, Math.cos(S.g.rotation.y) * 1.6)); // talking to nobody near: as if to someone in front
      let kd = L ? kind : kind === 'ots' ? 'close' : kind, sd = sc.side, blocked0 = false, replaced = false, r, free = null;
      const base = { group: g.filter(c => c !== S && c !== L).map(head), room: room(), side: sd, face: fy,
        others: W.chars.filter(c => c !== S && c !== L && here(c) && dist(c, S) < 16).map(head), t: fast() || +(document.getElementById('fade')?.style.opacity || 0) > .99 ? 0 : orbit.talking ? TALK.glide : .8 }; /* T26 B3: under black the shot is simply there; from the open picture (the first line, after a cue) it glides in slowly; between two speakers the quick .35 s */ slow = base.t > .5;
      /* T16: the shot's candidates in order of preference (the kept side, the other side, a two, …); the first whose camera sees the speaker's face (addressed lines) and
         whose line of sight to the speaker's head is not blocked by a tree / awning / stall (clear()) wins; a wide must also stay within WIDE_CAP m. None clear: the least bad. */
      const seen = x => Math.abs(wrap(x.az - fy)), fg = r => { if (r.kind !== 'ots' || !L) return 0; const q = ots(r, hl, hs); return (q.cov > OTS_COV ? 3 : 0) + (q.ov > 0 ? 3 : 0); },
        ev = r => (clear(r, hs) ? 0 : 10) + (addr && seen(r) > TALK.face ? seen(r) : 0) + (r.kind === 'wide' && r.dist > WIDE_CAP ? 5 : 0) + fg(r);
      if (shots[o.shot]) { /* a fixed shot, kept when its frame holds the speaker (a phone's narrow frame may not): else framed round it, as any other */
        const fix = { ...shots[o.shot], kind: o.shot }, q = refine(orbit.talkShot(hs, hl, 'wide', { ...base, free: fix, dry: true }), hs, L ? hl : null, S, room(), null);
        free = q ? { ...q.shot, target: q.shot.target ?? fix.target, kind: o.shot } : fix; r = orbit.talkShot(hs, hl, 'wide', { ...base, free });
        sc.again = () => { const hs = head(S), q = refine(orbit.talkShot(hs, hs, 'wide', { ...base, free: fix, dry: true }), hs, null, S, room(), null, true); orbit.talkShot(hs, hs, 'wide', { ...base, free: q ? { ...q.shot, target: q.shot.target ?? fix.target, kind: o.shot } : fix }); }; } else {
      const first = orbit.talkShot(hs, hl, kd, { ...base, dry: true }), sA = first.side, nA = sA?.clone().negate();
      const tries = sA ? (kd === 'wide' ? [['wide', nA], ['ots', sA], ['ots', nA], ['two', sA], ['two', nA]] : [[kd, nA], ['two', sA], ['two', nA]]) : [];
      let best = { k: kd, s: sd, v: ev(first) }; const v0 = best.v;
      for (const [k, s2] of tries) { if (best.v === 0) break; const x = orbit.talkShot(hs, hl, k, { ...base, side: s2, dry: true }), v = ev(x); if (v < best.v) best = { k, s: s2, v }; }
      kd = best.k; sd = best.s; blocked0 = !clear(first, hs); replaced = kd !== (L ? kind : kind === 'ots' ? 'close' : kind) || (sd && sA && sd !== sA);
      r = orbit.talkShot(hs, hl, kd, { ...base, side: sd, dry: true });
      { const q = refine(r, hs, L ? hl : null, S, room(), fy); if (q && q.moved) { free = q.shot; r = { ...r, ...free }; } }
      r = orbit.talkShot(hs, hl, kd, { ...base, side: sd, free });
      const k2 = kd, s2 = sd; sc.again = () => { /* T23b: the live frame lost the speaker (people still walking in, a turn): the same kind of shot, framed again from where everyone is now */
        const hs = head(S), hl = L ? head(L) : hs.clone().add(new THREE.Vector3(Math.sin(S.g.rotation.y) * 1.6, 0, Math.cos(S.g.rotation.y) * 1.6)), b = { ...base, group: g.filter(c => c !== S && c !== L).map(head), others: W.chars.filter(c => c !== S && c !== L && here(c) && dist(c, S) < 16).map(head) };
        const r = orbit.talkShot(hs, hl, k2, { ...b, side: s2, dry: true }), q = refine(r, hs, L ? hl : null, S, room(), fy, true); orbit.talkShot(hs, hl, k2, { ...b, side: s2, free: q?.shot ?? null }); }; }
      if (slow && !room() && camAt(r).distanceTo(W.cam.position) > 9) orbit.jump(); // T26 B3: 9 m and more is no glide (it was a whip through the houses): it comes up out of black
      sc.side = r.side; sc.camAz = r.az; if (log.length >= LOG) log.shift(); log.push({ eff: +camAt(r).distanceTo(r.target).toFixed(2), /* where the camera really stands, a wall's pull-in included */ az: r.az, tx: r.target.x, ty: r.target.y, tz: r.target.z, free: !!free, blocked0, blocked: !clear(r, hs), by, replaced, n: sc.n, who: o.who ?? name, to: L?.id ?? null, want: kind, kind: r.kind, pull0: +r.pull0.toFixed(2), pull: +r.pull.toFixed(2), why0: r.why0, fallback: r.fallback, dist: +r.dist.toFixed(2), elev: +r.elev.toFixed(2) });
    }
    // acting: the speaker faces the listener; the rest face the speaker and listen
    if (addr) { turn(S, yawTo(S, L)); look(S, L); } else { turn(S, speakerYaw(S, L, orbit?.talking ? sc.camAz : null)); unlook(S); }
    for (const c of g) if (c !== S) { turn(c, yawTo(c, S)); if (addr) look(c, S); else unlook(c); if (LISTEN.includes(c.anim.loop)) c.anim.chat = 'listen'; }
    S.anim.chat = null;
    if (o.act && !o.act.startsWith('loop:')) sc.started.add(S); // story.js plays it
    else if (!o.act && !fast() && sc.n % 3 === 2 && !S.anim.one) { // one gesture every third line, from a small pool by the line's mood
      const q = /[?？]|လား\s*$|လဲ\s*$/.test(text ?? ''), bang = /[!！]/.test(text ?? ''), sat = !TURNS.includes(S.anim.loop);
      const gn = sat ? 'nod' : q ? 'scratch' : bang ? 'point' : ['mad', 'pout'].includes(o.face) ? 'hips' : 'nod';
      S.anim.play(gn); sc.started.add(S); sc.gesture = { c: S, name: gn };
    }
    if (o.react) for (const c of g) if (c !== S) c.anim.emote(o.react, 1.6);
    sc.prev = S; sc.last = S; sc.n++; sc.tries = 0; sc.checkAt = sc.lineMs = performance.now() + (slow ? 450 : 0);
  }
  function closed() { open = false; closedAt = W.time(); if (sc?.speaker) sc.speaker.anim.talking = false; }
  function end() { // skip-safe: whatever was cut short, everyone back to themselves and the camera back to you
    if (!sc) return;
    for (const [c, m] of sc.members) { c.anim.talking = false; c.anim.chat = m.chat; if (sc.started.has(c) && c.anim.one) c.anim.skip(99); }
    for (const c of [...gazes.keys()]) unlook(c); turns.clear(); sc = null; open = false; closedAt = null;
    orbit?.releaseTalk({ t: fast() ? 0 : .5 });
  }

  let walkedAt = -1e9, slow = false;
  W.tick(() => { if (!hud.loose?.() || !W.steer) return; walkedAt = performance.now(); if (orbit?.talking) { orbit.releaseTalk({ t: .4 }); if (sc) { sc.again = null; sc.prev = null; } } });
  hud.onLine((name, text, o) => o?.closed ? closed() : line(name, text, o));
  W.tick(dt => {
    for (const [c, t] of gazes) { if (!here(c) || !here(t)) { unlook(c); continue; } const k = c.ch, own = k.hips.rotation.y + k.spine.rotation.y + k.head.rotation.y - (c.anim.gazeV || 0); /* what the body's own pose already turns the head by (a pose's headRy, spine / hips twist): the gaze makes up the rest */
      c.anim.gaze = Math.max(-1.1, Math.min(1.1, wrap(yawTo(c, t) - c.g.rotation.y - own))); }
    for (const [c, a] of turns) { const d = wrap(a - c.g.rotation.y); if (Math.abs(d) < .01 || !TURNS.includes(c.anim.loop)) { turns.delete(c); continue; } c.g.rotation.y += d * (1 - Math.exp(-dt * 12)); } // ≈ .25 s
    if (sc?.speaker) sc.speaker.anim.talking = open && (hud.typing() || W.time() - lineAt < FLAP);
    if (sc?.again && sc.speaker && open && orbit?.talking && !fast() && performance.now() - sc.checkAt > 350 && performance.now() - sc.lineMs > (TALK.glide + .3) * 1000 && sc.tries < 8) { /* (wall-clock: the game clock stops while a line is up) */ // T23b: the live frame, every .35 s (a speaker still walking in is followed)
      const t0 = performance.now(); sc.checkAt = t0; const S = sc.speaker, hs = head(S); if (soup && moved(soup, W.cam.position, hs)) { solidsAt = -1; face = null; } /* (the live frame sees what moved in front) */ const F = faceOf(S, hs); F.bodies = bodiesOf(S); F.heads = headsOf(S); /* (people walk while a line is up) */
      const q = faceCost(W.cam.position, hs, F, W.cam), bad = q.centre || q.hid >= 2 || q.px < minPx() || q.fg > FG_MAX;
      perf.live = Math.max(perf.live, performance.now() - t0); if (bad) { sc.tries++; solidsAt = -1; face = null; sc.again(); sc.lineMs = performance.now(); /* next look once the camera has glided there (it was judged mid-glide and re-framed again and again) */ } }
    if (sc && !open && closedAt !== null && W.time() > closedAt + (hud.busy() ? .3 : 0)) { /* T26 B3: a cue that takes no time (a goal, a sound) does not pull the camera out and in again */ // the box has stayed shut a frame: a cue is playing, or the talk is over
      closedAt = null;
      if (sc.explicit) { if (orbit?.talking) orbit.releaseTalk({ t: fast() ? 0 : .5 }); sc.prev = null; } else end();
    }
  });
  return { perf, debug: { soupHit, solidsList, faceCost, faceOf, head, soupOf, bodiesOf, get tries() { return sc?.tries; }, get solidsAt() { return solidsAt; }, set solidsAt(v) { solidsAt = v; } }, begin, end, cue, line, log, get scene() { return sc; }, get open() { return open; } };
}
