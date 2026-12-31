// chibi.js — cute 2.2-head character with a code-driven rig + procedural animation.
// Used by character-lab.html now, by the diorama later. No model files.
import * as THREE from 'three';
import { weld } from './lean.js?v=2';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { has, parts, model } from './props.js?v=8'; // the Blender props (docs/PROPS.md)
import { attachModel } from './gltfchibi.js?v=8'; // T19: opts.model (a loaded glTF) re-skins the character; nothing runs without it

// ---------- proportions (units ≈ 0.75 m) ----------
const UP = .2, LO = .19, ANKLE = .075;         // thigh, shin, ankle→sole (longer legs than v1)
export const HIP = UP + LO + ANKLE;            // hip height when standing
const ARM_UP = .155, ARM_LO = .135;
const HEAD_R = .3;
// ---------- hair: one smooth shell per style (no seams between pieces) ----------
// The shell is a displaced sphere: outside the skull where there is hair, tucked inside it elsewhere.
// line(az) = hairline height on the unit sphere by azimuth (0 = face, ±π = back); thick(v, az) = hair depth (× head radius).
const hairline = (F, S, K) => { const b = (F - K) / 2, ac = (F + K) / 2, a = (ac + S) / 2, c = (ac - S) / 2; return az => a + b * Math.cos(az) + c * Math.cos(2 * az); }; // front / side / back heights
const bump = (x, w) => Math.max(0, 1 - (x / w) ** 2) ** 2;
const tufts = (az, list) => list.reduce((d, [a, w, k]) => d + k * bump(az - a, w), 0);
const crownLift = v => .035 * Math.max(0, v.y) + .01 * Math.sin(Math.atan2(v.x, v.z) * 5 + v.y * 7); // a bit of volume on top + a soft wave so it isn't a helmet
const parting = (v, x0) => 1 - .45 * bump(v.x - x0, .07) * THREE.MathUtils.smoothstep(v.y, .3, .5) * THREE.MathUtils.smoothstep(v.z, -.1, .2); // shallow groove on the front-top
const SPIKES = [[0, 1, .2], [-.5, 1, .1], [.5, 1, .1], [-.3, 1, -.5], [.3, 1, -.5], [0, .9, -.8], [-.8, .8, -.2], [.8, .8, -.2]].map(d => [new THREE.Vector3(...d).normalize(), .5]);
const CREST = Array.from({ length: 10 }, (_, i) => { const b = .55 + i * .32; return [new THREE.Vector3(0, Math.sin(b), Math.cos(b)), .5 + .4 * Math.max(0, Math.sin(b))]; }); // mohawk fan: forehead → crown → nape
const spikes = (v, list, w) => list.reduce((t, [d, L]) => t + L * Math.max(0, 1 - Math.acos(Math.min(1, v.dot(d))) / w) ** 1.3, 0); // falloff by angle → a true point at each tip
const HAIR_STYLES = {
  short: { line: hairline(.5, .08, -.42), fringe: [[-.75, .22, .09], [-.3, .2, .1], [.12, .22, .08], [.55, .22, .09]], thick: v => .05 + crownLift(v) },
  buzz: { line: hairline(.6, .2, -.35), thick: () => .018 },
  spiky: { line: hairline(.52, .1, -.4), fringe: [[-.4, .2, .07], [.25, .2, .07]], thick: v => .045 + crownLift(v) + spikes(v, SPIKES, .26) },
  bob: { line: hairline(.42, -.38, -.38), blunt: true, thick: v => .05 + (.05 + .012 * Math.sin(Math.atan2(v.x, v.z) * 11)) * THREE.MathUtils.smoothstep(-v.y, -.3, .35) + crownLift(v) }, // fuller, softly wavy at the bottom
  bun: { line: hairline(.6, .05, -.5), thick: v => (.045 + crownLift(v)) * parting(v, 0) },
  pigtails: { line: hairline(.58, .0, -.5), thick: v => (.045 + crownLift(v)) * parting(v, 0) },
  mohawk: { cover: v => THREE.MathUtils.smoothstep(.22 - Math.abs(v.x), -.02, .04) * THREE.MathUtils.smoothstep(v.y - (v.z >= 0 ? .45 : -.4), -.02, .06), // shaved sides, a strip forehead → nape
    thick: v => .03 + spikes(v, CREST, .24) },
  long: { line: hairline(.6, -.35, -.55), blunt: true, thick: v => (.045 + .02 * THREE.MathUtils.smoothstep(-v.y, -.2, .4) + crownLift(v)) * parting(v, .12) },
};
const hairCache = {};
// ponytail / pigtail: a smooth teardrop hanging from the tie (y = 0) down to a soft point
const tailGeo = (r, len) => new THREE.LatheGeometry([[.02, 0], [r * .8, -len * .12], [r, -len * .36], [r * .82, -len * .66], [r * .45, -len * .88], [.004, -len]].map(([x, y]) => new THREE.Vector2(x, y)), 20);
function hairGeo(style, kid, far = false) { // far: the same shell on a coarse sphere, for the simple body (T27 P1); 'hat': coarser still, a hat hides the spikes · 'mid': for the full body from 5 m on (T27 P1b; nearer, the hairline shows steps)
  const key = style + kid + far; if (hairCache[key]) return hairCache[key];
  const st = HAIR_STYLES[style], g = far ? new THREE.SphereGeometry(HEAD_R, ...(far === 'mid' ? st.cover || style === 'spiky' ? [48, 32] : [36, 24] : far !== 'hat' && (st.cover || style === 'spiky') ? [30, 18] : far === 'hat' ? [18, 11] : [22, 14])) : st.cover || style === 'spiky' ? new THREE.SphereGeometry(HEAD_R, 80, 52) : new THREE.SphereGeometry(HEAD_R, 56, 38); // spikes need the finer mesh g.deleteAttribute('uv'); g.deleteAttribute('normal');
  const geo = mergeVertices(g), p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const az = Math.atan2(v.x, v.z), A = Math.abs(az);
    const line = st.cover ? 0 : st.line(az) - (st.fringe ? tufts(az, st.fringe) : 0) + (kid ? .06 * THREE.MathUtils.smoothstep(-A, -1.3, -.8) : 0); // kids: hairline a little higher (their brows sit higher)
    const h = v.y - line, cover = st.cover ? st.cover(v) : st.blunt ? THREE.MathUtils.smoothstep(h, -.015, .015) : THREE.MathUtils.smoothstep(h, -.02, .1);
    v.multiplyScalar(HEAD_R * (.97 + (.03 + st.thick(v, az)) * cover)); p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals(); return hairCache[key] = geo;
}

export const HEADS = { wide: [1.1, .96, .95], round: [1.02, 1, .98], tall: [.97, 1.07, .94], soft: [1.15, .92, 1.0] }; // skull squash per head shape

// ---------- body builds: torso lathe (r, y), shoulder x, hip ball r, longyi / htamein lathes (last point sits on the hem) ----------
const SLIM_SKIRTS = { longyi: [[.14, .1], [.158, .04], [.168, -.06], [.165, -.22], [.16]], htamein: [[.135, .1], [.152, .03], [.158, -.1], [.15, -.26], [.148]] };
export const BUILDS = {
  round: { torso: [[.001, -.03], [.15, -.02], [.18, .04], [.18, .14], [.168, .21], [.13, .27], [.07, .3], [.001, .31]], sh: .165, hip: .16,
    longyi: [[.17, .1], [.19, .04], [.2, -.06], [.205, -.22], [.22]], htamein: [[.165, .1], [.182, .04], [.186, -.1], [.18, -.26], [.19]] },
  slim: { torso: [[.001, -.03], [.125, -.02], [.135, .04], [.128, .12], [.14, .19], [.135, .24], [.1, .285], [.05, .305], [.001, .31]], sh: .14, hip: .135, ...SLIM_SKIRTS },
  broad: { torso: [[.001, -.03], [.112, -.02], [.118, .04], [.122, .1], [.162, .18], [.18, .23], [.138, .285], [.06, .305], [.001, .31]], sh: .172, hip: .135, ...SLIM_SKIRTS },
};

// T18: tucked shirt (longyi / htamein over short-hem tops). The band is a cuff of the skirt lathe wrapped over the shirt's lower part.
const TUCKED_TOPS = ['tank', 'tee', 'stripe', 'shirt', 'long'];
const HEM_FOLLOW = [.14, .3]; // spine-local y: the shirt follows the hips at/below the first, the spine at/above the second
const BAND_TOP = 0, RIM_GAP = .005, BAND_H = .05; // T18 review: the band top sits at the navel (hips y; the old untucked hem was at -.035) · the rim is this far outside the shirt · the cuff is this tall

// ---------- palette ----------
export const SKINS = ['#efc29c', '#d9a07a', '#b97d58'];
export const HAIR = '#2b1d1a';
const PADAUK = '#ffc83d';
export const HAIRS = ['#2b1d1a', '#4a2e22', '#7a4a2e', '#a8552f'];       // natural
export const HAIRS_DYED = ['#3b4a9a', '#2f8a6a', '#c9407a', '#d98a2b'];  // Thingyan dye jobs
export const HAIR_GREY = '#d9d3c7';
export const ACCENTS = ['#e0574f', '#ffc83d', '#4fb3d9', '#f06292', '#8bd17c', '#ff7f6b'];
export const TOPS = ['#fff6ea', '#ff7f6b', '#ffc83d', '#4fb3d9', '#8bd17c', '#f06292', '#7e57c2', '#2e3a59'];
const lighten = (c, k) => '#' + new THREE.Color(c).lerp(new THREE.Color('#fff8e8'), k).getHexString();
export const shade = (c, k) => '#' + new THREE.Color(c).lerp(new THREE.Color('#7a3b3b'), k).getHexString();
export const IRIS = ['#5a3a2a', '#2f2a3a', '#7a5230'];

const mats = {};
const mat = c => mats[c] ??= new THREE.MeshLambertMaterial({ color: c });
export const outline = new THREE.MeshBasicMaterial({ color: '#5b3a52', side: THREE.BackSide }); // shared inverted-hull outline (critters.js uses it too)
outline.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normalize(normal) * 0.02;'); };

function stripes(a, b, plaid, border) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.fillStyle = a; g.fillRect(0, 0, 64, 64); g.fillStyle = b;
  for (let i = 0; i < 64; i += 16) g.fillRect(i, 0, 8, 64);
  if (plaid) { g.globalAlpha = .45; for (let i = 0; i < 64; i += 16) g.fillRect(0, i, 64, 8); g.globalAlpha = 1; }
  if (border) { g.fillStyle = border; g.fillRect(0, 3, 64, 10); g.fillStyle = b; for (let i = 0; i < 64; i += 8) g.fillRect(i + 2, 6, 4, 4); } // canvas top = lathe v=1 = hem
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; return t;
}

// T6.5 wide / side / half / glare: drawn from the character's own eye style (round · almond tilted · sleepy squashed with a heavy lid · bead with no white),
// in that character's iris colour, so the same face still reads as that person (CHARACTERS §11).
// wide = big sclera, small iris + pupil · side = both irises pushed to the same edge · half = flat lid across the middle · glare = the flat lid slanted down towards the nose (angry)
function newEye(g, x, y, s, kind, o, iris, WH, ink) {
  const st = o.eyes, bead = st === 'bead', alm = st === 'almond', slp = st === 'sleepy';
  const rx = bead ? 15 : alm ? 30 : 27, ry = bead ? 19 : alm ? 21 : 34, ir = alm ? [17, 20, 3] : [21, 27, 5], pr = alm ? [9, 12, 5] : [11, 15, 8];
  const wide = kind === 'wide', k = wide ? .62 : kind === 'side' ? .88 : 1, dx = kind === 'side' ? rx - ir[0] * k + 6 : 0, lw = slp ? 8 : 5;
  g.save(); g.translate(x, y); if (slp) { g.translate(0, 8); g.scale(1, .65); } if (alm) g.rotate(-s * .14); if (wide) g.scale(1.15, 1.2); if (bead && wide) g.scale(1.3, 1.3);
  g.save();
  const ly = -ry * .08, oy = -ry * .5; // half: lid y · glare: lid y at the outer end (the inner end is at the middle)
  if (kind === 'half') { g.beginPath(); g.rect(-60, ly, 120, 120); g.clip(); }
  if (kind === 'glare') { const ox = s * (rx + 8), nx = -s * (rx + 8); g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox, 120); g.lineTo(nx, 120); g.lineTo(nx, 0); g.closePath(); g.clip(); }
  if (bead) {
    if (wide || kind === 'side') { g.fillStyle = WH; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fill(); g.strokeStyle = ink; g.lineWidth = 3; g.stroke(); }
    g.fillStyle = '#1e1418'; g.beginPath(); g.ellipse(dx * .6, 4, 13 * (wide ? .6 : kind === 'side' ? .8 : 1), 17 * (wide ? .6 : kind === 'side' ? .8 : 1), 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(dx * .6 - 4, -2, 4, 0, 7); g.fill();
  } else {
    g.fillStyle = WH; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fill(); g.save(); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.clip();
    g.fillStyle = iris; g.beginPath(); g.ellipse(dx, ir[2], ir[0] * k, ir[1] * k, 0, 0, 7); g.fill();
    g.fillStyle = '#1e1418'; g.beginPath(); g.ellipse(dx, pr[2], pr[0] * k * (wide ? .8 : 1), pr[1] * k * (wide ? .8 : 1), 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(dx - 7 * k, -4, 6 * k, 0, 7); g.fill(); g.restore();
    g.strokeStyle = ink; g.lineWidth = wide ? 4 : lw; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, wide ? 0 : Math.PI * 1.05, wide ? 7 : Math.PI * 1.95); g.stroke();
  }
  g.restore();
  g.strokeStyle = ink; g.lineWidth = slp ? 9 : 7; g.beginPath();
  if (kind === 'half') { g.moveTo(-rx - 3, ly); g.lineTo(rx + 3, ly); g.stroke(); }
  if (kind === 'glare') { g.moveTo(s * (rx + 6), oy); g.lineTo(-s * (rx + 6), 0); g.stroke(); }
  g.restore();
}

// ---------- face: painted on a canvas, mapped onto a patch of the head ----------
const FW = 384, FH = 256, faceCache = {};
// o.eyes round|almond|bead|sleepy · o.brows arc|flat|thin|bold · o.lips smile|grin|small|cat · o.marks none|blush|freckles|mole
// T6.5: f = { eyes, brows, mouth, extra } (CHARACTERS §14). eyes normal|blink|happy|squint|><|wide|side|half|none · brows 0|up|in|out|one ·
// mouth smile|open|o|wide|line|pout|wobble|grit · extra null|sweat|tear|lines (blush / redEye stay the character's own marks; redEar drives the ear props)
export function faceTex(o, f) {
  const eye = f.eyes, mouth = f.mouth, brow = f.brows || 0, extra = f.extra || '';
  const k = o.age === 'kid' ? 1.22 : 1, { iris, thanaka } = o;
  const key = [iris, thanaka, o.eyes, o.brows, o.lips, o.marks, k, eye, brow, mouth, extra, o.redEye ? 'r' : ''].join('|'); if (faceCache[key]) return faceCache[key];
  const c = document.createElement('canvas'); c.width = FW; c.height = FH; const g = c.getContext('2d');
  const ink = '#3a2430', WH = o.redEye ? '#ff9a9a' : '#fff'; // redEye: bloodshot whites (a face full of water all day)
  if (o.marks === 'freckles') { g.fillStyle = 'rgba(120,70,50,.6)'; for (const s of [-1, 1]) for (const [dx, dy] of [[38, 150], [54, 161], [68, 147], [47, 172]]) { g.beginPath(); g.arc(192 + s * dx, dy, 4, 0, 7); g.fill(); } }
  if (thanaka) { // ပါးပေါ်က သနပ်ခါး: round | leaf | square | dots (+ faint brush streaks)
    const T = thanaka === true ? 'round' : thanaka;
    for (const s of [-1, 1]) {
      const cx = 192 + s * 108, cy = 170; g.save(); g.translate(cx, cy); g.fillStyle = 'rgba(255,247,214,.96)';
      if (T === 'round') for (const [dx, dy, r] of [[0, 0, 30], [10 * s, -6, 22], [-8 * s, 10, 20]]) { g.beginPath(); g.arc(dx, dy, r, 0, 7); g.fill(); }
      if (T === 'leaf') { g.rotate(s * .5); g.beginPath(); g.ellipse(0, 0, 36, 20, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(214,190,130,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-30, 0); g.lineTo(30, 0); g.stroke(); }
      if (T === 'square') { g.beginPath(); g.roundRect(-34, -24, 68, 48, 10); g.fill(); }
      if (T === 'dots') for (const [dx, dy] of [[-16, 6], [2, -10], [18, 8]]) { g.beginPath(); g.arc(dx, dy, 9, 0, 7); g.fill(); }
      if (T !== 'dots') { g.strokeStyle = 'rgba(255,255,240,.55)'; g.lineWidth = 3; for (const dy of [-10, 2, 12]) { g.beginPath(); g.moveTo(-22, dy); g.quadraticCurveTo(0, dy - 4, 22, dy); g.stroke(); } }
      g.restore();
    }
  }
  if (o.marks === 'blush') for (const s of [-1, 1]) { g.fillStyle = 'rgba(240,110,120,.4)'; g.beginPath(); g.ellipse(192 + s * 74, 152, 24, 12, 0, 0, 7); g.fill(); } // over the thanaka, nearer the nose so it shows
  if (o.marks === 'mole') { g.fillStyle = '#4a2e2a'; g.beginPath(); g.arc(240, 194, 5, 0, 7); g.fill(); }
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const s of [-1, 1]) {
    const x = 192 + s * 62, y = 112;
    g.save(); g.translate(x, y); g.scale(k, k); g.translate(-x, -y);
    g.save(); // brow, moved off the character's own shape by the face's brows part (T6.5)
    const flatBrow = o.brows === 'flat' || brow === 'in' || brow === 'out' || (brow === 'one' && s < 0); // in / out are straight bars, tipped // 'one': the right brow goes high, the left one goes flat
    if (brow) { const by = y - 68; g.translate(x, by); const [dy, rot] = { up: [-10, 0], in: [6, -.5 * s], out: [-3, .5 * s], one: [s > 0 ? -10 : 8, s > 0 ? -.12 * s : 0] }[brow] || [0, 0]; g.translate(0, dy / k); /* px on the canvas: a kid's face is scaled k about the eye, and the brows sit near the top edge */ g.rotate(rot); g.translate(-x, -by); }
    g.strokeStyle = ink; g.lineWidth = { thin: 3.5, bold: 11 }[o.brows] || 6; g.beginPath();
    if (flatBrow) { g.moveTo(x - 17, y - 74); g.lineTo(x + 17, y - 74); } else g.arc(x - s * 2, y - 62, o.brows === 'bold' ? 16 : 18, Math.PI * 1.2, Math.PI * 1.8);
    g.stroke(); g.restore();
    if (eye === 'wide' || eye === 'side' || eye === 'half' || eye === 'glare') { newEye(g, x, y, s, eye, o, iris, WH, ink);
    } else if (eye === 'none') { /* goggles down: the cups hide the eyes */ }
    else if (eye === 'normal' && o.eyes === 'bead') { // small shiny bead eyes
      g.fillStyle = '#1e1418'; g.beginPath(); g.ellipse(x, y + 4, 13, 17, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 4, y - 3, 5, 0, 7); g.fill();
    } else if (eye === 'normal' && o.eyes === 'almond') { // narrower, outer corner lifted
      g.save(); g.translate(x, y); g.rotate(-s * .14); g.beginPath(); g.ellipse(0, 0, 30, 21, 0, 0, 7); g.fillStyle = WH; g.fill(); g.save(); g.clip();
      g.fillStyle = iris; g.beginPath(); g.ellipse(0, 3, 17, 20, 0, 0, 7); g.fill();
      g.fillStyle = '#1e1418'; g.beginPath(); g.ellipse(0, 5, 9, 12, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(-6, -4, 5, 0, 7); g.fill(); g.restore();
      g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, 30, 21, 0, Math.PI * 1.02, Math.PI * 1.98); g.stroke(); g.restore();
    } else if (eye === 'normal') { // round (sleepy = the same eye, half-lidded)
      const sl = o.eyes === 'sleepy';
      g.save(); if (sl) { g.translate(0, y * .35 + 8); g.scale(1, .65); }
      g.fillStyle = WH; g.beginPath(); g.ellipse(x, y, 27, 34, 0, 0, 7); g.fill();
      g.fillStyle = iris; g.beginPath(); g.ellipse(x, y + 5, 21, 27, 0, 0, 7); g.fill();
      g.fillStyle = '#1e1418'; g.beginPath(); g.ellipse(x, y + 8, 11, 15, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 8, y - 6, 7, 0, 7); g.fill(); g.beginPath(); g.arc(x + 9, y + 15, 3.5, 0, 7); g.fill();
      g.strokeStyle = ink; g.lineWidth = sl ? 8 : 5; g.beginPath(); g.ellipse(x, y, 27, 34, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); // upper lid
      g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, y, 27, 34, 0, 0, Math.PI); g.stroke(); g.restore();
    } else if (eye === 'blink') { g.strokeStyle = ink; g.lineWidth = 7; g.beginPath(); g.arc(x, y - 6, 24, Math.PI * .15, Math.PI * .85); g.stroke(); }
    else if (eye === 'happy') { g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); g.arc(x, y + 14, 24, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
    else { g.strokeStyle = ink; g.lineWidth = 7; g.beginPath(); g.moveTo(x - s * 20, y - 18); g.lineTo(x + s * 14, y); g.lineTo(x - s * 20, y + 18); g.stroke(); } // > <
    g.restore();
  }
  g.fillStyle = g.strokeStyle = '#7a2e3a'; g.lineWidth = 6;
  const lips = mouth === 'smile' ? o.lips : ['o', 'wide', 'line', 'pout', 'wobble', 'grit'].includes(mouth) ? mouth : 'open'; // 'o': the small round mouth of a talker's flap (T10)
  if (lips === 'smile') { g.beginPath(); g.moveTo(162, 192); g.quadraticCurveTo(192, 196, 222, 192); g.quadraticCurveTo(218, 232, 192, 234); g.quadraticCurveTo(166, 232, 162, 192); g.fill(); }
  if (lips === 'grin') { g.beginPath(); g.moveTo(148, 188); g.quadraticCurveTo(192, 196, 236, 188); g.quadraticCurveTo(230, 238, 192, 240); g.quadraticCurveTo(154, 238, 148, 188); g.fill(); }
  if (lips === 'small') { g.beginPath(); g.arc(192, 180, 22, Math.PI * .22, Math.PI * .78); g.stroke(); }
  if (lips === 'cat') { g.beginPath(); g.arc(178, 194, 14, 0, Math.PI); g.moveTo(220, 194); g.arc(206, 194, 14, 0, Math.PI); g.stroke(); } // ω
  if (lips === 'open') { g.beginPath(); g.ellipse(192, 208, 17, 22, 0, 0, 7); g.fill(); }
  if (lips === 'o') { g.beginPath(); g.ellipse(192, 204, 10, 12, 0, 0, 7); g.fill(); }
  if (lips === 'wide') { g.beginPath(); g.moveTo(140, 184); g.quadraticCurveTo(192, 200, 244, 184); g.quadraticCurveTo(238, 244, 192, 246); g.quadraticCurveTo(146, 244, 140, 184); g.fill(); g.fillStyle = '#e8737f'; g.beginPath(); g.ellipse(192, 234, 22, 9, 0, 0, 7); g.fill(); }
  if (lips === 'line') { g.beginPath(); g.moveTo(166, 206); g.lineTo(218, 206); g.stroke(); }
  if (lips === 'pout') { g.fillStyle = '#e8737f'; g.lineWidth = 4; g.beginPath(); g.ellipse(192, 214, 14, 9, 0, 0, 7); g.fill(); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(176, 204); g.quadraticCurveTo(192, 198, 208, 204); g.stroke(); } // lips pushed forward: a small round bump under a short bar
  if (lips === 'wobble') { g.beginPath(); g.moveTo(146, 218); for (let i = 0; i < 5; i++) g.quadraticCurveTo(146 + i * 20 + 10, i % 2 ? 246 : 192, 146 + i * 20 + 20, 218); g.stroke(); } // a wavy line, wider and deeper than a smile
  if (lips === 'grit') { g.fillStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.roundRect(152, 192, 80, 32, 9); g.fill(); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(152, 208); g.lineTo(232, 208); for (const dx of [-26, -9, 9, 26]) { g.moveTo(192 + dx, 192); g.lineTo(192 + dx, 224); } g.stroke(); }
  if (extra === 'sweat') { g.fillStyle = '#bfe6f6'; g.strokeStyle = '#4fa3c9'; g.lineWidth = 4; g.beginPath(); g.moveTo(306, 34); g.quadraticCurveTo(326, 66, 306, 76); g.quadraticCurveTo(284, 66, 306, 34); g.fill(); g.stroke(); }
  if (extra === 'tear') { g.fillStyle = '#bfe6f6'; g.strokeStyle = '#4fa3c9'; g.lineWidth = 3; g.beginPath(); g.moveTo(124, 156); g.quadraticCurveTo(138, 178, 124, 186); g.quadraticCurveTo(110, 178, 124, 156); g.fill(); g.stroke(); }
  if (extra === 'lines') { g.strokeStyle = '#5b7fd0'; g.lineWidth = 5; for (const s of [-1, 1]) for (const dx of [-12, 0, 12]) { g.beginPath(); g.moveTo(192 + s * (104 + dx), 138); g.lineTo(192 + s * (104 + dx), 178); g.stroke(); } }
  if (lips === 'smile' || lips === 'grin' || lips === 'open') { g.fillStyle = '#e8737f'; g.beginPath(); g.ellipse(192, lips === 'open' ? 220 : lips === 'grin' ? 228 : 224, 15, 8, 0, 0, 7); g.fill(); } // tongue
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return faceCache[key] = t;
}

const printCache = {}, clothCache = {}; // T27 P1: people in the same shirt share its picture (355 kB each)
const printTex = (...k) => printCache[k.join('|')] ??= drawPrint(...k), cloths = (...k) => clothCache[k.join('|')] ??= (t => { t.repeat.set(5, 1); return t; })(stripes(...k));
function drawPrint(color, ink, text, style, bib) { // shirt print, front-centred (lathe seam sits at the back); bib = overalls colour
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = color; g.fillRect(0, 0, 512, 128);
  const trim = lighten(color, .45), dark = shade(color, .22);
  if (style === 'stripe') { g.fillStyle = trim; for (let y = 18; y < 128; y += 22) g.fillRect(0, y, 512, 9); } // kids' striped tee
  if (style === 'shirt') { // button-up: collar points, placket, chest pocket
    g.fillStyle = trim; g.beginPath(); g.moveTo(226, 10); g.lineTo(254, 14); g.lineTo(240, 34); g.fill(); g.beginPath(); g.moveTo(286, 10); g.lineTo(258, 14); g.lineTo(272, 34); g.fill();
    g.strokeStyle = dark; g.lineWidth = 3; g.beginPath(); g.moveTo(256, 16); g.lineTo(256, 128); g.stroke();
    g.fillStyle = trim; for (const by of [44, 66, 88, 110]) { g.beginPath(); g.arc(262, by, 4, 0, 7); g.fill(); }
    g.strokeStyle = dark; g.lineWidth = 2.5; g.strokeRect(282, 46, 26, 24); return canvasTex(c);
  }
  if (style === 'hoodie') { // kangaroo pocket + drawstrings
    g.fillStyle = dark; g.beginPath(); g.roundRect(214, 84, 84, 36, 10); g.fill();
    g.strokeStyle = trim; g.lineWidth = 4; for (const x of [246, 266]) { g.beginPath(); g.moveTo(x, 8); g.lineTo(x + (x < 256 ? -3 : 3), 40); g.stroke(); }
    return canvasTex(c);
  }
  if (style === 'jacket') { // worn open: the tee underneath shows down the front, lapels either side
    g.fillStyle = '#fff6ea'; g.fillRect(232, 0, 48, 128);
    g.strokeStyle = dark; g.lineWidth = 5; for (const x of [230, 282]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); }
    g.fillStyle = dark; g.beginPath(); g.moveTo(232, 0); g.lineTo(214, 0); g.lineTo(232, 44); g.fill(); g.beginPath(); g.moveTo(280, 0); g.lineTo(298, 0); g.lineTo(280, 44); g.fill();
    return canvasTex(c);
  }
  if (bib) { // overalls: bib over the tummy, straps over the shoulders, two buttons
    g.fillStyle = bib; g.fillRect(212, 62, 88, 66); g.fillRect(214, 0, 14, 64); g.fillRect(284, 0, 14, 64);
    g.fillStyle = '#f2c14e'; for (const x of [221, 291]) { g.beginPath(); g.arc(x, 64, 6, 0, 7); g.fill(); }
    return canvasTex(c);
  }
  if (style === 'yinphone') { // ရင်ဖုံး: crossover flap from the collar to the side, little buttons, light hem band
    g.strokeStyle = trim; g.lineWidth = 6; g.beginPath(); g.moveTo(246, 16); g.quadraticCurveTo(262, 58, 326, 72); g.stroke();
    g.fillStyle = trim; for (const [bx, by] of [[262, 46], [286, 63], [310, 70]]) { g.beginPath(); g.arc(bx, by, 5, 0, 7); g.fill(); }
    g.fillRect(0, 100, 512, 10); return canvasTex(c);
  }
  if (style === 'taikpon') { // တိုက်ပုံ: white undershirt collar at the throat, front placket with knot buttons
    g.fillStyle = '#fff6ea'; g.beginPath(); g.moveTo(232, 8); g.lineTo(280, 8); g.lineTo(256, 44); g.fill();
    g.strokeStyle = trim; g.lineWidth = 3; g.beginPath(); g.moveTo(256, 44); g.lineTo(256, 128); g.stroke();
    g.fillStyle = trim; for (const by of [56, 76, 96]) { g.beginPath(); g.arc(256, by, 6, 0, 7); g.fill(); }
    return canvasTex(c);
  }
  if (text) { g.fillStyle = ink; g.font = '32px "Myanmar Sangam MN","Noto Sans Myanmar",Padauk,sans-serif'; g.textAlign = 'center'; g.fillText(text, 256, 74); }
  return canvasTex(c);
}
function canvasTex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

