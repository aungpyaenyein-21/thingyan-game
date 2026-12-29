// gltfchibi.js (T19) — draw a character from a rigged .glb while ChibiAnimator still does all the moving.
// makeChibi() builds its usual invisible pivot hierarchy (the proxy rig). attachModel() re-lays the proxy to the glb's joint positions and
// segment lengths, hides the proxy meshes, and installs ch.post(): every frame the proxy joints' rotations are copied onto the glTF bones
// relative to each bone's rest pose (docs/plans/T19.md has the maths). Nothing here runs unless opts.model is given.
import * as THREE from 'three';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { attachFace, setFaceRenderer } from './gltfface.js?v=3'; // T20: the expression sheet inside a packed glb (tools/pack-face.cjs)
export { setFaceRenderer }; // world.js / the labs hand over their renderer once (the face bake draws into a render target)

// ?glb=<path>: a same-origin path under art/ (resolved from the site root), loaded once. Any failure -> null -> the procedural hero.
export const GLB_PATH = /^art\/(?!.*\.\.)[\w/.-]+\.glb$/;
export async function loadModel(path) {
  try {
    if (!GLB_PATH.test(path)) throw new Error('only art/…/*.glb paths are accepted');
    const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
    return await new GLTFLoader().loadAsync(new URL(path, import.meta.url).href);
  } catch (e) { console.warn('T19: glb hero not used (' + (e?.message || e) + '); procedural hero'); return null; }
}
const flag = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('glb') : null;

const nm = b => b.name.replace(/^mixamorig:?/, ''); // GLTFLoader strips the colon
// T19b: a .glb the player picked on their own device (licensed models never ship with the site). The bytes live in IndexedDB (thingyan/models/hero);
// localStorage['thingyan.heroGlb'] is the marker. No marker -> IndexedDB is never opened. Every storage call is guarded (private mode, iOS, quota).
export const LOCAL_KEY = 'thingyan.heroGlb', LOCAL_MAX = 20 * 1024 * 1024;
const markerOn = () => { try { return localStorage.getItem(LOCAL_KEY) === '1'; } catch { return false; } };
const idbOpen = v => new Promise((res, rej) => {
  const r = v ? indexedDB.open('thingyan', v) : indexedDB.open('thingyan');
  r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains('models')) r.result.createObjectStore('models'); };
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error || new Error('indexedDB'));
});
const idb = async () => { const db = await idbOpen(); if (db.objectStoreNames.contains('models')) return db; const v = db.version + 1; db.close(); return idbOpen(v); }; /* a db made without the store -> upgrade */
const idbDo = async (mode, fn) => {
  const db = await idb();
  try { return await new Promise((res, rej) => { const t = db.transaction('models', mode), q = fn(t.objectStore('models')); t.oncomplete = () => res(q?.result); t.onerror = t.onabort = () => rej(t.error || new Error('indexedDB')); }); } finally { db.close(); }
};
export async function parseGlb(buf) {
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  return await new Promise((res, rej) => new GLTFLoader().parse(buf, '', res, rej));
}
// size, parses, a SkinnedMesh and a Hips bone -> the glTF; else throws
export async function validateGlb(buf) {
  if (!buf || !buf.byteLength || buf.byteLength > LOCAL_MAX) throw new Error('size');
  const g = await parseGlb(buf); let skinned = false, hips = false;
  g.scene.traverse(o => { if (o.isSkinnedMesh) skinned = true; if (o.isBone && nm(o) === 'Hips') hips = true; });
  if (!skinned || !hips) throw new Error('no skinned mesh / mixamorigHips');
  return g;
}
export async function saveLocalModel(buf) { await idbDo('readwrite', st => st.put(buf, 'hero')); localStorage.setItem(LOCAL_KEY, '1'); }
export async function clearLocalModel() {
  try { localStorage.removeItem(LOCAL_KEY); } catch {}
  if (typeof indexedDB !== 'undefined') try { await idbDo('readwrite', st => st.delete('hero')); } catch (e) { console.warn('T19b: ' + (e?.message || e)); }
}
async function loadLocal() {
  try {
    const buf = await idbDo('readonly', st => st.get('hero'));
    if (!buf) throw new Error('no stored model');
    return await validateGlb(buf);
  } catch (e) { console.warn('T19b: stored model not used (' + (e?.message || e) + '); procedural hero'); try { localStorage.removeItem(LOCAL_KEY); } catch {} return null; }
}
export const LOCAL_ACTIVE = !flag && markerOn();
export const HERO_GLB = flag ? await loadModel(flag) : LOCAL_ACTIVE ? await loadLocal() : null;
export const LOCAL_ON = LOCAL_ACTIVE && !!HERO_GLB;
/* T21: motion/hero-glb.json (the creator's tuning of the glb hero's motion; numbers only). Fetched only when a glb hero is active; any failure or a non-object -> null (no tuning) */
async function fetchTuning() { try { const r = await fetch(new URL('motion/hero-glb.json', import.meta.url)); if (!r.ok) return null; const j = await r.json(); return j && typeof j === 'object' && !Array.isArray(j) ? j : null; } catch { return null; } }
export const HERO_TUNING = HERO_GLB ? await fetchTuning() : null;

