// world.js — the diorama engine shared by the story zones: renderer, light, sky, post, chibi people,
// street pets, water + petal particles, input, camera follow and the frame loop. A zone page builds its own set on top.
// Lifted from diorama.html (which stays as the art prototype); same look, same numbers.
import * as THREE from 'three';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { weld, rounded } from './lean.js?v=2'; // T27 P1: merged geometry that takes little memory
import { createWind } from './wind.js?v=1'; // T33: the ward's wind
import { createAtlas } from './atlas.js?v=1'; // … and the signs' shared pages
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { has, parts } from './props.js?v=8'; // the Blender props (docs/PROPS.md)
import { makeChibi, ChibiAnimator, HAIRS, HAIRS_DYED, HAIR_GREY, TOPS, ACCENTS, KID, bucketPour } from './chibi.js?v=51';
import { setFaceRenderer } from './gltfchibi.js?v=8'; // T20: the glb hero's face bake draws into a render target with this renderer
import { makeCritter, CritterAnimator, DOG_COATS, CAT_COATS } from './critters.js?v=27';
import { PAL as TONE } from './palette.js?v=1';
import { createOrbit, TALK, STEP } from './camera.js?v=9';
import { createSky, createSurround } from './sky.js?v=5';

export { THREE };
// the old key names stay (every zone file uses them); the colours now come from palette.js (docs/PALETTE.md) where a token exists
export const PAL = {
  soil:'#b5835a', soilDark:'#8a5f42', grass:'#9cc58a', road:'#7d7085', roadLine:'#efe3c8', frame:'#fff7ea',
  window:'#5b6c9a', shutter:'#6b5a7a', bamboo:'#d8b06a', red:'#d9534f', gold:'#f2c14e', white:'#fff6ea',
  leaf:'#6a9f58', leafLight:'#86b96d', trunk:'#7a5038', hair:'#2b1d1a', eye:'#2b1d1a', thanaka:'#fdf0c8',
  ...TONE, // sand dust shade · cream mint pink ochre teal · brick zinc · water wet splash · padauk tarp · gang1 gang4 …
  walk: TONE.sand, butter: TONE.ochre, roof: TONE.brick, puddle: TONE.wet,
};
export const SKINS = ['#efc29c', '#d9a07a', '#b97d58'];
export const LONGYI = [['#4a5aa8', '#7f8fd6'], ['#a8434a', '#d97a7f'], ['#3f7a5a', '#72b08b'], ['#7a4a9a', '#a985c8'], ['#a8743a', '#d6a76a']];
const SHIRTS = TOPS.filter(c => !['#4fb3d9', '#f06292', '#ffc83d'].includes(c)); // keep crew blue, dancer pink and the player's yellow for their roles
const BOTTOMS = { longyi: LONGYI, htamein: [['#a8434a', '#e08a8f'], ['#7a4a9a', '#c79be0'], ['#3f6fa8', '#8fb8e8']], pants: [['#3f5a8a', '#3f5a8a'], ['#b59a6a', '#b59a6a'], ['#2e2e38', '#2e2e38']], shorts: [['#5b7fa8', '#f6ead2'], ['#3f7a5a', '#f6ead2'], ['#b59a6a', '#f6ead2']],
  skirt: [['#4a6a9a', '#4a6a9a'], ['#e9a0b4', '#e9a0b4'], ['#f2d27a', '#f2d27a'], ['#2e2e38', '#2e2e38']], overalls: [['#4a6a9a', '#4a6a9a'], ['#e0574f', '#e0574f']] };
const KID_TOPS = ['#ff7f6b', '#8bd17c', '#ff9f43', '#4fd1c5', '#b388ff'], KID_BOTTOMS = [['#ff9f43', '#fff6ea'], ['#4fd1c5', '#fff6ea'], ['#b388ff', '#fff6ea']];
const TAIKPON = ['#2e3a59', '#3a3030', '#f3ead8'], HOODIE = ['#9aa3ad', '#2e3a59', '#8a3a4a', '#3f7a5a'], JACKET = ['#4a6a9a', '#b59a6a', '#2e2e38'];
const GRAV = -11;
const FONT = '"Myanmar Sangam MN","Noto Sans Myanmar",Padauk,sans-serif';

// opts: half = island half size, or bounds = { x0, x1, z0, z1 } for a non-square map; ground(x, z) = walk height,
// paintSky(g, W, H, dusk) = extra sky art (skyline, zedi), camClamp = how far the camera follows (small islands),
// camBounds = { x0, x1, z0, z1 }: on a big map the camera centres on you, kept inside this rect; view = default zoom
// camera: 'iso' (the original fixed orthographic view — war.html until T3) | 'orbit' (T2: perspective, turns in 45° steps, camera.js)
// surround: { rects } — orbit only: ground, streets running on and a low town outside the island (sky.js createSurround)
// T24: a loaded model as one mesh per material (and shadow flags), in the model's own space: fewer draw calls. Nodes keep() names
// stay as they are, with what hangs under them (they move: wheel_*); skinned, morphing or multi-material meshes stay too.
// A mirrored piece has its triangles turned back. Clones of the result share its geometry.
// T27 P1: colours: true — plain colours of one kind go together too, as vertex colours, and what is under
// a kept node (a wheel: a rim, a hub and its spokes) is made one in its own frame. skip(material): leave that one be.
export function lump(root, keep = () => false, { colours = false, skip = () => false } = {}) {
  const dyes = new Map(); // (one set a model: the order its colours are drawn in is its own)
  root.updateMatrixWorld(true); const kept = [];
  const plain = m => colours && (m.isMeshLambertMaterial || m.isMeshStandardMaterial) && !m.map && !m.transparent && !m.vertexColors && !m.emissive.getHex() && !m.emissiveMap && !m.normalMap && !m.roughnessMap && !m.metalnessMap && !m.alphaTest && !skip(m);
  const pile = top => { const inv = top.matrixWorld.clone().invert(), groups = new Map();
    const walk = o => { if (o !== top && keep(o)) { kept.push(o); return; } for (const c of [...o.children]) walk(c);
      if (o === top || !o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.children.length || Array.isArray(o.material) || o.geometry.morphAttributes.position) return;
      const m = inv.clone().multiply(o.matrixWorld), t = o.material, dye = plain(t), kind = dye ? [t.type, t.side, t.flatShading, t.roughness, t.metalness].join() : t.uuid, key = kind + (o.castShadow ? 'c' : '') + (o.receiveShadow ? 'r' : '');
      if (!groups.has(key)) groups.set(key, { mat: t, kind, dye, cast: o.castShadow, recv: o.receiveShadow, list: [], src: [] });
      groups.get(key).list.push({ g: o.geometry, m, color: t.color, flip: m.determinant() < 0, id: t.id }); groups.get(key).src.push(o); };
    walk(top);
    for (const { mat, kind, dye, cast, recv, list, src } of groups.values()) {
      if (list.length < 2) continue; // one piece: leave it
      list.sort((p, q) => p.id - q.id); // the order they were drawn in, apart: where two faces lie in one plane the later one shows
      let mt = mat; if (dye) { mt = dyes.get(kind); if (!mt) { dyes.set(kind, mt = mat.clone()); mt.color.set('#fff'); mt.vertexColors = true; mt.userData = { at: list[0].id }; } }
      const one = new THREE.Mesh(weld(list, { color: dye, uv: !!mat.map, flat: !!mat.flatShading }), mt); one.castShadow = cast; one.receiveShadow = recv; top.add(one);
      for (const o of src) o.removeFromParent();
    } };
  pile(root); if (colours) for (const k of kept) pile(k);
  return root;
}