// ---------- build ----------
// opts: skin, hair ('short'|'bun'|'long'|'bob'|'pigtails'|'buzz'|'spiky'|'mohawk'), hairColor, iris,
//       top, topStyle ('tee'|'stripe'|'tank'|'long'|'shirt'|'hoodie'|'jacket'|'yinphone'|'taikpon'), print (text|''),
//       bottom ('longyi'|'htamein'|'pants'|'shorts'|'skirt'|'overalls'), bottomColor [a,b],
//       shoes ('sneaker'|'slipper'), shoeColor, hat ('none'|'band'|'goggles'|'bucket'), accent, garland, prop ('none'|'gun'),
//       flower, thanaka (false|'round'|'leaf'|'square'|'dots'), age ('adult'|'kid'|'elder'), build ('round'|'slim'|'broad'), outline,
//       face: eyes/brows/lips/marks (see faceTex), head ('wide'|'round'|'tall'|'soft'), size (root scale, overrides age), hunch, glasses, cane, redEye, shoes also 'none'; topStyle also 'yinphone' (ရင်ဖုံး) | 'taikpon' (တိုက်ပုံ)
export function makeChibi(opts = {}) {
  const o = { skin: SKINS[0], hair: 'short', hairColor: HAIRS[0], iris: IRIS[0], top: '#fff6ea', topStyle: 'tee', print: 'သင်္ကြန်', bottom: 'longyi', bottomColor: ['#3f7a5a', '#72b08b'],
    shoes: 'sneaker', shoeColor: '#c8553d', hat: 'none', accent: '#e0574f', garland: false, prop: 'none', flower: false, thanaka: 'round', age: 'adult', build: 'round', outline: false,
    eyes: 'round', brows: 'arc', lips: 'smile', marks: 'none', head: 'wide', ...opts };
  const B = BUILDS[o.build];
  if (o.shoes[0] === '#') { o.shoeColor = o.shoes; o.shoes = 'sneaker'; } // old call sites passed a colour
  if (o.thanaka === true) o.thanaka = 'round';
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const smooth = c => mats['s' + c] ??= new THREE.MeshLambertMaterial({ color: c });
  // clothes + hair get their own materials (not the shared cache) so one soaked person doesn't darken everyone in that colour
  const wetMats = [], worn = {}, vol = [];
  const wear = (c, map) => { const m = new THREE.MeshPhongMaterial({ color: map ? '#fff' : c, map, specular: 0, shininess: 60 }); m.userData.base = m.color.clone(); wetMats.push(m); return m; };
  const cloth = c => worn[c] ??= wear(c);
  const part = (geo, m, parent, x = 0, y = 0, z = 0, ol = o.outline) => {
    const mesh = new THREE.Mesh(geo, typeof m === 'string' ? smooth(m) : m); mesh.position.set(x, y, z); mesh.castShadow = true; parent.add(mesh);
    if (ol) mesh.add(new THREE.Mesh(geo, outline));
    return mesh;
  };
  const made = (name, parent, { ol = o.outline, ...opt } = {}) => { for (const p of parts(name, opt)) part(p.geo, p.color, parent, 0, 0, 0, ol); return has(name); }; // a Blender prop worn on the body: skin() merges it
  const pivot = (parent, x, y, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  // clothes hang off the body rather than being painted on it: tops drape straight from the chest to an untucked hem,
  // sleeves and trouser legs are open tubes wider than the limb inside, shorts/skirts flare
  const longSkirt = o.bottom === 'longyi' || o.bottom === 'htamein', skirt = longSkirt || o.bottom === 'skirt';
  const pants = o.bottom === 'pants', shortsLike = o.bottom === 'shorts' || o.bottom === 'overalls';
  const pantsMat = cloth(o.bottomColor[0]); pantsMat.side = THREE.DoubleSide; // open hems are seen from inside too
  const legTop = skirt || shortsLike ? o.skin : pantsMat, legLow = pants ? pantsMat : o.skin;
  const longSleeve = ['long', 'hoodie', 'jacket', 'yinphone', 'taikpon'].includes(o.topStyle), shortSleeve = ['tee', 'stripe', 'shirt'].includes(o.topStyle);
  const legK = o.age === 'kid' ? .8 : 1, up = UP * legK, lo = LO * legK, hipH = up + lo + ANKLE; // kids: shorter legs

  const hips = pivot(body, 0, hipH);
  part(new THREE.SphereGeometry(skirt ? B.hip : Math.max(B.hip, .16), 16, 10), skirt ? o.skin : pantsMat, hips, 0, .02).scale.set(1.05, .62, .9); // T18: flatter, so its top stays under the shirt's hem

  const legs = [1, -1].map(side => { // +x is the character's left (it faces +z)
    const hip = pivot(hips, side * .085, 0);
    part(new THREE.CapsuleGeometry(pants ? .08 : .066, up - .06, 4, 12), legTop, hip, 0, -up / 2); // trousers: roomy legs
    if (shortsLike) part(new THREE.CylinderGeometry(.09, .1, up * .8, 16, 1, true), pantsMat, hip, 0, -up * .4 + .02); // wide shorts leg, down to just above the knee
    const knee = pivot(hip, 0, -up);
    part(new THREE.CapsuleGeometry(pants ? .07 : .058, lo - .05, 4, 12), legLow, knee, 0, -lo / 2);
    if (pants) part(new THREE.CylinderGeometry(.07, .08, .05, 14, 1, true), pantsMat, knee, 0, -lo + .035); // hem flares over the shoe
    const foot = pivot(knee, 0, -lo);
    if (o.shoes === 'none') part(new THREE.SphereGeometry(.07, 14, 10), o.skin, foot, 0, -.04, .03).scale.set(1, .55, 1.4); // ဖိနပ်မပါ
    else if (o.shoes === 'slipper') { // ညှပ်ဖိနပ်: flat sole, bare foot, thong strap
      part(new THREE.SphereGeometry(.085, 16, 10), o.shoeColor, foot, 0, -.062, .035).scale.set(1, .22, 1.45);
      part(new THREE.SphereGeometry(.07, 14, 10), o.skin, foot, 0, -.035, .03).scale.set(1, .55, 1.35);
      part(new THREE.TorusGeometry(.05, .011, 6, 12, Math.PI), o.accent, foot, 0, -.045, .06);
    } else {
      part(new THREE.SphereGeometry(.085, 16, 10), o.shoeColor, foot, 0, -.03, .035).scale.set(1, .72, 1.45); // chunky sneaker
      part(new THREE.CylinderGeometry(.084, .084, .022, 18), '#fff6ea', foot, 0, -.064, .035).scale.set(1, 1, 1.5);
    }
    return { hip, knee, foot };
  });

  let skirtMesh = null, skirtBase = null, skirtSeat = null;
  const skirtHem = longSkirt ? -(hipH - .085) : -(up + .01); // ankle for longyi / htamein, knee for a skirt
  const skirtProf = longSkirt ? B[o.bottom] : (r => [[r, .1], [r + .012, .03], [r + .045, -.1], [r + .085]])(B.htamein[0][0]); // A-line
  // T18: the shirt is tucked into a longyi / htamein (the waist band wraps it) unless the top is a long traditional / outer one; o.tuck overrides
  const rc = Math.max(...B.torso.filter(([, y]) => y > .08).map(([r]) => r));
  const tuck = o.tuck ?? (longSkirt && TUCKED_TOPS.includes(o.topStyle));
  const rb = B.hip * 1.05 + .014;                              // waist band radius: snug over the hips (the hip ball is 1.05 x the build's hip radius)
  const skirtTop = tuck ? BAND_TOP : .1;
  if (skirt) {
    const men = o.bottom === 'longyi';
    const sp = tuck ? [[rb, BAND_TOP], [rb, BAND_TOP - BAND_H], ...skirtProf.filter(([, y]) => y === undefined || y < BAND_TOP - BAND_H - .005).map(([r, y]) => [Math.min(r, rb + .015), y])] : skirtProf; // the band: a snug cuff at the navel, then the old profile from the hips down
    const pts = sp.map(([r, y = skirtHem]) => new THREE.Vector2(r, y)), prof = []; // long segments in 2 to 3 (T18: the seated tube bends at the knee, so it needs rings there; the standing shape is the same)
    pts.forEach((v, i) => { prof.push(v); if (i < pts.length - 1) { const k = Math.max(1, Math.ceil(v.distanceTo(pts[i + 1]) / .055)); for (let j = 1; j < k; j++) prof.push(v.clone().lerp(pts[i + 1], j / k)); } });
    const geo = new THREE.LatheGeometry(prof, 20); geo.attributes.position.setUsage(THREE.DynamicDrawUsage);
    const tex = longSkirt ? cloths(o.bottomColor[0], o.bottomColor[1], men, men ? null : '#f2c14e') : cloths(o.bottomColor[0], o.bottomColor[0], false, lighten(o.bottomColor[0], .4));
    const sm = wear(null, tex); sm.side = THREE.DoubleSide; skirtMesh = part(geo, sm, hips);
    skirtBase = Float32Array.from(geo.attributes.position.array);
    const n = geo.attributes.position.count, sk = { u: new Float32Array(n), sx: new Float32Array(n), sz: new Float32Array(n), h: new Float32Array(n), wl: new Float32Array(n), fr: new Float32Array(n), key: new Float32Array(6).fill(9), done: false, r0: sp[0][0], top: skirtTop, topSeat: Math.max(skirtTop, .09), r0s: sp[0][0] };
    const hTop = tuck ? BAND_TOP - BAND_H - .01 : .1; // the standing swing leaves the band alone (the rim stays snug on the shirt)
    const uv = geo.attributes.uv;
    for (let i = 0; i < n; i++) { // per vertex, once: arc fraction down the cloth + the ring fractions the seated tube keeps
      const x = skirtBase[i * 3], y = skirtBase[i * 3 + 1], z = skirtBase[i * 3 + 2], r = Math.hypot(x, z) || 1;
      sk.u[i] = clamp01((skirtTop - y) / (skirtTop - skirtHem)); sk.sx[i] = x / r; sk.sz[i] = z / r; uv.setY(i, sk.u[i]); /* the hem border sits at the hem whatever the seated tube does with the rings */
      sk.h[i] = clamp01((hTop - y) / (hTop - skirtHem)) ** 1.6; sk.wl[i] = clamp01(.5 + x * 4.5); sk.fr[i] = clamp01(z * 5); // the standing deform's per-vertex weights
    }
    if (tuck) { // seated, the rim rides up over the lap (the thighs' tops are above the navel), still snug on the shirt there: the shirt is a cone from the band to the chest row, flattened front to back at the chest
      const yB0 = BAND_TOP - .065, rw0 = rb - RIM_GAP - .003, f = clamp01((sk.topSeat - .06 - yB0) / (.14 - yB0)), zTop0 = o.age === 'kid' ? .98 : .82;
      sk.r0s = rw0 + (rc - rw0) * f + RIM_GAP; sk.zs = (rw0 + (rc * zTop0 - rw0) * f + RIM_GAP) / sk.r0s;
    }
    skirtSeat = sk;
    if (men) part(new THREE.SphereGeometry(.05, 12, 8), cloth(o.bottomColor[0]), hips, 0, tuck ? BAND_TOP - .02 : .06, (tuck ? rb : B.longyi[1][0]) - .005); // ပုဆိုးခါးပုံစ (front knot, on the band at the navel)
  }

  const spine = pivot(hips, 0, .06);
  // top: straight drape from the chest (no painted-on waist) to a hem that hangs over whatever is underneath
  // (tucked: the hem tapers inside the longyi band.) Both have 5 rows below the chest, so the print's UVs do not move.
  const under = skirt ? Math.max(skirtProf[1][0], skirtProf[2][0]) : shortsLike ? .185 : .17;
  const hemR = Math.max(rc + .015, under + .028), rIn = rb - .03, rw = rb - RIM_GAP - .003, yB = BAND_TOP - .06; // yB: the band top in spine space
  const torsoProf = (tuck ? [[.001, yB - .04], [rIn, yB - .04], [rw, yB - .005], [rw + (rc - rw) * (.06 - yB + .005) / (.14 - yB + .005), .06], [rc, .14]] : [[.001, -.095], [hemR, -.095], [hemR - .006, -.06], [Math.max(rc * .99, skirt ? skirtProf[0][0] + .044 : under * .93), .06], [rc, .14]])
    .concat(B.torso.filter(([, y]) => y >= .2)).map(([r, y]) => new THREE.Vector2(r, y));
  const tg = new THREE.LatheGeometry(torsoProf, 32), tp = tg.attributes.position, zTop = o.age === 'kid' ? .98 : .82; // kids: round tummy
  for (let i = 0; i < tp.count; i++) tp.setZ(i, tp.getZ(i) * THREE.MathUtils.lerp(zTop, 1, THREE.MathUtils.smoothstep(-tp.getY(i), -.1, .02))); // flattened chest, round hem (T18: the flattening eases out lower, so the hip-level cloth stays inside)
  tg.computeVertexNormals();
  const torso = part(tg, wear(null, printTex(o.top, '#5a3550', o.print, o.topStyle, o.bottom === 'overalls' && o.bottomColor[0])), spine);
  torso.rotation.y = Math.PI;
  tg.attributes.position.setUsage(THREE.DynamicDrawUsage);
  const torsoBase = Float32Array.from(tp.array), torsoW = new Float32Array(tp.count), torsoIdx = []; // T18: the lower rows follow the hips, not the spine
  for (let i = 0; i < tp.count; i++) { torsoW[i] = 1 - THREE.MathUtils.smoothstep(torsoBase[i * 3 + 1], HEM_FOLLOW[0], HEM_FOLLOW[1]); if (torsoW[i] > 0) torsoIdx.push(i); }
  torso.userData.far = { hips }; // the simple body's shirt rides the hips and the spine by torsoW (skin())
  if (o.topStyle === 'hoodie') { // hood folded down behind the neck
    part(new THREE.TorusGeometry(.1, .04, 10, 20), cloth(o.top), spine, 0, .285, -.02).rotation.x = Math.PI / 2 - .2;
    part(new THREE.SphereGeometry(.11, 16, 12), cloth(o.top), spine, 0, .25, -.13).scale.set(1.15, .8, .55);
  }
  const arms = [1, -1].map(side => {
    const sh = pivot(spine, side * B.sh, .225);
    const sleeve = cloth(o.top); sleeve.side = THREE.DoubleSide;
    // shoulder cap: only as wide as the sleeve/arm and sunk a little, so it rounds the joint instead of puffing out
    part(new THREE.SphereGeometry(shortSleeve ? .068 : longSleeve ? .064 : .054, 16, 12), o.topStyle === 'tank' ? o.skin : sleeve, sh, 0, -.025).scale.y = .85;
    if (shortSleeve) part(new THREE.CylinderGeometry(.066, .09, .11, 18, 1, true), sleeve, sh, 0, -.07); // short sleeve, wide open at the end
    if (longSleeve) part(new THREE.CylinderGeometry(.064, .066, ARM_UP + .01, 16, 1, true), sleeve, sh, 0, -ARM_UP / 2 - .005);
    part(new THREE.CapsuleGeometry(.048, ARM_UP - .05, 4, 10), longSleeve ? sleeve : o.skin, sh, 0, -ARM_UP / 2 - .01);
    const elbow = pivot(sh, 0, -ARM_UP);
    if (longSleeve) part(new THREE.CylinderGeometry(.06, .074, ARM_LO - .015, 16, 1, true), sleeve, elbow, 0, -ARM_LO / 2 + .005); // loose cuff at the wrist
    part(new THREE.CapsuleGeometry(.046, ARM_LO - .06, 4, 10), longSleeve ? sleeve : o.skin, elbow, 0, -ARM_LO / 2 + .01);
    if (o.topStyle === 'taikpon') part(new THREE.CylinderGeometry(.05, .05, .03, 12), '#fff6ea', elbow, 0, -ARM_LO + .035, 0, false); // white shirt cuff
    const hand = pivot(elbow, 0, -ARM_LO);
    part(new THREE.SphereGeometry(.07, 14, 10), o.skin, hand, 0, -.01); // round mitten fist
    return { sh, elbow, hand };
  });
  if (o.garland) { // ပန်းကုံး on the chest
    const gl = pivot(spine, 0, .27, .02); gl.rotation.x = .5; gl.scale.setScalar(B.sh / .165);
    part(new THREE.TorusGeometry(.19, .028, 8, 24), '#fff6ea', gl);
    for (let k = 0; k < 10; k++) part(new THREE.SphereGeometry(.03, 8, 6), k % 2 ? PADAUK : '#ff7f6b', gl, Math.cos(k * .628) * .19, Math.sin(k * .628) * .19, 0);
  }

  const neck = pivot(spine, 0, .3);
  const HS = HEADS[o.head];
  const head = pivot(neck, 0, HEAD_R * HS[1] - .03);
  const skull = pivot(head, 0, 0); skull.scale.set(...HS); // everything on the skull shares its squash
  if (o.age === 'kid') skull.scale.multiplyScalar(1.1);
  part(new THREE.SphereGeometry(HEAD_R, 32, 20), o.skin, skull);
  // painted face patch (front ~110° x 72°)
  const ft = faceTex(o, { eyes: 'normal', brows: 0, mouth: 'smile', extra: null });
  const faceMat = new THREE.MeshLambertMaterial({ map: ft, emissive: '#ffffff', emissiveMap: ft, emissiveIntensity: .28, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }); // a little self-light keeps eye whites + thanaka bright
  const face = new THREE.Mesh(new THREE.SphereGeometry(HEAD_R * 1.004, 32, 16, Math.PI / 2 - .95, 1.9, Math.PI / 2 - .55, 1.25), faceMat); skull.add(face);
  const nose = part(new THREE.SphereGeometry(.026, 10, 8), shade(o.skin, .18), skull, 0, -.035, HEAD_R * .99, false); nose.scale.set(1.15, .85, .9);
  for (const s of [-1, 1]) part(new THREE.SphereGeometry(.05, 10, 8), o.skin, skull, s * HEAD_R * .98, -.02, 0).scale.set(.5, 1, .8); // ears

  if (o.glasses ?? o.age === 'elder') { // မျက်မှန်
    for (const s of [-1, 1]) part(new THREE.TorusGeometry(.058, .008, 6, 20), '#4a3428', skull, s * .092, .005, HEAD_R + .012, false).rotation.y = s * .32;
    part(new THREE.CylinderGeometry(.006, .006, .06, 6), '#4a3428', skull, 0, .02, HEAD_R + .02, false).rotation.z = Math.PI / 2;
  }

  // hair: one smooth shell (see HAIR_STYLES) + bun / ponytail / pigtails on top
  const hm = cloth(o.hairColor), bucket = ['bucket', 'kamauk', 'market'].includes(o.hat);
  hm.userData.spec = .1; hm.specular.setScalar(.1); hm.shininess = 30; // a little sheen even when dry
  const hv = pivot(skull, 0, 0); hv.userData.flat = .04; vol.push(hv); // wet hair sits a touch flatter (its own bone, so it can merge)
  Object.assign(part(hairGeo(o.hair, o.age === 'kid'), hm, hv).userData, { far: hairGeo(o.hair, o.age === 'kid', bucket ? 'hat' : true), mid: hairGeo(o.hair, o.age === 'kid', 'mid') });
  let tail = null;
  if (!bucket) {
    if (o.hair === 'bun') { part(new THREE.SphereGeometry(.13, 16, 12), hm, skull, 0, .3, -.12); part(new THREE.TorusGeometry(.1, .03, 8, 16), o.accent, skull, 0, .23, -.1).rotation.x = Math.PI / 2 - .3; }
    if (o.hair === 'pigtails') for (const s of [-1, 1]) {
      part(new THREE.SphereGeometry(.055, 10, 8), o.accent, skull, s * .3, .04, -.06);
      const pt = pivot(skull, s * .3, .04, -.06); pt.rotation.z = s * .45;
      part(tailGeo(.075, .32), hm, pt, 0, -.01, -.01);
    }
    if (o.hair === 'long') {
      tail = pivot(skull, 0, .14, -.27);
      part(new THREE.SphereGeometry(.05, 8, 6), o.accent, tail, 0, 0, -.02);
      part(tailGeo(.085, .38), hm, tail, 0, -.02, -.04).scale.z = .8;
    }
  }
  if (o.flower) { // ပိတောက်ပန်း: a sprig of florets tucked into the bun (or behind the ear) with a leaf
    const [fx, fy, fz] = o.hair === 'bun' ? [.12, .33, -.05] : [.25, .17, -.1];
    if (has('padauk_cluster')) { const g = pivot(skull, fx, fy + .01, fz); g.rotation.set(.3, 0, -.5); g.scale.setScalar(.95); made('padauk_cluster', g, { ol: false }); }
    else for (let i = 0; i < 6; i++) part(new THREE.IcosahedronGeometry(.032, 0), PADAUK, skull, fx + Math.cos(i * 1.05) * .045, fy + .01 + Math.sin(i * 1.05) * .04, fz + Math.sin(i * 2.1) * .02, false);
  }

  // hats / headgear
  if (o.hat === 'band') { // ခေါင်းစည်း with tails at the back
    const hb = part(new THREE.TorusGeometry(HEAD_R * 1.04, .034, 8, 28), o.accent, skull, 0, .1, 0); hb.rotation.x = Math.PI / 2 + .12;
    for (const s of [-1, 1]) { const tl = part(new THREE.CapsuleGeometry(.025, .14, 4, 8), o.accent, skull, s * .06, -.02, -.31); tl.rotation.set(.5, 0, s * .5); }
  }
  if (o.hat === 'goggles') { // pushed up on the forehead
    part(new THREE.SphereGeometry(HEAD_R * 1.1, 28, 2, 0, Math.PI * 2, .84, .13), lighten(o.accent, .25), skull, 0, 0, 0, false);
    for (const s of [-1, 1]) {
      const g = pivot(skull, s * .1, .2, .24); g.rotation.x = -.5;
      part(new THREE.TorusGeometry(.056, .02, 8, 18), o.accent, g);
      part(new THREE.CircleGeometry(.05, 18), new THREE.MeshLambertMaterial({ color: '#9fe3ff', emissive: '#6fc8ff', emissiveIntensity: .6 }), g, 0, 0, .012);
    }
  }
  if (bucket) {
    const h = pivot(skull, 0, .2, 0); h.rotation.x = .1;
    if (o.hat === 'bucket' || !made('hat_' + o.hat, h, { tint: o.accent })) { // ခမောက် / ဈေးသည် ဦးထုပ်, or the festival bucket hat
      part(new THREE.CylinderGeometry(.3, .335, .2, 26), o.accent, h, 0, .02);
      part(new THREE.CylinderGeometry(.46, .4, .035, 26), o.accent, h, 0, -.08);
      part(new THREE.TorusGeometry(.33, .015, 6, 26), lighten(o.accent, .4), h, 0, -.04).rotation.x = Math.PI / 2;
    }
  }

  // water: o.tools = which to build ('gun' in the right hand, 'bucket' hanging from the left), o.tool = which one is out
  const tools = o.tools ?? [o.tool ?? (o.prop === 'gun' ? 'gun' : 'none')];
  let gun = null;
  if (tools.includes('gun')) {
    gun = pivot(arms[1].hand, 0, -.02, .03); gun.rotation.x = -.15;
    part(new THREE.CylinderGeometry(.034, .03, .3, 12), '#ff7f3f', gun, 0, -.1, .04);
    part(new THREE.CylinderGeometry(.012, .018, .08, 8), '#ffd24d', gun, 0, -.29, .04);
    part(new THREE.SphereGeometry(.065, 12, 10), new THREE.MeshLambertMaterial({ color: '#7fd3ff', transparent: true, opacity: .85 }), gun, 0, -.08, .11).scale.set(1, 1.3, 1);
    part(new THREE.BoxGeometry(.03, .05, .09), '#ff7f3f', gun, 0, .03, .07);
  }

  let cane = null;
  if (o.cane ?? o.age === 'elder') { // တောင်ဝှေး, kept upright by the animator
    cane = pivot(arms[1].hand, 0, -.02, .02);
    part(new THREE.CylinderGeometry(.015, .015, .5, 8), '#7a4a2e', cane, 0, -.25, 0); part(new THREE.SphereGeometry(.03, 8, 6), '#7a4a2e', cane);
  }

  // T21 the silver bowl (ဖလား, carry.js's profile at hand size): origin under its base, so it sits on the right palm; o.tools has 'bowl' (Nga Zwe borrows it on day 1)
  let bowlG = null;
  if (tools.includes('bowl')) {
    bowlG = new THREE.Group(); bowlG.visible = false; root.add(bowlG);
    const prof = [[0, 0], [.1, 0], [.135, .025], [.15, .085], [.155, .09], [.14, .09], [.125, .04], [0, .025]].map(([x, y]) => new THREE.Vector2(x * .92, y * .92));
    const bm = new THREE.Mesh(new THREE.LatheGeometry(prof, 20), new THREE.MeshPhongMaterial({ color: '#dfe5ea', specular: '#ffffff', shininess: 110, side: THREE.DoubleSide })); bm.castShadow = true; const silver = model('bowl', { s: .92 }); silver?.scale.setY(.68); bowlG.add(silver ?? bm); // (a little shallower: his forearm comes over the rim)
    /* the same ဖလား as on the bench (carry.js) */
    const wm = new THREE.Mesh(new THREE.CircleGeometry(.125, 16), new THREE.MeshBasicMaterial({ color: '#8fd3f0' })); wm.rotation.x = -Math.PI / 2; wm.position.y = has('bowl') ? .07 : .068; bowlG.add(wm);
    bowlG.userData = { pour: true, pour0: 8, mouthY: has('bowl') ? .094 : .083, mouthR: .12, water: wm }; /* its water leaves over the rim (bucketPour) */
  }
  // the water bucket: origin at the top of its handle, so it hangs from the left hand; both hands swing it to throw
  const bucketG = new THREE.Group(); bucketG.visible = false; root.add(bucketG);
  const pail = model('bucket', { s: .889, tint: o.accent }); // .405 high with its handle up → the .36 every throw is built on
  if (pail) { pail.position.y = -.36; pail.name = 'pail'; if (o.outline) pail.add(new THREE.Mesh(pail.children[0].geometry, outline)); bucketG.add(pail); part(new THREE.CircleGeometry(.126, 16), '#8fd3f0', bucketG, 0, -.18, 0, false).rotation.x = -Math.PI / 2; }
  else {
    part(new THREE.CylinderGeometry(.15, .11, .22, 16), o.accent, bucketG, 0, -.25);
    part(new THREE.CircleGeometry(.14, 16), '#8fd3f0', bucketG, 0, -.15, 0, false).rotation.x = -Math.PI / 2;
    part(new THREE.TorusGeometry(.145, .012, 4, 16, Math.PI), '#5a4a52', bucketG, 0, -.14, 0, false);
  }
  const blob = new THREE.Mesh(new THREE.CircleGeometry(.34, 20), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = .005; root.add(blob);
  for (const m of vol) m.userData.sy = m.scale.y;
  const drips = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(dripGeo, dripMat); m.visible = false; root.add(m); return { m, v: 0, life: 0 }; });

  // age: kids are small with a bigger head, elders a little shorter and hunched
  const scale = o.size ?? (o.age === 'kid' ? .72 : o.age === 'elder' ? .9 : 1); // size: cast sizes (.60 small kid, .82 big kid …)
  root.scale.setScalar(scale);
  const hunch = o.hunch ?? (o.age === 'elder' ? .3 : 0), gait = o.age === 'elder' ? .7 : 1; // elders: bent + slow steps · kids: quick, from KID (read live by the animator, so ?tune moves them at once)

  // carry sockets (T4): empty pivots on the rig — whatever is parented here rides the animation. No meshes, so skin() leaves them be
  const sockets = { handR: arms[1].hand, handL: arms[0].hand, chest: pivot(spine, 0, .14, .3), back: pivot(spine, 0, .12, -.22),
    head: pivot(head, 0, HEAD_R * HS[1] * (o.age === 'kid' ? 1.1 : 1) + .06) }; // just above the hair, on the head pivot (not the squashed skull)

  const { lite, rim } = skin(body, new Set([face, torso, skirtMesh, gun, cane].filter(Boolean)), wetMats, { shirt: { torso, w: torsoW, hips }, face: { face, marks: farFace(o) } }); // the torso's outline stays its own child: the hem moves (T18)
  if (gun) fuse(gun); if (cane) fuse(cane);

  const ch = { root, body, hips, spine, neck, head, legs, arms, tail, sockets, skirtMesh, skirtBase, skirtSeat, lapR: skirt ? .105 : pants ? .095 : .105, lapMax: skirt ? skirtTop - .012 : .12, hipW: Math.max(B.hip * 1.05, .16) + .02, torso, torsoBase, torsoW, torsoIdx: Uint16Array.from(torsoIdx), tuck, face, faceKey: '', bucket: bucketG, bowl: bowlG, gun, cane, tools, tool: o.tool ?? tools[0], hang: null, blob, scale, hunch, gait, legK, hipH, skirtHem, longSkirt, opts: o,
    wet: 0, wetShown: false, wetMats, hairVol: vol, drips, bubble: null, far: 0, lite, rim };
  ch.setFar = l => setFar(ch, l);
  if (o.model) attachModel(ch, o.model, o); // T19
  return ch;
}

