// gltfface.js (T20) — the glb hero's face from the creator's 12-cell expression sheet, driven by the existing face system (docs/plans/T20.md).
// The sheet + landmark JSON ride inside a packed .glb (tools/pack-face.cjs): root extras.thingyanFace + one extra, unreferenced image.
// A GPU pass draws the face triangles into a 1024² render target AT THEIR UV POSITIONS; the fragment shader looks the sheet up at each vertex's
// T20b: the base model has a BLANK face (no eyes/brows/mouth/thanaka): the sheet's nose is masked out (the model's own nose stays), the thanaka leaves are
// their own layer (a second render target baked once, shown by a uniform: setThanaka(on)), the features layer has no leaves of its own, and the skin gain is per zone.
// bind-pose FRONT-PROJECTED position (head plane a = -z, b = y) through a per-cell similarity transform, mixes the upper zone (brows + eyes), the
// mouth zone and the extras (sweat / tears / drops, cut by a colour key), and tints the ears for `redEar`. The hero's material shows
// mix(baseMap, faceRT, faceRT.a) (premultiplied), so the 2048² base map is untouched. Nothing here runs unless the glb carries the sheet.
import * as THREE from 'three';

let RENDERER = null;
export const setFaceRenderer = r => { RENDERER = r; };
export const FACE_RT = 1024;
const skinQ = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('skin') : null; /* ?skin=patch: the T20 style patch (gain + feather) instead of the keyed features */

// ---- the face parts -> sheet cells (tables from docs/plans/T20.md) ----
export const CELL_OF = { ok: 1, joy: 2, shock: 3, worry: 4, lie: 5, mad: 6, pout: 7, sly: 8, sad: 9, wet: 10, cry: 11 };
export const CELL_MOUTH = { 1: 'smile', 2: 'wide', 3: 'o', 4: 'wobble', 5: 'line', 6: 'grit', 7: 'pout', 8: 'smile', 9: 'line', 10: 'open', 11: 'wobble', 12: 'smile' };
const MOUTH_CELL = { smile: 1, wide: 2, o: 3, wobble: 4, line: 5, grit: 6, pout: 7, open: 10 };
export function upperCell(eyes, brows, extra, mouth) {
  switch (eyes) {
    case 'normal': return 1; case 'happy': return 2; case 'wide': return 3;
    case 'half': return brows === 'in' ? 7 : 9; /* out -> 9 (a named worry keeps its own 4); 0 / up / one -> 9 */
    case 'side': return brows === 'one' ? 8 : 5;
    case 'glare': return 6;
    case '><': return extra === 'tear' || mouth === 'wobble' ? 11 : 10;
    default: return 12; /* blink, squint, none */
  }
}
const FAMILY = { ok: 'smile', joy: 'smile', sly: 'smile', wet: 'wet', cry: 'cry' }; /* every other named face: 'o' (reads as talking without turning the face happy) */
// the talk flap's mouth by the current face's mood family (the designer's table): smile family open -> cell 2 / o -> cell 3; the rest -> cell 3; wet -> 10; cry -> 11
export const flapCell = (mouth, fam) => fam === 'wet' ? 10 : fam === 'cry' ? 11 : fam === 'smile' && mouth === 'open' ? 2 : 3;
const eq = (a, b) => a == b || (a === 0 && b === '0'); /* brows 0 vs '0' */
// fp = { eyes, brows, mouth, extra, flap } -> { U, M, E, ear, name }
export function resolveFace(fp, FACE) {
  let best = null, bs = -1, whole = null;
  for (const k in FACE) {
    const f = FACE[k], s = (eq(f.eyes, fp.eyes) ? 2 : 0) + (!fp.flap && f.mouth === fp.mouth ? 2 : 0) + (eq(f.brows, fp.brows) ? 4 : 0) + ((f.extra || null) === (fp.extra || null) ? 4 : 0);
    if (s > bs) { bs = s; best = k; } if (s === 12 && !whole) whole = k;
  }
  if (bs < 8) best = null; /* brows + extra must agree for a name to give hints */
  let U, M, name = null;
  if (whole && !fp.flap && CELL_OF[whole]) { U = M = CELL_OF[whole]; name = whole; }
  else {
    const B = best && FACE[best], cb = best && CELL_OF[best];
    U = B && eq(B.eyes, fp.eyes) && cb ? cb : upperCell(fp.eyes, fp.brows, fp.extra, fp.mouth);
    if (fp.flap) M = flapCell(fp.mouth, best ? FAMILY[best] || 'o' : fp.eyes === '><' ? (fp.extra === 'tear' ? 'cry' : 'wet') : 'smile');
    else { const hint = B && B.mouth === fp.mouth && cb ? cb : U; M = CELL_MOUTH[hint] === fp.mouth ? hint : fp.mouth === 'wobble' && U === 11 ? 11 : fp.mouth === 'line' && U === 9 ? 9 : MOUTH_CELL[fp.mouth] || 1; }
    name = best;
  }
  let E = 0; /* the cell the sheet's drops / sweat / tears are cut from */
  if (name === 'wet') E = 10; else if (fp.extra === 'sweat') E = U === 3 || U === 4 ? U : 3; else if (fp.extra === 'tear') E = 11;
  return { U, M, E, ear: fp.extra === 'redEar', name };
}

