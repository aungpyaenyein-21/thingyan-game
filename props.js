// props.js — the things made in Blender: day 1's (art/props.glb ← art/props_day1.py; the list: docs/PROPS.md) and the ward's own
// (art/town.glb ← art/props_town.py), what the kid can ride (art/play.glb ← art/props_play.py) and the plants (art/plants.glb ← art/props_plants.py), the flats and shop-houses
// (art/flats.glb ← art/props_flats.py, T37). Five files, one table, loaded once before anything is built; if props.glb is missing or broken
// every code-built stand-in stays where it was, and without the others has() just says no (the old core's houses have no stand-ins since T29).
//   has(name)                        is it there?
//   parts(name, opt)                 [{ geo, color, metal }] for whoever builds their own mesh (chibi.js merges them into the body)
//   model(name, opt)                 one that moves: a Group of 1 mesh (vertex colours; + 1 if it has metal in it)
//   hang(parent, name, x, y, z, opt) model() put onto something that moves
//   place(W, name, x, y, z, opt)     a still one: ordinary town meshes in flat colours, so world.js bake() merges it into the town
//   hits(name)                       [{ kind: 'hard' | 'soft', x0, y0, z0, x1, y1, z1 }] the boxes round what a bucket can touch (materials "hit_…" in the file; never drawn)
// a material named "window" is the town's window colour: it glows in the evening
// opt: s scale · sx how much wider still along x (T37: a shop's bay) · tint: '#…' for its "tint…" materials, or { bucket: '#…' } by name · place(), hang(): ry rx rz · place(): near (fades by the lens, W.nearM) · parent · cast · sway (T33: how it goes with the wind, lean.js)
import * as THREE from 'three';
import { weld } from './lean.js?v=2';

// the file keeps 16-bit positions and 8-bit normals: back to floats before anything is moved or merged. two: leaves, cloth, zinc — a
// second skin facing the other way, so nothing needs a double-sided material (that would be one more draw call everywhere)
function plain(src, two) {
  const n = src.attributes.position.count, ix = [...src.index.array], pos = new Float32Array(n * (two ? 6 : 3)), nor = new Float32Array(pos.length), g = new THREE.BufferGeometry();
  for (const [k, out] of [['position', pos], ['normal', nor]]) { const a = src.attributes[k]; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const v = a.getComponent(i, j); out[i * 3 + j] = v; if (two) out[(n + i) * 3 + j] = k === 'normal' ? -v : v; } }
  if (two) for (let i = 0, m = ix.length; i < m; i += 3) ix.push(ix[i] + n, ix[i + 2] + n, ix[i + 1] + n);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); return g.setIndex(ix);
}
// a mesh of hit boxes, one after the other, 12 triangles each
function boxes(o, n, inv, out) {
  const g = plain(o.geometry).applyMatrix4(inv.clone().multiply(o.matrixWorld)), P = g.attributes.position, I = g.index;
  for (let i = 0; i < I.count; i += 36) { const b = new THREE.Box3(), v = new THREE.Vector3(); for (let k = i; k < i + 36; k++) b.expandByPoint(v.fromBufferAttribute(P, I.getX(k))); out.push({ kind: n.slice(4).split('#')[0], x0: b.min.x, y0: b.min.y, z0: b.min.z, x1: b.max.x, y1: b.max.y, z1: b.max.z }); }
}
const table = gl => {
  const out = {}; gl.scene.updateMatrixWorld(true);
  for (const root of gl.scene.children) {
    const inv = root.matrixWorld.clone().invert(), list = out[root.name] = [];
    root.traverse(o => { if (!o.isMesh) return; const n = o.material.name; if (n.startsWith('hit_')) return boxes(o, n, inv, list.hits ??= []);
      list.push({ geo: plain(o.geometry, o.material.side === THREE.DoubleSide).applyMatrix4(inv.clone().multiply(o.matrixWorld)), color: '#' + o.material.color.getHexString(), name: n.split('#')[0], metal: n.startsWith('metal') }); });
  }
  return out;
};
const load = file => import('three/addons/loaders/GLTFLoader.js').then(({ GLTFLoader }) => new GLTFLoader().loadAsync(new URL(file, import.meta.url).href)).then(table);
const [DAY1, TOWN, PLAY, PLANTS, FLATS] = await Promise.all([
  load('art/props.glb?v=1').catch(e => { console.warn('props.glb not loaded; the code-built things stay', e?.message || e); return {}; }),
  load('art/town.glb?v=3').catch(e => { console.warn('town.glb not loaded; the old core stands without its houses', e?.message || e); return {}; }) /* T29: the old core's houses too: without it there is only the ground and what you bump into */,
  load('art/play.glb?v=1').catch(() => ({})) /* T31: without it there is no seesaw and no train */,
  load('art/plants.glb?v=1').catch(() => ({})) /* T30 */,
  load('art/flats.glb?v=1').catch(e => { console.warn('flats.glb not loaded; the flats and the shops stand as plain blocks', e?.message || e); return {}; }) /* T37 */ ]);
const SRC = { ...FLATS, ...PLANTS, ...TOWN, ...PLAY, ...DAY1 };

export const has = n => !!SRC[n];
export const hits = n => SRC[n]?.hits ?? [];
export const parts = (n, { tint } = {}) => (SRC[n] ?? []).map(p => tint && p.name.startsWith('tint') ? { ...p, color: typeof tint === 'string' ? tint : tint[p.name.slice(4)] ?? p.color } : p);

export function place(W, name, x, y, z, { s = 1, sx = 1, rx = 0, ry = 0, rz = 0, near = false, parent, cast, tint, sway } = {}) {
  for (const p of parts(name, { tint })) {
    const m = W.mesh(p.geo, near ? W.nearM(p.color, { flatShading: false }) : p.name === 'window' ? W.M(p.color) : W.M(p.color, { flatShading: false }), x, y, z, { parent, cast });
    m.rotation.set(rx, ry, rz, 'YXZ'); m.scale.set(s * sx, s, s); if (sway) m.userData.sway = sway;
  }
  return has(name);
}

const cache = {}, vcM = new THREE.MeshLambertMaterial({ vertexColors: true }); // one geometry per look, however many carry it
const metalM = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .85, roughness: .24, side: THREE.DoubleSide });
export function model(name, { s = 1, cast = true, tint } = {}) {
  if (!has(name)) return null;
  const g = new THREE.Group(); g.name = name; g.scale.setScalar(s);
  for (const [geo, mat] of cache[name + JSON.stringify(tint ?? 0)] ??= [false, true].map(metal => [parts(name, { tint }).filter(p => p.metal === metal), metal ? metalM : vcM]).filter(([l]) => l.length).map(([l, mat]) => [weld(l.map(p => ({ g: p.geo, color: new THREE.Color(p.color) }))), mat])) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; g.add(m); }
  return g;
}
// model() put straight onto something that moves; false when the file is missing
export function hang(parent, name, x = 0, y = 0, z = 0, { rx = 0, ry = 0, rz = 0, ...o } = {}) {
  const m = model(name, o); if (!m) return false;
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz, 'YXZ'); parent.add(m); return true;
}
// a stable little dice from a place, so choosing here never touches the town's own W.rnd()
export const dice = (...k) => { let h = 2166136261; for (const v of k) h = Math.imul(h ^ Math.round(v * 97), 16777619); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