// ---------- one draw instead of ~60: every plain-coloured part becomes a vertex of one skinned mesh per material kind ----------
// The rig's pivots (hips, knees, shoulders, skull…) are the bones, so the animator moves them exactly as before. Parts keep
// their colour as a vertex colour. Left alone: anything textured or see-through (face, printed top, longyi), meshes the
// animator changes on their own (hair that flattens when wet, the swinging skirt), and toggled tools (gun, cane).
const skinMats = {};
// opts: own = the merged Lambert is this one's alone (a pet: its whole coat darkens when wet), every textured part merges too, by its material · shirt = the printed top, for the simple body
export function skin(body, keep, wetMats, { own = false, shirt = null, face = null, cast = false } = {}) {
  body.updateWorldMatrix(true, true);
  const toBody = new THREE.Matrix4().copy(body.matrixWorld).invert();
  const bones = [], boneIx = new Map(), sets = {}, gone = [], pool = [], far = [], maps = {}, mids = new Map(); // mids: a part (the hair) → its lighter twin, drawn instead from 5 m on (setFar 1) · pool: every plain part once; the coat, the hair and the outline are lists of triangles over its corners
  const boneAt = q => { if (!boneIx.has(q)) { boneIx.set(q, bones.length); bones.push(q); } return boneIx.get(q); };
  body.traverse(m => {
    if (!m.isMesh || m.parent.isMesh) return; // outline hulls ride with their part
    if (keep.has(m)) return;
    for (let q = m.parent; q !== body; q = q.parent) if (keep.has(q)) return;
    const mt = m.material, at = toBody.clone().multiply(m.matrixWorld);
    if (mt.emissive?.getHex() && !mt.map) { far.push({ g: coarse(m), m: at, bone: boneAt(m.parent), color: mt.color }); m.userData.near = true; return; } // (goggle glasses: a glow of their own near by, plain far off)
    if ((mt.map && !own) || mt.transparent || mt.emissive?.getHex() || !(mt.isMeshLambertMaterial || mt.isMeshPhongMaterial)) return;
    const piece = { g: m.geometry, m: at, bone: boneAt(m.parent), color: mt.color }, hull = m.children.some(c => c.material === outline), few = coarse(m);
    if (mt.map) { (maps[mt.uuid] ??= { proto: mt, list: [] }).list.push(piece); if (hull) { (sets.outline ??= { list: [] }).list.push(pool.length); pool.push(piece); } }
    else { (sets[mt.isMeshPhongMaterial ? `phong${mt.side}|${mt.specular.r}|${mt.shininess}|${mt.userData.spec || 0}` : 'lambert' + mt.side] ??= { proto: mt, list: [] }).list.push(pool.length); if (hull) (sets.outline ??= { list: [] }).list.push(pool.length); if (m.userData.mid) mids.set(pool.length, { ...piece, g: m.userData.mid }); pool.push(piece); }
    if (few) far.push({ ...piece, g: few, color: mt.userData.mean ?? mt.color, hull });
    gone.push(m);
  });
  if (shirt) far.push(farShirt(shirt, toBody.clone().multiply(shirt.torso.matrixWorld), boneAt(shirt.torso.parent), boneAt(shirt.hips)));
  const plain = far.length; if (face) for (const [g, color] of face.marks) far.push({ g, m: toBody.clone().multiply(face.face.matrixWorld), bone: boneAt(face.face.parent), color }); // (last: drawn only from 16 m on, setFar 3)
  for (const m of gone) m.removeFromParent();
  const skel = new THREE.Skeleton(bones), full = [];
  const boned = (g, list) => { const n = g.attributes.position.count, si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4); let o = 0;
    for (const p of list) { const k = p.g.attributes.position.count; if (p.si) { si.set(p.si, o * 4); sw.set(p.sw, o * 4); } else for (let i = o; i < o + k; i++) { si[i * 4] = p.bone; sw[i * 4] = 255; } o += k; }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); g.computeBoundingSphere(); return g; };
  const put = (g, mt) => { const sm = new THREE.SkinnedMesh(g, mt); body.add(sm); sm.updateMatrixWorld(true); sm.bind(skel, sm.matrixWorld);
    sm.boundingSphere = g.boundingSphere.clone(); sm.boundingSphere.radius += .5; return sm; }; // limbs swing past the pose it was bound in
  for (const [i, p] of mids) { mids.set(i, pool.length); pool.push(p); }
  const all = boned(weld(pool, { index: false }), pool), from = all.userData.from;
  const lay = list => { let k = 0; for (const i of list) { const g = pool[i].g; k += g.index?.count ?? g.attributes.position.count; }
    const ix = new Uint16Array(k); k = 0; for (const i of list) { const g = pool[i].g, o = from[i][0], n = g.index?.count ?? g.attributes.position.count; for (let j = 0; j < n; j++) ix[k++] = o + (g.index ? g.index.getX(j) : j); }
    const g = new THREE.BufferGeometry(); for (const [n, a] of Object.entries(all.attributes)) g.setAttribute(n, a); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.boundingSphere = all.boundingSphere; return g; };
  for (const [key, { proto: pr, list }] of Object.entries(sets)) {
    const mt = key === 'outline' ? outline : pr.isMeshLambertMaterial ? own ? new THREE.MeshLambertMaterial({ vertexColors: true, side: pr.side }) : skinMats[key] ??= new THREE.MeshLambertMaterial({ vertexColors: true, side: pr.side })
      : new THREE.MeshPhongMaterial({ vertexColors: true, side: pr.side, specular: pr.specular, shininess: pr.shininess }); // per person: it darkens when they're soaked
    if (mt.isMeshPhongMaterial || (own && mt !== outline)) { mt.userData.base = mt.color.clone(); mt.userData.spec = pr.userData.spec; wetMats.push(mt); }
    const g = lay(list);
    const sm = put(g, mt); sm.castShadow = cast && mt !== outline; full.push(sm); if (mt !== outline && list.some(i => mids.has(i))) sm.userData.lay = [g, lay(list.map(i => mids.get(i) ?? i))];
  }
  for (const { proto, list } of Object.values(maps)) { const sm = put(boned(weld(list, { uv: true, color: false }), list), proto); sm.castShadow = cast; full.push(sm); }
  const lite = put(boned(weld(far), far), skinMats.far ??= new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); lite.visible = false; lite.userData.lite = true; // T27 P1: the simple body, on the same bones: every motion works on it as it is
  if (face) { lite.geometry.userData.body = lite.geometry.userData.from[plain][1]; lite.geometry.setDrawRange(0, lite.geometry.userData.body); }
  // T27 P1b: the outline of the simple body's own parts (its corners, a list of triangles more): what everybody but the five wears round the full body (setFar 1)
  const G = lite.geometry, at = G.userData.from, ix = []; far.forEach((p, i) => { if (p.hull) for (let j = at[i][1], e = at[i + 1]?.[1] ?? G.index.count; j < e; j++) ix.push(G.index.getX(j)); });
  const few = new THREE.BufferGeometry(); for (const [n, a] of Object.entries(G.attributes)) if (n !== 'color') few.setAttribute(n, a); few.setIndex(ix); few.boundingSphere = G.boundingSphere;
  const rim = ix.length ? put(few, outline) : null; if (rim) { rim.visible = false; rim.userData.lite = true; }
  return { full, lite, rim };
}

// ---------- T27 P1: people far off ----------
// setFar(0) all of it · 1 the same with a coarse outline, lighter hair and face patch (the fine outline was nearly half of a person) · 2 the simple body, no outline (it is a pixel wide out there): one draw for head, hair, hat, shirt and limbs, made of the
// same parts with fewer faces, + the skirt (its cloth is worked out each frame anyway), the face and what they carry · 3 the same, the face not a picture any more but two dark eyes and the thanaka in the simple body's colours: one draw less
const FEW = { // three's own shapes again with fewer sides, by size
  SphereGeometry: p => { const r = p.radius, [w, h] = r > .25 ? [16, 10] : r > .1 ? [9, 6] : r > .06 ? [7, 5] : [5, 4]; return new THREE.SphereGeometry(r, Math.min(w, p.widthSegments), Math.min(h, p.heightSegments), p.phiStart, p.phiLength, p.thetaStart, p.thetaLength); },
  CapsuleGeometry: p => new THREE.CapsuleGeometry(p.radius, p.length, 1, 6),
  CylinderGeometry: p => new THREE.CylinderGeometry(p.radiusTop, p.radiusBottom, p.height, Math.min(p.radialSegments, p.radiusTop > .2 ? 12 : 7), 1, p.openEnded, p.thetaStart, p.thetaLength),
  CircleGeometry: p => new THREE.CircleGeometry(p.radius, 7),
  TorusGeometry: p => p.radius < .06 ? null : new THREE.TorusGeometry(p.radius, p.tube, 4, Math.min(p.tubularSegments, p.radius > .2 ? 12 : 8), p.arc), // (sandal straps and the glasses' rims go)
  LatheGeometry: p => new THREE.LatheGeometry(p.points, 7),
};
const fewCache = new Map();
function coarse(m) { // a part's coarse geometry (shared: nobody writes in it), null: this part goes
  const g = m.geometry, own = m.userData.far; if (own) return own; const f = FEW[g.type]; if (!f) return g;
  const k = g.type + JSON.stringify(g.parameters); if (!fewCache.has(k)) fewCache.set(k, f(g.parameters)); return fewCache.get(k);
}
const swatch = document.createElement('canvas'); swatch.width = 16; swatch.height = 12; const swG = swatch.getContext('2d', { willReadFrequently: true });
function farShirt({ torso, w }, m, spine, hips) { // every other column of the shirt's lathe, its print as colours by the row
  const src = torso.geometry, P = src.attributes.position, N = src.attributes.normal, U = src.attributes.uv, S = 32, R = P.count / (S + 1), pos = [], nor = [], col = [], si = [], sw = [], ix = [], c = new THREE.Color(), T = torso.material.map;
  if (!T.userData.few) { swG.drawImage(T.image, 0, 0, 16, 12); T.userData.few = swG.getImageData(0, 0, 16, 12).data; } const px = T.userData.few;
  for (let i = 0; i <= S; i += 2) for (let j = 0; j < R; j++) { const k = i * R + j, h = Math.round(w[k] * 255); pos.push(P.getX(k), P.getY(k), P.getZ(k)); nor.push(N.getX(k), N.getY(k), N.getZ(k)); const x = Math.floor(U.getX(k) * 16) % 16, y = Math.min(11, Math.floor((1 - U.getY(k)) * 12)), q = (y * 16 + x) * 4;
    c.setRGB(px[q] / 255, px[q + 1] / 255, px[q + 2] / 255, THREE.SRGBColorSpace); col.push(c.r, c.g, c.b); si.push(spine, hips, 0, 0); sw.push(255 - h, h, 0, 0); }
  for (let i = 0; i < S / 2; i++) for (let j = 0; j < R - 1; j++) { const a = i * R + j, b = a + R; ix.push(a, b, a + 1, b + 1, a + 1, b); }
  const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)); return { g: g.setIndex(ix), m, si, sw };
}
const faceFar = new THREE.SphereGeometry(HEAD_R * 1.012, 12, 7, Math.PI / 2 - .95, 1.9, Math.PI / 2 - .55, 1.25), faceMid = new THREE.SphereGeometry(HEAD_R * 1.004, 16, 8, Math.PI / 2 - .95, 1.9, Math.PI / 2 - .55, 1.25); // (mid: half the steps each way, still finer than the head under it)
const markCache = {}, DARK = new THREE.Color('#3a2a30'), OPEN = new THREE.Color('#5e4e50') /* white, iris and pupil together */, CREAM = new THREE.Color('#fff3d0');
function farFace(o) { // eyes and thanaka as little discs on the head, where faceTex paints them (its pixels → the face patch): [geometry, colour]
  const k = o.age === 'kid' ? 1.22 : 1, disc = (px, py, rx, ry) => markCache[[px, py, rx, ry]] ??= (() => { const g = new THREE.CircleGeometry(1, 8), P = g.attributes.position, N = g.attributes.normal;
    for (let i = 0; i < P.count; i++) { const f = Math.PI / 2 - .95 + (px + P.getX(i) * rx) / FW * 1.9, t = Math.PI / 2 - .55 + (py - P.getY(i) * ry) / FH * 1.25, x = -Math.cos(f) * Math.sin(t), y = Math.cos(t), z = Math.sin(f) * Math.sin(t), q = HEAD_R * 1.015; P.setXYZ(i, x * q, y * q, z * q); N.setXYZ(i, x, y, z); } return g; })();
  const out = [], bead = o.eyes === 'bead', low = o.eyes === 'almond' || o.eyes === 'sleepy'; for (const s of [-1, 1]) { out.push([disc(192 + s * 62, 116, (bead ? 14 : 23) * k, (bead ? 18 : low ? 18 : 29) * k), bead || low ? DARK : OPEN]); if (o.thanaka) out.push([disc(192 + s * 108, 170, o.thanaka === 'dots' ? 18 : 32, o.thanaka === 'leaf' || o.thanaka === 'dots' ? 18 : 27), CREAM]); }
  return out;
}
export function setFar(ch, l) {
  if (l === ch.far || ch.glb || !ch.lite) return; ch.far = l;
  if (!ch.hulls) { ch.hulls = []; ch.fulls = []; ch.root.traverse(m => { if (!m.isMesh || m === ch.rim) return; if (m.material === outline && m.isSkinnedMesh) ch.hulls.push(m); else if (m === ch.torso || m.material === outline || m.userData.near || (m.isSkinnedMesh && m !== ch.lite)) ch.fulls.push(m); }); if (ch.face) { ch.faceNear = ch.face.geometry; if (!faceFar.boundingBox) { ch.faceNear.computeBoundingBox(); faceFar.boundingBox = faceMid.boundingBox = ch.faceNear.boundingBox; } } } // (one box for all three faces: talk.js frames a head by it)
  for (const m of ch.hulls) m.visible = l < 1, m.userData.far0 = l > 0; for (const m of ch.fulls) { m.visible = l < 2; m.userData.far0 = l > 1; if (m.userData.lay) m.geometry = m.userData.lay[l ? 1 : 0]; } ch.lite.visible = l > 1; if (ch.lite.geometry.userData.body) ch.lite.geometry.setDrawRange(0, l > 2 ? Infinity : ch.lite.geometry.userData.body); if (ch.rim) ch.rim.visible = l === 1; if (ch.face) { ch.face.geometry = [ch.faceNear, faceMid, faceFar, faceFar][l]; ch.face.visible = l < 3; ch.face.userData.far0 = l > 2; }
}
// a held tool that is shown and hidden as a whole (squirter, cane): its plain parts in one mesh, its outline in another
function fuse(group) {
  group.updateMatrixWorld(true); const inv = group.matrixWorld.clone().invert(), solid = group.children.filter(m => m.isMesh && !m.material.transparent && !m.material.map), out = [];
  for (const hull of [false, true]) { const list = solid.filter(m => !hull || m.children.some(c => c.material === outline)).map(m => ({ g: m.geometry, m: inv.clone().multiply(m.matrixWorld), color: m.material.color }));
    if (list.length) { const k = new THREE.Mesh(weld(list, { color: !hull }), hull ? outline : skinMats.lambert0 ??= new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.FrontSide })); k.castShadow = !hull; out.push(k); } }
  for (const m of solid) m.removeFromParent(); if (out.length) group.add(...out);
}

const dripGeo = new THREE.SphereGeometry(.022, 6, 4), dripMat = new THREE.MeshBasicMaterial({ color: '#bfeaff' });

// emote bubbles above the head: drop (soaked) | note (dancing) | bang (surprised) | heart (loving it). Drawn, not emoji, so every device matches
const emoteCache = {};
export function emoteTex(kind) {
  if (emoteCache[kind]) return emoteCache[kind];
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#fffaf0'; g.strokeStyle = '#5b3a52'; g.lineWidth = 7;
  g.beginPath(); g.arc(64, 58, 46, 0, 7); g.moveTo(52, 100); g.lineTo(64, 122); g.lineTo(76, 100); g.fill(); g.stroke(); // bubble + tail
  g.fillStyle = '#fffaf0'; g.fillRect(50, 92, 28, 10); // hide the seam between bubble and tail
  if (kind === 'drop') { g.fillStyle = '#3fa7e0'; g.beginPath(); g.moveTo(64, 22); g.quadraticCurveTo(88, 52, 86, 66); g.arc(64, 66, 22, 0, Math.PI); g.quadraticCurveTo(40, 52, 64, 22); g.fill();
    g.fillStyle = '#d8f2ff'; g.beginPath(); g.ellipse(56, 64, 5, 9, -.3, 0, 7); g.fill(); }
  if (kind === 'note') { g.fillStyle = '#e0578a'; g.save(); g.translate(52, 80); g.rotate(-.4); g.beginPath(); g.ellipse(0, 0, 15, 11, 0, 0, 7); g.fill(); g.restore();
    g.fillRect(62, 28, 7, 52); g.beginPath(); g.moveTo(69, 28); g.quadraticCurveTo(92, 38, 86, 60); g.quadraticCurveTo(84, 44, 69, 44); g.fill(); }
  if (kind === 'bang') { g.fillStyle = '#e8862e'; g.beginPath(); g.roundRect(56, 20, 16, 50, 8); g.fill(); g.beginPath(); g.arc(64, 84, 9, 0, 7); g.fill(); }
  if (kind === 'dots') { g.fillStyle = '#5b3a52'; for (const x of [42, 64, 86]) { g.beginPath(); g.arc(x, 60, 8, 0, 7); g.fill(); } } // chatting
  if (kind === 'haha') { g.strokeStyle = '#e0578a'; g.lineWidth = 8; g.lineCap = 'round'; for (const [x, y] of [[48, 44], [80, 44]]) { g.beginPath(); g.arc(x, y + 12, 12, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
    g.fillStyle = '#e0578a'; g.beginPath(); g.arc(64, 70, 18, 0, Math.PI); g.fill(); } // laughing
  if (kind === 'heart') { g.fillStyle = '#e0574f'; g.beginPath(); g.moveTo(64, 88); g.bezierCurveTo(26, 64, 34, 26, 64, 44); g.bezierCurveTo(94, 26, 102, 64, 64, 88); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return emoteCache[kind] = t;
}

let _blob;
function blobTex() {
  if (_blob) return _blob;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, 'rgba(70,40,80,.45)'); r.addColorStop(1, 'rgba(70,40,80,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); return _blob = new THREE.CanvasTexture(c);
}

// ---------- animation ----------
const KEYS = ['x', 'y', 'sy', 'hipsRy', 'hipsRz', 'spineRx', 'spineRy', 'spineRz', 'headRx', 'headRy', 'headRz',
  'legLx', 'legRx', 'legLy', 'legRy', 'legLz', 'legRz', 'kneeL', 'kneeR', 'footL', 'footR', /* legLy / legRy (T21): the thigh's own twist, for crossed legs */
  'armLx', 'armLz', 'armRx', 'armRz', 'elbowL', 'elbowR', 'handLz', 'handRz', 'hold', 'lie']; /* lie (T21) 0..1: the whole body laid over onto its right side (the sleep loop) */
const base = () => Object.fromEntries(KEYS.map(k => [k, k === 'sy' ? 1 : 0]));
const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
const clamp01 = t => Math.min(1, Math.max(0, t));

// loops: idle | walk | run | dance | sit | eat (seated, spoon to mouth) | vend (low stool, fanning) | squat | ready (chinlone stance)
//        | push (a cart) | carry (a tray at the chest) | cycle (pedalling; the zone moves the bike) | coast (on the saddle, feet still: stopped or parked)
// one-shots: jump | splash (bucket throw) | squirt (water gun) | shake | wave | kadaw | kick (chinlone) | laugh | call (vendor beckon)
//            | sitdown | standup
// anim.chat = 'speak' | 'listen' | null: an upper-body layer over idle / sit / eat / vend for people talking in a group
// anim.talking = true: the mouth flaps (open / o / smile, ~7 Hz with a little jitter) over whatever the pose says (T10 talk director)
export const LOOPS = { idle: { f: 0, A: 0, speed: 0 }, walk: { f: 1.7, A: .45, speed: 0 }, jog: { f: 2.0, A: .63, speed: 0 }, run: { f: 2.35, A: .78, speed: 0 }, dance: { f: 0, A: 0, speed: 0 }, sit: { f: 0, A: 0, speed: 0 },
  eat: { f: 0, A: 0, speed: 0 }, vend: { f: 0, A: 0, speed: 0 }, squat: { f: 0, A: 0, speed: 0 }, huddle: { f: 0, A: 0, speed: 0 }, climb: { f: 0, A: 0, speed: 0 }, onladder: { f: 0, A: 0, speed: 0 }, floor: { f: 0, A: 0, speed: 0 }, sneak: { f: 1.25, A: .36, speed: 0 } /* T23b: .3 → .67 m/s */, sleep: { f: 0, A: 0, speed: 0 }, ready: { f: 0, A: 0, speed: 0 },
  push: { f: 1.45, A: .36, speed: 0 }, carry: { f: 1.5, A: .38, speed: 0 }, cycle: { f: 1.1, A: 0, speed: 0 }, coast: { f: 0, A: 0, speed: 0 } };
const LEG = UP + LO;
for (const k of ['walk', 'jog', 'run', 'push', 'carry', 'sneak']) LOOPS[k].speed = LEG * LOOPS[k].A * LOOPS[k].f * Math.PI * 2 * .92; // ground speed that keeps the stance foot planted
// T9 (docs/plans/T9.md) kids move quick and nimble. On walk / jog / run a kid's cadence and ground speed are × KID.gait (both, so the
// stance foot stays planted) and the leg swing × KID.stride (pose and speed together); every other loop keeps the old kid gait 1.15.
// At size .72 (legK .8): walk 1.59 · jog 2.62 · run 3.81 m/s. lean: forward, × ground speed / 3.8. hop: the hop-skip on the run,
// pose only (never the speed or the heading), kids only; anim.hopGap = seconds between hops ([min, max] or one number for the player).
// world.js ?tune 「လှုပ်ရှား」 edits these live.
export const KID_GAIT = 1.6;
export const KID = { gait: KID_GAIT, stride: 1, lean: .1, hop: true, oldGait: 1.15 };
const MOVES = ['walk', 'jog', 'run'];
/* T21: the loops the natural gait layer can drive. D = share of the cycle a foot is down · zF = how far ahead of the hip it lands (× step) · Smax = longest step (× leg) ·
   pOff / pHs = ankle pitch at toe-off / landing · lift = swing height (× leg) · off / hs = where in the stance the heel leaves / the foot is flat · pk = where the swing peaks ·
   m0 = follow-through after toe-off · sw = when the toes come up in the swing · dip = body dip over the stance leg (run / jog: has a flight) · tw = hip / shoulder twist · x = side shift */
const GAITS = { walk: { D: .56, zF: .5, Smax: 1.2, pOff: .62, pHs: .3, lift: .17, off: .6, hs: .16, pk: 1, m0: 1, sw: [.08, .8], tw: [.09, .2], x: .02 },
  jog: { D: .44, zF: .4, Smax: 1.1, pOff: .8, pHs: .2, lift: .28, off: .5, hs: .2, pk: .8, m0: .7, sw: [.25, .7], dip: .04, tw: [.11, .22], x: .012 },
  run: { D: .36, zF: .32, Smax: 1, pOff: .95, pHs: .12, lift: .4, off: .45, hs: .2, pk: .72, m0: .6, sw: [.3, .65], dip: .05, tw: [.13, .26], x: .008 } };
GAITS.push = GAITS.carry = GAITS.walk;
/* sneak: on tiptoe the whole way (toe = the ankle's pitch while the foot is down), landing toes first (pHs < 0), each foot lifted high and put down with care, hips kept low (crouch) */
GAITS.sneak = { D: .62, zF: .5, Smax: 1, pOff: .8, pHs: -.4, toe: .38, crouch: .05, lift: .3, off: .35, hs: .28, pk: .85, m0: .5, sw: [.15, .7], tw: [.05, .1], x: .03 };
const GAIT = Object.keys(GAITS);
const SLEEP_FACE = { eyes: 'blink', brows: 0, mouth: 'smile', extra: null }; /* 'blink' is the closed eye */
/* crossed legs: each thigh points forward and out (yaw), lies almost flat (pitch) and turns about its own length (twist) so the shin folds in across the front.
   The hip channels are Euler XYZ (legLx, legLy, legLz), so the three turns are composed here once and read back as that Euler */
const FLOOR_LEG = (() => { const Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0), q = () => new THREE.Quaternion(), e = new THREE.Euler();
  const f = (yaw, pitch, tw) => { e.setFromQuaternion(q().setFromAxisAngle(Y, yaw).multiply(q().setFromAxisAngle(X, pitch)).multiply(q().setFromAxisAngle(Y, tw)), 'XYZ'); return [e.x, e.y, e.z]; };
  return { L: f(.78, -1.42, 1.25), R: f(-.74, -1.34, -1.2) }; })();
/* 2-bone leg: the ankle at (z forward, dy below the hip) -> [thigh pitch (+ = forward), knee bend] */
/* T21 climbing a ladder: cycles per second · the hip's height over the foot just placed · how far the body rises over that foot before it leaves */
const CLIMB = { hz: 1.1, top: .19, d: .2 };
const legIK = (L1, L2, z, dy) => { const r = Math.min(.999 * (L1 + L2), Math.max(Math.abs(L1 - L2) + .01, Math.hypot(z, dy))), ac = x => Math.acos(Math.min(1, Math.max(-1, x))); return [Math.atan2(z, dy) + ac((L1 * L1 + r * r - L2 * L2) / (2 * L1 * r)), Math.PI - ac((L1 * L1 + L2 * L2 - r * r) / (2 * L1 * L2))]; };
/* T21 the glb hero's bucket throw, in the chest's frame (x = his left, z = forward): [t, handle x, y (from the shoulders), z, bucket axis x, y, z (handle -> base),
   the right hand's place: along the axis (× bucket length), off the axis (× bucket radius), the right hand's weight]. gather -> wind up -> heave (tips past level) -> follow through -> back to the side */
const HEAVE = [[0, .14, -.3, .04, 0, -1, 0, .8, .55, 0], [.18, .07, -.15, .2, -.45, -.88, .12, .8, .55, 1], [.4, .12, -.18, .14, -.35, -.9, -.25, .8, .55, 1],
  [.5, .03, -.15, .36, -.05, .05, -1, .97, .25, 1], [.58, .03, -.11, .37, 0, .42, -.91, 1, .2, 1], [.74, .08, -.2, .24, -.1, -.95, .1, .8, .55, 0], [.95, .14, -.3, .04, 0, -1, 0, .8, .55, 0]];
const _hv1 = new THREE.Vector3(), _hv2 = new THREE.Vector3();
const SLING = [[0, -.05, -.45, .5, 0, 1, 0], [.24, -.36, -.52, -.28, 0, .95, -.3], [.36, -.1, .02, .92, 0, .42, .9], [.48, .15, .3, .8, 0, -.15, .99], [.85, -.05, -.45, .5, 0, 1, 0]]; /* [t, hand x, y, z, opening x, y, z] */
const PITCH = [[0, -.05, -.3, .02], [.12, -.1, -.08, .06], [.3, -.13, .12, -.11], [.4, -.1, .2, .05], [.46, -.03, .22, .27], [.58, .14, -.14, .22], [.75, .1, -.28, .08]]; /* [t, x, y, z] */
/* T21: the water of a tipped bucket (the glb hero's throw): n drops leaving the bucket's mouth along its own axis, aimed mostly where the thrower faces (fwd, world, unit).
   The animator sends 'splash' once and then 'pour' for a few frames (bucket.userData.pourN drops each), so the water comes out as one tongue while the bucket swings through.
   -> [{ p, v, s }] in world space; the caller owns the drops (world.js spawns them; motion.js draws its own). */
export function bucketPour(B, n, fwd, rnd = Math.random) {
  B.updateWorldMatrix(true, false);
  const k = B.getWorldScale(new THREE.Vector3()).x, ax = new THREE.Vector3(0, 1, 0).transformDirection(B.matrixWorld), out = [];
  const dir = new THREE.Vector3(ax.x, 0, ax.z).multiplyScalar(.35).addScaledVector(fwd, .65).setY(0).normalize(), side = new THREE.Vector3(dir.z, 0, -dir.x);
  for (let i = 0; i < n; i++) {
    const a = rnd() * 6.283, r = Math.sqrt(rnd()) * (B.userData.mouthR ?? .12), p = B.localToWorld(new THREE.Vector3(Math.cos(a) * r, B.userData.mouthY ?? -.14, Math.sin(a) * r)).addScaledVector(ax, .03 * k);
    const v = dir.clone().multiplyScalar(2.3 + rnd() * 1.5).addScaledVector(side, (rnd() - .5) * 1.1); v.y = 1.1 + rnd() * 1.3 + ax.y * 1.2;
    out.push({ p, v, s: .8 + rnd() * .5 });
  }
  return out;
}
const TUNE = [['leg', ['legLx', 'legRx', 'legLz', 'legRz']], ['knee', ['kneeL', 'kneeR', 'footL', 'footR']], ['arm', ['armLx', 'armRx', 'armLz', 'armRz']], ['elbow', ['elbowL', 'elbowR']],
  ['bounce', ['y', 'sy']], ['lean', ['spineRx']], ['sway', ['hipsRy', 'hipsRz', 'spineRy', 'spineRz']], ['head', ['headRx', 'headRz']]]; // T21: which pose channels each tuning slider scales
export const ONESHOT = { jump: .98, splash: .95, squirt: .85, shake: 1.0, wave: 1.5, kadaw: 2.6, kick: .55, laugh: 1.1, call: 1.2, sitdown: .5, standup: .6, pick: .55, bigthrow: .75, bowl: .85, offer: 1.5, handover: 1.15, glance: 1.4, hark: 1.7, leap: .98, shout: 1.6, handup: 1.3, cheer: 1.5, startle: 1.15, catch: 1.5, setdown: 1.3, handsplash: 1, patdown: 2.3, fist: 2.4, whisper: 1.9, raise: 2.4, pluck: 1.8 };
const STILL = ['kadaw', 'shake', 'splash', 'squirt', 'wave', 'kick', 'laugh', 'call', 'sitdown', 'standup', 'pick', 'bigthrow', 'bowl', 'offer', 'handover', 'hark', 'shout', 'handup', 'cheer', 'startle', 'catch', 'setdown', 'handsplash', 'patdown', 'fist', 'whisper', 'raise', 'pluck']; // one-shots you can't walk through
const FLAP = ['open', 'smile', 'o'];
const SEATED = ['sit', 'eat', 'vend', 'squat', 'floor', 'sleep', 'cycle', 'coast'];
const GROUND = ['squat', 'floor', 'sleep']; /* T21: down on the ground itself (no stool): the pose sets the hips' height from the ground */
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(); const _ikq = new THREE.Quaternion();
// T18 seated skirt: 4 nodes down the cloth (waist, hip root, knee, hem), each y z ny nz ax rhoFront rhoBack in hips space; the cloth is the ellipse (half-widths ax across,
// rho along the node's normal: front = up / forward, back = under / behind) swept down them. The hem hangs straight down from the knee (gravity), a squat's folded shins are inside it.
const _sn = new Float32Array(28), _su = new Float32Array(4), _m4 = new THREE.Matrix4(), SMOOTH = THREE.MathUtils.smoothstep;
const SEAT_R = [.066, .058], SEAT_M = .032, SEAT_SAG = .014, HIP_X = .085;
function seatNodes(c, p) {
  const up = UP * c.legK, lo = LO * c.legK, long = c.longSkirt, sk = c.skirtSeat;
  const th = (p.legLx + p.legRx) / 2, kn = (p.kneeL + p.kneeR) / 2, spread = Math.min(.08, Math.abs(p.legLx - p.legRx) * up * .5 + Math.abs(p.kneeL - p.kneeR) * lo * .3);
  const d1y = -Math.cos(th), d1z = -Math.sin(th), d2y = -Math.cos(th + kn), d2z = -Math.sin(th + kn), lz = (Math.abs(p.legLz) + Math.abs(p.legRz)) / 2, sz = Math.sin(lz);
  const ky = up * d1y, kz = up * d1z, ay = ky + lo * d2y, az = kz + lo * d2z; // knee, ankle
  const dl = Math.hypot(1, Math.max(0, d2z)), d3y = -1 / dl, d3z = Math.max(0, d2z) / dl; // the cloth hangs down from the knee (leaning forward only with a forward shin)
  const hl = long ? lo - .03 * c.legK : .03, hy = long ? Math.max(ky + hl * d3y, ay - .02) : ky + hl * d3y, hz = kz + (hy - ky) / d3y * d3z;
  const node = (n, y, z, ty, tz, xc, r, k = 1, kb = k) => { // xc: how far out the leg's axis is, r: its radius
    const a = n * 7, l = Math.hypot(ty, tz) || 1, ax = xc + r + SEAT_M, rho = (r + SEAT_M + .004) / Math.sqrt(Math.max(.3, 1 - (xc / ax) ** 2)) + spread;
    _sn[a] = y; _sn[a + 1] = z; _sn[a + 2] = tz / l; _sn[a + 3] = -ty / l; _sn[a + 4] = ax; _sn[a + 5] = rho * k; _sn[a + 6] = rho * kb;
  };
  node(1, 0, 0, d1y - 1, d1z, HIP_X, SEAT_R[0]);                                     // the hip root: tilted halfway between the waist's down and the thigh
  _sn[11] = Math.max(_sn[11], c.hipW); _sn[12] = Math.max(_sn[12], c.hipW); _sn[13] = Math.max(_sn[13], c.hipW);
  node(0, sk.topSeat, 0, -1, 0, 0, 0);                                                // the waist: the lathe's top ring (lifted over the lap when tucked)
  _sn[4] = sk.r0s; _sn[5] = _sn[6] = sk.r0s * (sk.zs ?? 1);
  if (sk.zs) _sn[13] = Math.max(_sn[13], (sk.r0s + .012) / .72);                  // tucked: the back of the first ring holds the shirt's seat
  const cos = Math.max(.5, ((d1y + d3y) * d1y + (d1z + d3z) * d1z) / (Math.hypot(d1y + d3y, d1z + d3z) || 1));
  if (long) {
    node(2, ky, kz, d1y + d3y, d1z + d3z, HIP_X + sz * up, SEAT_R[0], 1 / cos);      // the knee (mitre)
    node(3, hy, hz, d3y, d3z, HIP_X + sz * (up + hl), SEAT_R[1], 1.1);               // the hem, a little above the ankle
  } else {                                                                            // the knee-length skirt ends square across the knees
    node(2, ky - .05 * d1y, kz - .05 * d1z, d1y, d1z, HIP_X + sz * up, SEAT_R[0]);
    node(3, ky + .03 * d1y, kz + .03 * d1z, d1y, d1z, HIP_X + sz * up, SEAT_R[0], 1.06);
  }
  if (long) _sn[27] = Math.max(_sn[27], hz - (az - SEAT_R[1] - SEAT_M));                        // behind: far enough to hold a folded shin
  if (long) _sn[20] = Math.max(_sn[20], (_sn[20] + _sn[27]) * .6);
  const l01 = Math.max(sk.topSeat, .03), l12 = up, l23 = long ? Math.abs(ky - hy) + .02 : .08, tot = l01 + l12 + l23;
  _su[0] = 0; _su[1] = l01 / tot; _su[2] = (l01 + l12) / tot; _su[3] = 1;
}
function sitPose(p, T) {
  const b = Math.sin(T * 1.8);
  p.y = -.2; p.legLx = p.legRx = -1.45; p.kneeL = p.kneeR = 1.45; p.footL = p.footR = 0; p.legLz = .12; p.legRz = -.12;
  p.spineRx = .06 + .01 * b; p.armLx = p.armRx = -.55; p.armLz = .18; p.armRz = -.18; p.elbowL = p.elbowR = -.55; p.headRz = .04 * Math.sin(T * .7);
  return p;
}
const mix = (a, b, w) => { const o = { ...a }; for (const k of KEYS) o[k] = a[k] + (b[k] - a[k]) * w; return o; };

// T4 arm IK, analytic two-bone. The elbow is a hinge on x (≤ 0 bends forward); the shoulder gets a full turn: a swing that points the
// shoulder→hand line at the target, then a twist about that line so the elbow points down and a little out (the pole).
// d = the hand target in the shoulder's parent (spine) space, relative to the shoulder; side = +1 left arm (+x), −1 right.
const _ik = { h: new THREE.Vector3(), d: new THREE.Vector3(), el: new THREE.Vector3(), pole: new THREE.Vector3(), q: new THREE.Quaternion(), tw: new THREE.Quaternion() };
export function solveArm(d, side = 1, q = new THREE.Quaternion(), a = ARM_UP, b = ARM_LO) { // a, b: arm lengths (T19: the glb's own)
  const len = d.length(), L = Math.min(a + b - 1e-3, Math.max(Math.abs(a - b) + 1e-3, len));
  const e = -(Math.PI - Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - L * L) / (2 * a * b)))));
  const dn = _ik.d.copy(d).normalize(); if (len < 1e-6) dn.set(0, -1, 0);
  q.setFromUnitVectors(_ik.h.set(0, -a - b * Math.cos(e), -b * Math.sin(e)).normalize(), dn);
  const el = _ik.el.set(0, -1, 0).applyQuaternion(q), pole = _ik.pole.set(side * .45, -1, -.3);
  el.addScaledVector(dn, -el.dot(dn)); pole.addScaledVector(dn, -pole.dot(dn));
  if (el.lengthSq() > 1e-8 && pole.lengthSq() > 1e-8) q.premultiply(_ik.tw.setFromAxisAngle(dn, Math.atan2(dn.dot(_ik.h.crossVectors(el, pole)), el.dot(pole))));
  return { q, e };
}