const Q = () => new THREE.Quaternion(), V = () => new THREE.Vector3();
const UPV = new THREE.Vector3(0, 1, 0), DOWN = new THREE.Vector3(0, -1, 0), FWD = new THREE.Vector3(0, 0, 1);
const _qa = Q(), _qb = Q(), _qI = new THREE.Quaternion(0, 0, 0, 1), _v = V();

// the bones, parent first: [name, chain key (the per-frame quaternion that drives it; none = rest), [segment from, to] for the A-pose correction, the proxy's rest direction]
const SPEC = [
  ['Root'], ['Hips', 'hips', ['Hips', 'Spine'], UPV],
  ['Spine', 'sp0', ['Spine', 'Spine1'], UPV], ['Spine1', 'sp1', ['Spine1', 'Spine2'], UPV], ['Spine2', 'sp2', ['Spine2', 'Neck'], UPV],
  ['Neck', 'neck', ['Neck', 'Head'], UPV], ['Head', 'head', ['Neck', 'Head'], UPV],
  ...['Left', 'Right'].flatMap((S, i) => [
    [S + 'Shoulder'],
    [S + 'Arm', 'arm' + i, [S + 'Arm', S + 'ForeArm'], DOWN], [S + 'ForeArm', 'fore' + i, [S + 'ForeArm', S + 'Hand'], DOWN], [S + 'Hand', 'hand' + i, [S + 'ForeArm', S + 'Hand'], DOWN],
    [S + 'UpLeg', 'leg' + i, [S + 'UpLeg', S + 'Leg'], DOWN], [S + 'Leg', 'shin' + i, [S + 'Leg', S + 'Foot'], DOWN], [S + 'Foot', 'foot' + i, [S + 'Foot', S + 'ToeBase'], FWD],
    [S + 'ToeBase']])];