export function createWorld({ half = 9, bounds, ground = () => .01, paintSky, camClamp = 4, camBounds, view = 15, seed = 20270413, camera = 'iso', surround = null, wind: windy = false } = {}) {
  const ORBIT = camera === 'orbit';
  let B = bounds ?? { x0: -half, x1: half, z0: -half, z1: half };
  const P = new URLSearchParams(location.search);
  let VIEW = +(P.get('v') || view); // ortho view height (units); wheel zooms 7..28
  const PHONE = matchMedia('(pointer:coarse)').matches;
  const Q = P.get('q') || (PHONE ? 'low' : 'high'); // ?q=low|high|off; low = phone: half-size bloom, same look
  // ရုပ်ထွက် button: auto (adapts to the phone), high (always the full look), lite (saves battery). Remembered per device.
  let GFX = P.get('q') ? 'fixed' : (() => { try { return localStorage.getItem('thingyan.gfx') || 'auto'; } catch { return 'auto'; } })();
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = a => a[(rnd() * a.length) | 0], reseed = v => v === undefined ? seed : (seed = v); // W.seed(): where the dice stand · W.seed(n): put them there (set.js: each block of buildings its own)

  // ---------- renderer / camera / light ----------
  const renderer = new THREE.WebGLRenderer({ antialias: Q === 'off', powerPreference: 'high-performance' });
  { const at = o => o.material.userData.at ?? o.material.id; // three's own order (painterSortStable), but a merged mesh (lump: colours) has the turn of its first piece: a board in one plane with a wall is still drawn after it
    renderer.setOpaqueSort((a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || at(a) - at(b) || a.material.id - b.material.id || a.z - b.z || a.id - b.id); }
  const PR = Math.min(devicePixelRatio, 2);
  renderer.setPixelRatio(PR);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = ORBIT ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap; // orbit: plain PCF (cheaper; the soft kernel smeared at a low sun anyway)
  let shadowTick = 0; if (PHONE) renderer.shadowMap.autoUpdate = false;
  document.body.appendChild(renderer.domElement); setFaceRenderer(renderer);
  const scene = new THREE.Scene();
  const cam = ORBIT ? new THREE.PerspectiveCamera(40, 1, .1, 260) : new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  // orbit: docs/CAMERA.md — base 11 (a phone held upright 12), the player's zoom offset remembered, never inside a wall
  const camCollide = (from, to) => { // the camera may not sit inside a building: pull it in to just short of the wall (CAMERA.md §၅)
    let best = null;
    for (const o of occluders) { if (!o.box.containsPoint(to) || o.box.containsPoint(from)) continue; cRay.origin.copy(from); cRay.direction.copy(to).sub(from).normalize(); const p = cRay.intersectBox(o.box, cHit); if (p) { const d = p.distanceTo(from); if (best === null || d < best) best = d; } }
    return best;
  };
  const cRay = new THREE.Ray(), cHit = new THREE.Vector3(), oMove = new THREE.Vector3();
  const orbit = ORBIT ? createOrbit(cam, { base: innerWidth < innerHeight ? 12 : 11, storageKey: 'thingyan.zoom', collide: camCollide }) : null;
  if (orbit) orbit.collide = camCollide; // (talk.js scores a shot where the camera will really stand)
  const ISO = new THREE.Vector3(1, 0.95, 1).normalize().multiplyScalar(60);
  const camTarget = new THREE.Vector3();
  scene.add(cam);
  const skyC = document.createElement('canvas'), skyT = new THREE.CanvasTexture(skyC); skyT.colorSpace = THREE.SRGBColorSpace; scene.background = skyT;
  // time of day: 0 = the usual golden afternoon, 1 = dusk (setTime). Sky stops, sun and fill light all blend between the two.
  const SKY = [['#ffd9a8', '#3d3470'], ['#f9b8a0', '#7a4f92'], ['#d9a3c0', '#d97a7a'], ['#b39bd1', '#f2a65a']], STOPS = [0, .45, .8, 1];
  const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
  let dusk = 0, night = 0; // setTime: 0..1 afternoon → sunset (dusk), 1..2 sunset → night
  function drawSky() { // gradient + soft sun, redrawn per aspect so the sun stays round
    if (sky) { sky.setTime(dusk, night); if (scene.fog) scene.fog.color.copy(sky.horizon); return; } // orbit: the dome (sky.js) instead
    const H = 512, W = Math.round(H * innerWidth / innerHeight); skyC.width = W; skyC.height = H; const g = skyC.getContext('2d');
    const NIGHT = ['#0f1433', '#1c2150', '#2f2a5a', '#46386a'];
    const gr = g.createLinearGradient(0, 0, 0, H); SKY.forEach(([a, b], i) => gr.addColorStop(STOPS[i], mix(mix(a, b, dusk), NIGHT[i], night)));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const r = H * .14 * (1 - dusk * .3), cx = W / 2, cy = H * (.2 + dusk * .55), rg = g.createRadialGradient(cx, cy, r * .2, cx, cy, r * 1.6), a = (1 - dusk * .45) * (1 - night); // the sun sinks and reddens
    rg.addColorStop(0, `rgba(255,245,218,${.95 * a})`); rg.addColorStop(.6, `rgba(255,${240 - dusk * 70},${205 - dusk * 90},${.85 * a})`); rg.addColorStop(.66, `rgba(255,232,190,${.25 * a})`); rg.addColorStop(1, 'rgba(255,232,190,0)');
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
    if (night > .3) { g.fillStyle = `rgba(255,250,235,${(night - .3) * .9})`; for (let i = 0; i < 70; i++) { const sx = (Math.sin(i * 91.7) * .5 + .5) * W, sy = (Math.sin(i * 47.3) * .5 + .5) * H * .55; g.fillRect(sx, sy, i % 7 ? 1.5 : 2.5, i % 7 ? 1.5 : 2.5); } } // stars
    paintSky?.(g, W, H, dusk); skyT.needsUpdate = true;
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .45; // only the metals (Standard) use it
  const hemi = new THREE.HemisphereLight('#ffe2c4', TONE.shade, 1.55); scene.add(hemi); // lavender fill = soft lilac shadows
  const sun = new THREE.DirectionalLight('#ffb46b', 2.4);
  const SUN = new THREE.Vector3(-14, 11, 6); // the sun's offset from wherever the camera looks, so shadows follow you round a big map
  sun.position.copy(SUN); sun.castShadow = true; scene.add(sun.target);
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, ORBIT ? { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 50 } : { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 50 }); // orbit: 12 m round you
  scene.add(sun);
  // orbit: a sky dome that stays right when you turn, fog into the horizon colour, and the town carrying on past the island's edge
  const sky = ORBIT ? createSky(scene, { paintSky, sunBearing: SUN }) : null;
  if (sky) { scene.background = null; scene.fog = new THREE.Fog(sky.horizon.clone(), 30, 115); }
  const town = ORBIT && surround ? createSurround(scene, B, surround) : null;
  const occluders = []; // see occluder() below
  function setTime(t) { // −1 early morning · 0 day .. 1 dusk (T23a: below 0 = morning: a paler sun, a cooler, bluer fill); windows (PAL.window) glow as it gets dark
    dusk = THREE.MathUtils.clamp(t, 0, 1); night = THREE.MathUtils.clamp(t - 1, 0, 1); const dawn = THREE.MathUtils.clamp(-t, 0, 1);
    sun.color.set(mix(mix(mix('#ffb46b', '#ffe3b8', dawn), '#ff7a5a', dusk), '#8fa0e8', night)); sun.intensity = 2.4 - dawn * .5 - dusk * 1.5 - night * .6; // the sun goes, a cool moonlight stays
    hemi.color.set(mix(mix(mix('#ffe2c4', '#d4e6ff', dawn), '#9a8ad0', dusk), '#5d68b0', night)); hemi.groundColor.set(mix(mix(mix(TONE.shade, '#6f7fa8', dawn), '#3f3368', dusk), '#221d3e', night)); hemi.intensity = 1.55 + dawn * .1 - dusk * .35 - night * .55;
    M(PAL.window).emissive.set('#ffc46b').multiplyScalar(dusk * dusk * .9 + night * .4);
    for (const o of occluders) for (const c of o.mats) if (c.userData.base.emissive) c.emissive.copy(c.userData.base.emissive); // see-through buildings' windows light up too
    document.body.style.background = mix(mix(mix('#f9b8a0', '#cfe0f5', dawn), '#7a4f92', dusk), '#1c2150', night);
    drawSky();
  }

  // ---------- builders ----------
  const matCache = {};
  const M = (c, o = {}) => matCache[c + JSON.stringify(o)] ??= new THREE.MeshLambertMaterial({ color: c, flatShading: true, ...o });
  // ---------- T12 near-lens fade (issue #41 §3 option A, CAMERA.md §5): street furniture between the lens and you — a pole,
  // a wire, a padauk — dissolves instead of filling the frame. furniture(mat) adds to its fragment shader: how near the
  // fragment is to the camera, smoothstep(uNearIn, uNearOut), against a 4×4 Bayer threshold on the pixel → discard. Opaque,
  // no sorting, no popping: it thins out pixel by pixel. (The shadow pass draws with its own depth material: a faded pole
  // still casts its shadow.) nearM(colour): a flat furniture material of its own, cached — never the M() colour cache.
  const NEAR = { uNearIn: { value: 2.5 }, uNearOut: { value: 5 } };
  const NEAR_GLSL = `uniform float uNearIn; uniform float uNearOut;
float nearBayer(vec2 p) { ivec2 i = ivec2(mod(p, 4.0)); int k = i.x + i.y * 4;
  const float B[16] = float[16](0., 8., 2., 10., 12., 4., 14., 6., 3., 11., 1., 9., 15., 7., 13., 5.); return (B[k] + .5) / 16.; }
`;
  // T33: one composed hook for whatever a material's userData asks for: near (the lens fade above) and sway (wind.js; only merged meshes carry the weights). A clone loses its hook and keeps its userData: dress() it again.
  const wind = createWind({ bounds: B, calm: !windy || P.has('calm') });
  function dress(mt) {
    const { near, sway } = mt.userData; if (!near && !sway) return mt;
    mt.onBeforeCompile = sh => {
      if (sway) wind.hook(sh); if (!near) return;
      sh.uniforms.uNearIn = NEAR.uNearIn; sh.uniforms.uNearOut = NEAR.uNearOut;
      sh.fragmentShader = NEAR_GLSL + sh.fragmentShader.replace('#include <clipping_planes_fragment>',
        '#include <clipping_planes_fragment>\n  if (smoothstep(uNearIn, uNearOut, length(vViewPosition)) < nearBayer(gl_FragCoord.xy)) discard;');
    };
    mt.customProgramCacheKey = () => (near ? 'near1' : '') + (sway ? 'sway1' : '');
    return mt;
  }
  const furniture = mt => { mt.userData.near = true; return dress(mt); };
  const nearCache = {};
  const nearM = (c, o = {}) => nearCache[c + JSON.stringify(o)] ??= furniture(new THREE.MeshLambertMaterial({ color: c, flatShading: true, ...o }));
  const statics = [], LOD = 26; // LOD: |dx| + |dz| from the camera beyond which people and pets stop animating
  function mesh(geo, color, x = 0, y = 0, z = 0, opt = {}) {
    const m = new THREE.Mesh(geo, typeof color === 'string' ? M(color) : color);
    m.position.set(x, y, z); m.castShadow = opt.cast ?? true; m.receiveShadow = true;
    (opt.parent || scene).add(m); statics.push(m); return m;
  }
  const box = (w, h, d, c, x, y, z, o) => mesh(rounded(new RoundedBoxGeometry(w, h, d, 2, Math.min(.07, Math.min(w, h, d) * .3)), 2), c, x, y + h / 2, z, o);
  const cyl = (rt, rb, h, c, x, y, z, seg = 10, o) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), c, x, y + h / 2, z, o);
  function textTex(text, bg, fg, w = 512, h = 128, size = 64) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg;
    g.font = `${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const tw = g.measureText(text).width; if (tw > w * .92) g.font = `${Math.floor(size * w * .92 / tw)}px ${FONT}`; // too long for the board: shrink to fit
    g.fillText(text, w / 2, h / 2 + 4);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  const stripes = {}; // T27 P1: the same stripes are one picture (each caller turns and repeats a texture of their own)
  const stripeTex = (a, b, n = 8, plaid = false) => { const k = [a, b, n, plaid].join(), had = stripes[k]; if (!had) return stripes[k] = drawStripes(a, b, n, plaid); const t = had.clone(); t.repeat.set(1, 1); t.offset.set(0, 0); t.center.set(0, 0); t.rotation = 0; t.needsUpdate = true; return t; };
  function drawStripes(a, b, n, plaid) {
    const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
    g.fillStyle = a; g.fillRect(0, 0, 32, 32); g.fillStyle = b;
    for (let i = 0; i < n; i += 2) g.fillRect(i * 32 / n, 0, 32 / n, 32);
    if (plaid) { g.globalAlpha = .45; for (let i = 0; i < n; i += 2) g.fillRect(0, i * 32 / n, 32, 32 / n); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.NearestFilter; return t;
  }
  function bubbleTex(text) { // speech bubble for street calls ("ဟင်းသီး… ဟင်းရွက်…"); a long line wraps onto two rows (texture.userData.tall)
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 512;
    const fit = (t, px) => { g.font = `${px}px ${FONT}`; const w = g.measureText(t).width; return w > 460 ? Math.floor(px * 460 / w) : px; };
    let px = fit(text, 60), sp = text.indexOf(' ', text.length / 2 - 4), rows = [text];
    if (px < 44 && sp > 0) { rows = [text.slice(0, sp), text.slice(sp + 1)]; px = Math.min(fit(rows[0], 56), fit(rows[1], 56)); }
    const H = rows.length > 1 ? 196 : 112; c.height = H + 48;
    g.fillStyle = '#fff6ea'; g.strokeStyle = '#5a3550'; g.lineWidth = 6;
    g.beginPath(); g.roundRect(6, 6, 500, H, 40); g.moveTo(230, H + 6); g.lineTo(256, H + 40); g.lineTo(282, H + 6); g.fill(); g.stroke();
    g.fillStyle = '#fff6ea'; g.fillRect(234, H - 2, 44, 12);
    g.fillStyle = '#5a3550'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${px}px ${FONT}`;
    rows.forEach((r, i) => g.fillText(r, 256, rows.length > 1 ? 56 + i * 86 : 64));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData.tall = rows.length > 1; t.userData.text = text; return t;
  }
  // ---------- speech: a bubble sprite handed to speak() is shown as HTML over the canvas instead, so it stays sharp, a
  // readable size on a phone (the world is drawn half size there), never cut by a roof or blurred with the distance, and
  // two that overlap get nudged apart. Callers keep driving the sprite (visible, map, position) exactly as before. ----------
  const speech = [], bubLayer = document.createElement('div'); bubLayer.id = 'bubbles';
  const bubCss = document.createElement('style');
  bubCss.textContent = `#bubbles{position:fixed;inset:0;z-index:1;pointer-events:none;overflow:hidden}
    #bubbles .bub{position:absolute;left:0;top:0;display:none;max-width:min(240px,46vw);padding:3px 12px 4px;border:2px solid #5a3550;border-radius:14px;background:#fff6ea;color:#5a3550;
      font:15px/1.55 ${FONT};text-align:center;white-space:normal;box-shadow:0 2px 0 rgba(90,53,80,.18);will-change:transform}
    #bubbles .bub::after{content:'';position:absolute;left:50%;bottom:-8px;margin-left:-7px;border:7px solid transparent;border-bottom:0;border-top-color:#5a3550}
    #bubbles .bub::before{content:'';position:absolute;left:50%;bottom:-5px;margin-left:-5px;border:5px solid transparent;border-bottom:0;border-top-color:#fff6ea;z-index:1}
    @media (pointer:coarse){#bubbles .bub{font-size:13px;padding:2px 10px 3px}}
    body.busy #bubbles{display:none}`;
  document.head.appendChild(bubCss); document.body.appendChild(bubLayer);
  function speak(sprite) { sprite.layers.set(1); const el = document.createElement('div'); el.className = 'bub'; bubLayer.appendChild(el); speech.push({ s: sprite, el, text: '', on: false }); return sprite; }
  const bp = new THREE.Vector3(), bs = new THREE.Vector3(), BUB_MAX = PHONE ? 4 : 6; // only the few nearest you talk at once: a market doesn't drown the screen
  function placeBubbles() {
    const want = [];
    for (const b of speech) {
      let on = !!b.s.parent; for (let q = b.s; on && q; q = q.parent) on = q.visible;
      if (on) { b.s.getWorldPosition(bp); b.d = bp.distanceToSquared(W.player.g.position) - (b.s.userData.talk ? 1e4 : 0); b.s.getWorldScale(bs); bp.y -= bs.y * .45; bp.project(cam); on = b.d < 144 && Math.abs(bp.x) < 1.05 && Math.abs(bp.y) < 1.05; } // street calls from further off than ~12 stay quiet
      if (on) { b.x = (bp.x * .5 + .5) * innerWidth; b.y = (-bp.y * .5 + .5) * innerHeight - 8; want.push(b); }
    }
    want.sort((a, b) => a.d - b.d); const shown = want.slice(0, BUB_MAX), keep = new Set(shown);
    for (const b of speech) if (b.on && !keep.has(b)) { b.el.style.display = 'none'; b.on = false; }
    for (const b of shown) {
      const t = b.s.material.map?.userData.text ?? ''; if (t !== b.text) { b.el.textContent = b.text = t; }
      if (!b.on) { b.el.style.display = 'block'; b.on = true; }
    }
    for (const b of shown) { b.w = b.el.offsetWidth; b.h = b.el.offsetHeight; b.x = THREE.MathUtils.clamp(b.x, b.w / 2 + 6, innerWidth - b.w / 2 - 6); } // never past the screen edge
    shown.sort((a, b) => b.y - a.y); // the lowest on screen keeps its place; anyone overlapping it moves up
    for (let i = 1; i < shown.length; i++) for (let j = 0; j < i; j++) {
      const a = shown[i], o = shown[j];
      if (Math.abs(a.x - o.x) < (a.w + o.w) / 2 + 4 && a.y > o.y - o.h - 4 && a.y - a.h < o.y + 4) a.y = o.y - o.h - 6;
    }
    for (const b of shown) b.el.style.transform = `translate(${Math.round(b.x - b.w / 2)}px,${Math.round(b.y - b.h)}px)`;
  }

  const solids = []; // AABBs the player can't walk into
  const solid = (x, z, w, d) => solids.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
  function collide(p) {
    p.x = THREE.MathUtils.clamp(p.x, B.x0 + .4, B.x1 - .4); p.z = THREE.MathUtils.clamp(p.z, B.z0 + .4, B.z1 - .4);
    for (const s of solids) {
      if (p.x > s.x0 - .3 && p.x < s.x1 + .3 && p.z > s.z0 - .3 && p.z < s.z1 + .3) {
        const dx0 = p.x - (s.x0 - .3), dx1 = s.x1 + .3 - p.x, dz0 = p.z - (s.z0 - .3), dz1 = s.z1 + .3 - p.z, m = Math.min(dx0, dx1, dz0, dz1);
        if (m === dx0) p.x = s.x0 - .3; else if (m === dx1) p.x = s.x1 + .3; else if (m === dz0) p.z = s.z0 - .3; else p.z = s.z1 + .3;
      }
    }
  }

  // padauk trees: their blossom spots feed the instanced flowers + falling petals (built in start())
  const flowerSpots = [], trees = []; // trees: where one stands and how high the middle of its crown is, [x, z, y] (T33: leaves rustle, sparrows hide)
  function padauk(x, z, s = 1, bloom = true, turn = (x * 7 + z * 3) % 6.28) { // bloom: false for a tree that hasn't flowered yet
    const n0 = statics.length;
    cyl(.12 * s, .18 * s, 1.4 * s, nearM(PAL.trunk), x, 0, z, 6); // T12: trunk and canopy fade near the lens, like the poles
    for (const [ox, oy, oz, r, c] of [[0, 1.9, 0, .95, PAL.leaf], [.55, 1.6, .3, .6, PAL.leafLight], [-.5, 1.65, -.25, .65, PAL.leafLight], [.1, 2.5, -.1, .6, PAL.leaf]]) {
      mesh(new THREE.IcosahedronGeometry(r * s, 0), nearM(c), x + ox * s, oy * s, z + oz * s);
      for (let k = 0; k < (bloom === true ? 7 : bloom || 0); k++) { // bloom: a number for a tree in full flower
        const v = new THREE.Vector3(rnd() - .5, rnd() * .9 - .1, rnd() - .5).normalize().multiplyScalar(r * s * .95);
        flowerSpots.push(new THREE.Vector3(x + ox * s + v.x, oy * s + v.y, z + oz * s + v.z));
      }
    }
    const T = typeof bloom === 'number' ? 'tree_big' : 'tree_plain'; // the Blender tree takes the balls' place (the flowers' spots above stay: same crown)
    if (has(T)) { for (const m of statics.splice(n0)) m.removeFromParent(); for (const p of parts(T)) { const m = mesh(p.geo, nearM(p.color, { flatShading: false }), x, 0, z); m.scale.setScalar(s); m.rotation.y = typeof bloom === 'number' ? 0 : turn; if (bloom === false) m.userData.sway = { up: .16 * s, y0: 1.6, y1: Math.max(2.4, 2.97 * s), pow: 1.3, ph: Math.abs(x * .13 + z * .17) % 1 }; } } /* T33: its crown goes with the wind; the one in flower stands still (its flowers, the ladder) */
    trees.push([x, z, 2.5 * s]);
    solid(x, z, .6, .6);
  }
  const cableM = nearM('#3b3040'), cables = []; // (T33: the birds sit on them)
  function sag(a, b, drop = .45) { // sagging overhead cable between two points
    const mid = a.clone().lerp(b, .5); mid.y -= drop;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b); cables.push(curve); mesh(new THREE.TubeGeometry(curve, 16, .014, 4), cableM, 0, 0, 0, { cast: false });
  }

  // ---------- bean characters ----------
  // Everything unspecified is rolled: age, build, hair style + colour, top cut, face, slippers, headgear, water gun, garland, thanaka.
  const chars = [];
  function emitFx(type, obj, root) { // root: whoever is splashing, so kids can splash too, not just the player
    const w = obj.getWorldPosition(new THREE.Vector3());
    const f = new THREE.Vector3(Math.sin(root.rotation.y), 0, Math.cos(root.rotation.y)), k = root.scale.x;
    const pour = n => { for (const d of bucketPour(obj, n, f, rnd)) spawn(d.p, d.v, { own: root, s: d.s }); }; /* T21: a tipped bucket (the glb hero) pours from its mouth */
    if (type === 'pour') pour(obj.userData.pourN || 8);
    if (type === 'splash') { if (obj.userData.pour) pour(obj.userData.pour0 ?? 16); else splash(w.addScaledVector(f, .2 * k).setY(w.y + .1), f, 64, root); W.onFx?.('splash', w); } // a bucket: a lot of water, it doesn't go far
    if (type === 'flick') splash(w, f, 6, root); /* T21: a handful flicked from a bare hand (Nga Zwe, 1-9) */
    if (type === 'squirtStart') W.onFx?.('squirt', w);
    if (type === 'squirt') { // a water gun: a thin, fast stream that carries
      w.addScaledVector(f, .22 * k); const v = f.clone().multiplyScalar(8 + rnd() * .9); v.x += (rnd() - .5) * .25; v.z += (rnd() - .5) * .25; v.y = .9 + rnd() * .35;
      spawn(w, v, { own: root, s: .6 });
    }
    if (type === 'drip') for (let k = 0; k < 3; k++) { const a = rnd() * 6.28; spawn(w, new THREE.Vector3(Math.cos(a) * 2, 1 + rnd(), Math.sin(a) * 2)); }
  }
  function bean({ skin = pick(SKINS), shirt, hair, flower, bottom, longyi, x = 0, z = 0, ry = 0, print, age, hat, prop, build, topStyle, ...rest } = {}) {
    age ??= rnd() < .15 ? 'kid' : rnd() < .1 ? 'elder' : 'adult';
    const fem = ['bun', 'long', 'pigtails', 'bob'].includes(hair) || (!hair && rnd() < .5);
    hair ??= fem ? pick(age === 'kid' ? ['pigtails', 'bob', 'bun'] : ['bun', 'long', 'bob', 'short']) : pick(['short', 'buzz', 'spiky', 'short', 'mohawk']);
    bottom ??= age === 'elder' ? (fem ? 'htamein' : 'longyi')
      : age === 'kid' ? pick(fem ? ['shorts', 'skirt', 'overalls', 'htamein'] : ['shorts', 'shorts', 'overalls', 'pants'])
      : fem ? pick(['htamein', 'htamein', 'pants', 'skirt', 'skirt', 'shorts']) : pick(['longyi', 'longyi', 'longyi', 'pants', 'pants', 'shorts']);
    topStyle ??= age === 'elder' ? (fem ? 'yinphone' : pick(['taikpon', 'shirt']))
      : age === 'kid' ? pick(['tee', 'stripe', 'stripe', 'tank', 'hoodie'])
      : fem ? (rnd() < .25 ? 'yinphone' : pick(['tee', 'tee', 'shirt', 'long', 'hoodie', 'jacket', 'tank']))
      : rnd() < .12 ? 'taikpon' : pick(['tee', 'tee', 'shirt', 'hoodie', 'jacket', 'tank', 'long']);
    shirt ??= topStyle === 'taikpon' ? pick(TAIKPON) : age === 'elder' ? pick(['#fff6ea', '#f3ead8', '#dfe8f0']) : age === 'kid' ? pick(KID_TOPS)
      : topStyle === 'hoodie' ? pick(HOODIE) : topStyle === 'jacket' ? pick(JACKET) : pick(SHIRTS);
    flower ??= fem && age !== 'kid' && rnd() < .45;
    const bottomColor = bottom === 'longyi' && longyi ? longyi : age === 'kid' && (bottom === 'shorts' || bottom === 'pants') ? pick(KID_BOTTOMS) : pick(BOTTOMS[bottom]);
    const hairColor = age === 'elder' ? HAIR_GREY : rnd() < (hair === 'mohawk' ? .7 : .2) ? pick(HAIRS_DYED) : pick(HAIRS);
    hat ??= hair === 'mohawk' ? 'none' : age === 'elder' ? pick(['none', 'bucket']) : pick(['none', 'none', 'band', 'goggles', 'bucket']);
    if (hat === 'bucket' && age !== 'kid') hat = fem ? 'market' : 'kamauk'; // PROPS 8: what grown-ups wear in the sun (chibi.js falls back to the bucket hat)
    prop ??= age === 'elder' ? 'none' : rnd() < .25 ? 'gun' : rnd() < .2 ? 'bucket' : 'none';
    const ch = makeChibi({ skin, top: shirt, topStyle, hair, hairColor, flower, bottom, bottomColor, print: print ?? pick(['သင်္ကြန်', '', '']),
      shoes: rnd() < .7 ? 'slipper' : 'sneaker', shoeColor: pick(['#c8553d', '#3f6fa8', '#5a4a3a', '#e9b44c']), accent: pick(ACCENTS), hat, prop, tool: rest.tool ?? (prop === 'none' ? 'none' : prop), garland: rnd() < .2,
      thanaka: age === 'kid' ? pick(['square', 'round']) : pick(['round', 'leaf', 'dots', false]), age, build: build ?? (age === 'kid' ? 'round' : fem ? 'slim' : 'broad'), outline: true,
      eyes: pick(['round', 'round', 'almond', 'bead', 'sleepy']), brows: pick(['arc', 'flat', 'thin', 'bold']), lips: pick(['smile', 'grin', 'small', 'cat']),
      marks: age === 'kid' ? pick(['blush', 'blush', 'none']) : pick(['none', 'none', 'blush', 'freckles', 'mole']), head: pick(['wide', 'round', 'tall', 'soft']), ...rest });
    ch.root.traverse(m => { if (m.isMesh) m.castShadow = false; }); // the soft blob under their feet is their shadow: half the draw calls for a crowd
    ch.root.position.set(x, ground(x, z), z); ch.root.rotation.y = ry; scene.add(ch.root);
    const c = { g: keep(ch.root), ch, anim: null, cool: rnd() * 2, idleT: 2 + rnd() * 6 }; // keep: what hangs on a person (a tray, a basket) is never baked into the town
    c.anim = new ChibiAnimator(ch, (t, o) => emitFx(t, o, ch.root)); c.anim.T = rnd() * 3; // desync idle breathing/blinks
    chars.push(c); return c;
  }
  // T5: someone built outside bean() — cast.js makeCast(), { g: ch.root, ch, anim } — joins the crowd: animated, culled off screen,
  // splashable, and their buckets and squirters throw real water, like everyone else's
  function adopt(c) {
    if (!c.g.parent) scene.add(c.g); keep(c.g); c.cool ??= rnd() * 2; c.idleT ??= 2 + rnd() * 6;
    const own = c.anim.emit; c.anim.emit = (t, o) => { if (o) emitFx(t, o, c.g); own?.(t, o); };
    chars.push(c); return c;
  }
  const ring = new THREE.Mesh(new THREE.RingGeometry(.3, .37, 32), new THREE.MeshBasicMaterial({ color: TONE.water, transparent: true, opacity: .85, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = .012;
  const setPlayer = c => { W.player = c; c.g.add(ring); camTarget.copy(c.g.position); }; // ring: find yourself at any zoom

  // ---------- street dogs + cats ----------
  // dogs hang round shops, wander, nap; cats sit on doorsteps. Water makes dogs shake and cats bolt; dogs are pleased to see you.
  const blockedAt = (x, z) => solids.some(s => x > s.x0 - .22 && x < s.x1 + .22 && z > s.z0 - .22 && z < s.z1 + .22);
  const openAt = (x, z) => x > B.x0 + 1 && x < B.x1 - 1 && z > B.z0 + 1 && z < B.z1 - 1 && !blockedAt(x, z) && !W.offLimits?.(x, z);
  const ROLES = { // r = how far from home it strays (0 = anywhere), rest = what it does on arrival, t = how long
    shop: { r: 1, rest: ['sit', 'sit', 'idle', 'sleep'], t: [6, 14] }, walker: { r: 0, rest: ['idle', 'sit'], t: [2, 5], run: .25 },
    park: { r: .6, rest: ['sleep', 'sleep', 'sit'], t: [15, 30] }, house: { r: .8, rest: ['sit', 'sleep', 'sleep', 'idle'], t: [8, 20] },
  };
  function petSpot(c, roam = c?.roam) { // roam: { x0, x1, z0, z1 }, a walker's own piece of the ward (none: all of it)
    const h = c?.home, R = c ? ROLES[c.role].r : 0, Q = roam ?? B;
    for (let k = 0; k < 60; k++) {
      const x = h && R ? h.x + (rnd() * 2 - 1) * R : Q.x0 + 1 + rnd() * (Q.x1 - Q.x0 - 2), z = h && R ? h.z + (rnd() * 2 - 1) * R : Q.z0 + 1 + rnd() * (Q.z1 - Q.z0 - 2);
      if (openAt(x, z)) return new THREE.Vector3(x, 0, z);
    }
    return h ? h.clone() : new THREE.Vector3(0, 0, 0);
  }
  const pets = [];
  function addPet(kind, role, hx, hz, opts = {}) {
    const ch = makeCritter({ kind, coat: pick(kind === 'dog' ? DOG_COATS : CAT_COATS), ears: pick(['point', 'point', 'floppy']), socks: rnd() < .4, size: .9 + rnd() * .2, outline: true, ...opts });
    const c = { g: ch.root, ch, role, home: new THREE.Vector3(hx, 0, hz), anim: new CritterAnimator(ch, (t, o) => emitFx(t, o, ch.root)), cool: rnd(), rest: 3 + rnd() * 8, target: null, near: false, stuck: 0, roam: opts.roam };
    const at = role === 'walker' ? petSpot(null, c.roam) : c.home;
    ch.root.position.set(at.x, ground(at.x, at.z), at.z); ch.root.rotation.y = rnd() * 6.28; scene.add(ch.root);
    c.anim.setLoop(pick(ROLES[role]?.rest ?? ['idle']));
    c.flee = from => { const a = Math.atan2(c.g.position.x - from.x, c.g.position.z - from.z), t = c.g.position.clone().add(new THREE.Vector3(Math.sin(a) * 2.5, 0, Math.cos(a) * 2.5));
      c.target = openAt(t.x, t.z) ? t : petSpot(c); c.anim.setLoop('run'); };
    c.hit = d => { // dogs shake it off, cats bolt
      c.anim.soak();
      if (ch.dog) { c.anim.setLoop('idle'); c.target = null; c.rest = 2 + rnd() * 2; c.anim.play('shake'); c.anim.emote('drop'); }
      else { c.anim.play('hop'); c.anim.emote('bang'); c.flee(d.p); }
    };
    pets.push(c); return c;
  }
  function updatePet(c, dt) {
    const a = c.anim, p = c.g.position, pp = W.player.g.position, role = ROLES[c.role];
    if (c.held) { a.update(dt); return; } // a zone is steering it (carried, following …)
    if (c.target) { // trot towards it, turning in an arc; give up if something keeps blocking
      const dx = c.target.x - p.x, dz = c.target.z - p.z;
      if (Math.hypot(dx, dz) < .2) { c.target = null; a.setLoop(pick(role.rest)); c.rest = role.t[0] + rnd() * (role.t[1] - role.t[0]); }
      else if (a.speed > 0) {
        let d = Math.atan2(dx, dz) - c.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); c.g.rotation.y += d * Math.min(1, dt * 5);
        const ox = p.x, oz = p.z, s = a.speed * dt; p.x += Math.sin(c.g.rotation.y) * s; p.z += Math.cos(c.g.rotation.y) * s; collide(p);
        c.stuck = Math.hypot(p.x - ox, p.z - oz) < s * .3 ? c.stuck + dt : 0; if (c.stuck > 1) { c.target = petSpot(c); c.stuck = 0; }
      }
    } else if ((c.rest -= dt) < 0) { c.target = petSpot(c); a.setLoop(rnd() < (role.run || 0) ? 'run' : 'walk'); }
    const pd = Math.hypot(pp.x - p.x, pp.z - p.z);
    if (c.ch.dog) { if (pd < 1.3) { a.happy = 1; if (!c.near) { c.near = true; a.emote('heart'); if (a.loop === 'sleep') a.setLoop('sit'); } } else if (pd > 2) c.near = false; }
    else if (pd < 1.2 && W.player.anim.loop === 'run' && a.loop !== 'run') { a.emote('bang'); c.flee(pp); } // cats aren't, if you come running
    p.y = ground(p.x, p.z); c.cool -= dt; a.update(dt);
  }

  // ---------- particles: water + falling petals ----------
  // drops live in a pool; only the live ones are touched each frame and drawn (water.count). A drop that hits someone stops there
  // and bursts into a little spray off them, instead of flying on through.
  const NW = 1400, water = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.07, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(TONE.water).multiplyScalar(1.45) }), NW); // over 1: the water glows a little under bloom
  water.instanceMatrix.setUsage(THREE.DynamicDrawUsage); water.frustumCulled = false; water.count = 0; scene.add(water);
  const free = Array.from({ length: NW }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), life: 0, s: 1, own: null, spray: false })), live = [];
  function spawn(p, v, o) { // o: { own: the thrower's root (never hits them), s: size, life, spray: no hit test }
    const d = free.pop() ?? live.shift(); if (!d) return;
    d.p.copy(p); d.v.copy(v); d.life = o?.life ?? 2.2; d.s = o?.s ?? 1; d.own = o?.own ?? null; d.spray = !!o?.spray; live.push(d);
  }
  let sprayBudget = 0;
  function burst(d) { // the drop splats on someone: a few small droplets bounce off them
    if (sprayBudget <= 0) return; sprayBudget -= 3;
    const back = d.v.clone().multiplyScalar(-.12);
    for (let k = 0; k < 3; k++) spawn(d.p, new THREE.Vector3(back.x + (rnd() - .5) * 2.2, 1 + rnd() * 1.4, back.z + (rnd() - .5) * 2.2), { s: .5, life: .6, spray: true });
  }
  const NR = 40, rings = new THREE.InstancedMesh(new THREE.RingGeometry(.12, .17, 14), new THREE.MeshBasicMaterial({ color: TONE.splash, transparent: true, opacity: .85 }), NR);
  rings.instanceMatrix.setUsage(THREE.DynamicDrawUsage); rings.frustumCulled = false; scene.add(rings);
  const ringD = Array.from({ length: NR }, () => ({ x: 0, z: 0, t: 9 })); let ri = 0;
  function splash(from, dir, n = 34, own = null) { // a bucketful: a wide, heavy sheet of water that lands a couple of steps away
    for (let i = 0; i < n; i++) {
      const v = dir.clone().multiplyScalar(2.2 + rnd() * 1.6);
      v.x += (rnd() - .5) * 1.8; v.z += (rnd() - .5) * 1.8; v.y = 1.4 + rnd() * 1.6;
      spawn(from.clone().add(new THREE.Vector3((rnd() - .5) * .2, rnd() * .1, (rnd() - .5) * .2)), v, { own, s: .8 + rnd() * .5 });
    }
  }
  let petals = null, pet = [];

  // ---------- input ----------
  // E / the round button: the zone's onAction() gets first go (talk, pick up …); if it doesn't take it, you splash.
  const keys = {};
  const act = name => { const a = W.player.anim; if (W.handsFull || (a.one && a.one !== 'jump')) return; /* T23b handsFull: carrying with someone (pair.js): no jump, no splash */ if (name === 'dance') { a.setLoop(a.loop === 'dance' ? 'idle' : 'dance'); return; } a.play(name); };
  const action = () => { if (W.onAction?.()) return; if (!W.frozen) act('splash'); };
  const swapTool = () => { // bucket ⇄ water gun, for a hero who carries both
    const c = W.player, ts = c.ch.tools.filter(t => t !== 'none'); if (ts.length < 2 || c.anim.one === 'splash' || c.anim.one === 'squirt') return;
    const t = ts[(ts.indexOf(c.ch.tool) + 1) % ts.length]; c.anim.setTool(t); W.onTool?.(t);
  };
  document.getElementById('tool')?.addEventListener('pointerdown', e => { e.stopPropagation(); swapTool(); });
  addEventListener('keydown', e => {
    keys[e.code] = true; if (e.repeat) return;
    if (e.code === 'KeyE' || e.code === 'Enter') { action(); e.preventDefault(); return; }
    if (e.code === 'KeyR') { swapTool(); return; }
    if (ORBIT && (e.code === 'KeyZ' || e.code === 'KeyC')) { turnBy(e.code === 'KeyZ' ? -1 : 1); return; } // Q is the wave, E the action: turn on Z / C
    if (W.frozen) return;
    const m = { Space: 'jump', KeyQ: 'wave', Digit1: 'dance', Digit2: 'kadaw' }[e.code];
    if (m) { act(m); e.preventDefault(); }
  });
  addEventListener('keyup', e => keys[e.code] = false);
  // touch: a thumb on the left half is the joystick — it appears under the thumb; a light push walks, the middle jogs, all the way out runs.
  // Two fingers anywhere else pinch-zoom (a second finger landing before the stick has moved turns it into a pinch too).
  // T9 MOVE (?tune 「လှုပ်ရှား」): stick bands (share of STICK) · accel / stop: seconds to full speed / to a halt (the speed eases, the
  // position still moves one collide()d step a frame) · turn: seconds to face the stick · carryWalk: carrying, the jog band walks · hopEvery: the player's hop-skip gap
  const MOVE = { walkBand: .45, runBand: .85, accel: .1, stop: .08, turn: .08, carryWalk: true, hopEvery: 6 };
  let vMove = 0, vTop = 0; const lastP = new THREE.Vector3(); // the eased ground speed, the last gear's top speed, where the player ended last frame
  const STICK = 52; let touch = null; const fingers = new Map(); let pinch = 0;
  const DIRS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'], wrap = a => Math.atan2(Math.sin(a), Math.cos(a)); let moveAz = 0, idleT = 9, apart = null, easeT = 0, heldN = 0, calm = 9, syncAz = true, wasFrozen = false; // T35 C2 (frame())
  const stick = document.createElement('div'), knob = document.createElement('i'); stick.id = 'stick'; stick.appendChild(knob);
  Object.assign(stick.style, { position: 'fixed', zIndex: 3, width: '128px', height: '128px', marginLeft: '-64px', marginBottom: '-64px', borderRadius: '50%', pointerEvents: 'none',
    background: 'rgba(255,246,234,.22)', border: '3px solid rgba(255,246,234,.6)', boxSizing: 'border-box', display: PHONE ? 'block' : 'none', transition: 'opacity .2s' });
  Object.assign(knob.style, { position: 'absolute', left: '50%', top: '50%', width: '56px', height: '56px', margin: '-28px', borderRadius: '50%', background: 'rgba(255,246,234,.95)', boxShadow: '0 3px 0 rgba(90,53,80,.25)' });
  document.body.appendChild(stick);
  const home = () => { stick.style.left = 'calc(84px + env(safe-area-inset-left, 0px))'; stick.style.bottom = 'calc(84px + env(safe-area-inset-bottom, 0px))'; stick.style.opacity = .55; knob.style.transform = ''; knob.style.background = 'rgba(255,246,234,.95)'; };
  const drawStick = () => {
    const dx = touch.x - touch.x0, dy = touch.y - touch.y0, l = Math.hypot(dx, dy), k = l > STICK ? STICK / l : 1;
    knob.style.transform = `translate(${dx * k}px,${dy * k}px)`; knob.style.background = l > STICK * MOVE.runBand ? '#f2a65a' : 'rgba(255,246,234,.95)'; // orange = running
  };
  home();
  const spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  let turn = null; // orbit: one finger on the right half (or the right mouse button) dragged turns the view (sideways) and tilts it (up and down); it stays where the finger left it (T35)
  let lookedAt = -99, lastTap = -1e9; const looked = () => { lookedAt = T; W.looks++; }; // T35: when the player last turned the view himself (C1: no swing for 4 s after) · the last short tap on the right half (C7)
  if (ORBIT) renderer.domElement.addEventListener('contextmenu', e => e.preventDefault());
  renderer.domElement.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') { if (ORBIT && e.button === 2) turn = { id: e.pointerId, x0: e.clientX, y0: e.clientY }; return; }
    if (W.frozen) { action(); return; } // talking / a cutscene: a tap anywhere moves it on
    if (!touch && fingers.size === 0 && e.clientX < innerWidth * .5) {
      touch = { t0: e.timeStamp, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, id: e.pointerId };
      Object.assign(stick.style, { left: e.clientX + 'px', bottom: innerHeight - e.clientY + 'px', opacity: 1, display: 'block' }); drawStick(); return;
    }
    if (touch && Math.hypot(touch.x - touch.x0, touch.y - touch.y0) < 12) { fingers.set(touch.id, { x: touch.x, y: touch.y }); touch = null; home(); } // two fingers: a pinch after all
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (fingers.size === 2) pinch = spread();
    if (ORBIT) { if (fingers.size === 1 && e.clientX >= innerWidth * .5) turn = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: e.timeStamp }; else if (turn && fingers.size > 1) { orbit.dragEnd(); turn = null; } } // a second finger: it's a pinch (the view stays where the first had turned it)
  });
  addEventListener('pointermove', e => {
    if (touch && e.pointerId === touch.id) { touch.x = e.clientX; touch.y = e.clientY; drawStick(); return; }
    if (turn && e.pointerId === turn.id && (turn.on || Math.hypot(e.clientX - turn.x0, e.clientY - turn.y0) > 8)) { turn.on = true; orbit.drag(e.clientX - turn.x0, e.clientY - turn.y0); looked(); }
    const f = fingers.get(e.pointerId); if (f) { f.x = e.clientX; f.y = e.clientY; }
    if (fingers.size === 2 && pinch) { const d = spread(); if (d > 10) { zoom(pinch / d); pinch = d; } }
  });
  const endTouch = e => { { const q = [touch, turn].find(q => q?.t0 && q.id === e.pointerId); if (q && e.type === 'pointerup' && e.timeStamp - q.t0 < 260 && Math.hypot(e.clientX - q.x0, e.clientY - (q.y0 ?? e.clientY)) < 10) { const line = W.looseTalk; W.onTap?.(); /* T35 C7: two taps on the right half within .3 s: the view goes round behind his back (not while a tap moves a line on) */ if (q === turn && !line) { if (e.timeStamp - lastTap < 300) { lastTap = -1e9; if (orbit.free) { orbit.behind(W.player.g.rotation.y); looked(); } } else lastTap = e.timeStamp; } } }
    if (turn && e.pointerId === turn.id) { orbit.dragEnd(); turn = null; } fingers.delete(e.pointerId); if (fingers.size < 2) pinch = 0; if (touch && e.pointerId === touch.id) { touch = null; if (!PHONE) stick.style.display = 'none'; home(); } };
  addEventListener('pointerup', endTouch); addEventListener('pointercancel', endTouch);
  document.getElementById('splash')?.addEventListener('pointerdown', e => { e.stopPropagation(); if (W.looseTalk) act('splash'); else action(); }); // (T26 B2: in a loose scene the round button is water, a tap on the picture moves the line on)
  document.getElementById('jump')?.addEventListener('pointerdown', e => { e.stopPropagation(); if (!W.frozen) act('jump'); });
  for (const [id, d] of [['rotl', -1], ['rotr', 1]]) { const b = document.getElementById(id); if (!b) continue; b.hidden = !ORBIT; b.addEventListener('pointerdown', e => { e.stopPropagation(); turnBy(d); }); }

  // ---------- post (T24): the scene into one target -> the glow from it -> one pass to the screen: depth of field round you, + glow, grade, grain, sRGB ----------
  const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: Q === 'off' ? 0 : 4, resolveDepthBuffer: false });
  // orbit sees bulbs, lamps and white walls up close: a higher threshold and a tighter radius, or they bloom into blobs (T2 review)
  const bloom = Q !== 'off' ? new UnrealBloomPass(new THREE.Vector2(1, 1), ORBIT ? .35 : .5, ORBIT ? .2 : .45, ORBIT ? 1.6 : 1.25) : null; // (the addon for its targets and materials; glow() runs its steps but the last)
  if (bloom && Q === 'low') { const set = bloom.setSize.bind(bloom); bloom.setSize = (w, h) => set(Math.round(w / 2), Math.round(h / 2)); }
  const look = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false,
    uniforms: { tDiffuse: { value: null }, tBloom: { value: null }, glowK: { value: bloom ? 1 : 0 }, res: { value: new THREE.Vector2(1, 1) }, time: { value: 0 }, focus: { value: new THREE.Vector2(.5, .52) }, blur: { value: Q === 'off' ? 0 : 5.0 }, sat: { value: ORBIT ? .9 : 1.07 }, grain: { value: .022 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform sampler2D tDiffuse, tBloom; uniform vec2 res, focus; uniform float time, blur, sat, glowK, grain; varying vec2 vUv;
      void main(){
        float d = length((vUv - focus) * vec2(res.x / res.y, 1.));
        float r = smoothstep(.15, .6, d) * blur;                // sharp round you, softening the further away it is
        vec3 c;
        if (r < .3) c = texture2D(tDiffuse, vUv).rgb;
        else {
          vec4 col = vec4(0.);
          for (int i = 0; i < 16; i++) { float fi = float(i); float a = fi * 2.39996; vec2 o = vec2(cos(a), sin(a)) * sqrt((fi + .5) / 16.) * r / res; col += texture2D(tDiffuse, vUv + o); }
          c = col.rgb / 16.;
        }
        vec4 g = texture2D(tBloom, vUv); c += glowK * g.rgb * g.a;  // the glow (UnrealBloomPass's composite, as its additive blend took it: rgb × alpha); after the blur now, it is wide and soft already
        float l = dot(c, vec3(.2126, .7152, .0722));
        c = mix(vec3(l), c, sat);                                 // PALETTE: an April world, a little faded (orbit mode .9); the water is brighter than 1 going in, so it still reads
        c += vec3(.018, .004, .03) * (1. - smoothstep(0., .5, l)); // lilac lift in the darks (lo-fi)
        float v = smoothstep(.98, .35, length((vUv - .5) * vec2(1.15, 1.)));
        c *= mix(.84, 1., v);                                     // warm vignette
        float n = fract(sin(dot(vUv * res + time * 61.7, vec2(12.9898, 78.233))) * 43758.5453);
        c += (n - .5) * grain;                                    // film grain
        gl_FragColor = vec4(clamp(c, 0., 1.), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  look.uniforms.tDiffuse.value = rt.texture; if (bloom) look.uniforms.tBloom.value = bloom.renderTargetsHorizontal[0].texture; // (after the material is made: a cloned uniform would lose a target's texture)
  const screen = new FullScreenQuad(look), cc0 = new THREE.Color();
  function glow() { // UnrealBloomPass.render without its last step, the additive blend back into the scene target (a second full MSAA load and resolve): the scene target is not bound here at all
    const b = bloom, R = renderer, auto = R.autoClear, a0 = R.getClearAlpha(); R.getClearColor(cc0); R.autoClear = false; R.setClearColor(b.clearColor, 0);
    b.highPassUniforms.tDiffuse.value = rt.texture; b.highPassUniforms.luminosityThreshold.value = b.threshold; b.fsQuad.material = b.materialHighPassFilter;
    R.setRenderTarget(b.renderTargetBright); R.clear(); b.fsQuad.render(R);
    let src = b.renderTargetBright;
    for (let i = 0; i < b.nMips; i++) {
      const m = b.separableBlurMaterials[i]; b.fsQuad.material = m;
      m.uniforms.colorTexture.value = src.texture; m.uniforms.direction.value = UnrealBloomPass.BlurDirectionX; R.setRenderTarget(b.renderTargetsHorizontal[i]); R.clear(); b.fsQuad.render(R);
      m.uniforms.colorTexture.value = b.renderTargetsHorizontal[i].texture; m.uniforms.direction.value = UnrealBloomPass.BlurDirectionY; R.setRenderTarget(b.renderTargetsVertical[i]); R.clear(); b.fsQuad.render(R);
      src = b.renderTargetsVertical[i];
    }
    const u = b.compositeMaterial.uniforms; u.bloomStrength.value = b.strength; u.bloomRadius.value = b.radius; u.bloomTintColors.value = b.bloomTintColors; b.fsQuad.material = b.compositeMaterial;
    R.setRenderTarget(b.renderTargetsHorizontal[0]); R.clear(); b.fsQuad.render(R);
    R.setClearColor(cc0, a0); R.autoClear = auto;
  }
  function draw() {
    renderer.setRenderTarget(rt); renderer.render(scene, cam);
    const on = !!bloom?.enabled; if (on) glow(); look.uniforms.glowK.value = on ? 1 : 0;
    renderer.setRenderTarget(null); screen.render(renderer);
  }
  function fitCam() {
    if (ORBIT) { cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 1 ? 52 : 40; cam.updateProjectionMatrix(); return; } // CAMERA.md: landscape 40°, portrait 52°
    const a = innerWidth / innerHeight, h = a < 1 ? VIEW * 1.15 / a : VIEW; // portrait phones: keep ~17 units across
    Object.assign(cam, { left: -h * a / 2, right: h * a / 2, top: h / 2, bottom: -h / 2 }); cam.updateProjectionMatrix();
  }
  function resize() {
    fitCam();
    renderer.setSize(innerWidth, innerHeight); drawSky();
    const pr = renderer.getPixelRatio(), w = Math.round(innerWidth * pr), h = Math.round(innerHeight * pr); rt.setSize(w, h); bloom?.setSize(w, h); // (a pixel ratio change comes here too)
    look.uniforms.res.value.set(innerWidth * pr, innerHeight * pr);
  }

  // ---------- loop ----------
  const RIGHT = new THREE.Vector3(1, 0, -1).normalize(), UP = new THREE.Vector3(-1, 0, -1).normalize(), oR = new THREE.Vector3(), oF = new THREE.Vector3();
  const tmp = new THREE.Matrix4(), eu = new THREE.Euler(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), v3 = new THREE.Vector3(), fv = new THREE.Vector3(), fv2 = new THREE.Vector2();
  const flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  const clock = new THREE.Clock(); let T = 0;
  const ndc = new THREE.Vector3();
  // T27 P1b: the soft shadows under everybody's feet and paws in one draw. Each blob stays where it hangs (its place, size, .visible and opacity are still its own) but is not drawn itself; just before
  // the scene is drawn, matrices fresh, those in use are copied into one instanced disc: k = opacity, and 1 for a pet's flat one (no picture, its own colour).
  const BLOBS = 512, blobG = new THREE.CircleGeometry(1, 20), blobK = new THREE.InstancedBufferAttribute(new Float32Array(BLOBS * 2), 2).setUsage(THREE.DynamicDrawUsage); blobG.setAttribute('aK', blobK); let blobs = null; const blobS = new THREE.Vector3();
  scene.onBeforeRender = () => { let n = 0;
    for (const list of [chars, pets]) for (const c of list) { const b = c.ch.blob; if (!b || n === BLOBS) continue; b.layers.disableAll(); if (!b.visible || !c.g.children.includes(b)) continue; let on = true; for (let q = c.g; q && on; q = q.parent) on = q.visible && (q.parent !== null || q === scene); if (!on) continue; // (asleep: off its root; removed: not under the scene)
      if (!blobs) { const pet = new THREE.Color('#46284f'), m = new THREE.MeshBasicMaterial({ map: chars[0]?.ch.blob.material.map, transparent: true, depthWrite: false });
        m.onBeforeCompile = s => { s.uniforms.pet = { value: pet }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aK; varying vec2 vK;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vK = aK;');
          s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 pet; varying vec2 vK;').replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor = mix(diffuseColor, vec4(pet, 1.), vK.y); diffuseColor.a *= vK.x;'); };
        blobs = new THREE.InstancedMesh(blobG, m, BLOBS); blobs.name = 'blobs'; blobs.frustumCulled = false; blobs.renderOrder = -.5; blobs.instanceMatrix.setUsage(THREE.DynamicDrawUsage); keep(blobs); scene.add(blobs); }
      blobs.setMatrixAt(n, tmp.copy(b.matrixWorld).scale(blobS.setScalar(b.geometry.parameters.radius))); blobK.setXY(n++, b.material.opacity, b.material.map ? 0 : 1); }
    if (blobs) { blobs.count = n; blobs.instanceMatrix.clearUpdateRanges(); blobs.instanceMatrix.addUpdateRange(0, n * 16); blobs.instanceMatrix.needsUpdate = true; blobK.needsUpdate = true; } };
  const DTMAX = +(P.get('dt') || 1 / 30); // longest step per frame (?dt= lets a very slow test browser keep time)
  // adaptive quality (T24): auto starts at pixel ratio 1.5 (level 2) on a desktop too and never climbs above where it started.
  // Below 45 fps it steps down while only sharpness goes (levels 0-2 → 3), below 33 fps after that. A step down that does not make
  // frames 8 % shorter means quality was not the limit (a phone saving power runs at 30 fps whatever it draws): back up, hold 60 s.
  // With room again (over ~52 fps) it climbs back towards its start, one try every 2 minutes.
  // Sharpness goes first in small steps (on a phone screen 2x vs 1.5x is hard to see), then the soft distance, then shadow
  // detail, and only at the very end the glow and the shadows — they are most of the look. ?q= or the ရုပ်ထွက် button pins it.
  const LEVELS = [ // [pixel ratio cap, distance blur, shadow map, bloom, shadows]
    [2, 1, 2048, 1, 1], [1.75, 1, 2048, 1, 1], [1.5, 1, 2048, 1, 1], [1.25, 1, 2048, 1, 1],
    [1.25, 0, 2048, 1, 1], [1, 0, 1024, 1, 1], [1, 0, 1024, 0, 1], [1, 0, 1024, 0, 0]];
  const AQ = { lvl: -1, t: -5, sum: 0, n: 0, start: 0, from: -1, prev: 0, hold: 0, up: 0 };
  let blurBase = 0;
  const PHONE0 = ORBIT ? 2 : 1; // a phone starts here: orbit sees to the horizon, so pixel ratio ≤ 1.5 from the start
  const START = PHONE ? PHONE0 : 2; // T24: a desktop too (an M1 dropped to about that by itself; now it is there from the first frame)
  function setLevel(l) {
    l = THREE.MathUtils.clamp(l, 0, LEVELS.length - 1); if (l === AQ.lvl) return;
    const [pr, blur, map, glow, shade] = LEVELS[l];
    if (Math.min(PR, pr) !== renderer.getPixelRatio()) { renderer.setPixelRatio(Math.min(PR, pr)); if (AQ.lvl >= 0) resize(); }
    blurBase = Q === 'off' ? 0 : blur * (ORBIT ? 3.2 : 5.0); look.uniforms.blur.value = blurBase; // orbit sees to the horizon: a lighter blur, or the sky goes to mush
    if (bloom) bloom.enabled = !!glow;
    if (sun.shadow.mapSize.x !== map) { sun.shadow.mapSize.set(map, map); sun.shadow.map?.dispose(); sun.shadow.map = null; renderer.shadowMap.needsUpdate = true; }
    sun.castShadow = !!shade;
    AQ.lvl = l;
  }
  function setGfx(m) { // 'auto' | 'high' | 'lite'
    GFX = m; try { localStorage.setItem('thingyan.gfx', m); } catch {}
    AQ.t = -2; AQ.sum = AQ.n = AQ.up = AQ.hold = 0; AQ.from = -1;
    setLevel(AQ.start = m === 'high' ? 0 : m === 'lite' ? 5 : START); gfxLabel();
  }
  const gfxBtn = document.getElementById('gfx'), GFX_NAME = { auto: 'အလိုအလျောက်', high: 'အကောင်းဆုံး', lite: 'ဘက်ထရီချွေ' };
  const gfxLabel = () => { if (gfxBtn) gfxBtn.textContent = '🎨 ' + GFX_NAME[GFX]; };
  if (gfxBtn) {
    if (GFX === 'fixed') gfxBtn.hidden = true;
    gfxBtn.addEventListener('pointerdown', e => e.stopPropagation());
    gfxBtn.addEventListener('click', e => { e.stopPropagation(); setGfx({ auto: 'high', high: 'lite', lite: 'auto' }[GFX]); });
  }
  setLevel(AQ.start = GFX === 'lite' ? 5 : GFX === 'auto' ? START : PHONE && GFX !== 'high' ? PHONE0 : 0); gfxLabel(); // (?q= pins: fixed, as before)
  function adapt(raw) {
    if (GFX !== 'auto' || document.hidden || raw > .5) return; // a long hitch is loading, not the scene
    AQ.up += raw; AQ.hold -= raw; AQ.t += raw; if (AQ.t < 0) return; AQ.sum += raw; AQ.n++;
    if (AQ.t < 3) return;
    const avg = AQ.sum / AQ.n; AQ.t = AQ.sum = AQ.n = 0;
    if (AQ.from >= 0) { const from = AQ.from; AQ.from = -1; if (avg > AQ.prev * .92) { setLevel(from); AQ.hold = 60; AQ.t = -1; return; } } // the last step down did not help
    if (avg > (AQ.lvl < 3 ? 1 / 45 : 1 / 33) && AQ.hold <= 0 && AQ.lvl < LEVELS.length - 1) { AQ.prev = avg; AQ.from = AQ.lvl; setLevel(AQ.lvl + 1); AQ.t = -1; }
    else if (avg < 1 / 52 && AQ.lvl > AQ.start && AQ.up > 120) { AQ.up = 0; setLevel(AQ.lvl - 1); AQ.t = -3; } // towards the start again, every 2 minutes at most
  }
  const ROT = document.getElementById('rot');
  const SKIP = !P.has('noskip'); let drawn = 0; // T24: screens over 100 Hz draw every other frame (120 → 60, 144 → 72; 90 Hz as it is) · ?noskip (docs/perf/bench.cjs)
  // T24: three still walks an off body's whole subtree when its parent forces an update (the flag spares only the body's own matrix):
  // an off-screen body skips it all. talk.js turns the flag on before it measures one, so its numbers are fresh.
  const O3 = THREE.Object3D.prototype.updateMatrixWorld; function skipOff(force) { if (this.matrixWorldAutoUpdate) O3.call(this, force); }
  function frame(now) {
    if (SKIP && now - drawn < 10) return; drawn = now;
    if (W.paused || (ROT && !ROT.hidden)) { clock.getDelta(); return; } /* (ROT: the turn-your-phone card, pwa.js) */ // a full-screen view (the tea brewing) covers the town: don't draw it underneath
    const raw = clock.getDelta(), dt = Math.min(raw, DTMAX); T += dt; adapt(raw);
    const player = W.player, pa = player.anim;

    // player
    let ix = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
    let iy = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
    let push = 0; // the stick: how far out, 0..1 (0 = keyboard)
    if (touch) { const dx = touch.x - touch.x0, dy = touch.y0 - touch.y, l = Math.hypot(dx, dy); if (l > 10) { ix = dx / l; iy = dy / l; push = Math.min(1, l / STICK); } }
    if (W.frozen) ix = iy = 0;
    if (ORBIT) { // T35 C2: the stick and the keys are read against moveAz, not the angle on screen: it goes with a turn the player makes (took()), not with one the game makes (a swing, a shot coming back, a glide)
      moveAz += orbit.took(); const has = ix || iy, n = DIRS.reduce((k, c) => k + (keys[c] ? 1 : 0), 0), take = () => { moveAz = orbit.az; apart = null; easeT = 0; };
      if (syncAz || W.frozen && !wasFrozen) take(); syncAz = false; wasFrozen = W.frozen; /* a room entered or left, a scene begun */
      if (!has) { if ((idleT += dt) >= .12) take(); } else { if (idleT >= .12) take(); idleT = 0; /* nothing held: it is the angle on screen */
        const now = Math.atan2(ix, iy); if (Math.abs(wrap(orbit.az - moveAz)) < .004) apart = null; else apart ??= now; /* the two came apart: where the stick pointed then */
        if (apart !== null && !easeT && (push ? Math.abs(wrap(now - apart)) > Math.PI / 6 : n > heldN)) easeT = .2; /* the stick over 30° from there, or one more direction key: he steers by what he sees now */
        if (easeT > 0) { moveAz += wrap(orbit.az - moveAz) * Math.min(1, dt / easeT); if ((easeT -= dt) <= 0) { easeT = 0; apart = null; } } } /* … and the basis eases to the angle on screen in .2 s (no jump) */
      heldN = n; calm = has ? 0 : calm + dt; oR.set(Math.cos(moveAz), 0, -Math.sin(moveAz)); oF.set(-Math.sin(moveAz), 0, -Math.cos(moveAz)); }
    const mv = v3.set(0, 0, 0).addScaledVector(ORBIT ? oR : RIGHT, ix).addScaledVector(ORBIT ? oF : UP, iy);
    const moving = mv.lengthSq() > .01;
    if (moving) oMove.copy(mv).normalize();
    W.steer = moving ? oMove : null; // where the player wants to go now (T26 B5)
    // T9: light push walks, the middle jogs (the default: keyboard alone too), far out / Shift runs; talking or carrying walks instead of jogging
    let loop = !moving ? 'idle' : keys.ShiftLeft || keys.ShiftRight ? 'run' : !push ? 'jog' : push < MOVE.walkBand ? 'walk' : push < MOVE.runBand ? 'jog' : 'run';
    if (loop === 'jog' && (W.talkWith || (MOVE.carryWalk && pa.load))) loop = 'walk';
    if (W.gait) loop = W.gait(loop) ?? loop; // T23b: a mission picks the loop (sneak near the cat, carry, onladder …); the speed follows the loop
    if (!player.arrive && (!['dance', 'sit', 'huddle', 'floor', 'sleep', 'squat'].includes(pa.loop) || moving) && loop !== pa.loop) pa.setLoop(loop); // dancing / sitting (T23a: and the huddle, the floor, sleep) last until you move; a scripted walk (life.walk sets .arrive) sets its own loop; setLoop() drops any one-shot, so only on a real change
    // the speed eases (full in MOVE.accel s, a halt in MOVE.stop s); the position still takes one collide()d step a frame
    const top = moving ? pa.speed : 0, gear = ['walk', 'jog', 'run'].includes(pa.loop);
    if ((moving && !top) || (!moving && !gear && pa.loop !== 'idle') || W.frozen || Math.hypot(player.g.position.x - lastP.x, player.g.position.z - lastP.z) > 1) vMove = 0; // a one-shot that plants you, a seat, a cutscene, a teleport: no glide
    else if (top > vMove) vMove = Math.min(top, vMove + dt * top / MOVE.accel);
    else vMove = Math.max(top, vMove - dt * Math.max(vTop, top) / MOVE.stop);
    if (top) vTop = top;
    if (vMove > 0) { player.g.position.addScaledVector(oMove, vMove * dt); collide(player.g.position); }
    let turnLeft = 0;
    if (moving && top) { // face the stick: ~95% of the way in MOVE.turn s
      let d = Math.atan2(oMove.x, oMove.z) - player.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
      player.g.rotation.y += d * Math.min(1, dt * 3 / MOVE.turn); turnLeft = Math.abs(d) * Math.max(0, 1 - dt * 3 / MOVE.turn);
    }
    pa.hopGap = MOVE.hopEvery; pa.hopOK = turnLeft < .15; // the hop-skip: rarer for the player, never mid-turn
    lastP.copy(player.g.position);
    player.g.position.y = ground(player.g.position.x, player.g.position.z) + W.lift; // lift: a zone raising you (up a tree …)

    // npcs in W.idlers do a little something now and then; zone code drives everyone else
    for (const c of W.idlers) { c.idleT -= dt; if (c.idleT < 0 && !c.anim.one) { const kid = c.ch.opts.age === 'kid'; c.anim.play(pick(kid ? ['jump', 'jump', 'wave'] : ['wave', 'jump', 'wave'])); c.idleT = kid ? 1.5 + rnd() * 2 : 5 + rnd() * 8; } }
    const near = c => { if (c === player) return true; const p = c.g.parent === scene ? c.g.position : c.g.getWorldPosition(v3); return Math.abs(p.x - camTarget.x) + Math.abs(p.z - camTarget.z) < LOD; }; // far off-screen: skip the animation work
    for (const c of pets) if (near(c)) updatePet(c, dt);
    for (const f of ticks) f(dt, T);
    if (occluders.length) fadeOccluders(dt);
    if (ORBIT && occluders.length) unhide(dt);
    // people off screen: no animation, and their whole body is skipped by the renderer and the matrix update (a big crowd stays cheap)
    nap(player);
    for (const c of chars) {
      c.cool -= dt; if (c.asleep) { c.anim.skip(dt); continue; } // (skip: a one-shot still ends, scripts wait on it)
      let on = c === player;
      if (!on && c.g.visible) on = seen(c);
      if (on !== c.on) { c.on = on; c.ch.body.visible = c.ch.blob.visible = on; c.ch.body.matrixWorldAutoUpdate = on; c.ch.body.updateMatrixWorld = skipOff; if (!on) { c.ch.bucket.visible = false; if (c.ch.hang) c.ch.hang.visible = false; } }
      if (on) { c.ch.setFar?.(farOf(c)); c.anim.update(dt); } else c.anim.skip(dt);
    }

    // drops: only the live ones; hit-test only people on screen (asleep or not: whom the water meets rolls the town's dice, T27 P1b) and pets near the camera
    const hitList = []; if (live.length) for (const c of [...chars, ...pets]) if (!c.dry && c.g.visible && (c.asleep && c.ch.hips ? seen(c) : c.on ?? near(c))) { c.wp = c.g.getWorldPosition(c.wp || new THREE.Vector3()); c.hr = .3 * c.g.scale.x + .06; c.hh = 1.45 * c.g.scale.x; hitList.push(c); }
    sprayBudget = 45; let n = 0;
    for (let i = 0; i < live.length; i++) {
      const d = live[i];
      d.life -= dt; d.v.y += GRAV * dt; d.p.addScaledVector(d.v, dt);
      let dead = d.life <= 0;
      if (!dead && d.p.y < .1) { if (rnd() < (d.spray ? .05 : .18)) { const r = ringD[ri = (ri + 1) % NR]; r.x = d.p.x; r.z = d.p.z; r.t = 0; } dead = true; }
      if (!dead && !d.spray) for (const c of hitList) {
        if (c.g === d.own || Math.abs(d.p.x - c.wp.x) > c.hr || Math.abs(d.p.z - c.wp.z) > c.hr || d.p.y > c.wp.y + c.hh || d.p.y < c.wp.y) continue;
        dead = true; burst(d);
        if (c.cool <= 0) {
          c.cool = 2.5; W.onFx?.('hit', d.p);
          if (c.hit) c.hit(d);
          else {
            c.anim.soak(.6); // splashed! soaked (>_<), then shake it off, jump or cheer
            const r = c === player ? 'shake' : pick(['jump', 'shake', 'wave']);
            if (!c.anim.one || c.anim.one === 'jump') { c.anim.play(r); if (c === player || rnd() < .6) c.anim.emote({ shake: 'drop', jump: 'bang', wave: 'heart' }[r]); }
            c.onSplash?.(d);
          }
        } else if (c !== player && c.ch.wet !== undefined) c.ch.wet = Math.min(1, c.ch.wet + .02); // a stream keeps soaking them
        break;
      }
      if (dead) { d.life = 0; free.push(d); continue; }
      live[n] = d; water.setMatrixAt(n++, tmp.compose(d.p, q, sc.setScalar(d.s)));
    }
    live.length = n; water.count = n; water.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < NR; i++) {
      const r = ringD[i]; r.t += dt; const s = r.t < .5 ? 1 + r.t * 5 : 0;
      rings.setMatrixAt(i, tmp.compose(v3.set(r.x, .09, r.z), flat, sc.setScalar(s)));
    }
    rings.instanceMatrix.needsUpdate = true;

    // petals
    if (petals) {
      for (let i = 0; i < pet.length; i++) {
        const p = pet[i]; p.s += dt;
        p.p.y -= dt * .45; p.p.x += Math.sin(p.s * 1.7) * dt * .35; p.p.z += Math.cos(p.s * 1.3) * dt * .25;
        if (p.p.y < .08) { p.p.y = .08; if (p.s > 30) { p.p.copy(flowerSpots[(rnd() * flowerSpots.length) | 0]); p.s = 0; } }
        q.setFromEuler(eu.set(p.p.y > .1 ? p.s * 2 : -Math.PI / 2, p.s, 0)); // (T24: one scratch Euler, not one per petal a frame)
        petals.setMatrixAt(i, tmp.compose(p.p, q, sc.setScalar(1)));
      }
      petals.instanceMatrix.needsUpdate = true; q.identity();
    }

    // camera follow (soft, clamped so the island edge stays in view)
    v3.copy(player.g.position); v3.y = 0;
    if (W.camFocus) v3.lerp(W.camFocus, .5).setY(0); // something to watch (a cat deciding whether to trust you): frame you both
    if (camBounds) { v3.x = THREE.MathUtils.clamp(v3.x, camBounds.x0, camBounds.x1); v3.z = THREE.MathUtils.clamp(v3.z, camBounds.z0, camBounds.z1); }
    else { v3.x = THREE.MathUtils.clamp(v3.x * .6, -camClamp, camClamp); v3.z = THREE.MathUtils.clamp(v3.z * .6, -camClamp, camClamp); }
    if (ORBIT) {
      orbit.context('talk', !!(W.frozen && W.talkWith && !W.talkDirector), W.talkWith?.g.getWorldPosition(new THREE.Vector3())); // a conversation: frame the two of you (main.js talk() sets W.talkWith) — off while the T10 talk director cuts per line (?talk=0 brings this back)
      v3.y = ground(v3.x, v3.z) + .5 + W.lift; orbit.update(dt, v3, moving && !W.frozen ? { dir: oMove, kind: pa.loop === 'run' || pa.loop === 'jog' ? pa.loop : 'walk' } : null); camTarget.copy(orbit.state.target).setY(0);
    } // only the target is clamped to camBounds, never the camera: turning at the edge doesn't jump
    else { camTarget.lerp(v3, Math.min(1, dt * 3)); cam.position.copy(camTarget).add(ISO); cam.lookAt(camTarget); }
    sun.position.copy(camTarget).add(SUN); sun.target.position.copy(camTarget);
    if (sky) sky.follow(cam.position);
    look.uniforms.time.value = T % 100;
    if (ORBIT) { const el = Math.asin(THREE.MathUtils.clamp((cam.position.y - orbit.state.target.y) / Math.max(.01, cam.position.distanceTo(orbit.state.target)), -1, 1));
      look.uniforms.blur.value = blurBase * THREE.MathUtils.smoothstep(el, .3, .5); } // a low camera looks along the ground: the screen-space blur would smear the near things and the horizon together, so it fades out (T2 review)
    cam.updateMatrixWorld(); fv.copy(player.g.position); fv.y += .8; fv.project(cam); // where you are on screen: the focus follows you
    look.uniforms.focus.value.lerp(fv2.set(fv.x * .5 + .5, fv.y * .5 + .5), Math.min(1, dt * 6));
    if (PHONE && (++shadowTick & 1)) renderer.shadowMap.needsUpdate = true; // phones: shadows redrawn every other frame (the lookup follows the map, so nothing swims)
    draw(); placeBubbles();
  }
  // ---------- T27 P1: people and pets far off (docs/plans/T27-map.md) ----------
  // farOf: 0 the full body: nearer than 5 m to the lens, where a coarse outline shows its corners (docs/map/people-near.jpg) · 1 the full body with a coarse outline · 2 beyond 12 m the simple body, no outline (chibi.js setFar), back at 10.5 · 3 beyond 16 m its face is a few flat colours, back at 14.5. That distance is the nearer of from you and from the lens.
  // Always full, and never asleep (whole()): you and the gang (c.full), whoever talks. 0 too: everybody while the camera is on a story shot or a line.
  // nap: beyond 40 m from you (back at 36) asleep: no pose, no projection, no matrices, not drawn. Never more than 110 awake: the farthest sleep (a net, not a tool. T27 D5: it was 90, and with the new ground's people somebody 32–40 m off in the picture was missing round the market). The named people (c.star), whole() and riders never do.
  // Where they walk and their one-shots' clocks go on (life.js: a few sums each), so a day goes the same whoever is asleep.
  const FAR = { on: true, fine: [5, 5.5], lite: [12, 10.5], eyes: [16, 14.5], sleep: [40, 36], cap: 110, awake: 0 }, fp = new THREE.Vector3(), drowsy = [];
  const whole = c => c === W.player || c.full || c.anim.talking || c === W.talkWith;
  const placeOf = c => c.g.parent === scene ? c.g.position : c.g.getWorldPosition(fp);
  function farOf(c) {
    if (!FAR.on || whole(c) || orbit?.shot && !c.crowd) return 0; /* (crowd: folk.js) */
    const p = placeOf(c), h = W.player.g.position, e = p.distanceTo(cam.position), l = c.ch.far;
    const d = Math.min(Math.hypot(p.x - h.x, p.z - h.z), e); return d > FAR.eyes[l > 2 ? 1 : 0] ? 3 : d > FAR.lite[l > 1 ? 1 : 0] ? 2 : e < FAR.fine[l ? 0 : 1] ? 0 : 1;
  }
  function sleep(c, on) { // its branch is taken off its root while it sleeps, so nothing walks it; whose .visible is whose stays untouched (a limb removed from a sleeper's root meanwhile is back on waking: hang and unhang things on whoever is awake, or on a pivot inside the branch)
    if (on === !!c.asleep) return; c.asleep = on; if (c.on !== undefined) c.on = undefined;
    if (on) { c.limbs = c.g.children; c.g.children = []; if (c.ch.body) c.ch.body.visible = false; } else { c.g.children = [...c.limbs, ...c.g.children]; c.limbs = null; }
  }
  function nap(player) {
    const h = player.g.position, t = orbit?.shot ? orbit.state.target : h, far = c => { const p = placeOf(c); return Math.min(Math.hypot(p.x - h.x, p.z - h.z), Math.hypot(p.x - t.x, p.z - t.z)); };
    let n = 0; drowsy.length = 0;
    for (const c of chars) {
      if (!FAR.on || whole(c) || c.star || c.g.parent !== scene) { sleep(c, false); let v = true; for (let q = c.g; q && v; q = q.parent) v = q.visible; if (v) n++; continue; }
      if (!c.g.visible) continue; const d = far(c); if (d > FAR.sleep[c.asleep ? 1 : 0]) { sleep(c, true); continue; }
      c.napD = d + (c.asleep ? 2 : 0); drowsy.push(c); // (2 m of margin, so nobody flickers at the last place)
    }
    drowsy.sort((a, b) => a.napD - b.napD); for (const c of drowsy) { const on = n < FAR.cap; sleep(c, !on); if (on) n++; } FAR.awake = n;
    for (const c of pets) { sleep(c, FAR.on && !c.held && c.g.visible && far(c) > FAR.sleep[c.asleep ? 1 : 0]); if (!c.asleep) c.ch.setFar(farOf(c)); }
  }
  const seen = c => { ndc.copy(c.g.parent === scene ? c.g.position : c.g.getWorldPosition(v3)).project(cam); return ndc.x > -1.2 && ndc.x < 1.2 && ndc.y > -1.3 && ndc.y < 1.5; }; // on screen, about
  const ticks = [(dt, T) => wind.step(dt, T)]; // (the wind first)
  // ?tune (CAMERA.md §၈): the camera's numbers live; 「JSON」 copies them so they can go back into the doc
  async function tunePanel() {
    try {
      const { GUI } = await import('https://cdn.jsdelivr.net/npm/lil-gui@0.19.2/dist/lil-gui.esm.min.js');
      const gui = new GUI({ title: 'ကင်မရာ (?tune)' }), t = orbit.tune;
      const f1 = gui.addFolder('follow'); f1.add(t, 'followK', .5, 10, .1); f1.add(t, 'azK', 1, 20, .5); f1.add(t, 'distOutK', .3, 8, .1); f1.add(t, 'distInK', .3, 8, .1);
      const f2 = gui.addFolder('zoom (dist)'); f2.add(t, 'base', 6, 20, .5); for (const k of ['run', 'ride', 'war', 'talk']) f2.add(t, k, -8, 8, .5); f2.add(t, 'room', 3, 12, .5);
      const f3 = gui.addFolder('look-ahead'); f3.add(t, 'lookWalk', 0, 4, .1); f3.add(t, 'lookJog', 0, 4, .1); f3.add(t, 'lookRun', 0, 5, .1); f3.add(t, 'lookRide', 0, 6, .1); f3.add(t, 'lookK', .1, 3, .05);
      const f4 = gui.addFolder('elevation · fade'); f4.add(t, 'elevMin', .05, .6, .01); f4.add(t, 'elevMax', .4, 1.4, .01); f4.add(t, 'fade', 0, 1, .05); f4.add(t, 'autoRotate');
      const f5 = gui.addFolder('ကင်မရာ အနီး'); f5.add(NEAR.uNearIn, 'value', 0, 4, .1).name('nearIn (m)'); f5.add(NEAR.uNearOut, 'value', .5, 8, .1).name('nearOut (m)'); // T12: the near-lens fade (CAMERA.md §5)
      gui.add({ JSON: () => { const j = JSON.stringify({ ...t, nearIn: NEAR.uNearIn.value, nearOut: NEAR.uNearOut.value }); console.log('camera tune', j); navigator.clipboard?.writeText(j).catch(() => {}); } }, 'JSON');
      const tf = gui.addFolder('စကားပြော'); // T10: the talk director's shots (camera.js TALK, CAMERA.md §၆-ခ) — the next line's cut uses them
      tf.add(TALK, 'glide', 0, 1, .05); tf.add(TALK, 'back', .3, 3, .05).name('ots back (m)'); tf.add(TALK, 'third', 0, .6, .01).name('ots ⅓ offset'); tf.add(TALK, 'edge', 0, 1, .05).name('ots listener edge');
      tf.add(TALK, 'otsElev', -.1, .6, .01); tf.add(TALK, 'otsMax', 2, 8, .5); tf.add(TALK, 'otsMin', 0, 1, .05); tf.add(TALK, 'twoMin', 2, 8, .1); tf.add(TALK, 'twoK', 1, 3, .05); tf.add(TALK, 'twoElev', 0, .8, .01); tf.add(TALK, 'twoYaw', 0, 1.2, .05);
      tf.add(TALK, 'closeDist', 1, 4, .1); tf.add(TALK, 'closeElev', -.1, .5, .01); tf.add(TALK, 'closeYaw', 0, 1.2, .05); tf.add(TALK, 'wideElev', .1, 1, .01); tf.add(TALK, 'wideYaw', 0, 1.5, .05); tf.add(TALK, 'wideSpeaker', 0, 1, .05); tf.add(TALK, 'widePad', 0, 3, .1); tf.add(TALK, 'wideMin', 2, 12, .5); tf.add(TALK, 'wideMax', 4, 20, .5);
      tf.add(TALK, 'thirdPortrait', 0, .6, .01); tf.add(TALK, 'edgePortrait', 0, 1, .05); tf.add(TALK, 'cheat', 0, 2, .05).name('cheat (rad)'); tf.add(TALK, 'face', 0, 1.6, .05).name('face (rad)'); tf.add(TALK, 'pullMax', 0, 1, .05); tf.add(TALK, 'peopleR', 0, 1.5, .05); tf.add(TALK, 'peopleK', 0, 1, .05); tf.add(TALK, 'roomSpan', 20, 90, 5); tf.add(TALK, 'boxLift', 0, .6, .02);
      tf.add({ JSON: () => { const j = JSON.stringify(TALK); console.log('talk tune', j); navigator.clipboard?.writeText(j).catch(() => {}); } }, 'JSON');
      const mf = gui.addFolder('လှုပ်ရှား'); // T9: the player's legs (MOVE) and the kids' gait (chibi.js KID) — docs/plans/T9.md
      mf.add(MOVE, 'walkBand', .1, .9, .05); mf.add(MOVE, 'runBand', .3, 1, .05); mf.add(MOVE, 'accel', 0, .5, .01); mf.add(MOVE, 'stop', 0, .5, .01); mf.add(MOVE, 'turn', .02, .5, .01);
      mf.add(MOVE, 'carryWalk'); mf.add(MOVE, 'hopEvery', 1, 20, .5); mf.add(KID, 'gait', .8, 2.2, .05); mf.add(KID, 'stride', .7, 1.3, .02); mf.add(KID, 'lean', 0, .4, .01); mf.add(KID, 'hop');
      mf.add({ JSON: () => { const j = JSON.stringify({ MOVE, KID }); console.log('move tune', j); navigator.clipboard?.writeText(j).catch(() => {}); } }, 'JSON');
    } catch (e) { console.warn('?tune: lil-gui did not load', e.message); }
  }
  const bloomLook = () => { // one ပိတောက် cluster (its petals; the leaf stays the tree's), or the old ball
    const p = parts('padauk_cluster').filter(p => /^#ff/.test(p.color)); return p.length ? [mergeGeometries(p.map(p => p.geo)).scale(1.5, 1.5, 1.5), nearM(PAL.padauk, { flatShading: false })] : [new THREE.IcosahedronGeometry(.09, 0), nearM(PAL.padauk)]; };
  function start() { // call once the zone has built its set: flowers + petals need the trees
    bake();
    if (flowerSpots.length) {
      const fl = new THREE.InstancedMesh(...bloomLook(), flowerSpots.length); // in the canopy: they fade with it
      flowerSpots.forEach((p, i) => fl.setMatrixAt(i, new THREE.Matrix4().makeRotationY(i * 2.4).setPosition(p)));
      fl.castShadow = false; scene.add(fl);
      petals = new THREE.InstancedMesh(new THREE.PlaneGeometry(.11, .07), new THREE.MeshLambertMaterial({ color: PAL.padauk, side: THREE.DoubleSide }), 70);
      pet = Array.from({ length: 70 }, () => ({ p: flowerSpots[(rnd() * flowerSpots.length) | 0].clone().add(new THREE.Vector3(0, -rnd() * 2, 0)), s: rnd() * 6 }));
      scene.add(petals);
    }
    addEventListener('resize', resize); resize();
    { // T35 C6: over the picture the page itself neither scrolls nor zooms. A mouse wheel zooms; a trackpad pinch (ctrlKey) zooms; two fingers moved on a trackpad look round (sideways) and tilt (up and down)
      const el = renderer.domElement; let at = -1e9, kind = null, gs = 1;
      el.addEventListener('wheel', e => { e.preventDefault(); const gap = e.timeStamp - at; at = e.timeStamp; if (gap > 200) kind = null; /* one gesture is one kind, until 200 ms pass without an event */
        if (e.ctrlKey) { zoom(Math.exp(THREE.MathUtils.clamp(e.deltaY, -60, 60) * .01)); return; }
        kind ??= !ORBIT || e.deltaMode !== 0 || e.deltaX === 0 && Number.isInteger(e.deltaY) && Math.abs(e.deltaY) >= 50 && gap >= 150 ? 'wheel' : 'look'; /* a wheel: lines or pages, or a whole number of 50 and more straight down after a pause */
        if (kind === 'wheel') zoom(Math.exp(THREE.MathUtils.clamp(e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 300 : 1), -400, 400) * .0012)); /* CAMERA.md §၂ (it was a flat 10 %) */
        else if (!W.frozen && orbit.free) { orbit.look(e.deltaX * orbit.tune.turnPx, e.deltaY * orbit.tune.tiltPx); looked(); } }, { passive: false });
      el.addEventListener('gesturestart', e => { e.preventDefault(); gs = e.scale; }); el.addEventListener('gesturechange', e => { e.preventDefault(); if (!fingers.size) zoom(gs / e.scale); gs = e.scale; }); /* Safari on a Mac: its trackpad pinch is not a wheel event (on a phone the fingers are the pinch already) */
    }
    snapCam();
    if (ORBIT && P.has('tune')) tunePanel(); // ?tune: lil-gui for the camera numbers (docs/CAMERA.md §၈)
    renderer.setAnimationLoop(frame);
  }

  // bake: merge every static mesh into one mesh per material, so a big map is a few dozen draw calls instead of thousands.
  // Static = made with mesh()/box()/cyl() and not under anything marked keep(); call keep(obj) on what moves or changes later.
  const keep = o => { o.userData.keep = true; return o; };
  // build() runs the code-built version (its dice are part of the town's, and it is the fallback); if alt() then puts a Blender one there, the old meshes go
  function swap(build, alt) { const n0 = statics.length, r = build(), n1 = statics.length; if (alt()) for (const m of statics.splice(n0, n1 - n0)) m.removeFromParent(); return r; }
  // tall things you can walk behind (flats, shop-houses, the kyaung …): build() makes one; its meshes get their own materials,
  // so it can fade to see-through whenever it stands between the camera and you. Still baked like everything else.
  const RAY = new THREE.Ray(), ISOdir = ISO.clone().normalize(), rayHit = new THREE.Vector3();
  const between = box => { // is the box between RAY.origin and the camera?
    if (!ORBIT) { RAY.direction.copy(ISOdir); return RAY.intersectsBox(box); }
    RAY.direction.copy(cam.position).sub(RAY.origin); const d = RAY.direction.length(); RAY.direction.divideScalar(d);
    return !!RAY.intersectBox(box, rayHit) && rayHit.distanceTo(RAY.origin) < d;
  };
  // low (T27 D5): a wall lower than you: it goes see-through like the rest, but the view never swings or turns on because of it
  function occluder(build, { low = false } = {}) {
    const n0 = statics.length, r = build(), own = new Map(), box = new THREE.Box3();
    scene.updateMatrixWorld(true);
    for (const m of statics.slice(n0)) {
      if (Array.isArray(m.material)) continue;
      let c = own.get(m.material);
      if (!c) { c = m.material.clone(); c.userData.base = m.material; dress(c); own.set(m.material, c); } // clone() drops the near-fade hook: put it back
      m.material = c; box.expandByObject(m);
    }
    occluders.push({ box, low, mats: [...own.values()], a: 1 }); return r;
  }
  function fadeOccluders(dt) {
    const p = W.player.g.position, w = W.watch; // watch: something else you need to see (a cat up on a roof)
    for (const o of occluders) {
      let hit = false; for (const y of [.25, 1.1]) { RAY.origin.set(p.x, p.y + y, p.z); if (between(o.box)) { hit = true; break; } }
      if (!hit && w) { RAY.origin.set(w.x, w.y + .3, w.z); hit = between(o.box); }
      const want = hit ? (orbit?.tune.fade ?? .2) : 1; if (o.a === want) continue;
      o.a += (want - o.a) * Math.min(1, dt * 7); if (Math.abs(o.a - want) < .01) o.a = want;
      for (const c of o.mats) fadeTo(c, o.a);
    }
  }
  // T26 B1: a building between the camera and you for over HID s while you have the control (no story shot, no room, the view not being turned): the camera swings
  // T35 C1: … only when there has been no stick or key for 1 s and the player has not turned the view himself for 4 s (it used to turn while he walked, and bend his way); while he moves, the building's fade shows him
  // to the nearest 45° from which you are clear, at most once in SWING s. (See-through or not: a faded house still fills the picture.)
  const HID = 1, SWING = 4; let hidT = 0, swingAt = -99; const eyeP = new THREE.Vector3(), eyeD = new THREE.Vector3();
  const hidden = eye => { const p = W.player.g.position; for (const y of [.25, 1.1]) { RAY.origin.set(p.x, p.y + y, p.z); eyeD.copy(eye).sub(RAY.origin); const d = eyeD.length(); RAY.direction.copy(eyeD.divideScalar(d)); for (const o of occluders) if (!o.low && RAY.intersectBox(o.box, rayHit) && rayHit.distanceTo(RAY.origin) < d) return true; } return false; };
  // T27 D3: your own turn by Z / C (T35: not a drag, not the two-finger look: those stay where they were left) does not stop at a side from which you would be hidden: on, the same way round, to the next clear one, two further at most; when there is none it stops where it always did
  function clearTurn(d) { if (!d || !orbit?.free || !W.player) return; for (let k = 0; k < 3; k++) if (!hidden(orbit.eye(orbit.state.azGoal + d * k * STEP, eyeP))) { while (k-- > 0) orbit.rotate(d); return; } }
  function turnBy(d) { orbit?.rotate(d); clearTurn(d); looked(); }
  function unhide(dt) {
    if (W.frozen || !orbit.free) { hidT = HID - .3; swingAt = -99; return; } // (behind a house the moment the view comes back to you: .3 s is enough)
    if (turn || W.steer || W.player.arrive || W.camFocus || !hidden(cam.position)) { hidT = 0; return; }
    if ((hidT += dt) < HID || calm < 1 || T - lookedAt < 4 || T - swingAt < SWING) return; hidT = 0; swingAt = T;
    for (const k of [1, -1, 2, -2, 3, -3, 4]) if (!hidden(orbit.eye(orbit.state.azGoal + k * STEP, eyeP))) { orbit.swing(k); W.onSwing?.(k); return; }
  }
  // T24: a fading material is see-through only while it is below 1 (an opaque one is drawn once, front to back, and early-z
  // skips what it hides). The see-through switch changes its shader (three's OPAQUE define), so it is set only when it changes.
  // ...and so that switch does not stall the first fade (~110 ms here: the shader, and on Metal the blending pipeline made at the
  // first draw), the see-through variants are made ahead: see-through copies (kept, so their programs stay in three's cache) are
  // compiled off the frame where the browser can (KHR_parallel_shader_compile), then drawn once with the town into a 4 px target
  // like the scene's, between two frames. W.fades: more (main.js, the market roofs).
  const warm = new THREE.Group(), warmRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: rt.samples });
  function prewarm(mats, root = scene) {
    const want = new Set(mats.filter(m => !m.transparent)), seen = new Set(), add = new THREE.Scene();
    root.traverse(o => { const m = o.material; if (!o.isMesh || !want.has(m) || seen.has(m)) return; seen.add(m);
      const c = m.clone(); c.transparent = true; c.opacity = .5; c.depthWrite = false; dress(c);
      const d = new THREE.Mesh(o.geometry, c); d.receiveShadow = o.receiveShadow; d.frustumCulled = false; add.add(d); });
    if (!seen.size) return; renderer.setRenderTarget(rt); const done = renderer.extensions.has('KHR_parallel_shader_compile') ? renderer.compileAsync(add, cam, scene) : Promise.resolve(renderer.compile(add, cam, scene)); renderer.setRenderTarget(null); // (without the extension three warns; then at once, while the title is up)
    done.then(() => { scene.add(add); renderer.setRenderTarget(warmRT); renderer.render(scene, cam); renderer.setRenderTarget(null); scene.remove(add); warm.add(add); }).catch(() => {});
  }
  setTimeout(() => prewarm([...occluders.flatMap(o => o.mats), ...(W.fades ?? [])]), 1000);
  function fadeTo(c, a) { c.opacity = a; c.depthWrite = a > .95; const t = a < 1 || !!c.userData.base?.transparent; if (c.transparent !== t) { c.transparent = t; c.needsUpdate = true; } }
  // hero buildings (T2; since T29 only the market stalls): build() puts up a code-built stand-in at once; the Blender .glb (art/buildings.py) replaces it when it
  // arrives — never awaited, so the town opens as fast as before. Both fade like an occluder. place = where the .glb origin goes.
  const gltf = new GLTFLoader();
  function hero(url, { x = 0, z = 0, ry = 0 } = {}, build) {
    const before = new Set(scene.children), n0 = statics.length;
    const r = build();
    const added = scene.children.filter(c => !before.has(c)); statics.splice(n0); // the stand-in stays as it is (not baked) until the swap
    for (const c of added) keep(c);
    const occ = { box: new THREE.Box3(), mats: [], a: 1 }, own = new Map(); occluders.push(occ);
    scene.updateMatrixWorld(true);
    for (const c of added) c.traverse(m => {
      if (!m.isMesh || Array.isArray(m.material)) return;
      let k = own.get(m.material); if (!k) { k = m.material.clone(); k.userData.base = m.material; dress(k); own.set(m.material, k); }
      m.material = k; occ.box.expandByObject(m);
    });
    occ.mats = [...own.values()];
    gltf.loadAsync(url).then(g => {
      const s = g.scene, mats = new Map(), win = M(PAL.window); s.position.set(x, 0, z); s.rotation.y = ry;
      s.traverse(m => {
        if (!m.isMesh) return;
        const src = m.material; let k = mats.get(src);
        if (!k) { // Blender gives PBR; the town is flat-shaded Lambert — and a 'window' keeps the town's window colour so it glows at dusk
          k = new THREE.MeshLambertMaterial({ color: src.name === 'window' ? win.color : src.color, map: src.map, flatShading: !src.map, side: src.side });
          k.userData.base = src.name === 'window' ? win : k.clone(); mats.set(src, k);
        }
        m.material = k; m.castShadow = m.receiveShadow = true;
      });
      for (const c of added) c.removeFromParent();
      scene.add(s); s.updateMatrixWorld(true); occ.box.setFromObject(s); occ.mats = [...mats.values()];
      for (const k of occ.mats) { if (k.userData.base.emissive) k.emissive.copy(k.userData.base.emissive); fadeTo(k, occ.a); }
      { const seen = new Set(); lump(s, undefined, { colours: true, skip: m => m.userData.base === win }); s.traverse(m => m.isMesh && seen.add(m.material)); occ.mats = [...seen]; for (const k of occ.mats) { k.userData.base ??= {}; fadeTo(k, occ.a); } } prewarm(occ.mats, s); W.onHero?.(url, s);
    }).catch(e => console.warn('hero: keeping the stand-in for', url, e.message));
    return r;
  }
  function bake() {
    scene.updateMatrixWorld(true);
    const kept = o => { for (let p = o; p; p = p.parent) if (p.userData.keep) return true; return false; };
    const groups = new Map(), ctr = new THREE.Vector3();
    // plain flat colours (most of the town) merge across colours as vertex colours, in 8-unit squares so the ones off screen
    // are still skipped; a see-through building stays its own set so it can fade. Anything that changes later (glowing
    // windows, fading roofs, textures) merges by material as before. T12: street furniture (furniture(), the near-lens fade)
    // is a vertex-colour family of its own, so it keeps the fade hook (merged into the town's material it would lose it).
    const owner = new Map(); occluders.forEach((o, i) => o.mats.forEach(c => owner.set(c, i)));
    const win = M(PAL.window), vcMats = {};
    const plain = mt => mt.isMeshLambertMaterial && !mt.map && !mt.emissiveMap && !mt.vertexColors && !mt.emissive.getHex() && mt !== win && mt.userData.base !== win && !W.fades?.includes(mt) /* T29: the market's tarps fade too, so they keep a material of their own */
      && (!mt.transparent || owner.has(mt));
    // T27 P1: painted boards and other small pictures go onto shared pages (atlas.js), one material a page (and one a see-through building), merged in the same 8-unit squares as the flat
    // colours. Pictures that tile (planks, grilles), the market's fading roofs and anything that glows keep their own.
    const atlas = createAtlas(), onPage = new Map(), pageMats = {}, board = mt => mt.isMeshLambertMaterial && mt.map && !mt.emissiveMap && !mt.alphaTest && !mt.transparent && !mt.vertexColors && !mt.emissive.getHex() && mt.color.getHex() === 0xffffff && !W.fades?.includes(mt);
    for (const m of statics) if (m.parent && !kept(m) && !Array.isArray(m.material) && m.visible && board(m.material) && m.geometry.attributes.normal && atlas.fits(m.material.map, m.geometry.attributes.uv)) { const o = owner.get(m.material); onPage.set(m, atlas.add(m.material.map, o ?? (m.material.userData.near ? 'near' : 'free'))); }
    const pages = onPage.size ? atlas.finish() : [], moved = new Set(); // moved: materials whose picture went onto a page or into a tile
    for (const m of statics) {
      if (!m.parent || kept(m) || Array.isArray(m.material) || !m.visible) continue;
      let g = m.geometry; if (!g.attributes.normal) { g = g.index ? g.toNonIndexed() : g.clone(); g.computeVertexNormals(); }
      const mt = m.material, flags = (m.castShadow ? 'c' : '') + (m.receiveShadow ? 'r' : '');
      m.getWorldPosition(ctr); // T27 D4: every family is cut into squares, or the timber and zinc of the whole ward would be drawn from anywhere (a see-through building stays one)
      if (m.parent === scene && !m.position.lengthSq()) { g.boundingSphere ?? g.computeBoundingSphere(); ctr.copy(g.boundingSphere.center); } // a cable, a palm's trunk: drawn where it is, round the world's middle
      const cut = n => `|${Math.floor(ctr.x / n)},${Math.floor(ctr.z / n)}`; let key = mt.uuid + flags + (owner.has(mt) || mt.transparent || W.fades?.includes(mt) ? '' : cut(mt.userData.near ? 16 : 8)); // (…and what is or turns see-through: one mesh keeps its order)
      if (plain(mt)) {
        const o = owner.get(mt);
        const near = mt.userData.near ? 'n' : '';
        const sq = near ? 16 : 8; /* thin furniture: bigger squares, fewer draw calls */
        key = `vc${near}${mt.flatShading ? 'f' : ''}${mt.side}${flags}|` + (o ?? `${Math.floor(ctr.x / sq)},${Math.floor(ctr.z / sq)}`);
        const fam = `${near}${mt.flatShading}${mt.side}` + (o ?? '');
        const vm = vcMats[fam] ??= (x => near ? furniture(x) : x)(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: mt.flatShading, side: mt.side }));
        if (o !== undefined && !occluders[o].mats.includes(vm)) { vm.userData.base = {}; occluders[o].mats.push(vm); }
        groups.set(key, groups.get(key) ?? { mat: vm, dye: true, cast: m.castShadow, recv: m.receiveShadow, geos: [] });
      }
      let uvm; const cell = onPage.get(m);
      if (cell) { moved.add(mt); const o = owner.get(mt), near = mt.userData.near ? 'n' : ''; uvm = cell.uv.clone().multiply(mt.map.matrix);
        const fam = `pg${cell.page}${near}${mt.flatShading ? 'f' : ''}${mt.side}|${o ?? ''}`, sq = near ? 16 : 8;
        const pm = pageMats[fam] ??= (x => near ? furniture(x) : x)(new THREE.MeshLambertMaterial({ map: pages[cell.page], flatShading: mt.flatShading, side: mt.side }));
        if (o !== undefined && !occluders[o].mats.includes(pm)) { pm.userData.base = {}; occluders[o].mats.push(pm); }
        key = fam + flags + (o ?? cut(sq)); if (!groups.has(key)) groups.set(key, { mat: pm, cast: m.castShadow, recv: m.receiveShadow, geos: [] }); }
      else if (mt.map?.isTexture && mt.isMeshLambertMaterial && !mt.vertexColors && !mt.emissiveMap && mt.map.wrapS === THREE.RepeatWrapping && mt.map.wrapT === THREE.RepeatWrapping && !W.fades?.includes(mt)) { // a picture that tiles: how often is said by the uv, so one material does for every size of it
        moved.add(mt); if (mt.map.matrixAutoUpdate) mt.map.updateMatrix(); uvm = mt.map.matrix.clone(); const o = owner.get(mt), fam = ['tile', mt.map.source.uuid, mt.side, mt.flatShading, mt.alphaTest, mt.transparent, mt.opacity, mt.depthWrite, mt.color.getHex(), mt.emissive.getHex(), mt.userData.near, o].join();
        const tm = pageMats[fam] ??= (() => { const t = mt.map.clone(); t.repeat.set(1, 1); t.offset.set(0, 0); t.center.set(0, 0); t.rotation = 0; t.needsUpdate = true; const k = mt.clone(); k.map = t; k.userData = { ...mt.userData, at: mt.id }; return dress(k); })();
        if (o !== undefined && !occluders[o].mats.includes(tm)) occluders[o].mats.push(tm); key = fam + flags + (o === undefined ? cut(mt.userData.near ? 16 : 8) : ''); if (!groups.has(key)) groups.set(key, { mat: tm, cast: m.castShadow, recv: m.receiveShadow, geos: [] }); }
      if (!groups.has(key)) groups.set(key, { mat: mt, cast: m.castShadow, recv: m.receiveShadow, geos: [] });
      groups.get(key).geos.push({ g, m: m.matrixWorld, color: mt.color, uvm, sway: m.userData.sway?.out ? { ...m.userData.sway, x: m.matrixWorld.elements[12], z: m.matrixWorld.elements[14] } : m.userData.sway }); // (out: round the mesh's own middle)
      m.parent.remove(m);
    }
    for (const { mat, dye, cast, recv, geos } of groups.values()) {
      const swaying = dye && !wind.calm && geos.some(p => p.sway); if (!swaying) for (const p of geos) p.sway = null; else if (!mat.userData.sway) { mat.userData.sway = true; dress(mat); } // T33: a weight to every corner, no draw more (what has none, a wall, a trunk, a post, has 0)
      const merged = new THREE.Mesh(weld(geos, { color: !!dye, uv: !!(mat.map || mat.emissiveMap || mat.isShaderMaterial), flat: !!mat.flatShading }), mat); merged.castShadow = cast; merged.receiveShadow = recv; if (swaying && cast) merged.customDepthMaterial = wind.depth; scene.add(merged);
    }
    { const used = new Set(); scene.traverse(m => { if (m.material) for (const k of [m.material].flat()) used.add(k); }); for (const o of occluders) o.mats = o.mats.filter(k => !moved.has(k) || used.has(k)); } // (nothing is drawn with those any more: nothing to fade or prewarm)
    statics.length = 0;
  }
  // rooms: a shop interior built off the island swaps in its own walls, floor and camera box; null goes back outside
  const outside = { B, ground, camBounds, bg: null };
  function setRoom(r) { // r: { bounds, ground, camBounds, background, view }; the camera jumps straight there
    if (!r) { B = outside.B; ground = outside.ground; camBounds = outside.camBounds; scene.background = sky ? null : skyT; if (sky) { sky.visible = true; scene.fog = outside.fog ?? scene.fog; } if (town) town.group.visible = true; if (outside.view) { VIEW = outside.view; outside.view = null; fitCam(); } if (ORBIT) orbit.context('room', false); }
    else { B = r.bounds; ground = r.ground; camBounds = r.camBounds; scene.background = new THREE.Color(r.background || '#3a2a3e'); if (sky) { sky.visible = false; outside.fog ??= scene.fog; scene.fog = null; } if (town) town.group.visible = false; if (r.view) { outside.view ??= VIEW; VIEW = r.view; fitCam(); }
      if (ORBIT) { const x = (camBounds.x0 + camBounds.x1) / 2, z = (camBounds.z0 + camBounds.z1) / 2; orbit.context('room', true, { az: r.az ?? 0, floor: r.bounds, at: new THREE.Vector3(x, ground(x, z) + .5, z), dist: r.dist, elev: r.elev }); } } // inside a shop: a cut to a fixed view fitted to its floor (T35 C3; two walls are built, so no turning)
    W.ground = ground; W.bounds = B; syncAz = true; /* T35: the steering basis is taken afresh in and out of a room */
    W.player.g.position.y = ground(W.player.g.position.x, W.player.g.position.z);
  }
  function zoom(k) { if (ORBIT) return orbit.zoom(k); VIEW = THREE.MathUtils.clamp(VIEW * k, 7, 28); fitCam(); } // iso: only changes the projection
  const snapCam = () => { camTarget.copy(W.player.g.position).setY(0); if (camBounds) { camTarget.x = THREE.MathUtils.clamp(camTarget.x, camBounds.x0, camBounds.x1); camTarget.z = THREE.MathUtils.clamp(camTarget.z, camBounds.z0, camBounds.z1); } if (ORBIT) orbit.snap(v3.copy(camTarget).setY(ground(camTarget.x, camTarget.z) + .5 + W.lift)); };
  const snapClear = () => { snapCam(); if (!ORBIT || !orbit.free || !occluders.length || !hidden(cam.position)) return; for (const k of [1, -1, 2, -2, 3, -3, 4]) if (!hidden(orbit.eye(orbit.state.azGoal + k * STEP, eyeP))) { orbit.face(orbit.state.azGoal + k * STEP); snapCam(); return; } }; // T26 B1: a cut never ends behind a house
  const removeChar = c => { scene.remove(c.g); for (const list of [chars, W.idlers]) { const i = list.indexOf(c); if (i >= 0) list.splice(i, 1); } };

  const W = { THREE, scene, cam, renderer, orbit, sky, half, bounds: B, rnd, pick, seed: reseed, M, mesh, box, cyl, textTex, stripeTex, bubbleTex, solids, solid, collide, ground,
    padauk, flowerSpots, trees, sag, cables, furniture, dress, nearM, near: NEAR, wind, low: Q === 'low', bean, adopt, chars, swapTool, quality: () => AQ.lvl, setGfx, speak, setPlayer, player: null, idlers: [], addPet, pets, spawn, splash, keys, act,
    onAction: null, gait: null, handsFull: false, frozen: false, paused: false, talkDirector: false, camFocus: null, watch: null, lift: 0, tick: f => ticks.push(f), start, time: () => T, setTime, dusk: () => dusk, night: () => night, keep, swap, occluder, hero, bake, removeChar, offLimits: null, setRoom, snapCam: snapClear };
  W.looks = 0; Object.defineProperty(W, 'moveAz', { get: () => moveAz, enumerable: true }); // T35 C2: the angle the stick and the keys are read against (the bots that hold keys steer by it) · looks: how often the player has turned the view himself
  W.move = { tune: MOVE, kid: KID, speed: () => vMove }; // T9: ?tune and docs/speed/check.cjs
  W.post = { look, rt, bloom, draw }; W.occluders = occluders; W.fadeTo = fadeTo; W.far = FAR; FAR.of = farOf; if (P.has('debug')) window.W ??= W; // T24: docs/perf/look.cjs (war.html has no zone)
  return W;
}