export class ChibiAnimator {
  constructor(ch, emit = () => {}) {
    this.ch = ch; this.emit = emit;
    this.loop = 'idle'; this.one = null; this.oneT = 0; this.T = 0; this.phi = 0; this.freq = 0;
    this.from = base(); this.out = base(); this.blendT = 1;
    this.tailA = 0; this.tailV = 0; this.lastStance = 0; this.seed = Math.random() * 10; this.chat = null; this.talking = false; this.flapT = 0; this.flapI = 0;
    this.ik = null; this._ikv = [new THREE.Vector3(), new THREE.Vector3()]; /* T21: a pose can ask for a hand place this frame: _ikHand (consumed in _apply) */
    this.droop = 0; this.away = 0; this.droopK = 0; this.awayK = 0; /* T21 held posture: anim.droop 0..1 = head down, shoulders round, arms limp (kept until set back to 0) · anim.away -1..1 = the face turned aside (not meeting someone's eyes) */
    this.load = null; this.reach = { L: null, R: null }; // T4 carry: load = 'hand' | 'front' | 'head' (upper-body layer) · reach.L/R = { target: Object3D | world Vector3, w: 0..1 } (arm IK)
    this.kid = ch.opts?.age === 'kid'; this.hopGap = [3, 5]; this.hopOK = true; this.hopT = null; this.hopK = -1; // T9 hop-skip (no Math.random here: cast.html's regression replays a seeded sequence)
  }
  _chat(p, sat) { // talking in a group: the speaker's hands go, the others nod along
    const T = this.T + this.seed;
    if (this.chat === 'speak') {
      p.armRx = (sat ? -.75 : -.45) - .35 * (.5 + .5 * Math.sin(T * 2.3)); p.elbowR = -1.0 - .4 * Math.sin(T * 4.1); p.armRz = -.28; p.handRz = .35 * Math.sin(T * 5.3);
      if (Math.sin(T * .9) > .2) { p.armLx = (sat ? -.75 : -.35) - .25 * (.5 + .5 * Math.sin(T * 1.7 + 1)); p.elbowL = -.75; p.armLz = .3; }
      p.headRy = .25 * Math.sin(T * .8); p.headRx = -.06 + .05 * Math.sin(T * 3); p.mouth = (T * 6.5) % 1 < .5 ? 'open' : 'smile';
    } else {
      p.headRx = .14 * Math.max(0, Math.sin(T * 2.6)) ** 2; p.headRz = .06 * Math.sin(T * .7);
      if (!sat) { p.armLx = p.armRx = -.5; p.armLz = -.3; p.armRz = .3; p.elbowL = p.elbowR = -1.45; } // arms folded
    }
  }
  _flap(dt) { // T10: a talker's mouth — the next shape every ~.14 s (± jitter from a hash, no Math.random: cast.html replays seeded)
    if ((this.flapT -= dt) <= 0) { const r = (Math.sin((this.T + this.seed) * 91.7) * 43758.55) % 1, j = Math.abs(r);
      this.flapT = .09 + .1 * j; this.flapI = (this.flapI + (j > .72 ? 2 : 1)) % 3; }
    return FLAP[this.flapI];
  }
  // T6.5 anim.face('worry', 1.5): that expression for 1.5 s on top of whatever the loop says, then the loop's own face again. Unknown name: false, nothing happens.
  // T16 anim.mood('sad'): the base face, kept until it is changed (null: the character's own, e.g. U Tin Maung joy). anim.face() overlays on top and returns to it; wet still wins.
  mood(name) { if (name != null && !FACE[name]) { console.warn('anim.mood: unknown face', name); return false; } this.moodName = name ?? null; return true; }
  // T16 anim.gaze = radians the head is turned off the body (the talk director sets it towards whoever is talking / listened to); eased in _apply
  face(name, sec = 2) { if (!FACE[name]) { console.warn('anim.face: unknown face', name); return false; } this.fx = { name, t: sec }; return true; }
  // the four parts to paint now. Priority: hit by water (wet) > anim.face() > the pose's face (a JSON tic key) > the mood (T16) > the character's base face (U Tin Maung: joy) > the loop's own expr / mouth.
  _faceNow(p, dt) {
    const c = this.ch, o = c.opts, ov = FACE_OV[c.faceId] || {}, hit = this.hitT > 0;
    if (this.fx && (this.fx.t -= dt) <= 0) this.fx = null;
    const inline = !this.fx && p.face && typeof p.face === 'object' ? p.face : null; // a JSON tic key with its own parts: acts like the loop's expr / mouth (no name, no blink-cut)
    const named = this.fx ? this.fx.name : typeof p.face === 'string' && FACE[p.face] ? p.face : null;
    let name = hit ? 'wet' : named, r = name && faceParts(name, c);
    const mn = this.moodName;
    const pm = this.talking ? this.pmouth : p.mouth; // (the pose's own mouth: a talker's flap is not the loop saying something else)
    if (!r && !named && !inline && mn && FACE[mn] && p.expr === 'normal' && pm === 'smile') { name = mn; r = faceParts(name, c); } // T16: the mood is the base face, for any loop that shows plain `ok`
    else if (!r && !named && ov.base && p.expr === 'normal' && pm === 'smile') { name = ov.base; r = faceParts(name, c); }
    if (!r) { name = null; r = { eyes: p.expr, brows: 0, mouth: p.mouth, extra: null, ...inline }; } // the loop's own: expr normal|happy|squint|blink, mouth smile|open|o
    else r = { ...r };
    const sig = r.eyes + r.brows + r.mouth + r.extra;
    if (r.eyes === 'normal') r.eyes = (o.smileEyes ?? o.age === 'elder') ? 'happy' : (this.T % 3.7) < .12 ? 'blink' : 'normal'; // elders smile with their eyes (smileEyes: false for a stern one)
    if (this.talking && name !== 'wet' && p.mouth !== 'smile') { r.mouth = p.mouth; r.flap = true; } /* T20: r.flap tells the glb face the mouth is the talk flap's, not the face's own */ /* the talker's flap (T10) replaces the mouth part only: open / o; its `smile` beat keeps the face's own mouth (T16: a sad mouth stays flat) */
    if (!hit) { // blink-cut: between two different faces the eyes shut for a moment
      if (this.fn === undefined) this.fn = name; else if (name !== this.fn) { if (sig !== this.fs) this.cutT = .06; this.fn = name; }
      this.fs = sig; if (this.cutT > 0) { this.cutT -= dt; if (r.eyes !== 'none') r.eyes = 'blink'; }
    }
    if (ov.hideEyesWhen === 'goggles' && c.goggles && c.goggles.up === false) r.eyes = 'none'; // Thura: the cups cover them, brows + mouth only
    const ear = (this.fx ? FACE[this.fx.name] : typeof p.face === 'string' ? FACE[p.face] : p.face)?.extra === 'redEar'; // 'lie': the ears give him away, for as long as the face lasts
    if (c.blushEars && ear !== !!this.earsFx) { this.earsFx = ear; c.blushEars(ear); }
    return r;
  }
  setCharacter(ch) { this.ch = ch; this.kid = ch.opts?.age === 'kid'; }
  gaitOf(loop) { return this.ch.gait * (!this.kid ? 1 : MOVES.includes(loop) ? KID.gait : KID.oldGait) * (MOVES.includes(loop) ? this.pace ?? 1 : 1); } // T9: kids' walk / jog / run are quicker · T36 anim.pace (crew.js keeps it within .75–1.3): the one factor on walk / jog / run that scales the step rate and the ground speed together, so a friend keeps the hero's pace with its feet planted
  strideOf(loop) { return this.kid && MOVES.includes(loop) ? KID.stride : 1; }
  setLoop(name) { if (name === this.loop && !this.one) return; this.loop = name; this.one = null; this._xfade(); }
  play(name) {
    if (name === 'splash' && this.ch.tool === 'gun' && this.ch.gun) name = 'squirt'; // whatever's in your hands
    if (name === 'splash' && this.ch.tool === 'bowl' && this.ch.bowl) name = this.ch.bowlAt ? 'handsplash' : 'bowl'; /* the bowl is on the ground: he splashes with his hands */
    this.one = name; this.oneT = 0; this._xfade(); this.thrown = false; this.sq = 0; this.pourObj = null;
    if (name === 'shake' && this.ch.glb) this.blendT = .17; /* T21: a flinch is sudden: only a short cross-fade into it */
    if ((name === 'jump' || name === 'leap' || name === 'pick' || name === 'handup' || name === 'cheer') && this.ch.glb && !LOOPS[this.loop].f) this.blendT = 1;
    if (name === 'startle') this.blendT = .15; /* sudden */ /* T21: from standing, the glb jump eases in by itself; a cross-fade would un-plant its feet */
  }
  setTool(t) { if (this.ch.tools.includes(t)) this.ch.tool = t; }
  skip(dt) { if (this.fx) this.fx.t -= dt; if (this.one && (this.oneT += dt) >= ONESHOT[this.one] * this._dur()) { this.one = null; this._xfade(); } if (this.jt && this.one !== this.jt.name && this.loop !== this.jt.name) this._jsonEnd(); } // off screen: no pose, but one-shots still end (scripts wait on them)
  soak(k = 1) { this.ch.wet = Math.min(1, this.ch.wet + k); this.hitT = .7; this.hitS = this.hitS > 0 ? -1 : 1; } /* hitS: which way he turns his face away, alternating */ // hit by water: >_< for a moment, then dries over ~10 s
  emote(kind, dur = 1.6) {
    const c = this.ch;
    if (!c.bubble) { c.bubble = new THREE.Sprite(new THREE.SpriteMaterial({ map: emoteTex(kind), depthWrite: false })); c.bubble.renderOrder = 10; c.root.add(c.bubble); }
    c.bubble.material.map = emoteTex(kind); c.bubble.visible = true; this.emT = 0; this.emDur = dur;
  }
  get air() { if (this.one !== 'jump') return false; const t = this.oneT / this._dur(); return this.ch.glb ? t >= .17 && t < .17 + 6 / 13 : t >= .14 && t < .14 + 8 / 13; } /* T36: off the ground in a jump (_jump, _jumpGlb: push-off, then 2 v / g in the air). The pose draws the arc; world.js and crew.js let him over what can be hopped meanwhile */
  get speed() { return STILL.includes(this.one) ? 0 : this.speedOf(this.loop); } // ground speed (units/s) · T21: slower with a droop
  speedOf(loop) { return LOOPS[loop].speed * this.ch.scale * this.ch.legK * this.gaitOf(loop) * this.strideOf(loop) * this._tn('speed', loop) * (1 - .28 * (this.droopK || 0)); } /* T36: the same for a loop he is not in (crew.js: which gear fits the hero's speed) */
  /* T21 motion tuning (docs/plans/T21.md): ch.tuning = { loops: { walk: { cycle, speed, leg, knee, arm, elbow, bounce, lean, sway, head } }, oneshots: { jump: { dur } } } (multipliers, default 1). No tuning -> every call here returns 1 / does nothing. */
  _tn(key, loop = this.loop) { const v = this.ch.tuning?.loops?.[loop]?.[key]; return v > 0 || v === 0 ? v : 1; }
  _dur() { const d = this.ch.tuning?.oneshots?.[this.one]?.dur; return d > 0 ? Math.min(3, Math.max(.3, d)) : 1; }
  _tune(p, loop) {
    const e = this.ch.tuning?.loops?.[loop]; if (!e) return;
    const ng = e.gait > 0 && GAIT.includes(loop);
    for (const [key, ks] of TUNE) { if (ng && (key === 'leg' || key === 'knee' || key === 'bounce')) continue; /* _gait used these itself */ const m = e[key]; if (m === undefined || m === 1 || !(m >= 0)) continue; for (const k of ks) p[k] = k === 'sy' ? 1 + (p.sy - 1) * m : p[k] * m; }
  }
  /* T21 natural gait (docs/plans/T21.md, phase 1b). The old walk / run swing the thigh as a sine: the stance foot cannot stay on the ground (it skates), the ankle
     only cancels the shin, and the feet track hip-wide. This layer places each ankle instead and solves the leg with 2-bone IK:
     stance = the foot moves back at exactly the ground speed (step length follows speed / cadence, so no skating), the heel lands toes-up, late stance rolls onto the ball;
     swing = heel up behind, toes trailing, then toes up for the next landing. jog / run have a flight phase (both feet off the ground) and land the foot nearer the body.
     e: gait 0..1 (blend), width 0..1 (0 = hip-wide, 1 = on one line), roll (ankle roll ×), knee (foot lift ×), bounce (body bob ×). */
  _gait(p, name, e, f) {
    const c = this.ch, l0 = c.legs[0], L1 = -l0.knee.position.y, L2 = -l0.foot.position.y, LL = L1 + L2, G = GAITS[name]; if (!(L1 > 0 && L2 > 0) || !G) return;
    const g = clamp01(e.gait), roll = e.roll ?? 1, lift = e.knee ?? 1, bob = e.bounce ?? 1, D = G.D, Lf = .22 * LL;
    const fq = (LOOPS[name].f || 0) * this.gaitOf(name) * this._tn('cycle', name) * (1 - .2 * (this.droopK || 0)); if (!(fq > .05)) return;
    const need = this.speed / c.scale * D / fq, S = Math.min(need, G.Smax * LL); this.slip = need > 0 ? 1 - S / need : 0; /* longer than the legs can step = the rest skates */
    const cf = Math.cos(f), sf = Math.sin(f), frac = x => x - Math.floor(x), sm = t => t * t * (3 - 2 * t), qL = frac((f - Math.PI / 2) / (2 * Math.PI)), zF = G.zF * S;
    let h;
    if (G.dip) { /* run / jog: the body dips over the stance leg and rises through the flight */
      const hS = Math.min(.95 * LL, Math.sqrt(Math.max(.01, (.995 * LL) ** 2 - zF * zF))), dip = G.dip * LL * bob, u = frac(2 * qL), t = (u - 2 * D) / (1 - 2 * D);
      h = u < 2 * D ? hS - dip * Math.sin(Math.PI * u / (2 * D)) : hS + dip * Math.PI * (1 - 2 * D) / (8 * D) * 4 * t * (1 - t);
    } else { const hDS = Math.sqrt(Math.max(.01, (.998 * LL) ** 2 - zF * zF)), hMid = Math.min(.996 * LL, hDS + (.996 * LL - hDS) * bob); h = (hDS + (hMid - hDS) * cf * cf) * (1 - (G.crouch || 0)); } /* walk: lowest with both feet down, highest over the stance leg */
    const pOff = G.pOff * roll, pHs = G.pHs * roll, toe = G.toe || 0, land = Math.max(0, toe - pHs) /* the ankle's lift at the moment of landing (0 for a heel strike) */, z0 = zF - S + Lf * (1 - Math.cos(pOff)), y0 = Lf * Math.sin(pOff), m = -S / D * (1 - D); /* toe-off point; m = the stance foot's speed, so the swing lands at the ground's pace */
    const leg = q => { /* q 0..1 from this leg's landing -> [thigh, knee, foot] channels */
      let z, y, ps;
      if (q < D) { const s = q / D, a = Math.max(toe, pOff * sm(clamp01((s - G.off) / (1 - G.off)))); ps = s < G.hs ? toe - pHs * (1 - sm(s / G.hs)) : a; const up = Math.max(0, ps); z = zF - S * s + Lf * (1 - Math.cos(up)); y = Lf * Math.sin(up); } /* on the ball of the foot whenever it is pitched toes-down */
      else { const w = (q - D) / (1 - D), w2 = w * w, w3 = w2 * w;
        z = (2 * w3 - 3 * w2 + 1) * z0 + (w3 - 2 * w2 + w) * m * G.m0 + (-2 * w3 + 3 * w2) * (zF + Lf * (1 - Math.cos(land))) + (w3 - w2) * m;
        y = y0 * (1 - sm(clamp01(w / .7))) + Lf * Math.sin(land) * sm(clamp01((w - .6) / .4)) + G.lift * LL * lift * Math.sin(Math.PI * w ** G.pk) ** 1.15; ps = pOff + (toe - pHs - pOff) * sm(clamp01((w - G.sw[0]) / G.sw[1])); }
      const dy = h - y, r = Math.min(.999 * LL, Math.max(Math.abs(L1 - L2) + .01, Math.hypot(z, dy)));
      const kn = Math.PI - Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + L2 * L2 - r * r) / (2 * L1 * L2)))), th = Math.atan2(z, dy) + Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + r * r - L2 * L2) / (2 * L1 * r))));
      return [-th, kn, th - kn + ps]; /* foot: flat (cancels thigh + knee), plus the roll (+ = toes down) */
    };
    const [lx, lk, lf] = leg(qL), [rx, rk, rf] = leg(frac(qL + .5));
    const hip0 = c.hips.position.y + l0.hip.position.y - (c.soleY ?? ANKLE), wA = (e.width ?? 0) * Math.atan2(Math.abs(l0.hip.position.x), h), w = (a, b) => a + (b - a) * g;
    p.legLx = w(p.legLx, lx); p.kneeL = w(p.kneeL, lk); p.footL = w(p.footL, lf); p.legRx = w(p.legRx, rx); p.kneeR = w(p.kneeR, rk); p.footR = w(p.footR, rf);
    p.y = w(p.y, (h - hip0) / c.legK); p.legLz = w(p.legLz, -wA); p.legRz = w(p.legRz, wA);
    p.x = w(p.x, -G.x * (e.width ?? 0) * cf); /* the weight goes over the stance foot */
    p.hipsRy = w(p.hipsRy, -G.tw[0] * sf); p.spineRy = w(p.spineRy, G.tw[1] * sf); p.hipsRz = w(p.hipsRz, -.02 * cf); /* the hip goes forward with its own leg, the shoulders against it */
  }
  _xfade() { this.from = { ...this.out }; this.blendT = 0; }

  update(dt) {
    /* T21 anim.hold: frozen on the spot (1-9: the headmaster's whistle, everyone stops mid-splash). Time stands still for the pose, whatever it was in the middle of;
       a small jolt marks the moment (holdT counts real time). Set it back to false and the motion carries on from where it stopped. */
    if (this.hold) {
      if (this.holdT == null && this.pourObj && this.pourT < this.pourEnd) { /* stopped in the middle of pouring: the water already on its way leaves now, in one go (not half now and half when he moves again) */
        const n = Math.floor((this.pourEnd - this.pourT) * this.pourRate); if (n > 0) { this.pourObj.userData.pourN = n; this.emit('pour', this.pourObj); } this.pourT = this.pourEnd; }
      this.holdT = (this.holdT ?? 0) + dt; dt = 0;
    } else this.holdT = null;
    this.T += dt; this.blendT += dt;
    const L = LOOPS[this.loop];
    this.freq += ((L.f || 0) * this.gaitOf(this.loop) * this._tn('cycle') * (1 - .2 * (this.droopK || 0)) - this.freq) * clamp01(dt * 6);
    const phi0 = this.phi; this.phi += this.freq * Math.PI * 2 * dt * (this.back ? -1 : 1); /* T21 anim.back: the same steps run backwards = stepping backwards (1-5: he backs away from the cat); whoever moves him moves him backwards by anim.speed */
    this.slip = 0; /* T21: only a gait loop that cannot keep up sets it */
    let pose = this._loopPose(this.loop);
    if (this.kid && MOVES.includes(this.loop)) this._nimble(pose, phi0, dt);
    const c = this.ch, sat = SEATED.includes(this.loop), walking = ['idle', 'walk', 'jog', 'run', 'sneak'].includes(this.loop);
    if (c.cane && walking) { pose.armRx = pose.armRx * .3 - .3; pose.armRz = -.1; pose.elbowR = -.5; } // cane hand held forward
    if (c.tool === 'bowl' && c.bowl && !sat && !c.bowlAt) { pose.armRx = -.3 + pose.armRx * .12; pose.armRz = -.06; pose.elbowR = -1.3; pose.handRz = 0; } /* T21: the bowl rides on the right palm, forearm level */
    if ((c.tool === 'bucket' || c.hang) && walking) { pose.armLx *= .3; pose.armLz = Math.max(pose.armLz, .3); pose.elbowL = -.06; } // a heavy bucket / basket: arm straight, out from the leg
    if (this.chat && !['walk', 'jog', 'run', 'push', 'carry', 'cycle'].includes(this.loop)) this._chat(pose, sat);
    if (this.load && walking) this._loadPose(pose);
    this.droopK += (clamp01(this.droop || 0) - this.droopK) * clamp01(dt * 2.2); this.awayK += (Math.max(-1, Math.min(1, this.away || 0)) - this.awayK) * clamp01(dt * 3);
    if (this.droopK > .002 || Math.abs(this.awayK) > .002) this._droop(pose, this.droopK, this.awayK, sat);
    this.shareK = (this.shareK || 0) + ((this.share ? 1 : 0) - (this.shareK || 0)) * clamp01(dt * 2.6); if (this.share) this.shareS = this.share === 'R' ? -1 : 1;
    if (this.shareK > .004) this._share(pose, this.shareK, sat);
    if (this.hold) { const j = Math.exp(-this.holdT * 8); pose.sy = (pose.sy ?? 1) + .045 * j; pose.headRx -= .1 * j; pose.spineRx -= .05 * j; } /* the jolt of stopping dead */
    if (this.hitT > 0 && c.glb) this._flinch(pose, clamp01((.7 - this.hitT) / .07) * ease(clamp01(this.hitT / .4))); /* T21: splashed */
    if (this.ch.tuning) this._tune(pose, this.loop);
    if (this.one) {
      this.oneT += dt; const dk = this._dur(), d = ONESHOT[this.one] * dk;
      if (this.oneT >= d) { this.one = null; this._xfade(); }
      else pose = this['_' + this.one](pose, this.oneT / dk);
    }
    const w = ease(clamp01(this.blendT / .25));
    for (const k of KEYS) this.out[k] = this.from[k] + (pose[k] - this.from[k]) * w;
    if (this.jt && this.one !== this.jt.name && this.loop !== this.jt.name) this._jsonEnd(); // T6.5: a JSON tic ended (or was cut off): its props + visibility go back
    this.out.expr = pose.expr; this.out.face = pose.face; this.pmouth = pose.mouth; this.out.mouth = this.talking ? this._flap(dt) : pose.mouth;
    this.hitT = (this.hitT || 0) - dt;
    if (this.loop === 'dance' && !this.ch.bubble?.visible && Math.random() < dt * .2) this.emote('note', 1.4);
    this._apply(this.out, dt);
  }

  _loopPose(name) {
    const p = base(), T = this.T; p.expr = 'normal'; p.mouth = 'smile';
    if (name === 'idle') {
      const b = Math.sin(T * 2.2);
      p.sy = 1 + .012 * b; p.spineRx = .02 * b; p.armLz = .14 + .03 * b; p.armRz = -.14 - .03 * b; p.elbowL = p.elbowR = -.15; p.headRz = .05 * Math.sin(T * .9);
    } else if (name === 'walk' || name === 'jog' || name === 'run' || name === 'push' || name === 'carry' || name === 'sneak') {
      const run = name === 'run', A = LOOPS[name].A * this.strideOf(name), f = this.phi, s = Math.sin(f), c = Math.cos(f);
      const thL = A * s, thR = -thL;
      p.legLx = -thL; p.legRx = -thR;
      const swL = Math.max(0, c), swR = Math.max(0, -c); // swing phase of each leg (leg moving forward)
      if (run) {
        // swing knee: heel kicks up right after toe-off, straightens before landing; stance knee absorbs at mid-stance
        const kL = Math.max(0, Math.cos(f + .45)), kR = Math.max(0, Math.cos(f + Math.PI + .45));
        p.kneeL = 1.75 * kL ** 1.4 + .6 * swR * swR; p.kneeR = 1.75 * kR ** 1.4 + .6 * swL * swL;
        // toes point during swing, foot flat on the ground through stance
        p.footL = -(p.legLx + p.kneeL) * (1 - swL * .55) - .45 * swL; p.footR = -(p.legRx + p.kneeR) * (1 - swR * .55) - .45 * swR;
        // flight: body highest at full split (both feet off the ground), lowest at mid-stance while the knee absorbs
        p.y = -.035 + .085 * s * s;
        p.sy = 1 - .045 * c * c + .025 * s * s; // squash on landing, stretch in the air
        p.hipsRy = .22 * s; p.spineRy = -p.hipsRy * .8; p.hipsRz = .04 * c;
        p.spineRx = .3 + .03 * Math.cos(2 * f); p.headRx = -.18 + .05 * Math.cos(2 * f); // lean in, eyes stay on the road
        // pump: elbows tight, hands swing chin-high in front and past the hip behind
        p.armLx = 1.05 * s - .35; p.armRx = -1.05 * s - .35; p.armLz = .2; p.armRz = -.2;
        p.elbowL = -1.5 - .3 * Math.max(0, -s); p.elbowR = -1.5 - .3 * Math.max(0, s);
        p.handLz = .3; p.handRz = -.3;
        if (this.ch.longSkirt) { p.hold = 1; p.armRx = -.65 + .18 * s; p.armRz = .08; p.elbowR = -.75; } // one hand keeps the longyi hitched, still bobs
      } else if (name === 'jog') { // T9: between walk and run — knees a bit higher, arms bent, a little bounce, no real flight
        const kL = Math.max(0, Math.cos(f + .35)), kR = Math.max(0, Math.cos(f + Math.PI + .35));
        p.kneeL = 1.15 * kL ** 1.4 + .3 * swR * swR; p.kneeR = 1.15 * kR ** 1.4 + .3 * swL * swL;
        p.footL = -(p.legLx + p.kneeL) * (1 - swL * .6) - .35 * swL; p.footR = -(p.legRx + p.kneeR) * (1 - swR * .6) - .35 * swR;
        p.y = -.03 + .05 * s * s; p.sy = 1 - .025 * c * c + .012 * s * s;
        p.hipsRy = .18 * s; p.spineRy = -p.hipsRy * .8; p.hipsRz = .04 * c;
        p.spineRx = .15 + .02 * Math.cos(2 * f); p.headRx = -.1 + .03 * Math.cos(2 * f);
        p.armLx = .75 * s - .2; p.armRx = -.75 * s - .2; p.armLz = .16; p.armRz = -.16;
        p.elbowL = -1.1 - .2 * Math.max(0, -s); p.elbowR = -1.1 - .2 * Math.max(0, s); p.handLz = .15; p.handRz = -.15;
        if (this.ch.longSkirt) { p.hold = 1; p.armRx = -.6 + .15 * s; p.armRz = .08; p.elbowR = -.7; }
      } else {
        p.kneeL = .75 * swL ** 1.3; p.kneeR = .75 * swR ** 1.3;
        p.footL = -(p.legLx + p.kneeL) * (1 - swL * .6) - .25 * swL; p.footR = -(p.legRx + p.kneeR) * (1 - swR * .6) - .25 * swR;
        const legY = th => (UP * Math.cos(th) + LO * Math.cos(th)) - LEG; // stance leg straight-ish, body vaults over it
        p.y = Math.max(legY(thL), legY(thR)) + .012 * c * c; p.sy = 1;
        p.hipsRy = .14 * s; p.spineRy = -p.hipsRy * .85; p.hipsRz = .04 * c;
        p.spineRx = .06; p.headRx = -p.spineRx * .7 + .03 * Math.sin(2 * f);
        p.armLx = .55 * s; p.armRx = -.55 * s; p.armLz = .12; p.armRz = -.12;
        p.elbowL = -.25 - .2 * Math.max(0, -s); p.elbowR = -.25 - .2 * Math.max(0, s);
      }
      if (name === 'push') { p.armLx = p.armRx = -1.2; p.armLz = .14; p.armRz = -.14; p.elbowL = p.elbowR = -.4; p.spineRx = .28; p.headRx = -.12; } // both hands on the cart's handle
      if (name === 'sneak') { /* T21 creeping up on the cat (1-5): bent low, the hands up in front of the chest, the head pushed forward, every step placed (the feet: GAITS.sneak) */
        p.spineRx = .2 + .03 * Math.cos(2 * f); p.headRx = -.14; p.headRy = .1 * Math.sin(f * .5); p.armLx = -.6 + .1 * s; p.armRx = -.6 - .1 * s; p.armLz = -.04; p.armRz = .04; p.elbowL = p.elbowR = -1.55; p.handLz = .2; p.handRz = -.2; p.sy = .985; }
      if (name === 'carry') { p.armLx = p.armRx = -.85; p.armLz = -.1; p.armRz = .1; p.elbowL = p.elbowR = -1.15; p.spineRx = -.02; p.headRx = .05; } // a tray held out in front
      const tg = this.ch.tuning?.loops?.[name]; if (tg?.gait > 0 && GAIT.includes(name)) this._gait(p, name, tg, f); else this.slip = 0; /* T21: the natural gait (planted feet, ankle roll, narrow track), only where a tuning asks for it */
      p.mouth = run ? 'open' : 'smile';
      const stance = c > 0 ? 1 : -1; // dust on each foot strike while running
      if (run && stance !== this.lastStance) this.emit('dust', this.ch.legs[stance > 0 ? 1 : 0].foot);
      this.lastStance = stance;
    } else if (name === 'sit' || name === 'eat') { // on a tea-shop stool: thighs forward, shins down, hands on the knees, a slow breath
      sitPose(p, T); p.expr = 'normal'; p.mouth = 'smile';
      if (name === 'eat') { // every few seconds: a bite (hand up to the mouth), then chewing
        const u = (T + this.seed) % 3.2, up = ease(clamp01(u / .45)) * (1 - ease(clamp01((u - 1.0) / .5)));
        p.armRx = -.55 - .75 * up; p.elbowR = -.55 - 1.55 * up; p.armRz = -.18 + .32 * up; p.headRx = .12 - .1 * up; p.spineRx = .14;
        p.armLx = -.85; p.elbowL = -.85; p.armLz = .05; // the other hand on the table
        p.mouth = up > .7 || (u > 1 && u < 2.4 && (T * 6) % 1 < .5) ? 'open' : 'smile';
      }
    } else if (name === 'vend') { // on a low market stool: knees up, leaning in, fanning herself, eyes on whoever goes by
      const fan = (T + this.seed) % 7 < 2.4;
      p.y = -.34; p.legLx = p.legRx = -1.25; p.kneeL = p.kneeR = 2.0; p.footL = p.footR = -.6; p.legLz = .2; p.legRz = -.2;
      p.spineRx = .22; p.armLx = p.armRx = -.75; p.armLz = .22; p.armRz = -.22; p.elbowL = p.elbowR = -.35; p.headRy = .45 * Math.sin(T * .35 + this.seed);
      if (fan) { p.armRx = -1.0; p.elbowR = -1.75; p.armRz = .1; p.handRz = .7 * Math.sin(T * 14); p.headRx = -.1; }
    } else if (name === 'climb' || name === 'onladder') { /* T21: on the bamboo ladder (1-6: up to the padauk blossoms, and down). The ladder is in front of him, leaning away;
         `climb` goes up hand over hand (anim.back: down), `onladder` stands still on it (the pluck one-shot plays over that). The feet and the hands are placed by IK
         from the hips and the shoulders; the scene moves the root: the root is the height of the rung under his low foot, and anim.climbV is its speed (world
         units a second, 0 when still) along the ladder */
      const c = this.ch, go = name === 'climb', u0 = go ? T * CLIMB.hz * (this.back ? -1 : 1) : .05, fr = x => x - Math.floor(x), w = clamp01(this.blendT / .25);
      const limb = u => { u = fr(u); return u < .6 ? u / .6 : 1 - ease((u - .6) / .4); }; /* 0 = just placed, high · 1 = low, about to leave for the next */
      const fR = limb(u0), fL = limb(u0 + .5), hR = limb(u0 + .6), hL = limb(u0 + .1), sw = Math.sin(u0 * Math.PI * 2), b = Math.sin(T * 1.7);
      this.climbV = go ? CLIMB.hz * CLIMB.d / .6 * c.scale * (this.back ? -1 : 1) : 0;
      if (c.glb) { const l0 = c.legs[0], L1 = -l0.knee.position.y, L2 = -l0.foot.position.y, leg = f => legIK(L1, L2, .17, CLIMB.top + CLIMB.d * f), [tR, kR] = leg(fR), [tL, kL] = leg(fL);
        p.legRx = -tR; p.kneeR = kR; p.footR = tR - kR; p.legLx = -tL; p.kneeL = kL; p.footL = tL - kL; p.legLz = .06; p.legRz = -.06; }
      else { p.legRx = -1.2 + .9 * fR; p.kneeR = 1.6 - 1.2 * fR; p.footR = -.3; p.legLx = -1.2 + .9 * fL; p.kneeL = 1.6 - 1.2 * fL; p.footL = -.3; }
      this._ikHand('R', -.02, .1 - .22 * hR, .3, w, false); this._ikHand('L', .02, .1 - .22 * hL, .3, w, false); /* on the rails, from each shoulder */
      p.armLx = p.armRx = -1.2; p.elbowL = p.elbowR = -.8; p.spineRx = .1 + (go ? 0 : .01 * b); p.headRx = -.24; p.hipsRz = .05 * sw * (go ? 1 : 0); p.spineRz = -.03 * sw * (go ? 1 : 0); p.sy = 1 + (go ? 0 : .006 * b);
    } else if (name === 'huddle') { /* T21: heads together in a ring (1-2: the five plan the pandal, only a murmur is heard; the scene stands them in a circle facing in).
                                       Standing, bent well forward from the waist with the knees a little bent and the hands on the knees (see _apply), the head nodding
                                       along with the murmur. anim.away lifts the head out to answer someone (1-2 line 32); a one-shot (note, shake) plays over it */
      const c = this.ch, ph = (this.hudPh ??= Math.random() * 6.28), b = Math.sin(T * 1.5 + ph), n = Math.sin(T * 5.3 + ph * 2); /* ph: each kid nods in his own time */
      p.spineRx = .62 + .03 * b; p.headRx = -.2 + .06 * n; p.headRz = .05 * Math.sin(T * .9 + ph); p.spineRy = .05 * Math.sin(T * .7 + ph);
      p.armLx = p.armRx = -.5; p.elbowL = p.elbowR = -.3; p.armLz = .12; p.armRz = -.12; p.mouth = n > .35 ? 'open' : 'smile';
      if (c.glb) { const l0 = c.legs[0], hip0 = c.hips.position.y + l0.hip.position.y - (c.soleY ?? ANKLE), [th, kn] = legIK(-l0.knee.position.y, -l0.foot.position.y, .05, hip0 - .05);
        p.y = -.05 / c.legK; p.legLx = p.legRx = -th; p.kneeL = p.kneeR = kn; p.footL = p.footR = th - kn; p.legLz = .1; p.legRz = -.1; }
      else { p.y = -.04; p.kneeL = p.kneeR = .45; p.legLx = p.legRx = -.25; p.footL = p.footR = -.2; }
    } else if (name === 'squat') { // squatting down: looking over a vendor's tray, scooping water from a basin
      const b = Math.sin(T * 1.6);
      p.y = -.44; p.legLx = p.legRx = -1.55; p.kneeL = p.kneeR = 2.45; p.footL = p.footR = -.85; p.legLz = .28; p.legRz = -.28;
      p.spineRx = .5 + .02 * b; p.headRx = -.25; p.armLx = p.armRx = -.95; p.armLz = .15; p.armRz = -.15; p.elbowL = p.elbowR = -.5 - .15 * b;
      if (this.ch.glb) { /* T21: the glb's legs are longer: fold them by IK so the feet stay flat on the ground and the hips sit just above the heels */
        const c = this.ch, l0 = c.legs[0], [th, kn] = legIK(-l0.knee.position.y, -l0.foot.position.y, .05, .125);
        p.y = ((c.soleY ?? ANKLE) + .125 - (c.hips.position.y + l0.hip.position.y)) / c.legK; p.legLx = p.legRx = -th; p.kneeL = p.kneeR = kn; p.footL = p.footR = th - kn; p.legLz = .32; p.legRz = -.32;
        p.spineRx = .38 + .02 * b; p.headRx = -.2; p.armLx = p.armRx = -1.15; p.armLz = .22; p.armRz = -.22; p.elbowL = p.elbowR = -.35 - .1 * b;
      }
    } else if (name === 'sleep') { /* T21: asleep on the mat (1-11 and every night; yangon/rooms.js home.mat). On his right side, knees drawn up, the under arm out in front of the
                                    face and the upper hand resting by the chest, a slow breath. p.lie turns the whole body over (see _apply); the eyes and the mood are the scene's */
      const b = Math.sin(T * 1.25), c = this.ch;
      p.lie = 1; p.x = .5 * (c.hips.position.y + .3); p.y = .18 / c.legK; p.sy = 1 + .018 * b; /* x: centred on where he stood · y: the under shoulder and hip on the ground */
      p.legLx = -.95; p.kneeL = 1.3; p.legRx = -.6; p.kneeR = .95; p.footL = p.footR = .35; p.legLz = -.12; p.legRz = -.05;
      p.spineRx = .2; p.spineRz = -.08; p.headRx = .12; p.headRz = -.34; /* the head is big: it tips up off the ground, as on a pillow */ p.armRx = -1.15; p.elbowR = -.9; p.armRz = .1; p.armLx = -.75; p.elbowL = -1.35; p.armLz = -.25; p.expr = 'normal'; p.mouth = 'smile';
      p.face = SLEEP_FACE; /* eyes shut. A scene that wants him lying awake (1-11) overrides it with anim.face() / anim.mood() is below this, so use anim.face */
      { /* the hands, placed (plain arm angles left them both held up in the air in front of him): the under hand tucked by the cheek like a pillow, the upper arm
           draped over the chest with its hand resting on the mat in front of the belly. In the chest's frame the ground is on his right (-x), a little below that shoulder */
        const sL = c.arms[0].sh.position, sR = c.arms[1].sh.position, w = clamp01(this.blendT / .25), gx = sR.x - .045, hy = c.neck.position.y + c.head.position.y;
        this._ikHand('R', gx + .03 - sR.x, hy - .1 - sR.y, .17, w, false); this._ikHand('L', gx + .02 - sL.x, sL.y - .2 - sL.y, .2, w, false); p.handRz = 0; p.handLz = 0; }
    } else if (name === 'floor') { /* T21: sitting on the ground or a mat with the legs crossed (တင်ပျဉ်ခွေ), hands on the knees */
      const b = Math.sin(T * 1.8), c = this.ch, l0 = c.legs[0];
      p.y = (.1 - (c.hips.position.y + l0.hip.position.y)) / c.legK; p.sy = 1 + .01 * b;
      [p.legLx, p.legLy, p.legLz] = FLOOR_LEG.L; [p.legRx, p.legRy, p.legRz] = FLOOR_LEG.R; p.kneeL = 2.38; p.kneeR = 1.95; p.footL = p.footR = .5; /* the left shin tucks in close, the right one lies in front of it */
      p.spineRx = .14 + .015 * b; p.headRx = -.08; p.armLx = p.armRx = -.28; p.armLz = .4; p.armRz = -.4; p.elbowL = p.elbowR = -.55;
    } else if (name === 'ready') { // chinlone: up on the toes, knees soft, arms loose and out, eyes on the ball
      const b = Math.sin(T * 6 + this.seed);
      p.y = -.04 + .02 * b; p.kneeL = p.kneeR = .35; p.legLx = p.legRx = -.18; p.footL = p.footR = -.17; p.legLz = .08; p.legRz = -.08;
      p.spineRx = .14; p.headRx = -.3; p.armLz = .5; p.armRz = -.5; p.armLx = p.armRx = -.2; p.elbowL = p.elbowR = -.35;
    } else if (name === 'cycle' || name === 'coast') { // pedalling: feet go round, hands on the bars, a lean over them (coast: the cranks wind down and stop)
      const f = this.phi, s = Math.sin(f), co = Math.cos(f);
      p.y = 0; p.legLx = -1.05 + .38 * s; p.kneeL = 1.25 - .45 * co; p.legRx = -1.05 - .38 * s; p.kneeR = 1.25 + .45 * co;
      p.footL = -(p.legLx + p.kneeL) * .7; p.footR = -(p.legRx + p.kneeR) * .7; p.legLz = .05; p.legRz = -.05; p.hipsRz = .04 * s;
      p.spineRx = .32; p.headRx = -.22; p.armLx = p.armRx = -1.15; p.armLz = .22; p.armRz = -.22; p.elbowL = p.elbowR = -.35;
    } else if (name === 'dance') { // yein: hips sway, knee dips, raised arms with wrist flicks
      const b = T * Math.PI * 2 * 1.1, s = Math.sin(b), d = (1 + Math.sin(2 * b)) / 2;
      p.x = .05 * s; p.hipsRz = .08 * s; p.spineRz = -.1 * s; p.headRz = .14 * Math.sin(b + 1.2);
      p.kneeL = p.kneeR = .3 * d; p.legLx = p.legRx = -.15 * d; p.footL = p.footR = -.15 * d; p.y = -.03 * d;
      p.armLz = 1.15 + .15 * s; p.armRz = -1.15 + .15 * s; p.armLx = p.armRx = -.25; p.elbowL = p.elbowR = -1.25;
      p.handLz = .6 * Math.sin(2 * b); p.handRz = -.6 * Math.sin(2 * b + .5); p.expr = 'happy';
    }
    return p;
  }

  // ---- T9 kids: a lean that grows with speed, and now and then a hop-skip on the run (pose only) ----
  _nimble(p, phi0, dt) {
    const lean = KID.lean * this.speed / 3.8; p.spineRx += lean; p.headRx -= lean * .7;
    const strike = Math.cos(phi0) > 0 !== Math.cos(this.phi) > 0; // a foot just came down
    if (this.loop !== 'run' || this.one || !KID.hop || this.ch.tuning?.loops?.run?.gait > 0) { this.hopK = -1; this.hopT = null; return; } /* T21: the natural gait places the feet itself: no hop-skip over it */
    const g = this.hopGap, gap = () => Array.isArray(g) ? g[0] + (g[1] - g[0]) * ((this.seed * .37 + this.T * .61) % 1) : g;
    if (this.hopT === null) this.hopT = gap();
    if (this.hopK < 0) { this.hopT -= dt; if (this.hopT <= 0 && strike && this.hopOK) { this.hopK = 0; this.hopPhi = this.phi; } else return; }
    const u = (this.phi - this.hopPhi) / Math.PI; // one step long
    if (u >= 1) { this.hopK = -1; this.hopT = gap(); return; }
    const k = Math.sin(Math.PI * u), L = Math.cos(this.hopPhi) > 0; // L: the left leg swings through, the right one hops
    this.hopK = u;
    p.y += .1 * k; p.sy += .04 * k;
    if (L) { p.kneeR *= 1 - .6 * k; p.legLx -= .55 * k; p.kneeL += .9 * k; p.footR = p.footR * (1 - k) - .4 * k; }
    else { p.kneeL *= 1 - .6 * k; p.legRx -= .55 * k; p.kneeR += .9 * k; p.footL = p.footL * (1 - k) - .4 * k; }
    p.armLx += (-1.7 - p.armLx) * .8 * k; p.armLz += .45 * k; p.elbowL += (-.35 - p.elbowL) * k;
    if (!this.ch.longSkirt) { p.armRx += (-1.7 - p.armRx) * .8 * k; p.armRz -= .45 * k; p.elbowR += (-.35 - p.elbowR) * k; } // a hitched longyi keeps its hand
    p.spineRx -= .15 * k; p.headRx -= .05 * k; p.hipsRy *= 1 - k; p.spineRy *= 1 - k; p.expr = k > .3 ? 'happy' : p.expr;
  }

  // ---- T4 carry ----
  _loadPose(p) { // upper-body layer while carrying; the hands themselves come from reach (IK)
    if (this.load === 'front') { p.spineRx -= .1; p.headRx += .05; p.hipsRy *= .5; p.spineRy *= .4; } // a load at the chest: lean back a little, less twist
    else if (this.load === 'head') { // ခေါင်းရွက်: the body sways, the head (and what's on it) stays level
      const s = Math.sin(this.phi + Math.PI / 2), k = this.freq > .1 ? 1 : .25;
      p.hipsRz += .08 * s * k; p.spineRz = -p.hipsRz * .45; p.headRx = -p.spineRx; p.headRy = 0; p.headRz = -(p.hipsRz + p.spineRz); p.sy = 1; p.armLx *= .5;
    } else if (this.load === 'hand') { p.armRx *= .4; p.elbowR = Math.min(p.elbowR, -.35); } // the hand with the thing in it swings less
  }
  /* T21: the glb hero's bucket throw. The pose (_splash) moves the body; here the bucket follows a path in the chest's frame and both arms reach for it (IK):
     the left hand keeps the handle, the right hand takes the bucket low on its side, then pushes the base through as it tips. */
  _heave(t, B) {
    const c = this.ch, [aL, aR] = c.arms, k = B.scale.x, gl = Math.abs(c.grip.y), K = HEAVE;
    let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
    const a = K[i], b = K[i + 1], u = ease(clamp01((t - a[0]) / (b[0] - a[0]))), v = j => a[j] + (b[j] - a[j]) * u;
    const wL = ease(clamp01(t / .14)) * (1 - ease(clamp01((t - .78) / .17))), wR = v(9) * wL;
    const H = _hv1.set(v(1), aL.sh.position.y + v(2), v(3)), d = _hv2.set(v(4), v(5), v(6)).normalize();
    const sL = solveArm(_a.copy(H).sub(aL.sh.position), 1, _ikq, c.armUp, c.armLo + gl); aL.sh.quaternion.slerp(sL.q, wL); aL.elbow.rotation.x += (sL.e - aL.elbow.rotation.x) * wL; /* the grip (a little past the wrist) on the handle */
    const P = _b.copy(H).addScaledVector(d, .36 * k * v(7)), n = _c.copy(aR.sh.position).sub(P); n.addScaledVector(d, -n.dot(d)); /* the wall that faces the right shoulder */
    if (n.lengthSq() > 1e-6) P.addScaledVector(n.normalize(), .13 * k * v(8));
    const sR = solveArm(P.sub(aR.sh.position), -1, _ikq, c.armUp, c.armLo + gl); aR.sh.quaternion.slerp(sR.q, wR); aR.elbow.rotation.x += (sR.e - aR.elbow.rotation.x) * wR;
    aL.hand.updateWorldMatrix(true, false);
    B.position.copy(c.root.worldToLocal(aL.hand.localToWorld(_a.copy(c.grip)))); /* the handle is where the left hand really is */
    d.transformDirection(c.spine.matrixWorld).applyQuaternion(c.root.getWorldQuaternion(_ikq).invert());
    B.quaternion.identity().slerp(_ikq.setFromUnitVectors(_c.set(0, -1, 0), d), wL);
  }
  /* T21: the glb hero's throwing hand. A path for the right hand in the chest's frame, from the right shoulder (x = his left, z = forward): cocked behind the ear,
     the elbow leads, release high in front, then down across the body. The arm gets there by IK; the body's turn (_bigthrow) does the rest. */
  _pitch(t) {
    const c = this.ch, aR = c.arms[1], K = PITCH; let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
    const a = K[i], b = K[i + 1], u = ease(clamp01((t - a[0]) / (b[0] - a[0]))), v = j => a[j] + (b[j] - a[j]) * u, w = ease(clamp01(t / .12)) * (1 - ease(clamp01((t - .62) / .13)));
    const s = solveArm(_a.set(v(1), v(2), v(3)), -1, _ikq, c.armUp, c.armLo + Math.abs(c.grip.y)); aR.sh.quaternion.slerp(s.q, w); aR.elbow.rotation.x += (s.e - aR.elbow.rotation.x) * w;
  }
  /* T21: where the right hand takes the bowl in the bowl throw (the chest's frame, from the right shoulder, in arm lengths) and how the bowl tips (its opening's direction). */
  _sling(t, B) {
    const c = this.ch, aR = c.arms[1], K = SLING, up = c.armUp ?? ARM_UP, lo = (c.armLo ?? ARM_LO) + (c.grip ? Math.abs(c.grip.y) : .03), R = up + lo; let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
    const a = K[i], b = K[i + 1], u = ease(clamp01((t - a[0]) / (b[0] - a[0]))), v = j => a[j] + (b[j] - a[j]) * u, w = ease(clamp01(t / .1)) * (1 - ease(clamp01((t - .68) / .15)));
    const s = solveArm(_a.set(v(1) * R, v(2) * R, v(3) * R), -1, _ikq, up, lo); aR.sh.quaternion.slerp(s.q, w); aR.elbow.rotation.x += (s.e - aR.elbow.rotation.x) * w;
    return _hv2.set(v(4), v(5), v(6)).normalize().lerp(_hv1.set(0, 1, 0), 1 - w).normalize();
  }
  /* T21: a gesture asks for a hand to be somewhere this frame, in the chest's frame from that hand's own shoulder (x = his left, y up, z forward).
     unit true = in arm lengths (fits any body), false = body units. w = how much the arm obeys (0..1). Applied after the pose in _apply, then forgotten. */
  _ikHand(side, x, y, z, w, unit = true) {
    const c = this.ch, i = side === 'L' ? 0 : 1, R = unit ? (c.armUp ?? ARM_UP) + (c.armLo ?? ARM_LO) + (c.grip ? Math.abs(c.grip.y) : .03) : 1;
    (this.ik ||= {})[side] = { v: this._ikv[i].set(x * R, y * R, z * R), w };
  }
  /* T21: like _ikHand, but the hand travels up past the chest to its place (k 0..1) instead of swinging out to the side. End point in body units, from that shoulder. */
  _ikArc(side, ex, ey, ez, k) {
    const c = this.ch, s = side === 'L' ? -1 : 1, R = (c.armUp ?? ARM_UP) + (c.armLo ?? ARM_LO), S = [.03 * s, -.9 * R, .1 * R], M = [.12 * R * s, -.3 * R, .62 * R], E = [ex, ey, ez];
    const b = i => (1 - k) * (1 - k) * S[i] + 2 * k * (1 - k) * M[i] + k * k * E[i]; this._ikHand(side, b(0), b(1), b(2), clamp01(k * 5), false);
  }
  _reachIK() {
    const c = this.ch; c.spine.updateWorldMatrix(true, true);
    [['L', 0], ['R', 1]].forEach(([k, i]) => {
      const r = this.reach[k]; if (!r || !(r.w > 0)) return;
      const a = c.arms[i], d = r.target.isObject3D ? r.target.getWorldPosition(_a) : _a.copy(r.target);
      c.spine.worldToLocal(d).sub(a.sh.position);
      const s = solveArm(d, i ? -1 : 1, _ikq, c.armUp, c.armLo), w = Math.min(1, r.w);
      a.sh.quaternion.slerp(s.q, w); a.elbow.rotation.x += (s.e - a.elbow.rotation.x) * w; // next frame's _apply sets the shoulder back from the pose
    });
  }
  // pickup: knees and back bend, eyes on the thing; the hand gets there by reach
  /* T21 handing something over with both hands (no code before: carry.js's give only moved one hand).
     offer    — 1-3: the hero holds out grandfather's silver bowl to Nga Zwe. Both arms out at the lower chest, a small bow of the head, a held pause (he is uneasy
                about lending it), then back.
     handover — 1-6: the first blossom branch to grandma, gladly: the same reach, shorter, head up, no bow.
     The body is here; the hands' path is _present (IK, in arm lengths, so any body can use it). */
  _offer(p, t) { return this._give(p, t, ONESHOT.offer, 1); }
  _handover(p, t) { return this._give(p, t, ONESHOT.handover, 0); }
  _give(p, t, T, bow) {
    const k = ease(clamp01(t / .34)) * (1 - ease(clamp01((t - (T - .42)) / .38)));
    Object.assign(p, { hold: 0, spineRx: (.1 + .15 * bow) * k, headRx: (bow ? .36 : -.07) * k, y: -.012 * bow * k, kneeL: .12 * bow * k, kneeR: .12 * bow * k, legLx: -.06 * bow * k, legRx: -.06 * bow * k, footL: -.06 * bow * k, footR: -.06 * bow * k,
      armLx: p.armLx + (-.9 - p.armLx) * k, armRx: p.armRx + (-.9 - p.armRx) * k, elbowL: p.elbowL + (-.6 - p.elbowL) * k, elbowR: p.elbowR + (-.6 - p.elbowR) * k, armLz: p.armLz * (1 - k), armRz: p.armRz * (1 - k),
      expr: bow ? 'normal' : 'happy', mouth: bow ? 'smile' : (k > .5 ? 'open' : 'smile') });
    return p;
  }
  _present(t, T, bow) { /* both hands held out in front, a little lower with the bow */
    const c = this.ch, [aL, aR] = c.arms, up = c.armUp ?? ARM_UP, lo = (c.armLo ?? ARM_LO) + (c.grip ? Math.abs(c.grip.y) : .03), R = up + lo;
    const w = ease(clamp01(t / .26)) * (1 - ease(clamp01((t - (T - .36)) / .3))), y = (-.34 - .22 * bow) * R, z = (.84 - .06 * bow) * R; /* glad: chest height and further out; humble: lower */
    const sL = solveArm(_a.set(-.16 * R, y, z), 1, _ikq, up, lo); aL.sh.quaternion.slerp(sL.q, w); aL.elbow.rotation.x += (sL.e - aL.elbow.rotation.x) * w;
    const sR = solveArm(_a.set(.16 * R, y, z), -1, _ikq, up, lo); aR.sh.quaternion.slerp(sR.q, w); aR.elbow.rotation.x += (sR.e - aR.elbow.rotation.x) * w;
    return w;
  }
  /* T21 「ဘာတဲ့…?」 — a hand cupped behind the ear (Nga Zwe, 1-4: auntie shouts down from her balcony and the horns drown her out). Not Cho Cho's sneaky `listen` loop:
     he turns that ear up toward the voice, leans in, chin up, and holds it a moment. The hand is put at the ear itself (_ikHand), wherever the head has turned to. */
  _hark(p, t) {
    const c = this.ch, k = ease(clamp01(t / .3)) * (1 - ease(clamp01((t - 1.25) / .4))), L = c.tool === 'bowl' && c.bowl, s = L ? -1 : 1, a = c.arms[L ? 0 : 1], sh = a.sh.position; /* the bowl is in the right hand: then it is the left ear */
    const R = (c.armUp ?? ARM_UP) + (c.armLo ?? ARM_LO), yaw = .42 * k, ex = -.105 * Math.cos(yaw) - .02 * Math.sin(yaw), ez = .105 * Math.sin(yaw) - .02 * Math.cos(yaw); /* the right ear, after the head's turn (mirrored for the left) */
    const E = [(c.neck.position.x + c.head.position.x + ex - .035) * s - sh.x, c.neck.position.y + c.head.position.y - .01 - sh.y, c.neck.position.z + c.head.position.z + ez - .03 - sh.z];
    const S = [.03 * s, -.9 * R, .1 * R], M = [.12 * R * s, -.3 * R, .62 * R], b = i => (1 - k) * (1 - k) * S[i] + 2 * k * (1 - k) * M[i] + k * k * E[i]; /* up past the chest, not out to the side */
    this._ikHand(L ? 'L' : 'R', b(0), b(1), b(2), clamp01(k * 5), false);
    Object.assign(p, { headRy: p.headRy + yaw * s, headRz: p.headRz - .2 * k * s, headRx: p.headRx - .16 * k, spineRx: p.spineRx + .1 * k, spineRz: p.spineRz - .08 * k * s, spineRy: p.spineRy + .1 * k * s });
    if (L) { p.armLz = .6 * k; p.handLz = .5 * k; } else { p.armRz = -.6 * k; p.handRz = -.5 * k; p.armLx *= 1 - k; }
    return p;
  }
  /* T21 calling up to someone above (1-4: 「အန်တီစိန်! ပိတ်စ တစ်ချပ်လောက် ရနိုင်မလား」 to the 4th-floor balcony). Head thrown back, chest open, the hands cupped beside
     the mouth — only the free hand if the other holds the bucket or the bowl — and the mouth wide. The hands go to where the mouth is once the head has tipped back. */
  _shout(p, t) {
    const c = this.ch, k = ease(clamp01(t / .28)) * (1 - ease(clamp01((t - 1.12) / .4))), a = .5 * k, hx = c.neck.position.x + c.head.position.x, hy = c.neck.position.y + c.head.position.y, hz = c.neck.position.z + c.head.position.z;
    const my = -.06 * Math.cos(a) + .12 * Math.sin(a), mz = .06 * Math.sin(a) + .12 * Math.cos(a), tl = c.tool; /* the mouth, in the chest's frame */
    if (tl !== 'bowl') { const sh = c.arms[1].sh.position; this._ikArc('R', hx - .06 - sh.x, hy + my - .005 - sh.y, hz + mz + .02 - sh.z, k); p.handRz = -.4 * k; }
    if (tl !== 'bucket') { const sh = c.arms[0].sh.position; this._ikArc('L', hx + .06 - sh.x, hy + my - .005 - sh.y, hz + mz + .02 - sh.z, k); p.handLz = .4 * k; }
    Object.assign(p, { headRx: p.headRx - a, spineRx: p.spineRx - .13 * k, sy: (p.sy ?? 1) + .015 * k, expr: 'normal', mouth: k > .45 ? 'open' : 'smile' });
    return p;
  }
  /* T21 handing something up to someone above (1-7: a coil of light cable to Ko Zaw on his ladder, three times, quick). Up on the toes, both hands pushed up and a
     little forward — one hand if the other holds the bucket — eyes on the hands, a short hold at the top for the other to take it, and down. */
  _handup(p, t) {
    const c = this.ch, T = ONESHOT.handup, k = ease(clamp01(t / .32)) * (1 - ease(clamp01((t - (T - .5)) / .42))), R = (c.armUp ?? ARM_UP) + (c.armLo ?? ARM_LO) + (c.grip ? Math.abs(c.grip.y) : .03);
    if (c.tool !== 'bowl') this._ikArc('R', -.06 * R, .8 * R, .56 * R, k); /* his arms do not reach past the top of his own head: up AND forward, shoulder-width apart, so the face stays clear */
    if (c.tool !== 'bucket') this._ikArc('L', .06 * R, .8 * R, .56 * R, k);
    Object.assign(p, { headRx: p.headRx - .42 * k, spineRx: p.spineRx - .09 * k, sy: (p.sy ?? 1) + .02 * k, mouth: 'smile' });
    if (c.glb) { const l0 = c.legs[0], hip0 = c.hips.position.y + l0.hip.position.y - (c.soleY ?? ANKLE), [th, kn] = legIK(-l0.knee.position.y, -l0.foot.position.y, .015, hip0 + .032 * k - .04 * k); /* up on the toes */
      Object.assign(p, { y: .032 * k / c.legK, legLx: -th, legRx: -th, kneeL: kn, kneeR: kn, footL: th - kn + .55 * k, footR: th - kn + .55 * k }); }
    return p;
  }
  /* T21 a fist in the air (1-9: the six things are piled up, 「ငါတို့ ဘာသာ ငါတို့ ဆောက်မယ်!」). A quick dip, then up onto the toes with one fist punched high — up
     and a little forward and out, because his arm cannot clear the top of his own head — the other fist tucked at the waist, chest out, chin up, a held beat. */
  _cheer(p, t) {
    const c = this.ch, a = ease(clamp01(t / .15)) * (1 - ease(clamp01((t - .15) / .13))), k = ease(clamp01((t - .17) / .2)) * (1 - ease(clamp01((t - 1.05) / .42)));
    const R = (c.armUp ?? ARM_UP) + (c.armLo ?? ARM_LO) + (c.grip ? Math.abs(c.grip.y) : .03), L = c.tool === 'bowl' && c.bowl; /* the bowl hand stays down: then the left fist goes up */
    this._ikArc(L ? 'L' : 'R', (L ? .16 : -.16) * R, .84 * R, .42 * R, k);
    Object.assign(p, { headRx: p.headRx + .1 * a - .3 * k, spineRx: p.spineRx + .12 * a - .11 * k, spineRz: (L ? -.06 : .06) * k, sy: (p.sy ?? 1) - .03 * a + .025 * k, expr: k > .3 ? 'happy' : 'normal', mouth: k > .3 ? 'open' : 'smile' });
    if (!L && c.tool !== 'bucket') { p.armLx = -.15 * k; p.armLz = .3 * k; p.elbowL = -1.6 * k; } /* the other fist at the waist (not while it holds the bucket) */
    if (L) { p.handLz = 0; } else p.handRz = 0;
    if (c.glb) { const l0 = c.legs[0], hip0 = c.hips.position.y + l0.hip.position.y - (c.soleY ?? ANKLE), yb = -.06 * a + .03 * k, [th, kn] = legIK(-l0.knee.position.y, -l0.foot.position.y, .015, hip0 + yb - .04 * k);
      Object.assign(p, { y: yb / c.legK, legLx: -th, legRx: -th, kneeL: kn, kneeR: kn, footL: th - kn + .55 * k, footR: th - kn + .55 * k }); }
    return p;
  }
  /* T21 a start (1-10: the place where the bowl was left is empty — all five). The body jerks back off the sight: one foot steps back and takes the weight, the chest
     and the head pull away, the hands come up in front of the chest (the free hand only, if one holds something), a held beat, and he comes slowly back. */
  _startle(p, t) {
    const c = this.ch, T = ONESHOT.startle, k = ease(clamp01(t / .13)) * (1 - ease(clamp01((t - .7) / (T - .7)))), j = Math.exp(-t * 9), tl = c.tool;
    if (tl !== 'bowl') this._ikHand('R', -.02, -.3, .6, k); if (tl !== 'bucket') this._ikHand('L', .02, -.3, .6, k);
    Object.assign(p, { spineRx: p.spineRx - .2 * k, headRx: p.headRx - .1 * k, sy: (p.sy ?? 1) + .04 * j * k, handLz: .5 * k, handRz: -.5 * k, mouth: k > .3 ? 'o' : 'smile' });
    if (c.glb) { const l0 = c.legs[0], L1 = -l0.knee.position.y, L2 = -l0.foot.position.y, hip0 = c.hips.position.y + l0.hip.position.y - (c.soleY ?? ANKLE), [tL, kL] = legIK(L1, L2, .015 + .05 * k, hip0 - .022 * k), [tR, kR] = legIK(L1, L2, .015 - .13 * k, hip0 - .022 * k);
      Object.assign(p, { y: -.022 * k / c.legK, legLx: -tL, kneeL: kL, footL: tL - kL, legRx: -tR, kneeR: kR, footR: tR - kR }); }
    else Object.assign(p, { legRx: .3 * k, kneeR: .12 * k, footR: -.42 * k, legLx: -.1 * k, footL: .1 * k });
    return p;
  }
  /* T21 catching something soft thrown to him (1-11, night: mum tosses a face towel from the door, 「ဟဲ့… ရွှဲနစ်နေတာပဲ」). He is soaked, tired and heavy-hearted (the bowl
     is gone), so it is not a keen catch: he looks up a beat late, the hands come up to the chest just in time, it lands against him with a small give, he holds it
     there and the head sinks again. The towel arrives at t = .45 ('catch' is emitted with the right hand so the scene can put it in his hands). */
  _catch(p, t) {
    const c = this.ch, T = ONESHOT.catch, up = ease(clamp01((t - .14) / .28)), hit = Math.exp(-Math.max(0, t - .45) * 7) * (t > .45 ? 1 : 0), hug = ease(clamp01((t - .5) / .3)), out = 1 - ease(clamp01((t - (T - .35)) / .35)), k = up * out;
    const R = (c.armUp ?? ARM_UP) + (c.armLo ?? ARM_LO) + (c.grip ? Math.abs(c.grip.y) : .03), y = (-.3 - .08 * hug) * R, z = (.6 - .1 * hug) * R, tl = c.tool; /* held just in front of the chest, not pressed into it */
    if (tl !== 'bowl') this._ikHand('R', .12 * R, y, z, k); if (tl !== 'bucket') this._ikHand('L', -.12 * R, y, z, k);
    Object.assign(p, { headRx: p.headRx - .18 * up * (1 - hug) + .22 * hug * out, spineRx: p.spineRx - .07 * hit + .05 * hug * out, sy: (p.sy ?? 1) - .02 * hit, handLz: .4 * k, handRz: -.4 * k, mouth: 'smile' });
    if (!this.thrown && t > .45) { this.thrown = true; this.emit('catch', c.arms[1].hand); }
    return p;
  }
  /* T21 Nga Zwe puts the bowl down by the road (1-9: to help raise the bamboo poles — the moment the whole story turns on, and it has to look like nothing). He
     does not stop to look at it: a short dip and a lean to his right, the bowl goes down beside his foot while his head is already turned to where he is going, the
     hand lets go and he straightens. From the release the bowl stays where it was put (ch.bowlAt, a world position; set it back to null when someone picks it up). */
  _setdown(p, t) {
    const c = this.ch, k = ease(clamp01(t / .42)) * (1 - ease(clamp01((t - .62) / .5)));
    this._sdK = c.bowlAt ? k * (1 - ease(clamp01((t - .58) / .16))) : k; /* how much the right hand is still going to the ground (see _apply) */
    Object.assign(p, { spineRx: p.spineRx + .55 * k, spineRz: p.spineRz + .26 * k, headRy: p.headRy + .42 * k, headRx: p.headRx - .12 * k, armLz: p.armLz + .22 * k, armLx: -.2 * k });
    if (c.glb) { const l0 = c.legs[0], hip0 = c.hips.position.y + l0.hip.position.y - (c.soleY ?? ANKLE), [th, kn] = legIK(-l0.knee.position.y, -l0.foot.position.y, .03, hip0 - .32 * k);
      Object.assign(p, { y: -.32 * k / c.legK, legLx: -th, legRx: -th, kneeL: kn, kneeR: kn, footL: th - kn, footR: th - kn, legLz: .06 * k, legRz: -.1 * k }); }
    else Object.assign(p, { y: -.1 * k, kneeL: .8 * k, kneeR: .8 * k, legLx: -.45 * k, legRx: -.45 * k, footL: -.35 * k, footR: -.35 * k });
    if (!this.thrown && t > .56 && c.bowl && c.tool === 'bowl') { this.thrown = true; c.bowl.updateWorldMatrix(true, false); c.bowlAt = c.bowl.getWorldPosition(new THREE.Vector3()); c.bowlT = 0; this.emit('setdown', c.bowl); }
    return p;
  }
  /* T21 Nga Zwe splashing bare-handed (1-9: his bowl is on the ground by the road, everyone else has a bucket). Both hands cupped dip into the water in front of
     him (a friend's bucket or a basin: the scene stands him by one), then flick it up and forward with the fingers open. A handful, not a bucketful: 'flick' from each hand. */
  _handsplash(p, t) {
    const c = this.ch, T = ONESHOT.handsplash, d = ease(clamp01(t / .26)), f = ease(clamp01((t - .34) / .12)), out = 1 - ease(clamp01((t - (T - .32)) / .32)), dip = d * (1 - f), fl = f * out, m = (a, b) => a + (b - a) * f;
    for (const [sd, sg] of [['R', 1], ['L', -1]]) this._ikHand(sd, sg * m(.09, .0), m(-.27, -.03), m(.29, .39), d * out, false); /* from each shoulder: together at hip height, then up and out in front of the chest */
    Object.assign(p, { spineRx: p.spineRx + .32 * dip - .1 * fl, headRx: p.headRx + .12 * dip - .12 * fl, handLz: .5 * fl, handRz: -.5 * fl, expr: f > .4 && out > .3 ? 'happy' : 'normal', mouth: f > .3 && out > .3 ? 'open' : 'smile' });
    if (c.glb) { const l0 = c.legs[0], hip0 = c.hips.position.y + l0.hip.position.y - (c.soleY ?? ANKLE), [th, kn] = legIK(-l0.knee.position.y, -l0.foot.position.y, .02, hip0 - .06 * dip);
      Object.assign(p, { y: -.06 * dip / c.legK, legLx: -th, legRx: -th, kneeL: kn, kneeR: kn, footL: th - kn, footR: th - kn }); }
    else Object.assign(p, { y: -.04 * dip, kneeL: .4 * dip, kneeR: .4 * dip, legLx: -.2 * dip, legRx: -.2 * dip, footL: -.2 * dip, footR: -.2 * dip });
    if (!this.thrown && t > .41) { this.thrown = true; this.emit('flick', c.arms[1].hand); this.emit('flick', c.arms[0].hand); }
    return p;
  }
  /* T21 Nga Zwe pats himself down for the bowl (1-10: 「ဖလား ပြန်ပေး」 — and it is not on him). Both hands slap his pockets, twice, his head going from one side to the
     other; then his chest; then he holds his empty hands out and looks down at them. The face is `lie` (eyes aside, red ears) unless the scene sets another. */
  _patdown(p, t) {
    const c = this.ch, T = ONESHOT.patdown, w = ease(clamp01(t / .2)) * (1 - ease(clamp01((t - (T - .35)) / .35))), s1 = ease(clamp01((t - .62) / .2)), s2 = ease(clamp01((t - 1.15) / .24));
    const pat = t < .62 ? Math.max(0, Math.sin((t - .18) * Math.PI / .11)) : t < 1.15 ? Math.max(0, Math.sin((t - .8) * Math.PI / .11)) : 0, hip = (1 - s1) * w, m = (a, b, d) => (a + (b - a) * s1) * (1 - s2) + d * s2;
    for (const [sd, sg] of [['R', 1], ['L', -1]]) this._ikHand(sd, sg * (m(-.02, .07, .0) - .02 * pat * (1 - s1)), m(-.32, -.12, -.2), m(.07, .13, .3) + .03 * pat, w, false); /* pockets → chest → held out, empty */
    Object.assign(p, { spineRx: p.spineRx + (.1 + .06 * s2) * w, headRx: p.headRx + (.26 + .1 * s2) * w, headRy: p.headRy + .4 * Math.sin((t - .1) * Math.PI / .26) * hip * (t > .1 ? 1 : 0),
      sy: (p.sy ?? 1) - .012 * pat, handLz: .5 * s2 * w, handRz: -.5 * s2 * w, face: w > .2 ? 'lie' : p.face });
    return p;
  }
  /* T21 Nga Zwe, eyes on the ground, makes a fist (1-10: 「ဘယ်သူမှ မပြောရ။ မနက်ဖြန် ငါတို့ ကိုယ်တိုင် ပြန်ယူမယ်။」). Head down first while the right fist comes up
     tight in front of his chest, shaking a little, the other arm stiff at his side; then the chin comes up and the fist gives one short, hard pump. Face `lie` unless the scene sets another. */
  _fist(p, t) {
    const T = ONESHOT.fist, w = ease(clamp01(t / .35)) * (1 - ease(clamp01((t - (T - .4)) / .4))), up = ease(clamp01((t - 1.05) / .25)), pump = Math.exp(-Math.pow((t - 1.42) / .09, 2)), sh = (1 - up) * Math.sin(t * 46) * .004;
    this._ikHand('R', .04 + sh, -.17 - .05 * pump, .19 + .02 * pump, w, false);
    Object.assign(p, { headRx: p.headRx + (.42 * (1 - up) - .06 * up) * w, spineRx: p.spineRx + (.1 * (1 - up) - .04 * up) * w, sy: (p.sy ?? 1) - .015 * pump,
      armLz: p.armLz + .12 * w, armLx: p.armLx + .1 * w, elbowL: p.elbowL - .35 * w, handRz: -.3 * w, face: w > .2 ? 'lie' : p.face });
    return p;
  }
  /* T21 a whisper to the one beside her (1-5: May Thu to Phoe Kyaw 「ဖိုးကျော်၊ မုန့် မဝါးနဲ့။」; Cho Cho's 「ချိုချို သိတယ်…」 too). She leans and turns her head to
     that side and the far hand comes up beside her mouth as a wall. anim.whisperDir: 1 = the listener is on her left (default), -1 = on her right. The mouth is the talk's. */
  _whisper(p, t) {
    const c = this.ch, T = ONESHOT.whisper, d = this.whisperDir < 0 ? -1 : 1, k = ease(clamp01(t / .3)) * (1 - ease(clamp01((t - (T - .4)) / .4))), sd = d > 0 ? 'R' : 'L', s = c.arms[d > 0 ? 1 : 0].sh.position;
    this._ikHand(sd, -.03 * d - s.x, c.neck.position.y + c.head.position.y - .21 - s.y, .2 - s.z, k, false); /* beside the mouth (low on the big head), in front of the cheek */
    Object.assign(p, { spineRz: p.spineRz - .15 * d * k, spineRy: p.spineRy + .16 * d * k, headRy: p.headRy + .42 * d * k, headRz: p.headRz - .08 * d * k, headRx: p.headRx + .08 * k, spineRx: p.spineRx + .06 * k, [d > 0 ? 'handRz' : 'handLz']: -.4 * d * k });
    return p;
  }
  /* T21 carrying something heavy between two (1-5: the hero and Phoe Kyaw take U Ba Tin's speaker to the lot, one handle each). A held state, not a one-shot:
     anim.share = 'L' | 'R' is the hand on the handle (the side the load and the partner are on), null lets go. As it eases in he bends to that side and takes the
     handle, then straightens with it: the arm hangs straight down to the handle, the body leans away from the weight, the free arm is out for balance. Walk with
     setLoop('carry'). Easing out is the same in reverse (he sets it down). The scene keeps the load between the two gripping hands.
     1-6 uses it too: the hero and Nga Zwe carry U Myint's bamboo ladder by its top rail, one behind the other, at arm's length down (on a shoulder it would
     go through these big heads). */
  _share(p, k, sat) {
    const c = this.ch, sg = this.shareS || 1, mv = LOOPS[this.loop].f > 0, dip = Math.sin(Math.PI * clamp01(k)), sd = sg > 0 ? 'L' : 'R';
    this._ikHand(sd, sg * .05, -.37, .03, clamp01(k * 2.5), false); /* from that shoulder: almost straight down, a little out */
    p.spineRz += (.11 * k - .3 * dip) * sg; p.headRz -= (.07 * k - .12 * dip) * sg; p.spineRx += .22 * dip; p.spineRy *= 1 - .6 * k; p.hipsRy *= 1 - .4 * k; p.sy = (p.sy ?? 1) - .015 * k;
    if (sg > 0) { p.armRz -= .3 * k; p.armRx *= 1 - .6 * k; p.elbowR += (-.3 - p.elbowR) * k; } else { p.armLz += .3 * k; p.armLx *= 1 - .6 * k; p.elbowL += (-.3 - p.elbowL) * k; } /* the free arm: out to the side, whatever the loop does with it (the carry loop holds both hands up in front) */
    if (!mv && !sat && dip > .01) { /* standing: the knees bend to reach the handle on the ground */
      if (c.glb) { const l0 = c.legs[0], hip0 = c.hips.position.y + l0.hip.position.y - (c.soleY ?? ANKLE), [th, kn] = legIK(-l0.knee.position.y, -l0.foot.position.y, .03, hip0 - .12 * dip);
        Object.assign(p, { y: -.12 * dip / c.legK, legLx: -th, legRx: -th, kneeL: kn, kneeR: kn, footL: th - kn, footR: th - kn }); }
      else Object.assign(p, { y: -.08 * dip, kneeL: .7 * dip, kneeR: .7 * dip, legLx: -.4 * dip, legRx: -.4 * dip, footL: -.3 * dip, footR: -.3 * dip });
    }
  }
  /* T21 standing the ladder up against the tree (1-6, after the carry). Only the last part: the scene has the ladder already upright in front of him, its feet
     on the ground a forearm ahead (he cannot walk it up from the ground: these arms do not reach above the head, and a ladder leaning his way goes through
     it). Both hands on the rails at chest height, a short gather, then he shoves the top up and away until it tips onto the trunk and leaves his hands
     (t = 1.25: 'raise' is emitted), stretching tall with his head back to watch the top; the arms stay up a beat, then come down. */
  _raise(p, t) {
    const c = this.ch, T = ONESHOT.raise, k = ease(clamp01(t / .35)) * (1 - ease(clamp01((t - (T - .55)) / .5))), g = ease(clamp01((t - .35) / .3)) * (1 - ease(clamp01((t - .7) / .25))), up = ease(clamp01((t - .7) / .55));
    for (const [sd, sg] of [['R', 1], ['L', -1]]) this._ikHand(sd, -sg * .03, -.12 + .2 * up - .03 * g, .33 + .06 * up - .04 * g, k, false); /* the rails are a forearm in front: an upright ladder just clears his face */
    Object.assign(p, { spineRx: p.spineRx + (.1 * g - .08 * up) * k, headRx: p.headRx - (.12 + .3 * up) * k, sy: (p.sy ?? 1) + (.02 * up - .015 * g) * k, expr: 'normal', mouth: up > .3 && k > .5 ? 'open' : 'smile' });
    if (c.glb) { const l0 = c.legs[0], hip0 = c.hips.position.y + l0.hip.position.y - (c.soleY ?? ANKLE), [th, kn] = legIK(-l0.knee.position.y, -l0.foot.position.y, .03, hip0 - .05 * g);
      Object.assign(p, { y: -.05 * g / c.legK, legLx: -th, legRx: -th, kneeL: kn, kneeR: kn, footL: th - kn, footR: th - kn }); }
    else Object.assign(p, { y: -.03 * g, kneeL: .35 * g, kneeR: .35 * g, legLx: -.18 * g, legRx: -.18 * g, footL: -.17 * g, footR: -.17 * g });
    if (!this.thrown && t > 1.25) { this.thrown = true; this.emit('raise', c.arms[1].hand); }
    return p;
  }
  /* T21 picking a blossom branch (1-6, on the ladder: the timing press). The right hand leaves the rail, reaches up and out to his right for the branch, takes it
     (t = .6: 'pluck' is emitted with that hand) with a short tug, and brings it down in front of his chest where he looks at it; then the hand goes back. The
     left hand stays on the rail. On the ground (not on the ladder) it works the same from his side. */
  _pluck(p, t) {
    const c = this.ch, T = ONESHOT.pluck, a = ease(clamp01(t / .45)), pull = ease(clamp01((t - .6) / .3)), out = 1 - ease(clamp01((t - (T - .4)) / .4)), tug = Math.exp(-Math.pow((t - .62) / .06, 2)), on = this.loop === 'onladder' || this.loop === 'climb';
    const S = [-.02, -.11, .3], Rc = [-.14, .14, .3], C = [.06, -.1 - .02 * tug, .2], q = i => { const r = (S[i] + (Rc[i] - S[i]) * a); return S[i] + (r + (C[i] - r) * pull - S[i]) * out; };
    this._ikHand('R', q(0), q(1) - .02 * tug, q(2), on ? 1 : a * out, false);
    const rk = a * (1 - pull) * out, hk = pull * out;
    Object.assign(p, { headRy: p.headRy - .35 * rk, headRx: p.headRx - .12 * rk + .3 * hk, spineRz: p.spineRz + .1 * rk, spineRy: p.spineRy - .1 * rk, expr: hk > .5 ? 'happy' : 'normal', mouth: hk > .4 ? 'open' : 'smile' });
    if (!this.thrown && t > .6) { this.thrown = true; this.emit('pluck', c.arms[1].hand); }
    return p;
  }
  /* T21 a glance back over the shoulder (1-3: he looks once toward the lane grandma left by, before lending the bowl). anim.gaze only turns the head a little;
     here the head goes most of the way round and the shoulders follow, it holds a beat, and comes back. anim.glanceDir: 1 = over his left shoulder (default), -1 = right.
     Not a STILL one-shot: he can do it while walking. */
  _glance(p, t) {
    const k = ease(clamp01(t / .3)) * (1 - ease(clamp01((t - .95) / .4))), s = this.glanceDir < 0 ? -1 : 1;
    p.headRy += .95 * s * k; p.spineRy += .3 * s * k; p.hipsRy += .07 * s * k; p.headRx += .05 * k; p.headRz += -.06 * s * k;
    return p;
  }
  /* T21 picking something up, glb hero (1-3 the bowl from a bamboo bench, 1-4 the money from the hanging bucket, 1-7 a cable coil from the shop). The old pick always
     bent to the ground. Here the bend follows the height of what the hands reach for (anim.reach, set by carry.js): at bench height or above he only leans in, for
     the ground he folds at the hips and knees with the feet planted. No reach target = the ground, as before. */
  _pickGlb(p, t) {
    const c = this.ch, l0 = c.legs[0], r = this.reach.R || this.reach.L, k = Math.sin(Math.PI * clamp01(t / ONESHOT.pick));
    let h = 0; if (r?.target) h = c.root.worldToLocal(r.target.isObject3D ? r.target.getWorldPosition(_a) : _a.copy(r.target)).y;
    const b = clamp01((.3 - h) / .26) * k, lean = (.16 + .5 * clamp01((.3 - h) / .26)) * k, hip0 = c.hips.position.y + l0.hip.position.y - (c.soleY ?? ANKLE);
    const [th, kn] = legIK(-l0.knee.position.y, -l0.foot.position.y, .015 + .05 * b, hip0 - .17 * b);
    Object.assign(p, { y: -.17 * b / c.legK, legLx: -th, legRx: -th, kneeL: kn, kneeR: kn, footL: th - kn, footR: th - kn, legLz: .1 * b, legRz: -.1 * b,
      spineRx: lean, headRx: .12 * k + .15 * b, armLx: -.55 * k, armRx: -.55 * k, elbowL: -.3 * k, elbowR: -.3 * k });
    return p;
  }
  _pick(p, t) { if (this.ch.glb) return this._pickGlb(p, t); /* T21 */ const k = Math.sin(Math.PI * clamp01(t / ONESHOT.pick)); Object.assign(p, { y: -.05 * k, legLx: -.5 * k, legRx: -.5 * k, kneeL: .9 * k, kneeR: .9 * k, footL: -.4 * k, footR: -.4 * k, spineRx: .6 * k, headRx: .2 * k, armLx: -.5 * k, armRx: -.5 * k }); return p; }
  // CHARACTERS §1 ပစ်တာ ကြီး: the whole arm drawn right back, the body turning away, then a big swing through and a step
  _bigthrow(p, t) {
    if (this.ch.grip) { /* T21: the glb hero throws overarm: turn the right shoulder back and step, hips then chest come round, the arm follows through across the body (the hand's path: _pitch) */
      const w = ease(clamp01(t / .3)), h = ease(clamp01((t - .26) / .18)), f = ease(clamp01((t - .3) / .2)), r = 1 - ease(clamp01((t - .56) / .19));
      Object.assign(p, { spineRy: (-.55 * w + 1.15 * f) * r, hipsRy: (-.25 * w + .6 * h) * r, spineRx: (-.12 * w + .36 * f) * r, headRy: (.33 * w - .6 * f) * r, headRx: -.1 * f * r,
        armLx: (-1.15 * w + 1.0 * f) * r, armLz: .25 * r, elbowL: (-.25 * w - 1.1 * f) * r, armRx: 0, armRz: -.2 * r, elbowR: -.3 * r,
        legLx: (-.12 * w - .3 * f) * r, kneeL: (.05 * w + .3 * f) * r, footL: .1 * f * r, legRx: (-.05 * w + .22 * f) * r, kneeR: (.22 * w + .1 * f) * r, footR: (-.1 * w + .35 * f) * r, y: (-.02 * w - .02 * f) * r,
        expr: 'normal', mouth: f > .2 ? 'open' : 'smile' });
      if (!this.thrown && t > .44) { this.thrown = true; this.emit('throw', this.ch.arms[1].hand); }
      return p;
    }
    const w = ease(clamp01(t / .3)), f = ease(clamp01((t - .3) / .22)), r = 1 - ease(clamp01((t - .58) / .17));
    Object.assign(p, { armRx: (1.5 * w - 3.7 * f) * r, armRz: -.35 * w * r, elbowR: (-.7 * w + .6 * f) * r, armLx: (-1.0 * w + .7 * f) * r, armLz: .35 * r, elbowL: -.5 * r,
      spineRy: (.6 * w - 1.1 * f) * r, hipsRy: (.3 * w - .5 * f) * r, spineRx: (-.15 * w + .32 * f) * r, legLx: -.35 * f * r, kneeL: .2 * f * r, footL: .15 * f * r, expr: 'normal', mouth: f > .2 ? 'open' : 'smile' });
    if (!this.thrown && t > .44) { this.thrown = true; this.emit('throw', this.ch.arms[1].hand); }
    return p;
  }
  /* T21: the jump for the glb hero (1-1: a happy hop on the way out of the house). The old jump sank the longer legs into the ground in the crouch and the landing,
     and went up two thirds of his height with the legs hanging. Here the feet stay planted by IK while he is down, he pushes off the toes, tucks one knee in the air
     with the arms thrown up and out, and lands toes first into a soft knee bend. Same length as the old one (ONESHOT.jump). */
  _jumpGlb(p, t, reach = false) {
    const c = this.ch, l0 = c.legs[0], L1 = -l0.knee.position.y, L2 = -l0.foot.position.y, hip0 = c.hips.position.y + l0.hip.position.y - (c.soleY ?? ANKLE), K = c.legK;
    const tD = .11, tA = .17, v = 3.0, g = 13, tAir = 2 * v / g, tL = tA + tAir, tC = ONESHOT.jump - tL;
    const down = (yb, ank, pitch) => { const [th, kn] = legIK(L1, L2, .015, hip0 + yb - ank), f = th - kn + pitch; return { y: yb / K, legLx: -th, legRx: -th, kneeL: kn, kneeR: kn, footL: f, footR: f }; }; /* both feet on the ground, hips at yb */
    p = { ...p, x: 0, sy: 1, legLy: 0, legRy: 0, legLz: 0, legRz: 0, hipsRy: 0, hipsRz: 0, spineRy: 0, expr: 'normal', mouth: 'smile' };
    if (t < tD) { const e = ease(t / tD); /* sink, arms back */
      Object.assign(p, down(-.11 * e, 0, 0), { spineRx: .32 * e, headRx: -.12 * e, armLx: .85 * e, armRx: .85 * e, armLz: .12, armRz: -.12, elbowL: -.25, elbowR: -.25 });
    } else if (t < tA) { const e = ease((t - tD) / (tA - tD)); /* push off: up onto the toes, arms swing through */
      Object.assign(p, down(-.11 * (1 - e) + .03 * e, .04 * e, .55 * e), { spineRx: .32 * (1 - e) - .05 * e, headRx: -.12, armLx: .85 - 3.0 * e, armRx: .85 - 3.0 * e, armLz: .12 + .2 * e, armRz: -.12 - .2 * e, elbowL: -.25, elbowR: -.25, mouth: 'open' });
    } else if (t < tL) { const u = t - tA, k = u / tAir, s = Math.sin(k * Math.PI), q = ease(clamp01((k - .72) / .28)), d = ease(clamp01((k - .5) / .5)), m = (a, b) => a + (b - a) * q; /* in the air: q = legs reach for the ground, d = arms come down */
      Object.assign(p, { y: (.03 + v * u - .5 * g * u * u) / K, legLx: m(-.15 - .8 * s, -.1), kneeL: m(.3 + 1.05 * s, .2), footL: m(.5, .32), legRx: m(.12 * s - .02, -.1), kneeR: m(.2 + .5 * s, .2), footR: m(.55, .32),
        spineRx: -.08 + .12 * k, headRx: -.15 * (1 - k), armLx: (-2.15 - .3 * s) * (1 - d) - 1.2 * d, armRx: (-2.15 - .3 * s) * (1 - d) - 1.2 * d, armLz: (.32 + .5 * s) * (1 - d) + .8 * d, armRz: -(.32 + .5 * s) * (1 - d) - .8 * d,
        elbowL: -.25 - .3 * s, elbowR: -.25 - .3 * s, expr: 'happy', mouth: 'open' });
    } else { const u = (t - tL) / tC, b = Math.sin(Math.min(1, u * 1.15) * Math.PI) * (1 - u * .4), toe = 1 - ease(clamp01(u / .14)), e = ease(clamp01(u / .55)); /* land toes first, the knees take it, arms settle */
      Object.assign(p, down(-.13 * b, .025 * toe, .32 * toe), { spineRx: .26 * b, headRx: -.05 * b, armLx: -1.2 * (1 - e), armRx: -1.2 * (1 - e), armLz: .8 * (1 - e) + .14 * e, armRz: -.8 * (1 - e) - .14 * e, elbowL: -.3, elbowR: -.3, expr: u < .5 ? 'happy' : 'normal' });
    }
    if (reach) { /* T21 `leap` (Nga Zwe, 1-6: he jumps for the padauk blossom and cannot reach it): one arm stretched straight up, the body long, the eyes on the branch */
      const A = c.tool === 'bowl' && c.bowl ? 'L' : 'R', O = A === 'L' ? 'R' : 'L', sg = A === 'L' ? 1 : -1; /* the bowl stays in the right hand: then the left one reaches */
      const up = t < tD ? 0 : t < tA ? ease((t - tD) / (tA - tD)) : t < tL ? 1 : 1 - ease(clamp01((t - tL) / (tC * .7))), air = t >= tA && t < tL, k = air ? (t - tA) / tAir : 0;
      p['arm' + A + 'x'] = p['arm' + A + 'x'] * (1 - up) - 2.6 * up; p['arm' + A + 'z'] = .45 * sg * up + p['arm' + A + 'z'] * (1 - up); p['elbow' + A] = p['elbow' + A] * (1 - up) - .05 * up; p['hand' + A + 'z'] = 0;
      this._ikHand(A, .26 * sg, .9, .28, up); /* straight up would go through his own head: up, a little out and forward */
      if (c.tool !== 'bowl') { p['arm' + O + 'x'] = p['arm' + O + 'x'] * (1 - up) + .4 * up; p['arm' + O + 'z'] = -.25 * sg; p['elbow' + O] = -.3; }
      else { p.armRx = -.3; p.armRz = -.06; p.elbowR = -1.3; p.handRz = 0; } /* the bowl hand keeps the bowl level */
      p.headRx = -.4 * up; p.spineRx = p.spineRx * (1 - up) - .1 * up; p.spineRz = -.07 * sg * up; p.expr = 'normal'; p.mouth = air ? 'open' : 'smile';
      if (air) { const q = ease(clamp01((k - .72) / .28)), m = (a, b) => a + (b - a) * q; p.legLx = m(.08, -.1); p.kneeL = m(.1, .2); p.footL = m(.62, .32); p.legRx = m(-.03, -.1); p.kneeR = m(.14, .2); p.footR = m(.62, .32); }
    }
    return p;
  }
  _leap(p, t) { return this.ch.glb ? this._jumpGlb(p, t, true) : this._jump(p, t); }
  _jump(p, t) {
    if (this.ch.glb) return this._jumpGlb(p, t); /* T21 */
    const tA = .14, v = 4.0, g = 13, tAir = 2 * v / g, tC = ONESHOT.jump - tA - tAir;
    p = { ...p, expr: 'normal', mouth: 'open' };
    if (t < tA) { const e = ease(t / tA);
      Object.assign(p, { y: -.1 * e, sy: 1 - .12 * e, kneeL: 1.1 * e, kneeR: 1.1 * e, legLx: -.55 * e, legRx: -.55 * e, footL: -.55 * e, footR: -.55 * e,
        spineRx: .3 * e, armLx: .9 * e, armRx: .9 * e, elbowL: -.3, elbowR: -.3, mouth: 'smile' });
    } else if (t < tA + tAir) { const u = t - tA, k = u / tAir;
      const st = clamp01(1 - u / .14);
      Object.assign(p, { y: v * u - .5 * g * u * u, sy: 1 + .13 * st - .04 * (1 - st) * Math.sin(k * Math.PI),
        kneeL: .9 * Math.sin(k * Math.PI), kneeR: .7 * Math.sin(k * Math.PI), legLx: -.65 * Math.sin(k * Math.PI), legRx: -.3 * Math.sin(k * Math.PI),
        footL: .3, footR: .3, spineRx: -.05, armLx: -2.5, armRx: -2.5, armLz: .45, armRz: -.45, elbowL: -.2, elbowR: -.2, headRx: -.15, expr: 'happy' });
    } else { const u = (t - tA - tAir) / tC, b = Math.sin(u * Math.PI) * (1 - u * .5);
      Object.assign(p, { y: -.09 * b, sy: 1 - .16 * b, kneeL: .9 * b, kneeR: .9 * b, legLx: -.45 * b, legRx: -.45 * b, footL: -.45 * b, footR: -.45 * b,
        spineRx: .25 * b, armLz: .5 * b, armRz: -.5 * b, mouth: 'smile' });
    }
    return p;
  }
  _splash(p, t) { // both hands on the bucket in front → swing it back to the side → heave it forward → settle
    const g = ease(clamp01(t / .16)), k1 = clamp01((t - .12) / .26), k2 = clamp01((t - .38) / .14), k3 = clamp01((t - .52) / .38);
    const wind = ease(k1) * (1 - ease(k2)), thr = ease(k2) * (1 - ease(k3) * .75), hold = g * (1 - wind) * (1 - thr);
    p = { ...p, hold: 0 };
    Object.assign(p, {
      spineRy: .55 * wind - .35 * thr, spineRx: .12 * hold - .05 * wind + .3 * thr, hipsRy: .2 * wind - .15 * thr,
      armLx: -.55 * hold + .5 * wind - 1.9 * thr, armRx: -.55 * hold + .5 * wind - 1.9 * thr, armLz: -.3 * g, armRz: .3 * g,
      elbowL: -.5 * hold - .7 * wind - .2 * thr, elbowR: -.5 * hold - .7 * wind - .2 * thr,
      kneeL: .15 * hold + .25 * wind, kneeR: .15 * hold + .35 * wind, legLx: -.1 * wind - .3 * thr, footL: .1 * wind + .3 * thr, legRx: .1 * wind, footR: -.1 * wind,
      expr: thr > .5 ? 'happy' : 'normal', mouth: thr > .3 ? 'open' : 'smile' });
    if (this.ch.grip) { const r = 1 - ease(clamp01((t - .6) / .3)); p.armLx *= r; p.armRx *= r; p.elbowL = p.elbowL * r - .15 * (1 - r); p.elbowR = p.elbowR * r - .15 * (1 - r); p.armLz = p.armLz * r + .14 * (1 - r); p.armRz = p.armRz * r - .14 * (1 - r); } /* T21: the glb hero's arms come back to his sides after the throw (the hands themselves follow the bucket: _heave) */
    if (!this.thrown && t > .46) { this.thrown = true; this.pourT = t; this.pourEnd = .58; this.pourRate = 400; this.pourObj = this.ch.bucket.userData.pour ? this.ch.bucket : null; this.emit('splash', this.ch.bucket); }
    else if (this.thrown && this.ch.bucket.userData.pour && t < .58) { /* 16 + 400/s × .12 s = 64 drops, the game's bucketful */ const n = Math.floor((t - this.pourT) * 400); if (n > 0) { this.pourT += n / 400; this.ch.bucket.userData.pourN = n; this.emit('pour', this.ch.bucket); } } /* T21: the rest of the bucketful, as it tips */
    return p;
  }
  /* T21 the bowl throw (Nga Zwe, day 1). Like the bucket, the bowl always has water in it (the creator: no scooping): swing it back past the right hip,
     then sling it forward underarm with one hand so the water leaves over the rim. The hand's path and the bowl's tilt: _sling. */
  _bowl(p, t) {
    const w = ease(clamp01(t / .2)) * (1 - ease(clamp01((t - .26) / .1))), f = ease(clamp01((t - .26) / .13)) * (1 - ease(clamp01((t - .48) / .3)));
    p = { ...p, hold: 0 };
    Object.assign(p, { spineRx: -.06 * w + .28 * f, spineRy: -.5 * w + .55 * f, hipsRy: -.2 * w + .3 * f, headRx: -.1 * f, headRy: .3 * w - .3 * f,
      kneeL: .25 * w + .2 * f, kneeR: .3 * w, legLx: -.1 * w - .32 * f, legRx: -.12 * w + .12 * f, y: -.02 * w - .02 * f,
      armLx: .25 * w - .35 * f, armLz: .2 + .35 * (w + f), elbowL: -.35, expr: f > .4 ? 'happy' : 'normal', mouth: f > .3 ? 'open' : 'smile' });
    p.footL = -(p.legLx + p.kneeL); p.footR = -(p.legRx + p.kneeR) + .3 * f;
    const B = this.ch.bowl;
    if (!this.thrown && t > .34) { this.thrown = true; this.pourT = t; this.pourEnd = .46; this.pourRate = 200; this.pourObj = B; this.emit('splash', B); }
    else if (this.thrown && t < .46) { const n = Math.floor((t - this.pourT) * 200); if (n > 0) { this.pourT += n / 200; B.userData.pourN = n; this.emit('pour', B); } }
    return p;
  }
  _squirt(p, t) { // water gun: up to the shoulder, the other hand under it, a thin stream for half a second
    const up = ease(clamp01(t / .14)) * (1 - ease(clamp01((t - .72) / .13)));
    Object.assign(p, { hold: 0, armRx: -1.5 * up + p.armRx * (1 - up), armRz: -.05 * up + p.armRz * (1 - up), elbowR: -.08 * up + p.elbowR * (1 - up),
      armLx: -1.2 * up + p.armLx * (1 - up), armLz: -.45 * up + p.armLz * (1 - up), elbowL: -.65 * up + p.elbowL * (1 - up),
      spineRy: -.12 * up, headRy: -.08 * up, expr: 'happy', mouth: up > .5 ? 'open' : 'smile' });
    const n = Math.floor((Math.min(t, .7) - .14) * 45); if (this.sq === 0 && n > 0) this.emit('squirtStart', this.ch.gun);
    while (this.sq < n) { this.sq++; this.emit('squirt', this.ch.gun); }
    return p;
  }
  _kick(p, t) { // chinlone: inside-of-the-foot kick, the leg swings up and out, arms out for balance, a little hop
    const k = Math.sin(Math.PI * clamp01(t / ONESHOT.kick));
    Object.assign(p, { y: .05 * k, legRx: -.85 * k, legRz: -.7 * k, kneeR: .2 + 1.5 * k, footR: .35 * k, kneeL: .3 + .15 * k, legLx: -.15, footL: -.15,
      spineRz: .22 * k, spineRx: .1, armLz: .7 + .3 * k, armRz: -.7 - .2 * k, elbowL: -.3, elbowR: -.3, headRx: .2 * k, mouth: k > .6 ? 'open' : 'smile' });
    return p;
  }
  _laugh(p, t) { // lean back, shoulders shaking, a hand on the belly
    const e = ease(clamp01(t / .15)) * (1 - ease(clamp01((t - .85) / .25))), b = Math.abs(Math.sin(t * 26));
    Object.assign(p, { spineRx: p.spineRx - .22 * e, headRx: p.headRx - .28 * e, y: p.y + .018 * e * b, sy: p.sy + .02 * e * b,
      armLx: p.armLx + (-.6 - p.armLx) * e, elbowL: p.elbowL + (-1.35 - p.elbowL) * e, armLz: p.armLz + (.05 - p.armLz) * e, expr: 'happy', mouth: 'open' });
    return p;
  }
  _call(p, t) { // a vendor calling you over: arm out, palm-down beckon (the Myanmar way), mouth open
    const up = ease(clamp01(t / .2)) * (1 - ease(clamp01((t - 1.0) / .2)));
    Object.assign(p, { armRx: p.armRx + (-1.35 - p.armRx) * up, armRz: p.armRz + (-.1 - p.armRz) * up, elbowR: p.elbowR + (-.25 - .55 * (.5 + .5 * Math.sin(t * 15)) - p.elbowR) * up,
      handRz: 0, headRx: -.12 * up, expr: 'happy', mouth: 'open' });
    return p;
  }
  _sitdown(p, t) { // p is already the seated pose: come down into it from standing, leaning forward as you go
    const k = ease(clamp01(t / ONESHOT.sitdown)), o = mix(this._loopPose('idle'), p, k);
    o.spineRx += .45 * Math.sin(Math.PI * k); o.armLx += -.4 * Math.sin(Math.PI * k); o.armRx += -.4 * Math.sin(Math.PI * k); return o;
  }
  _standup(p, t) { // p is the standing pose: lean forward, push on the knees, rise
    const k = ease(clamp01(t / ONESHOT.standup)), o = mix(sitPose(base(), this.T), p, k), m = Math.sin(Math.PI * k);
    o.spineRx += .55 * m; o.armLx += -.5 * m; o.armRx += -.5 * m; o.elbowL -= .4 * m; o.elbowR -= .4 * m; return o;
  }
  /* T21 a held, low posture (1-10: the bowl is gone, 「ဘွားဘွား ညနေ ပြန်လာတော့မယ်…」 · 1-11: he cannot tell grandma · the quiet walk home). Not a bow: the head hangs,
     the shoulders round, the arms go limp and barely swing; walking it is slower too (the cadence and the ground speed together: see update / speed). k 0..1.
     a = the face turned aside (1-11, 「ဘွားဘွားကို မကြည့်ဘဲ」). A layer over standing, sitting on the floor and walking; a one-shot on top still plays. */
  _droop(p, k, a, sat) {
    const mv = LOOPS[this.loop].f > 0;
    p.headRx += .5 * k; p.headRz += .05 * k; p.spineRx += (mv ? .09 : sat ? .13 : .14) * k; p.sy = (p.sy ?? 1) - .02 * k;
    if (!sat) { p.armLz *= 1 - .5 * k; p.armRz *= 1 - .5 * k; p.elbowL += (-.1 - p.elbowL) * .6 * k; p.elbowR += (-.1 - p.elbowR) * .6 * k; }
    if (mv) { p.armLx *= 1 - .6 * k; p.armRx *= 1 - .6 * k; p.spineRy *= 1 - .4 * k; p.headRy *= 1 - .5 * k; }
    p.headRy += .52 * a; p.spineRy += .1 * a; p.headRx += .06 * Math.abs(a) * (1 - k);
  }
  /* T21 splashed (the glb hero; 1-2, 1-3, 1-4, 1-9: sudden, he is not hurt): the shoulders jump, the forearms come up in front of the chest, the face turns away and down
     with the eyes shut, the body leans back off the water. k 0..1. An upper-body layer over whatever he is doing; the bucket arm only twitches. */
  _flinch(p, k) {
    const s = this.hitS || 1, bk = this.ch.tool === 'bucket' ? .25 : 1, m = (a, b, w) => a + (b - a) * w;
    p.armLx = m(p.armLx, -.75, k * bk); p.elbowL = m(p.elbowL, -1.9, k * bk); p.armLz = m(p.armLz, -.1, k * bk);
    p.armRx = m(p.armRx, -.85, k); p.elbowR = m(p.elbowR, -1.95, k); p.armRz = m(p.armRz, .12, k);
    p.spineRx += -.14 * k; p.spineRz += .07 * s * k; p.headRx += .3 * k; p.headRy += .42 * s * k; p.headRz += .1 * s * k; p.sy = (p.sy ?? 1) - .03 * k;
  }
  /* T21: after the flinch he shakes the water off — smaller and slower than the chibi's wet-dog shake, feet planted, and it ends in a grin (the story: he laughs it off) */
  _shakeGlb(p, t) {
    const c = this.ch, l0 = c.legs[0], hip0 = c.hips.position.y + l0.hip.position.y - (c.soleY ?? ANKLE), on = ease(clamp01((t - .24) / .16)), d = on * (1 - ease(clamp01((t - .7) / .3))), w = Math.sin((t - .24) * 27) * d;
    const [th, kn] = legIK(-l0.knee.position.y, -l0.foot.position.y, .015, hip0 - .035 * d), a = (x, y) => x + (y - x) * on;
    Object.assign(p, { hold: 0, y: -.035 * d / c.legK, legLx: -th, legRx: -th, kneeL: kn, kneeR: kn, footL: th - kn, footR: th - kn,
      spineRy: .3 * w, headRy: a(p.headRy, -.42 * w), hipsRy: -.1 * w, armLx: a(p.armLx, -.25), armRx: a(p.armRx, -.25), armLz: a(p.armLz, .42 + .22 * Math.sin(t * 31) * d), armRz: a(p.armRz, -.42 - .22 * Math.sin(t * 31 + 1) * d),
      elbowL: a(p.elbowL, -.75), elbowR: a(p.elbowR, -.75), handLz: .5 * w, handRz: -.5 * w, expr: t < .72 ? 'squint' : 'happy', mouth: t < .3 ? 'open' : 'smile' });
    if (t > .28 && t < .7 && Math.floor(t * 40) !== Math.floor((t - 1 / 60) * 40)) this.emit('drip', c.head);
    return p;
  }
  _shake(p, t) { // wet-dog shake
    if (this.ch.glb) return this._shakeGlb(p, t); /* T21 */
    const d = 1 - t / ONESHOT.shake, w = Math.sin(t * 34) * d;
    Object.assign(p, { hold: 0, spineRy: .45 * w, headRy: -.55 * w, hipsRy: -.15 * w, armLz: .7 + .35 * Math.sin(t * 40), armRz: -.7 - .35 * Math.sin(t * 40 + 1), elbowL: -.4, elbowR: -.4,
      kneeL: .25, kneeR: .25, y: -.03, expr: 'squint', mouth: 'open' });
    if (t < .65 && Math.floor(t * 40) !== Math.floor((t - 1 / 60) * 40)) this.emit('drip', this.ch.head);
    return p;
  }
  _wave(p, t) {
    const up = ease(clamp01(t / .25)) * (1 - ease(clamp01((t - 1.2) / .3)));
    Object.assign(p, { armRz: -2.55 * up + p.armRz * (1 - up), armRx: -.2 * up, elbowR: -.35 * up + .45 * up * Math.sin(t * 13), handRz: .3 * up * Math.sin(t * 13),
      headRz: .12 * up, spineRz: .06 * up, hold: 0, expr: 'happy', mouth: 'open' });
    return p;
  }
  _kadaw(p, t) { // ကန်တော့: kneel, palms together, bow, hold, rise
    const dn = ease(clamp01(t / .6)), bow = ease(clamp01((t - .55) / .45)) * (1 - ease(clamp01((t - 1.75) / .4))), upk = 1 - ease(clamp01((t - 2.05) / .5));
    const k = dn * upk;
    Object.assign(p, { hold: 0, y: -.27 * k, legLx: -1.0 * k, legRx: -1.0 * k, kneeL: 2.15 * k, kneeR: 2.15 * k, footL: -1.1 * k, footR: -1.1 * k,
      spineRx: .15 * k + .75 * bow, headRx: .25 * bow,
      armLx: -1.25 * k + .35 * bow, armRx: -1.25 * k + .35 * bow, armLz: -.32 * k, armRz: .32 * k, elbowL: -1.05 * k, elbowR: -1.05 * k,
      expr: bow > .4 ? 'happy' : 'normal', mouth: 'smile' });
    return p;
  }

  _apply(p, dt) {
    const c = this.ch;
    c.groundK = (c.groundK || 0) + ((GROUND.includes(this.loop) && !this.one ? 1 : 0) - (c.groundK || 0)) * clamp01(dt * 8);
    if ((this.one === 'jump' || this.one === 'leap' || this.one === 'pick' || this.one === 'handup' || this.one === 'cheer' || this.one === 'startle') && c.glb) c.groundK = 1; /* the jump plants the feet itself too (its crouch must not get the stool lift) */ /* T21: on the ground the pose owns the hips' height (gltfchibi's stool lift fades out) */
    c.body.position.set(p.x, p.y * c.legK, 0); c.body.rotation.z = (p.lie || 0) * Math.PI / 2; /* T21 lie: over onto his right side, the head to his right */ c.body.scale.set(1 / Math.sqrt(p.sy), p.sy, 1 / Math.sqrt(p.sy));
    c.hips.rotation.set(0, p.hipsRy, p.hipsRz); c.spine.rotation.set(p.spineRx + (c.hunch || 0), p.spineRy, p.spineRz);
    this.gazeV = (this.gazeV || 0) + ((this.gaze || 0) - (this.gazeV || 0)) * (1 - Math.exp(-dt * 10)); // T16
    c.head.rotation.set(p.headRx - (c.hunch || 0) * .7, p.headRy + this.gazeV, p.headRz);
    const throwing = this.one === 'splash';
    if (c.gun) c.gun.visible = c.tool === 'gun' && !throwing;
    if (c.cane) { c.cane.visible = !throwing; c.cane.rotation.x = -(p.armRx + p.elbowR + p.spineRx + c.hunch); }
    const [lL, lR] = c.legs;
    lL.hip.rotation.set(p.legLx, p.legLy, p.legLz); lR.hip.rotation.set(p.legRx, p.legRy, p.legRz);
    lL.knee.rotation.x = p.kneeL; lR.knee.rotation.x = p.kneeR; lL.foot.rotation.x = p.footL; lR.foot.rotation.x = p.footR;
    const [aL, aR] = c.arms;
    aL.sh.rotation.set(p.armLx, 0, p.armLz); aR.sh.rotation.set(p.armRx, 0, p.armRz);
    aL.elbow.rotation.x = p.elbowL; aR.elbow.rotation.x = p.elbowR; aL.hand.rotation.z = p.handLz; aR.hand.rotation.z = p.handRz;
    if (this.one === 'bigthrow' && c.grip) this._pitch(this.oneT / this._dur()); /* T21 */
    if (this.ik) { const up = c.armUp ?? ARM_UP, lo = (c.armLo ?? ARM_LO) + (c.grip ? Math.abs(c.grip.y) : .03); /* T21: hands a gesture asked for (_ikHand) */
      for (let i = 0; i < 2; i++) { const h = this.ik[i ? 'R' : 'L']; if (!h || !(h.w > 0)) continue; const a = c.arms[i], q = solveArm(_a.copy(h.v), i ? -1 : 1, _ikq, up, lo); a.sh.quaternion.slerp(q.q, Math.min(1, h.w)); a.elbow.rotation.x += (q.e - a.elbow.rotation.x) * Math.min(1, h.w); }
      this.ik = null; }
    const giving = this.one === 'offer' || this.one === 'handover', gw = giving ? this._present(this.oneT / this._dur(), ONESHOT[this.one], this.one === 'offer' ? 1 : 0) : 0; /* T21 */
    if (c.bowl) { /* T21: the bowl on the right palm; upright unless the throw tips it */
      c.bowl.visible = c.tool === 'bowl';
      if (c.bowl.visible && c.bowlAt) { /* left on the ground: it stays there whatever he does (a short fall from the hand's height at the moment he let go) */
        c.bowlT = (c.bowlT || 0) + dt; c.bowl.position.copy(c.root.worldToLocal(_a.copy(c.bowlAt).setY(Math.max(.004, c.bowlAt.y - 5 * c.bowlT * c.bowlT)))); c.bowl.quaternion.copy(c.root.getWorldQuaternion(_ikq).invert()); c.bowl.userData.water.visible = true;
      } else if (c.bowl.visible) {
        const tb = this.one === 'bowl' ? this.oneT / this._dur() : -1, ax = tb >= 0 ? this._sling(tb, c.bowl) : null; c.bowl.userData.water.visible = !(tb > .36 && tb < .7); /* always full, but for a moment after the throw */
        aR.hand.updateWorldMatrix(true, false);
        c.bowl.position.copy(c.root.worldToLocal(aR.hand.localToWorld(c.grip ? _a.set(-c.grip.x, c.grip.y * .5, c.grip.z) : _a.set(0, -.03, 0)))).y += .015;
        if (gw > 0) { aL.hand.updateWorldMatrix(true, false); c.bowl.position.lerp(_b.copy(c.root.worldToLocal(aL.hand.localToWorld(c.grip ? _c.set(c.grip.x, c.grip.y * .5, c.grip.z) : _c.set(0, -.03, 0)))).add(c.bowl.position).multiplyScalar(.5).setY(c.bowl.position.y), gw); } /* held between both hands while he offers it */
        if (ax) { ax.transformDirection(c.spine.matrixWorld).applyQuaternion(c.root.getWorldQuaternion(_ikq).invert()); c.bowl.quaternion.setFromUnitVectors(_c.set(0, 1, 0), ax); } else c.bowl.quaternion.identity();
      }
    }
    if (this.one === 'setdown') { const v = (this._sdv ||= new THREE.Vector3()).set(-.22, .03, .2); c.root.localToWorld(v); this.reach.R = { target: v, w: this._sdK || 0, auto: true }; } /* T21: the bowl hand goes to the ground beside his right foot */
    else if (this.reach.R?.auto && !(c.glb && (this.loop === 'squat' || this.loop === 'huddle') && !this.one)) this.reach.R = null;
    if (c.glb) { /* T21: squatting and waiting (1-5), the glb's hands rest on his knees. Only when nothing else is steering a hand (carry.js uses anim.reach too) */
      const hud = this.loop === 'huddle', sq = (this.loop === 'squat' || hud) && !this.one;
      for (let i = 0; i < 2; i++) { const k = i ? 'R' : 'L', r = this.reach[k]; if (sq && (!r || r.auto)) { const v = (this._kn ||= [new THREE.Vector3(), new THREE.Vector3()])[i]; c.legs[i].knee.getWorldPosition(v); v.y += .05 * c.scale; this.reach[k] = { target: v, w: hud ? clamp01(this.blendT / .25) : c.groundK || 0, auto: true }; } else if (r?.auto) this.reach[k] = null; }
    }
    if (this.reach.L?.w > 0 || this.reach.R?.w > 0) this._reachIK(); // after the pose (one-shots included), so a reach wins over the animation by its weight
    // face (T6.5: four parts, see _faceNow)
    const fp = this._faceNow(p, dt), key = fp.eyes + '|' + fp.brows + '|' + fp.mouth + '|' + (fp.extra || '');
    if (key !== c.faceKey) { if (c.glbFace) { if (c.glbFace(fp, FACE)) c.faceKey = key; } /* T20: the glb's sheet face (true once drawn; retried until the sheet + renderer are ready) */ else if (!c.noFace) { c.faceKey = key; c.face.material.map = c.face.material.emissiveMap = faceTex(c.opts, fp); } }
    // the bucket hangs from the left hand; while throwing it moves out in front between both hands (never through the body), then tips
    const B = c.bucket; B.visible = c.tool === 'bucket' || throwing;
    if (B.visible || c.hang) {
      if (c.grip) c.arms[0].hand.updateWorldMatrix(true, false);
      const hL = c.grip ? c.root.worldToLocal(c.arms[0].hand.localToWorld(_a.copy(c.grip))) : c.root.worldToLocal(c.arms[0].hand.getWorldPosition(_a)).add(_c.set(0, -.02, 0)); /* T21: c.grip = the glb hand's own grip point */
      if (c.hang) { c.hang.visible = !throwing; c.hang.position.copy(hL); }
      if (B.visible) {
        let rx = 0;
        if (throwing && c.grip) this._heave(this.oneT / this._dur(), B); /* T21: the glb hero holds the bucket with both hands */
        else {
          if (throwing) {
            const t = this.oneT / this._dur(), hR = c.root.worldToLocal(c.arms[1].hand.getWorldPosition(_b));
            const mid = hR.add(hL).multiplyScalar(.5), out = _c.set(mid.x, 0, mid.z), l = out.length();
            if (l < .05) out.set(0, 0, 1); else out.divideScalar(l);
            mid.addScaledVector(out, .14); hL.lerp(mid, ease(clamp01(t / .16)) * (1 - ease(clamp01((t - .8) / .15))));
            rx = 1.9 * ease(clamp01((t - .42) / .14)) * (1 - ease(clamp01((t - .66) / .25)));
          }
          B.position.copy(hL); B.rotation.set(rx, 0, Math.sin(this.phi) * .08);
        }
      }
    }
    // ponytail spring (follows body bounce + speed)
    if (c.tail) {
      const target = .25 * (this.freq ? 1 : 0) + p.y * -2.5 + p.spineRx * -.8;
      this.tailV += ((target - this.tailA) * 90 - this.tailV * 9) * dt; this.tailA += this.tailV * dt;
      c.tail.rotation.x = -this.tailA * .6 - .15; c.tail.rotation.z = p.spineRy * -.6;
    }
    // blob shadow shrinks while airborne
    const air = Math.max(0, p.y); c.blob.scale.setScalar(1 - Math.min(.5, air * .8)); c.blob.material.opacity = 1 - Math.min(.6, air);
    // skirt: hem follows the legs, front lifts when hitched; seated (T18): a tube swept along the thighs and shins (lap, over the knees, down the shins)
    if (c.skirtMesh) {
      const pos = c.skirtMesh.geometry.attributes.position, B = c.skirtBase, sk = c.skirtSeat, top = .1, hem = c.skirtHem, L = (UP + LO) * c.legK;
      const s = SMOOTH(Math.min(-p.legLx, -p.legRx), .55, 1.1);
      const K = sk.key, f = Math.fround, same = K[0] === f(p.legLx) && K[1] === f(p.legRx) && K[2] === f(p.kneeL) && K[3] === f(p.kneeR) && K[4] === f(p.legLz) && K[5] === f(p.legRz);
      if (!(s >= 1 && same && sk.done)) { // a seated pose that has not moved leaves the cloth (and its normals) alone
        const fL = Math.sin(-p.legLx) * L * .9 + Math.sin(-(p.legLx + p.kneeL)) * .05;
        const fR = Math.sin(-p.legRx) * L * .9 + Math.sin(-(p.legRx + p.kneeR)) * .05;
        if (s > 0) seatNodes(c, p);
        const kmax = Math.max(p.kneeL, p.kneeR), fd = Math.abs(fL - fR);
        const N = _sn, U = _su;
        for (let i = 0; i < pos.count; i++) {
          let X, Y, Z;
          if (s < 1) {
            const x = B[i * 3], y = B[i * 3 + 1], z = B[i * 3 + 2], h = sk.h[i], wl = sk.wl[i], dz = h * (wl * fL + (1 - wl) * fR) * .8;
            const lift = p.hold * h * sk.fr[i] * .16 + h * kmax * .03;
            X = x * (1 + h * .06 * fd); Y = y + lift; Z = z + dz;
          }
          if (s > 0) { // the seated tube: centre line + an ellipse (x, along the node's normal) that encloses both legs
            const u = sk.u[i], k = u < U[1] ? 0 : u < U[2] ? 1 : 2, t = (u - U[k]) / (U[k + 1] - U[k]), a = k * 7, b = a + 7, v = sk.sz[i];
            let ny = N[a + 2] + (N[b + 2] - N[a + 2]) * t, nz = N[a + 3] + (N[b + 3] - N[a + 3]) * t; const nl = Math.hypot(ny, nz) || 1; ny /= nl; nz /= nl;
            const ro = v >= 0 ? 5 : 6, rho = (N[a + ro] + (N[b + ro] - N[a + ro]) * t) * v, ax = N[a + 4] + (N[b + 4] - N[a + 4]) * t, xx = ax * sk.sx[i];
            let sag = 0; if (k === 1 && v > 0) sag = SEAT_SAG * v * Math.max(0, 1 - Math.abs(xx) / .05) * Math.sin(Math.PI * t); // a little dip between the knees
            const Ys = N[a] + (N[b] - N[a]) * t + (rho - sag) * ny, Zs = N[a + 1] + (N[b + 1] - N[a + 1]) * t + (rho - sag) * nz;
            if (s >= 1) { X = xx; Y = Ys; Z = Zs; } else { X += (xx - X) * s; Y += (Ys - Y) * s; Z += (Zs - Z) * s; }
          }
          pos.setXYZ(i, X, Y, Z);
        }
        pos.needsUpdate = true; c.skirtMesh.geometry.computeVertexNormals();
        K[0] = p.legLx; K[1] = p.legRx; K[2] = p.kneeL; K[3] = p.kneeR; K[4] = p.legLz; K[5] = p.legRz; sk.done = s >= 1;
      }
    }
    // shirt hem (T18): the lower rows ride the hips instead of the spine, so the hip ball / longyi / pants never come out through it as the spine bends;
    // seated, they also rest on top of the lap (a hem can't hang through the thighs)
    if (c.torso && c.far < 2) { // (far off the shirt is the simple body's)
      const sr = c.spine.rotation, K = c.torsoKey ??= new Float32Array(5).fill(9), th = (p.legLx + p.legRx) / 2, s = SMOOTH(Math.min(-p.legLx, -p.legRx), .55, 1.1);
      if (Math.fround(sr.x) !== K[0] || Math.fround(sr.y) !== K[1] || Math.fround(sr.z) !== K[2] || Math.fround(th) !== K[3] || Math.fround(s) !== K[4]) {
        K[0] = sr.x; K[1] = sr.y; K[2] = sr.z; K[3] = th; K[4] = s;
        const m = _m4.makeRotationFromEuler(sr).elements, tg = c.torso.geometry, tp = tg.attributes.position, Bt = c.torsoBase, W = c.torsoW;
        const up = UP * c.legK, ky = -up * Math.cos(th), kz = -up * Math.sin(th), slope = kz > .02 ? ky / kz : 0, lapR = c.lapR;
        // spine space is the torso's space turned half a turn about y: (x, y, z) <-> (-x, y, -z). R^T takes spine space to hips space; the hem wants to stay put there.
        for (let n = 0, ix = c.torsoIdx; n < ix.length; n++) { // only the rows below the chest move; the shading normals stay as built (the hem is plain cloth)
          const i = ix[n], w = W[i], x = -Bt[i * 3], y = Bt[i * 3 + 1], z = -Bt[i * 3 + 2];
          const hx = m[0] * x + m[1] * y + m[2] * z, hy = m[4] * x + m[5] * y + m[6] * z, hz = m[8] * x + m[9] * y + m[10] * z; // R^T v
          let fx = x + (hx - x) * w, fy = y + (hy - y) * w, fz = z + (hz - z) * w;
          if (s > 0) { // hips space: H = R f + (0, .06, 0); lift the front of the hem onto the lap
            const Hx = m[0] * fx + m[4] * fy + m[8] * fz, Hy = m[1] * fx + m[5] * fy + m[9] * fz + .06, Hz = m[2] * fx + m[6] * fy + m[10] * fz;
            const need = Hz > .03 ? (Math.min(slope * Hz + lapR, c.lapMax) - Hy) * s * w * clamp01((.2 - Math.abs(Hx)) / .05) * clamp01((Hz - .03) / .05) : 0;
            if (need > 0) { const dy = need; fx += m[1] * dy; fy += m[5] * dy; fz += m[9] * dy; } // back into spine space: R^T (0, dy, 0) is row 1 of R's columns
          }
          tp.setXYZ(i, -fx, fy, -fz);
        }
        tp.needsUpdate = true;
      }
    }
    // wet: darker, glossy clothes + hair, flatter spikes/bangs, drips falling off; all back to dry as wet → 0
    if (c.wet > 0 || c.wetShown) {
      if (c.wet > .45 && c.thanakaOn) c.setThanaka(false); /* T20b: a real soaking washes the thanaka off; it stays off until the next day (setThanaka(true)) */
      const w = c.wet = Math.max(0, c.wet - dt / 10);
      for (const m of c.wetMats) { m.color.copy(m.userData.base).multiplyScalar(1 - .32 * w); m.specular.setScalar((m.userData.spec || 0) + .35 * w); }
      if (c.lite) { if (!c.lite.userData.own) { c.lite.userData.own = true; c.lite.material = c.lite.material.clone(); } c.lite.material.color.setScalar(1 - .24 * w); } // (skin and all, so a little less)
      for (const m of c.hairVol) m.scale.y = m.userData.sy * (1 - (m.userData.flat ?? .3) * w);
      for (const d of c.drips) {
        if (d.life <= 0) { if (Math.random() < w * dt * 4) { const a = Math.random() * 6.28; d.m.position.set(Math.cos(a) * .2, .35 + Math.random() * .65, Math.sin(a) * .2); d.v = 0; d.life = 1; d.m.visible = true; } continue; }
        d.v -= 9 * dt; d.m.position.y += d.v * dt; if (d.m.position.y < .02) { d.life = 0; d.m.visible = false; }
      }
      c.wetShown = w > 0 || c.drips.some(d => d.life > 0);
    }
    if (c.bubble?.visible) { // pop in, bob, shrink out
      const t = this.emT += dt, s = .55 * Math.min(1, t / .12) * clamp01((this.emDur - t) / .2) * (1 + .15 * Math.max(0, 1 - t / .25));
      c.bubble.scale.set(s, s, 1); c.bubble.position.y = 1.82 + Math.sin(t * 5) * .025; if (t > this.emDur) c.bubble.visible = false;
    }
    if (c.post) c.post(p, dt); // T19: the glb retarget (after everything above has written the proxy)
  }
}