// ---- zones in the head plane (units of the model: the head is .39 tall; eyes y .746, brows .796, nose tip .693, mouth .668) ----
export const Z = { up: { c: [0, .757], h: [.106, .072], f: .05 }, mo: { c: [0, .66], r: [.074, .04], f: .35 }, ex: { b0: .6, b1: .92, a: .14, f: .012 }, ear: { a0: .12, a1: .15, b0: .63, b1: .8, f: .012 } };

const VERT = `attribute vec2 aPlane; attribute float aKind; varying vec2 vPlane; varying vec2 vUv2; varying float vKind;
void main() { vUv2 = uv; vPlane = aPlane; vKind = aKind; gl_Position = vec4(uv * 2. - 1., 0., 1.); }`;
const FRAG = `precision highp float;
uniform sampler2D uBase, uSheet; uniform vec2 uSz; uniform mat3 uInvU, uInvM, uInvE; uniform vec3 uGainU, uGainM, uEarTint; uniform float uOnU, uOnM, uOnE, uEarOn;
uniform float uUpF, uMoF; uniform vec4 uUp; uniform vec4 uMo; uniform vec4 uEx; uniform vec4 uEar; uniform vec4 uNose; uniform vec2 uDy; uniform vec3 uSkU, uSkM; uniform float uKey; uniform vec2 uChin; uniform vec4 uLbU[2], uLbM[2];
varying vec2 vPlane; varying vec2 vUv2; varying float vKind;
vec3 srgb(vec3 c) { return pow(max(c, vec3(0.)), vec3(1. / 2.2)); }
float lk(vec3 c) { vec3 s = srgb(c); return smoothstep(.60, .68, s.g) * smoothstep(.76, .82, s.r) * smoothstep(.17, .23, s.r - s.b) * (1. - smoothstep(.55, .62, s.b)); }
float lr(vec3 c) { vec3 s = srgb(c); return smoothstep(.585, .625, s.g) * smoothstep(.70, .78, s.r) * smoothstep(.12, .19, s.r - s.b) * (1. - smoothstep(.58, .66, s.b)); } /* permissive: the faded / outlined edges of a sheet leaf; used only inside that leaf's own box */
float hk(vec3 c) { vec3 s = srgb(c); return (1. - smoothstep(.16, .24, (s.r + s.g + s.b) / 3.)) * (1. - smoothstep(.04, .08, s.r - s.b)); } /* the sheet's black hair (neutral, dark): the model's own fringe is in front, never pasted; the brows / pupils are brown */
float inb(vec2 p, vec4 b) { vec2 d = max(vec2(b.x - p.x, b.y - p.y), vec2(p.x - b.z, p.y - b.w)); return 1. - smoothstep(0., 7., max(d.x, d.y)); }
vec3 tx(vec2 uv) { return texture2D(uSheet, clamp(uv, vec2(.003), vec2(.997))).rgb; }
vec4 sh(mat3 inv, vec2 pl, vec4 b0, vec4 b1) { vec2 uv = (inv * vec3(pl, 1.)).xy / uSz, px = uv * uSz; vec3 c = tx(uv); float k = max(lk(c), hk(c)), bx = max(inb(px, b0), inb(px, b1));
  for (int i = 0; i < 4; i++) { float t = float(i) * 1.5708; vec2 o = vec2(cos(t), sin(t)) / uSz; k = max(k, max(max(lk(tx(uv + o * 2.5)), hk(tx(uv + o * 3.5))), bx * lr(tx(uv + o * 3.)))); }
  return vec4(c, max(k, bx * lr(c))); }
float fk(vec3 c, vec2 uv, vec3 sk, float lb) { vec3 bl = srgb(texture2D(uSheet, clamp(uv, vec2(.003), vec2(.997)), 4.).rgb); float lb2 = lb * (1. - smoothstep(.15, .30, length(bl - sk))); /* a big dark / light blob (iris, eye white) is not skin: the blur only helps where it still is */ return smoothstep(.12, .22, length(srgb(c) - mix(sk, bl, lb2))); } /* lb: how much of the local skin is the blurred sheet (smooth shading around the eyes is not a feature); the mouth uses the cell's median skin (its features are big) */ /* 1 where the sheet pixel is not the cell's skin: a feature (ink, white, lip, drop) */
float box(vec2 p, vec2 c, vec2 h, float f) { vec2 d = abs(p - c) - h; float o = length(max(d, 0.)) + min(max(d.x, d.y), 0.); return 1. - smoothstep(-f * .45, f * .55, o); }
float ell(vec2 p, vec2 c, vec2 r, float f) { float d = length((p - c) / r); return 1. - smoothstep(1. - f, 1., d); }
void main() {
  vec3 col = vec3(0.); float a = 0.;
  vec3 base = texture2D(uBase, vUv2).rgb;
  if (vKind < .5) {
    float nm = 1. - ell(vPlane, uNose.xy, uNose.zw, .4); /* the model's own nose stays: neither zone paints over it */
    vec4 U = sh(uInvU, vPlane - vec2(0., uDy.x), uLbU[0], uLbU[1]), M = sh(uInvM, vPlane - vec2(0., uDy.y), uLbM[0], uLbM[1]);
    float hair = smoothstep(.34, .44, dot(srgb(base), vec3(.33))); /* the model's fringe stays in front: nothing is pasted over a hair-dark texel */
    float cl = smoothstep(uChin.x, uChin.x + uChin.y, vPlane.y); /* nothing below the chin (the sheet is white there) */
    float mu = box(vPlane, uUp.xy + vec2(0., uDy.x), uUp.zw, uUpF) * uOnU * nm * (1. - U.w) * hair * mix(1., fk(U.rgb, (uInvU * vec3(vPlane - vec2(0., uDy.x), 1.)).xy / uSz, uSkU, .85), uKey), mm = ell(vPlane, uMo.xy + vec2(0., uDy.y), uMo.zw, uMoF) * uOnM * nm * (1. - M.w) * cl * mix(1., fk(M.rgb, (uInvM * vec3(vPlane - vec2(0., uDy.y), 1.)).xy / uSz, uSkM, 0.), uKey); /* (1 - leaf key): the sheet's own thanaka is not pasted, it is its own layer; uKey 1: only the features, the sheet's skin is never pasted */
    col = U.rgb * uGainU * mu; a = mu;
    col = M.rgb * uGainM * mm + col * (1. - mm); a = mm + a * (1. - mm);
    vec3 X = tx((uInvE * vec3(vPlane, 1.)).xy / uSz), s = srgb(X);
    float key = smoothstep(.08, .2, s.b - s.r) * smoothstep(.45, .6, (s.r + s.g + s.b) / 3.) * box(vPlane, vec2(0., (uEx.x + uEx.y) * .5), vec2(uEx.z, (uEx.y - uEx.x) * .5), uEx.w) * uOnE;
    col = X * key + col * (1. - key); a = key + a * (1. - key);
  } else {
    vec3 s = srgb(base);
    float skin = smoothstep(.06, .14, s.r - s.g) * smoothstep(.3, .45, (s.r + s.g + s.b) / 3.);
    float m = smoothstep(uEar.x, uEar.y, abs(vPlane.x)) * box(vPlane, vec2(1., (uEar.z + uEar.w) * .5), vec2(10., (uEar.w - uEar.z) * .5), .012) * skin * uEarOn;
    col = base * uEarTint * m; a = m; if (m < .002) discard; /* nothing to tint: leave the texel (a neighbouring face triangle's) alone */
  }
  gl_FragColor = vec4(col, a);
}`;
// the thanaka layer: the leaves keyed out of ONE sheet cell (colour key lk) at the face triangles' UV positions; baked once per glb, shown or hidden by a uniform
const FRAG_T = `precision highp float;
uniform sampler2D uSheet; uniform vec2 uSz; uniform mat3 uInv; uniform vec3 uGain; uniform vec4 uLb[2]; varying vec2 vPlane; varying float vKind;
float inb(vec2 p, vec4 b) { vec2 d = max(vec2(b.x - p.x, b.y - p.y), vec2(p.x - b.z, p.y - b.w)); return 1. - smoothstep(0., 7., max(d.x, d.y)); }
vec3 srgb(vec3 c) { return pow(max(c, vec3(0.)), vec3(1. / 2.2)); }
float lk(vec3 c) { vec3 s = srgb(c); return smoothstep(.60, .68, s.g) * smoothstep(.76, .82, s.r) * smoothstep(.17, .23, s.r - s.b) * (1. - smoothstep(.55, .62, s.b)); }
void main() {
  if (vKind > .5) discard; /* an ear triangle must not overwrite the cheek texels it may share or touch in UV space */
  vec2 pl = vec2(abs(vPlane.x), vPlane.y); /* BOTH cheeks are the sheet's clean RIGHT leaf (mirrored about the face's centre line): the sheet's left leaf is drawn half in shade and keys badly */
  vec2 uv = clamp((uInv * vec3(pl, 1.)).xy / uSz, vec2(.003), vec2(.997)); vec3 c = texture2D(uSheet, uv).rgb;
  float k = lk(c) * inb(uv * uSz, uLb[1]); /* only inside the leaf's own box: the key also finds eyelid rims and teeth */
  if (k < .004) discard; /* the RT is cleared once: a triangle with no leaf under it must not wipe a leaf written by its neighbour */
  gl_FragColor = vec4(c * uGain * k, k);
}`;

