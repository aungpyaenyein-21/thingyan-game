// lean.js — T27 P1: merged geometry that takes as little memory as the picture allows. An index is kept where the pieces have one, uv only where the material has a
// map, normals as signed bytes (flat-shaded: the picture takes its normals from the faces, only the shadow's small offset uses these) or 16 bits (smooth), colours as 16 bits
// (bytes show: a road's mauve is off by half a step out of 255 over half the screen). Four of each to a corner, not three: the graphics card wants rows of 4 bytes.
//   weld([{ g, m, color, flip, uvm, sway }], { flat, uv, color, index }) → one BufferGeometry; .userData.from = each piece's first corner and first index entry
import * as THREE from 'three';
const v = new THREE.Vector3(), w = new THREE.Vector2(), n3 = new THREE.Matrix3(), clamp = x => x < -1 ? -1 : x > 1 ? 1 : x;
export const u16 = c => Math.round(Math.min(1, Math.max(0, c)) * 65535);
// T33: how a corner at v (in the world) goes with the wind, four 16-bit numbers (wind.js aSway). s = { up | down | out: metres at full wind (down: cloth, what is under y0 swings), y0, y1: still up to y0, all of it at y1,
//   pow, ph: phase 0…1, ax, az: the wall it grows on, or across the line a cloth hangs from · out: x, z, y1 = r: more the farther from the middle (a palm's crown) }
export function sway(s, v, a, i) {
  let w = 0, ph = s.ph ?? 0; if (s.down) { w = -Math.max(0, s.y0 - v.y) * s.down; ph = (v.x * s.az - v.z * s.ax) * .3; ph -= Math.floor(ph); }
  else { const t = s.out ? Math.hypot(v.x - s.x, v.z - s.z) / s.y1 : (v.y - s.y0) / (s.y1 - s.y0); w = (s.out ?? s.up) * Math.min(1.2, Math.max(0, t)) ** (s.pow ?? 2); }
  a[i] = Math.round(clamp(w / 2) * 32767); a[i + 1] = Math.round(ph * 32767); a[i + 2] = Math.round((s.ax ?? 0) * 32767); a[i + 3] = Math.round((s.az ?? 0) * 32767);
}
export function weld(list, { flat = false, uv = false, color = true, index = true } = {}) {
  let V = 0, I = 0; for (const { g } of list) { V += g.attributes.position.count; I += g.index?.count ?? g.attributes.position.count; }
  const pos = new Float32Array(V * 3), K = flat ? 127 : 32767, nor = new (flat ? Int8Array : Int16Array)(V * 4), col = color ? new Uint16Array(V * 4) : null, tex = uv ? new Float32Array(V * 2) : null, air = list.some(p => p.sway) ? new Int16Array(V * 4) : null, ix = index ? new (V > 65535 ? Uint32Array : Uint16Array)(I) : null, from = [];
  let o = 0, q = 0;
  for (const { g, m, color: c, flip, uvm, sway: s } of list) { const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, C = g.attributes.color, n = P.count; from.push([o, q]); if (m) n3.getNormalMatrix(m);
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i); if (m) v.applyMatrix4(m); const a = (o + i) * 3, b = (o + i) * 4; pos[a] = v.x; pos[a + 1] = v.y; pos[a + 2] = v.z; if (s) sway(s, v, air, b);
      if (N) { v.fromBufferAttribute(N, i); if (m) v.applyNormalMatrix(n3); nor[b] = Math.round(clamp(v.x) * K); nor[b + 1] = Math.round(clamp(v.y) * K); nor[b + 2] = Math.round(clamp(v.z) * K); }
      if (col) { col[b] = u16(C ? C.getX(i) * (c?.r ?? 1) : c.r); col[b + 1] = u16(C ? C.getY(i) * (c?.g ?? 1) : c.g); col[b + 2] = u16(C ? C.getZ(i) * (c?.b ?? 1) : c.b); col[b + 3] = 65535; }
      if (tex && U) { w.fromBufferAttribute(U, i); if (uvm) w.applyMatrix3(uvm); tex[(o + i) * 2] = w.x; tex[(o + i) * 2 + 1] = w.y; } }
    if (ix) { const G = g.index, k = G?.count ?? n; for (let i = 0; i < k; i++) { const j = flip && i % 3 ? i + (i % 3 === 1 ? 1 : -1) : i; ix[q + i] = o + (G ? G.getX(j) : j); } q += k; } // (flip: a mirrored piece, its triangles turned back)
    o += n; }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
  if (col) out.setAttribute('color', new THREE.BufferAttribute(col, 4, true)); if (air) out.setAttribute('aSway', new THREE.BufferAttribute(air, 4, true)); if (tex) out.setAttribute('uv', new THREE.BufferAttribute(tex, 2)); if (ix) out.setIndex(new THREE.BufferAttribute(ix, 1)); out.userData.from = from; return out;
}
// RoundedBoxGeometry comes without an index, though it is made from a box that has one: the same corners again, each once (900 → 216 for a box of ours)
const boxIx = {};
export function rounded(g, segments) {
  const k = segments * 2 + 1, B = boxIx[k] ??= (() => { const b = new THREE.BoxGeometry(1, 1, 1, k, k, k).index.array, first = []; b.forEach((c, i) => { first[c] ??= i; }); return { ix: b, first }; })();
  if (g.index || g.attributes.position.count !== B.ix.length) return g;
  for (const [name, a] of Object.entries(g.attributes)) { const s = a.itemSize, out = new Float32Array(B.first.length * s); B.first.forEach((i, c) => { for (let j = 0; j < s; j++) out[c * s + j] = a.array[i * s + j]; }); g.setAttribute(name, new THREE.BufferAttribute(out, s)); }
  g.setIndex(new THREE.BufferAttribute(B.ix, 1)); return g;
}