// ---------- T6.5: faces as data (CHARACTERS §14) ----------
// The same table ships as faces.json (the face editor writes it); these are the built-in defaults, so the game works before / without the fetch.
export const FACE = {
  ok: { eyes: 'normal', brows: 0, mouth: 'smile', extra: null },
  joy: { eyes: 'happy', brows: 'up', mouth: 'wide', extra: null },
  shock: { eyes: 'wide', brows: 'up', mouth: 'o', extra: 'sweat' },
  worry: { eyes: 'half', brows: 'out', mouth: 'wobble', extra: 'sweat' },
  lie: { eyes: 'side', brows: 0, mouth: 'line', extra: 'redEar' },
  mad: { eyes: 'glare', brows: 'in', mouth: 'grit', extra: null },
  pout: { eyes: 'half', brows: 'in', mouth: 'pout', extra: null },
  sly: { eyes: 'side', brows: 'one', mouth: 'smile', extra: null },
  sad: { eyes: 'half', brows: 'out', mouth: 'line', extra: null },
  wet: { eyes: '><', brows: 'out', mouth: 'open', extra: null },
  cry: { eyes: '><', brows: 'out', mouth: 'wobble', extra: 'tear' } };
// per character id: base = the face shown wherever the loop would show `ok` · hideEyesWhen: 'goggles' = no eyes part while ch.goggles.up === false.
// (Saya Gyi's no-happy-eyes is his own opts.smileEyes: false, which also keeps him off `joy`'s happy eyes.)
export const FACE_OV = { utinmaung: { base: 'joy' }, thura: { hideEyesWhen: 'goggles' } };
export const FACE_PARTS = { eyes: ['normal', 'blink', 'happy', 'squint', '><', 'wide', 'side', 'half', 'glare', 'none'], brows: [0, 'up', 'in', 'out', 'one'],
  mouth: ['smile', 'open', 'o', 'wide', 'line', 'pout', 'wobble', 'grit'], extra: [null, 'sweat', 'tear', 'lines', 'redEar'] };