export function attachModel(ch, model, o = {}) {
  const src = model.scene || model, root = ch.root, body = ch.body, k = ch.scale;
  root.updateMatrixWorld(true);
  // 1. the proxy's own height (its visible meshes, not the tools), in body units
  const keep = new Set([ch.gun, ch.cane].filter(Boolean)), bb = new THREE.Box3(), mb = new THREE.Box3();
  const inKeep = m => { for (let q = m; q && q !== body; q = q.parent) if (keep.has(q)) return true; return false; };
  body.traverse(m => { if (m.isMesh && !inKeep(m) && m.geometry && !m.userData.lite) { mb.setFromObject(m); bb.union(mb); } });
  const H = bb.max.y / k;
  // 2. hide the proxy's meshes (the pivots stay: the animator and the sockets use them)
  body.traverse(m => { if (m.isMesh && !inKeep(m)) m.visible = false; });
  // 3. the glb: its own skeleton per character, a Lambert material per character (wet tint), facing +x -> +z
  const scene = cloneSkinned(src); let mesh = null;
  scene.traverse(m => { if (m.isSkinnedMesh) mesh = m; });
  const top = new THREE.Box3().setFromObject(scene).max.y, s = (o.glbScale ?? 1) * H / top;
  const old = mesh.material, mat = new THREE.MeshLambertMaterial({ map: old.map, side: old.side, color: 0xffffff });
  mesh.material = mat; mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = false;
  const fix = new THREE.Group(); ch.glbScene = scene; ch.glbMesh = mesh; /* T20: the glb's own frame (the face lab frames the head plane in it) */ fix.rotation.y = -Math.PI / 2; fix.scale.setScalar(s); fix.add(scene); body.add(fix);
  ch.glb = true; ch.glbBones = null; ch.noFace = true;
  ch.tuning = o.tuning === undefined ? HERO_TUNING : o.tuning; /* T21: the motion tuning (null = the animator's own numbers) */
  /* T20: a packed glb carries the creator's sheet; chibi.js calls ch.glbFace(parts, FACE) on every face change. T20b: ch.setThanaka(on) shows / hides the thanaka layer (a no-op without a packed face) */
  ch.thanakaOn = true; ch.setThanaka = on => { ch.thanakaOn = !!on; ch.glbFace?.setThanaka(!!on); };
  if (model.parser?.json?.extras?.thingyanFace) { const h = attachFace(ch, model, mat, o); if (h) ch.glbFace = h; }
  ch.torso = ch.skirtMesh = ch.tail = null; ch.hairVol = [];
  ch.wetMats = [{ color: mat.color, specular: new THREE.Color(), userData: { base: mat.color.clone() } }]; // the wet loop darkens this
  // 4. rest capture, in root space (= body units: the root has no rotation yet and body is the identity)
  root.updateMatrixWorld(true);
  const bones = {}; scene.traverse(b => { if (b.isBone) bones[nm(b)] = b; });
  for (const [n] of SPEC) if (!bones[n]) throw new Error('T19: missing bone ' + n);
  { const h = root.worldToLocal(bones.Hips.getWorldPosition(V())); fix.position.set(-h.x, 0, -h.z); root.updateMatrixWorld(true); } // centre the glb's hips on the proxy's axis
  const P = {}, R = {}, rootQ = root.getWorldQuaternion(Q()).invert();
  for (const n in bones) { P[n] = root.worldToLocal(bones[n].getWorldPosition(V())); R[n] = rootQ.clone().multiply(bones[n].getWorldQuaternion(_qa)); }
  ch.glbBones = bones; ch.soleY = (P.LeftFoot.y + P.RightFoot.y) / 2; // (ankle height above the sole, body units)
  const len = (a, b) => P[a].distanceTo(P[b]);
  // seated (thigh level, shin upright, body dropped p.y * legK): where the sole ends up for the proxy kid, so the glb's longer leg can be raised to the same floor
  const seatSole = (hipY, up, lo, ankle, legK) => hipY - .2 * legK - up * Math.cos(1.45) - lo - ankle;
  const sole0 = seatSole(ch.hips.position.y, -ch.legs[0].knee.position.y, -ch.legs[0].foot.position.y, .075, ch.legK);
  // 5. proxy pivots at the glb's joints and lengths
  const skull = P.Head.y + (H - P.Head.y) / 2; // the skull centre: talk shots / head.getWorldPosition frame the face
  ch.hips.position.set(0, P.Hips.y, 0);
  ch.spine.position.set(0, P.Spine.y - P.Hips.y, 0);
  ch.neck.position.set(0, P.Neck.y - P.Spine.y, 0);
  ch.head.position.set(0, skull - P.Neck.y, 0);
  ch.armUp = (len('LeftArm', 'LeftForeArm') + len('RightArm', 'RightForeArm')) / 2; ch.armLo = (len('LeftForeArm', 'LeftHand') + len('RightForeArm', 'RightHand')) / 2;
  ['Left', 'Right'].forEach((S, i) => {
    const a = ch.arms[i], l = ch.legs[i];
    a.sh.position.copy(P[S + 'Arm']).sub(P.Spine); a.sh.position.z = 0; a.elbow.position.set(0, -ch.armUp, 0); a.hand.position.set(0, -ch.armLo, 0);
    l.hip.position.copy(P[S + 'UpLeg']).sub(P.Hips); l.hip.position.z = 0; l.knee.position.set(0, -len(S + 'UpLeg', S + 'Leg'), 0); l.foot.position.set(0, -len(S + 'Leg', S + 'Foot'), 0);
  });
  const tk = (P.Neck.y - P.Hips.y) / .36; // torso size vs the chibi's (.36 hips to neck): re-seat the carry points
  ch.sockets.chest.position.multiplyScalar(tk); ch.sockets.back.position.multiplyScalar(tk);
  ch.sockets.head.position.y = H - skull + .06;
  // the animator's ground speed, hop and sit drop scale with legK (a kid is .8): the glb's legs are longer, so its legK follows them and the stance foot stays planted (o.keepLegK keeps the proxy's)
  if (!o.keepLegK) ch.legK = (P.Hips.y - (P.LeftFoot.y + P.RightFoot.y) / 2) / .39;
  const raise = sole0 - seatSole(P.Hips.y, len('LeftUpLeg', 'LeftLeg'), len('LeftLeg', 'LeftFoot'), (P.LeftFoot.y + P.RightFoot.y) / 2, ch.legK);
  // 5b. T21: where the left hand holds the bucket's handle. The proxy's hand pivot is the wrist; the glb has a real hand below it, so the handle goes through
  //     the curl of the fingers (the hand's own vertices, in the proxy hand's frame: -y runs along the forearm) and its bar turns to run front-back through the fist.
  {
    const bi = mesh.skeleton.bones.indexOf(bones.LeftHand), g = mesh.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, pos = g.attributes.position;
    const C = Q().setFromUnitVectors(V().copy(P.LeftHand).sub(P.LeftForeArm).normalize(), DOWN), lo = V().setScalar(1e9), hi = V().setScalar(-1e9), v = V();
    let n = 0;
    for (let i = 0; i < pos.count && bi >= 0; i++) {
      let w = 0; for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === bi) w += sw.getComponent(i, k);
      if (w > .6) { root.worldToLocal(mesh.localToWorld(v.fromBufferAttribute(pos, i))).sub(P.LeftHand).applyQuaternion(C); lo.min(v); hi.max(v); n++; }
    }
    if (n > 8) {
      ch.grip = V().set((lo.x + hi.x) / 2, lo.y * .68, (lo.z + hi.z) / 2); /* 68 % of the way down the hand, in the middle of the fist */
      const handle = ch.bucket?.children.find(m => m.name === 'pail' || m.geometry?.type === 'TorusGeometry'); if (handle) handle.rotation.y = Math.PI / 2;
      if (ch.bucket) ch.bucket.userData.pour = true; /* its water leaves the mouth as it tips (chibi.js bucketPour) */
      /* the glb's hand hangs lower than the chibi's: the bucket (.36 from the top of its handle to its base) is sized to clear the ground under the hanging hand, walk bob included */
      const hang = P.LeftArm.y - (ch.armUp + ch.armLo) + ch.grip.y; if (ch.bucket) ch.bucket.scale.setScalar(Math.min(1, Math.max(.5, (hang - .085) / .36)));
    }
  }
  // 6. K = C * R per driven bone: the glb's rest orientation straightened to the proxy's rest pose (the A-pose correction is C)
  const ent = SPEC.map(([n, key, seg, want]) => {
    const e = { n, bone: bones[n], key, par: -1, K: Q(), rest: bones[n].quaternion.clone(), W: Q() };
    if (key) { _v.copy(P[seg[1]]).sub(P[seg[0]]).normalize(); _qa.setFromUnitVectors(_v, want); e.K.multiplyQuaternions(_qa, R[n]); }
    return e;
  });
  const idx = {}; ent.forEach((e, i) => { idx[e.n] = i; const p = e.bone.parent; e.par = p && p.isBone ? (idx[nm(p)] ?? -1) : -1; });
  ent[0].W.copy(R.Root); // Root never moves
  // 7. the per-frame hook, run at the end of ChibiAnimator._apply
  const c = { hips: Q(), Sq: Q(), sp0: Q(), sp1: Q(), sp2: Q(), neck: Q(), head: Q() };
  const D = {}; ['arm', 'fore', 'hand', 'leg', 'shin', 'foot'].forEach(n => D[n] = [Q(), Q()]);
  const SF = o.spineFrac ?? [1, 1], seatK = q => { const t = Math.min(1, Math.max(0, (q - .55) / .55)); return t * t * (3 - 2 * t); };
  const frac = (q, w) => _qb.copy(_qI).slerp(q, w);
  ch.post = () => {
    if (!body.visible) return; // culled by world.js: the pose is not needed
    body.position.y += raise * (1 - (ch.groundK || 0)) * seatK(Math.min(-ch.legs[0].hip.rotation.x, -ch.legs[1].hip.rotation.x)); // seated: the glb's feet on the same floor as the proxy kid's
    const { hips, spine, neck, head } = ch, Hq = c.hips.copy(hips.quaternion), Sq = c.Sq.multiplyQuaternions(Hq, spine.quaternion);
    c.sp0.multiplyQuaternions(Hq, frac(spine.quaternion, SF[0]));
    c.sp1.multiplyQuaternions(Hq, frac(spine.quaternion, SF[1]));
    c.sp2.copy(Sq);
    c.neck.multiplyQuaternions(Sq, neck.quaternion).multiply(frac(head.quaternion, .35));
    c.head.multiplyQuaternions(Sq, neck.quaternion).multiply(head.quaternion);
    for (let i = 0; i < 2; i++) {
      const a = ch.arms[i], l = ch.legs[i];
      D.arm[i].multiplyQuaternions(Sq, a.sh.quaternion); D.fore[i].multiplyQuaternions(D.arm[i], a.elbow.quaternion); D.hand[i].multiplyQuaternions(D.fore[i], a.hand.quaternion);
      D.leg[i].multiplyQuaternions(Hq, l.hip.quaternion); D.shin[i].multiplyQuaternions(D.leg[i], l.knee.quaternion); D.foot[i].multiplyQuaternions(D.shin[i], l.foot.quaternion);
    }
    for (let i = 1; i < ent.length; i++) {
      const e = ent[i], pw = ent[e.par].W, key = e.key;
      if (!key) { e.bone.quaternion.copy(e.rest); e.W.multiplyQuaternions(pw, e.rest); continue; }
      const chain = c[key] ?? D[key.slice(0, -1)][+key.slice(-1)];
      e.W.multiplyQuaternions(chain, e.K); e.bone.quaternion.copy(pw).invert().multiply(e.W);
    }
  };
  ch.post();
  return ch;
}