const lbox = c => [0, 1].map(i => { const b = c.leafBox?.[i]; return new THREE.Vector4(...(b || [-9, -9, -9, -9])); }); /* a cell's two leaf boxes (sheet px) for the shader */
const inv3 = M => { /* sheet px -> plane is [M0 M1 M2; M3 M4 M5]; the shader wants plane -> sheet px as a mat3 */
  const [a, b, c, d, e, f] = M, det = a * e - b * d, m = new THREE.Matrix3();
  m.set(e / det, -b / det, (b * f - c * e) / det, -d / det, a / det, (c * d - a * f) / det, 0, 0, 1); return m;
};

// per glb (shared by every character built from it): the sheet texture, the baked triangle set in UV space, the head plane coordinates
const SHARED = new WeakMap();
async function sharedFor(model, data) {
  if (SHARED.has(model)) return SHARED.get(model);
  const p = (async () => {
    const parser = model.parser;
    const buf = await parser.getDependency('bufferView', data.bufferView), blob = new Blob([buf], { type: 'image/jpeg' });
    let bmp; try { bmp = await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); }
    catch { bmp = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(blob); }); }
    const sheet = new THREE.Texture(bmp); sheet.colorSpace = THREE.SRGBColorSpace; sheet.flipY = false; sheet.generateMipmaps = true; sheet.minFilter = THREE.LinearMipmapLinearFilter; sheet.magFilter = THREE.LinearFilter; sheet.anisotropy = 4; sheet.needsUpdate = true;
    let mesh; model.scene.traverse(o => { if (o.isSkinnedMesh) mesh = o; }); model.scene.updateMatrixWorld(true); mesh.skeleton.update();
    const geo = mesh.geometry, pos = geo.attributes.position, uv = geo.attributes.uv, idx = geo.index.array, sj = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, N = pos.count;
    const head = new Set(mesh.skeleton.bones.map((b, i) => /Head$/.test(b.name) ? i : -1).filter(i => i >= 0)), PA = new Float32Array(N), PB = new Float32Array(N), PX = new Float32Array(N), PZ = new Float32Array(N), hw = new Float32Array(N), v = new THREE.Vector3();
    for (let i = 0; i < N; i++) { mesh.getVertexPosition(i, v); v.applyMatrix4(mesh.matrixWorld); PA[i] = -v.z; PB[i] = v.y; PX[i] = v.x; let w = 0; for (let k = 0; k < 4; k++) if (head.has(sj.getComponent(i, k))) w += sw.getComponent(i, k); hw[i] = w; }
    const T = FACE_RT, pu = [], pa = [], pk = []; let faceTris = 0, earTris = 0;
    for (let t = 0; t < idx.length; t += 3) {
      const i0 = idx[t], i1 = idx[t + 1], i2 = idx[t + 2]; if (hw[i0] < .5 || hw[i1] < .5 || hw[i2] < .5) continue;
      const ca = (PA[i0] + PA[i1] + PA[i2]) / 3, cb = (PB[i0] + PB[i1] + PB[i2]) / 3, cx = (PX[i0] + PX[i1] + PX[i2]) / 3;
      /* the front normal's x from the positions (|n.x| of the plane cross product: sign-free, double-sided mesh) */
      const ux = PX[i1] - PX[i0], ub = PB[i1] - PB[i0], ua = PA[i1] - PA[i0], vx = PX[i2] - PX[i0], vb = PB[i2] - PB[i0], va = PA[i2] - PA[i0];
      const nx = ub * va - ua * vb /* the x component of (u x v) with axes (x, a, b): a*b terms */, nl = Math.hypot(nx, ux * vb - ub * vx, ua * vx - ux * va) || 1;
      let kind = -1;
      if (Math.abs(ca) >= Z.ear.a0 + .02 && cb > Z.ear.b0 && cb < Z.ear.b1) kind = 1;
      else if (Math.abs(ca) < Z.ex.a && cb > Z.ex.b0 && cb < Z.ex.b1 && cx > .03 && Math.abs(nx) / nl > .12) kind = 0;
      if (kind < 0) continue; kind ? earTris++ : faceTris++;
      const U = [i0, i1, i2].map(i => [uv.getX(i), uv.getY(i)]), cu = [(U[0][0] + U[1][0] + U[2][0]) / 3, (U[0][1] + U[1][1] + U[2][1]) / 3];
      const den = (U[1][1] - U[2][1]) * (U[0][0] - U[2][0]) + (U[2][0] - U[1][0]) * (U[0][1] - U[2][1]); if (Math.abs(den) < 1e-12) continue;
      for (let k = 0; k < 3; k++) { /* conservative expansion by 1.5 texels: positions pushed out from the centroid, the plane coordinates re-evaluated by the triangle's own affine map */
        let dx = U[k][0] - cu[0], dy = U[k][1] - cu[1]; const l = Math.hypot(dx, dy) || 1, e = 1.5 / T, qx = U[k][0] + dx / l * e, qy = U[k][1] + dy / l * e;
        const l0 = ((U[1][1] - U[2][1]) * (qx - U[2][0]) + (U[2][0] - U[1][0]) * (qy - U[2][1])) / den, l1 = ((U[2][1] - U[0][1]) * (qx - U[2][0]) + (U[0][0] - U[2][0]) * (qy - U[2][1])) / den, l2 = 1 - l0 - l1;
        pu.push(qx, qy, 0); pa.push(l0 * PA[i0] + l1 * PA[i1] + l2 * PA[i2], l0 * PB[i0] + l1 * PB[i1] + l2 * PB[i2]); pk.push(kind);
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pu, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(pu.filter((_, i) => i % 3 < 2), 2));
    g.setAttribute('aPlane', new THREE.Float32BufferAttribute(pa, 2)); g.setAttribute('aKind', new THREE.Float32BufferAttribute(pk, 1));
    const thRT = new THREE.WebGLRenderTarget(FACE_RT, FACE_RT, { colorSpace: THREE.SRGBColorSpace, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, anisotropy: 4 });
    return { sheet, geo: g, base: mesh.material.map, tris: faceTris + earTris, faceTris, earTris, data, thRT, thBaked: false };
  })();
  SHARED.set(model, p); return p;
}