export function setFaces(json) { // faces.json → the table (replaced in place, so importers keep their reference)
  if (json.faces) { for (const k of Object.keys(FACE)) delete FACE[k]; Object.assign(FACE, json.faces); }
  if (json.overrides) { for (const k of Object.keys(FACE_OV)) delete FACE_OV[k]; Object.assign(FACE_OV, json.overrides); }
}
// a named face as `ch` (anything with opts / faceId / goggles) would show it, or null for an unknown name
export function faceParts(name, ch) {
  const f = FACE[name]; if (!f) return null; const r = { ...f }, o = ch.opts || {};
  if (r.eyes === 'happy' && o.smileEyes === false) r.eyes = 'normal'; // Saya Gyi: even a laugh stays in the mouth
  return r;
}

// ---------- T6.5: JSON tics (tics/*.json, see tics/README.md) ----------
export const POSE_KEYS = KEYS; export const neutralPose = base;
const EASES = { linear: t => t, in: t => t * t, out: t => 1 - (1 - t) ** 2, inout: ease };
const SOCKETS = ['handR', 'handL', 'chest', 'head', 'back', 'home'];
const JSON_TICS = {}, JSON_LOOPS = {};
const JSONTICS = typeof location !== 'undefined' && /[?&]jsontics\b/.test(location.search); // ?jsontics: a JSON tic replaces a code tic of the same name
function pivotOf(ch, id) { return { handR: ch.arms[1].hand, handL: ch.arms[0].hand, chest: ch.spine, back: ch.spine, head: ch.head, root: ch.root }[id] || ch[id] || null; }
function checkTic(j) {
  const bad = m => { throw new Error('tic ' + (j && j.name) + ': ' + m); };
  if (!j || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(j.name || '')) bad('name must be letters / digits / _');
  if (j.kind !== 'loop' && j.kind !== 'oneshot') bad('kind must be loop or oneshot');
  if (j.kind === 'loop' ? !(j.cycle > 0) : !(j.duration > 0)) bad(j.kind === 'loop' ? 'cycle must be > 0' : 'duration must be > 0');
  if (!Array.isArray(j.keys) || !j.keys.length) bad('keys is empty');
  let t0 = -1; for (const k of j.keys) {
    if (typeof k.t !== 'number' || k.t < t0) bad('key times must be numbers in order'); t0 = k.t;
    for (const [pk, v] of Object.entries(k.pose || {})) if (!KEYS.includes(pk) || typeof v !== 'number') bad('unknown / non-numeric pose key ' + pk);
    if (k.face != null && (typeof k.face === 'string' ? !FACE[k.face] : ['eyes', 'brows', 'mouth', 'extra'].some(q => k.face[q] != null && !FACE_PARTS[q].includes(k.face[q])))) bad('unknown face ' + JSON.stringify(k.face));
    if (k.ease != null && !EASES[k.ease]) bad('unknown ease ' + k.ease);
  }
  for (const r of j.props || []) { if (!r.id || typeof r.at !== 'number' || !SOCKETS.includes(r.to)) bad('prop row needs id, at, to (' + SOCKETS.join(' ') + ')'); }
  for (const r of j.show || []) if (!r.id || typeof r.at !== 'number' || typeof r.visible !== 'boolean') bad('show row needs id, at, visible');
  for (const r of j.emit || []) if (!r.type || typeof r.at !== 'number') bad('emit row needs type, at');
}
// compile: a track per channel = the keys that name it. A key with `pose: {}` is a base anchor (every channel is the base loop's value there);
// an empty pose with `hold` keeps every channel as it was; a channel's track also starts / ends on the base at the first / last key unless a key says otherwise.
// A segment ends on the later key's ease; a `hold` key makes its segment flat (the earlier value stays until the key's time).
function compile(j) {
  const ks = j.keys, chans = [...new Set(ks.flatMap(k => Object.keys(k.pose || {})))], tr = Object.fromEntries(chans.map(c => [c, []]));
  for (const k of ks) {
    if (!k.pose) continue; // no `pose` at all: a face-only key, the channels don't see it (`pose: {}` is the base anchor)
    const names = Object.keys(k.pose);
    if (!names.length) { for (const c of chans) { const a = tr[c], l = a[a.length - 1]; if (k.hold) { if (l) a.push({ t: k.t, v: l.v, hold: true }); } else a.push({ t: k.t, v: null, e: k.ease }); } }
    else for (const c of names) tr[c].push({ t: k.t, v: k.pose[c], e: k.ease, hold: k.hold });
  }
  const t0 = ks[0].t, t1 = ks[ks.length - 1].t;
  for (const c of chans) { const a = tr[c]; if (a[0].t > t0) a.unshift({ t: t0, v: null }); if (a[a.length - 1].t < t1) a.push({ t: t1, v: null }); }
  const ev = [...(j.props || []).map(r => ({ at: r.at, kind: 'prop', r })), ...(j.show || []).map(r => ({ at: r.at, kind: 'show', r })), ...(j.emit || []).map(r => ({ at: r.at, kind: 'emit', r }))].sort((a, b) => a.at - b.at);
  return { j, keys: ks, chans, tr, ev };
}
// the pose p (the base loop's) with the tic's channels and face applied at time t. A channel no key names is the base's value, so a tic layers on idle / walk.
export function jsonSample(C, t, p) {
  for (const c of C.chans) {
    const a = C.tr[c]; let i = 0; while (i + 1 < a.length && a[i + 1].t <= t) i++;
    const A = a[i], B = a[i + 1]; let v = A.v ?? p[c];
    if (B && t > A.t) { const w = (t - A.t) / (B.t - A.t), e = B.hold ? 0 : EASES[B.e || 'inout'](w); v += ((B.v ?? p[c]) - v) * e; }
    p[c] = v;
  }
  let f = null; for (const k of C.keys) if (k.t <= t && k.face) f = k.face; if (f) p.face = f;
  return p;
}
function jsonPose(C, p, t, name) {
  const ch = this.ch; let jt = this.jt;
  if (!jt || jt.C !== C || t < jt.t) { if (jt) this._jsonEnd(); jt = this.jt = { C, name, n: 0, t, undo: new Map(), vis: new Map() }; } // a new play, or a scrub backwards: start the events again
  jt.t = t;
  while (jt.n < C.ev.length && C.ev[jt.n].at <= t) this._jsonEvent(C.ev[jt.n++], jt);
  return jsonSample(C, t, p);
}
Object.assign(ChibiAnimator.prototype, {
  _jsonEvent(e, jt) {
    const ch = this.ch, r = e.r;
    if (e.kind === 'emit') { const pv = pivotOf(ch, r.from || 'root'); if (pv) this.emit(r.type, pv); return; }
    const m = ch[r.id]; if (!m) return; // a prop this character doesn't have: nothing to move
    if (e.kind === 'show') { if (!jt.vis.has(m)) jt.vis.set(m, m.visible); m.visible = r.visible; return; }
    if (!jt.undo.has(m)) jt.undo.set(m, { parent: m.parent, pos: m.position.clone(), rot: m.rotation.clone() });
    if (r.to === 'home') { const u = jt.undo.get(m), h = ch[r.id + 'Home'] || u; h.parent.add(m); m.position.copy(h.pos); m.rotation.copy(h.rot); return; }
    const sock = pivotOf(ch, r.to), pos = r.pos || (r.to === 'back' ? [0, .2, -.2] : [0, 0, 0]), rot = r.rot || [0, 0, 0];
    sock.add(m); m.position.set(...pos); m.rotation.set(...rot);
  },
  _jsonEnd() { // the tic is over (or was cut off): every prop it moved and every visibility it changed goes back
    const jt = this.jt; this.jt = null; if (!jt) return;
    for (const [m, u] of jt.undo) { u.parent.add(m); m.position.copy(u.pos); m.rotation.copy(u.rot); }
    for (const [m, v] of jt.vis) m.visible = v;
  } });
const loopPose0 = ChibiAnimator.prototype._loopPose;
ChibiAnimator.prototype._loopPose = function (name) {
  const C = JSON_LOOPS[name]; if (!C) return loopPose0.call(this, name);
  return jsonPose.call(this, C, loopPose0.call(this, 'idle'), (this.T + this.seed) % C.j.cycle, name);
};
// registerTic(json) → true when registered, false when a code tic of that name wins (unless ?jsontics, or { force: true }). Throws on a malformed tic.
export function registerTic(j, { force = JSONTICS } = {}) {
  checkTic(j); const name = j.name, own = name in JSON_TICS;
  if (!own && !force && (name in ONESHOT || name in LOOPS || ChibiAnimator.prototype['_' + name])) return false;
  const C = compile(j); JSON_TICS[name] = C;
  if (j.kind === 'loop') { delete JSON_LOOPS[name]; JSON_LOOPS[name] = C; LOOPS[name] ??= { f: 0, A: 0, speed: 0 }; }
  else {
    ONESHOT[name] = j.duration; const i = STILL.indexOf(name); if (j.still && i < 0) STILL.push(name); if (!j.still && i >= 0) STILL.splice(i, 1);
    ChibiAnimator.prototype['_' + name] = function (p, t) { return jsonPose.call(this, JSON_TICS[name], p, t, name); };
  }
  return true;
}
export const jsonTics = () => Object.keys(JSON_TICS);