// attachFace(ch, model, mat, o) -> the hook for ch.glbFace: hook(fp, FACE) redraws the face rect when the cells change; returns true once drawn (false until the sheet is ready / no renderer yet)
export function attachFace(ch, model, mat, o = {}) {
  const data = model.parser?.json?.extras?.thingyanFace; if (!data || !data.cells || data.cells.length < 12) return null;
  const rt = new THREE.WebGLRenderTarget(FACE_RT, FACE_RT, { colorSpace: THREE.SRGBColorSpace, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, anisotropy: 4 });
  const thU = { value: o.thanaka === false ? 0 : 1 }, thT = { value: new THREE.DataTexture(new Uint8Array(4), 1, 1) }; thT.value.needsUpdate = true; /* the thanaka layer (a shared render target, set once the sheet is ready) and its on / off */
  mat.onBeforeCompile = sh => {
    sh.uniforms.faceMap = { value: rt.texture }; sh.uniforms.thanakaMap = thT; sh.uniforms.uThanaka = thU;
    sh.fragmentShader = 'uniform sampler2D faceMap; uniform sampler2D thanakaMap; uniform float uThanaka;\n' + sh.fragmentShader.replace('#include <map_fragment>',
      `#ifdef USE_MAP
        vec4 sampledDiffuseColor = texture2D( map, vMapUv ); vec4 fm = texture2D( faceMap, vMapUv ), tm = texture2D( thanakaMap, vMapUv );
        sampledDiffuseColor.rgb = sampledDiffuseColor.rgb * ( 1. - tm.a * uThanaka ) + tm.rgb * uThanaka;
        sampledDiffuseColor.rgb = sampledDiffuseColor.rgb * ( 1. - fm.a ) + fm.rgb; diffuseColor *= sampledDiffuseColor;
      #endif`);
  };
  mat.customProgramCacheKey = () => 'thingyan-face'; mat.needsUpdate = true;
  const st = { rt, ready: false, shared: null, mat: null, mesh: null, scene: null, cam: null, last: '', cleared: false, thanaka: thU.value > .5, draws: 0, lastMs: 0, cells: null, uni: null };
  const cells = data.cells, cellOf = n => cells[n - 1];
  sharedFor(model, data).then(S => {
    st.shared = S; const U = {
      uBase: { value: S.base }, uSheet: { value: S.sheet }, uSz: { value: new THREE.Vector2(...data.size) },
      uInvU: { value: new THREE.Matrix3() }, uInvM: { value: new THREE.Matrix3() }, uInvE: { value: new THREE.Matrix3() },
      uGainU: { value: new THREE.Vector3(1, 1, 1) }, uGainM: { value: new THREE.Vector3(1, 1, 1) }, uEarTint: { value: new THREE.Vector3(...(data.earTint || [1.2, .8, .9])) },
      uOnU: { value: 1 }, uOnM: { value: 1 }, uOnE: { value: 0 }, uEarOn: { value: 0 },
      uUpF: { value: Z.up.f * ((o.skinMode ?? data.ref?.skin ?? skinQ) === 'patch' ? 1.7 : 1) }, uMoF: { value: Z.mo.f }, uUp: { value: new THREE.Vector4(Z.up.c[0], Z.up.c[1], Z.up.h[0], Z.up.h[1]) }, uMo: { value: new THREE.Vector4(Z.mo.c[0], Z.mo.c[1], Z.mo.r[0], Z.mo.r[1]) },
      uLbU: { value: lbox({}) }, uLbM: { value: lbox({}) }, uSkU: { value: new THREE.Vector3(.8, .55, .4) }, uSkM: { value: new THREE.Vector3(.8, .55, .4) }, uKey: { value: (o.skinMode ?? data.ref?.skin ?? skinQ) === 'patch' ? 0 : 1 }, uChin: { value: new THREE.Vector2((data.render?.chinB ?? .6055) + .004, .014) },
      uNose: { value: new THREE.Vector4(...(data.nose ? [...data.nose.c, ...data.nose.r] : [0, .705, .03, .03])) }, uDy: { value: new THREE.Vector2(data.ref?.upDy || 0, data.ref?.moDy || 0) },
      uEx: { value: new THREE.Vector4(Z.ex.b0, Z.ex.b1, Z.ex.a, Z.ex.f) }, uEar: { value: new THREE.Vector4(Z.ear.a0, Z.ear.a1, Z.ear.b0, Z.ear.b1) } };
    st.uni = U; st.mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.NoBlending });
    st.mesh = new THREE.Mesh(S.geo, st.mat); st.mesh.frustumCulled = false; st.scene = new THREE.Scene(); st.scene.add(st.mesh); st.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    st.ready = true; thT.value = S.thRT.texture;
  }).catch(e => { console.warn('T20: face sheet not used (' + (e?.message || e) + '); baked face'); st.failed = true; });
  const draw = (r, key) => {
    const t0 = performance.now(), prevRT = r.getRenderTarget(), ac = r.autoClear, cc = r.getClearColor(new THREE.Color()), ca = r.getClearAlpha();
    r.setRenderTarget(rt); r.setClearColor(0, 0); r.autoClear = true; r.clear(); st.cleared = true; r.setClearColor(cc, ca); /* cleared on EVERY redraw: an ear (or any) triangle with nothing to paint discards, so the previous face's red ears / features must not survive */
    r.autoClear = false; r.render(st.scene, st.cam); r.setRenderTarget(prevRT); r.autoClear = ac;
    st.draws++; st.lastMs = performance.now() - t0; st.last = key;
  };
  const bakeThanaka = r => { /* once per glb: the leaves of the chosen cell into the shared thanaka render target */
    const S = st.shared; if (S.thBaked) return; S.thBaked = true;
    const c = cellOf(data.thanaka?.cell || 1), u = { uSheet: { value: S.sheet }, uSz: { value: new THREE.Vector2(...data.size) }, uInv: { value: inv3(c.M) }, uGain: { value: new THREE.Vector3(...c.gain) }, uLb: { value: lbox(c) } };
    const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG_T, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.NoBlending }), sc = new THREE.Scene(), me = new THREE.Mesh(S.geo, m); me.frustumCulled = false; sc.add(me);
    const prevRT = r.getRenderTarget(), ac = r.autoClear, cc = r.getClearColor(new THREE.Color()), ca = r.getClearAlpha();
    r.setRenderTarget(S.thRT); r.setClearColor(0, 0); r.autoClear = true; r.clear(); r.autoClear = false; r.render(sc, st.cam); r.setRenderTarget(prevRT); r.autoClear = ac; r.setClearColor(cc, ca);
  };
  const hook = (fp, FACE) => {
    if (st.failed) return true; /* baked face stays; nothing more to try */
    if (!st.ready || !RENDERER) return false;
    bakeThanaka(RENDERER);
    const R = resolveFace(fp, FACE), key = R.U + '|' + R.M + '|' + R.E + '|' + (R.ear ? 1 : 0);
    if (key === st.last) return true;
    const U = st.uni, cu = cellOf(R.U), cm = cellOf(R.M), ce = R.E && cellOf(R.E);
    U.uLbU.value = lbox(cu); U.uLbM.value = lbox(cm); U.uSkU.value.set(...cu.skin.map(v => v / 255)); U.uSkM.value.set(...cm.skin.map(v => v / 255)); U.uInvU.value.copy(inv3(cu.M)); U.uGainU.value.set(...(cu.gainUp || cu.gain)); U.uInvM.value.copy(inv3(cm.M)); U.uGainM.value.set(...(cm.gainMo || cm.gain));
    if (ce) U.uInvE.value.copy(inv3(ce.M)); U.uOnE.value = ce ? 1 : 0; U.uEarOn.value = R.ear ? 1 : 0;
    draw(RENDERER, key); ch.faceCells = R; return true;
  };
  hook.setSkinMode = m => { st.uni.uKey.value = m === 'patch' ? 0 : 1; st.uni.uUpF.value = Z.up.f * (m === 'patch' ? 1.7 : 1); st.last = ''; }; hook.setThanaka = on => { thU.value = on ? 1 : 0; st.thanaka = !!on; }; hook.thanakaOn = () => st.thanaka;
  hook.state = st; hook.resolve = resolveFace;
  return hook;
}
