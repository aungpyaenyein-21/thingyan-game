// yangon/kit.js — T27 part K1 (docs/plans/T27-map.md): the parts of art/town.glb in a row on a plain yard, in the game's light, with the
// ordinary kid walking among them and each one's name on a board. Page: kit.html. A tool for the creator, not part of the game.
//   ◀ ▶ go from part to part (?at=3 or ?at=pole_tangle starts at one) · walk with the stick / WASD · Z C or ⟲ ⟳ turn · wheel / pinch zoom
// The parts are put down with place() like the town's, so bake() merges them; the swing hangs with hang() and swings.
// The ?v= below are the game's of the day this was written; an older number still loads today's file, so they need no bumping.
import { createWorld, PAL } from '../world.js?v=37';
import { makeCast, earBlush } from '../cast.js?v=28';
import { has, hang, place } from '../props.js?v=1';
import { shwedagon } from './set.js?v=42';

const $ = id => document.getElementById(id), P = new URLSearchParams(location.search);
// name · Burmese · w = room it takes in the row · ry = turned, to show its better side · kid = where he stands, from the part's middle · z = zoom · r = what you bump into (half w, half d)
const ROW = [
  ['laundry_line', 'အဝတ်လှန်းကြိုး', { w: 7, kid: [.1, 1], r: null, look: [{ x: -1.5 }, { x: 1.5, tint: { longyi: '#3f6f52', htamein: '#8a4f9a', shirt: '#2f6fb0', towel: '#bfd9c4' } }] }],
  ['water_tank', 'ရေတိုင်ကီ', { w: 4.6, kid: [0, 1.2], r: [.5, .5], look: [{ x: -.9 }, { x: .9, tint: { tank: '#3a3446' } }] }],
  ['pole_tangle', 'ဓာတ်တိုင်', { w: 4, kid: [.75, .7], z: 1.2, r: [.15, .15] }],
  ['generator', 'မီးစက်', { w: 3.4, kid: [1.05, .5], r: [.65, .4] }],
  ['water_drums', 'ရေစည်', { w: 3.4, kid: [1.1, .55], r: [.9, .3] }],
  ['hand_pump', 'လက်နှိပ်ရေတုံကင်', { w: 3.2, kid: [.95, .35], ry: -.75, r: [.25, .3] }],
  ['fritter_stall', 'အကြော်ဆိုင်', { w: 3.8, kid: [1.05, .75], r: [.75, .35] }],
  ['tyre_swing', 'တာယာဒန်း', { w: 3.2, kid: [.75, .35], r: null }],
  ['pot_row', 'ပန်းအိုးတန်း', { w: 3.2, kid: [1.05, .35], r: [.78, .28] }],
  ['banyan_shrine', 'ညောင်ပင်', { w: 9.5, kid: [-.75, 2.1], z: 1.35, r: [1.35, 1.35] }],
  ['mini_pandal', 'ကလေးမဏ္ဍပ်', { w: 10, kid: [-.55, 1.1], r: null, look: [{ x: 0 }, { x: -3.1, tint: { tarp: '#2f6fb0', tarpb: '#fbf4e6', board: '#f1c2b8' } }, { x: 3.1, tint: { tarp: '#5f9a4a', tarpb: '#ffc83d', board: '#fbf4e6' } }] }],
];
const LEN = ROW.reduce((a, r) => a + r[2].w, 0), B = { x0: -9, x1: LEN + 8, z0: -7, z1: 16 };
const path = z => z > 1.9 && z < 4.6, ground = (x, z) => path(z) ? .02 : .01;
const W = createWorld({ bounds: B, ground, paintSky: shwedagon, camBounds: { x0: 0, x1: LEN, z0: -3, z1: 6 }, view: 16, camera: 'orbit', surround: { rects: [] } }), { THREE, scene } = W;

// ---------- the yard: earth, a sandy path along the row ----------
W.box(B.x1 - B.x0, .3, B.z1 - B.z0, PAL.sand, (B.x0 + B.x1) / 2, -.29, (B.z0 + B.z1) / 2, { cast: false });
W.box(B.x1 - B.x0, .02, 2.7, PAL.dust, (B.x0 + B.x1) / 2, 0, 3.25, { cast: false });

// ---------- the row ----------
const swings = [], spots = [], missing = []; let x = 0;
const put = (n, X, tint, ry = 0) => { if (!place(W, n, X, .01, 0, { tint, ry })) missing.push(n); };
for (const [n, my, o] of ROW) {
  const cx = x + o.w / 2; x += o.w;
  for (const l of o.look ?? [{ x: 0 }]) {
    const X = cx + l.x;
    if (n === 'laundry_line') { for (const s of [-1.25, 1.25]) { W.cyl(.045, .05, 1.85, '#b8924a', X + s, 0, 0, 7); W.solid(X + s, 0, .2, .2); } if (!place(W, n, X, 1.75, 0, { tint: l.tint })) missing.push(n); }
    else if (n === 'tyre_swing') { // a beam between two forked posts stands in for the branch it will hang from
      for (const s of [-.95, .95]) { W.cyl(.06, .08, 2.3, PAL.trunk, X + s, 0, 0, 7); W.solid(X + s, 0, .25, .25); } W.box(2.2, .1, .1, PAL.trunk, X, 2.24, 0);
      const g = W.keep(new THREE.Group()); g.position.set(X, 2.24, 0); scene.add(g); if (hang(g, n)) swings.push(g); else missing.push(n); }
    else { put(n, X, l.tint, o.ry); if (o.r) W.solid(X, 0, o.r[0] * 2, o.r[1] * 2); }
    if (n === 'pole_tangle') for (const [dx, y, z, d] of [[.62, 4.08, .07, .35], [-.62, 4.08, .07, .35], [.95, 3.16, .14, .5], [-.95, 3.14, .14, .5], [.95, 3.08, .2, .6], [-.95, 3.04, .2, .6]]) // the town's own wires go on from its ends
      W.sag(new THREE.Vector3(X + dx, y, z), new THREE.Vector3(X + Math.sign(dx) * 7, y + .1, z - 5), d);
    if (n === 'mini_pandal') { W.solid(X - .5, .65, 1.1, .15); W.solid(X + .6, .2, .55, .55); }
  }
  // its name: a board on a peg at the path's edge, on the side the kid does not stand
  const side = o.kid[0] > 0 ? -1 : 1, bx = cx + side * Math.min(1.35, o.w / 2 - .5), bz = n === 'banyan_shrine' ? 2.25 : 1.75;
  W.box(.06, .5, .05, PAL.trunk, bx, 0, bz); W.box(1.38, .46, .04, PAL.trunk, bx, .4, bz);
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .38), new THREE.MeshBasicMaterial({ map: W.textTex(my, PAL.card, PAL.ink, 512, 150, my.length > 11 ? 62 : 84) })); tag.position.set(bx, .63, bz + .025); scene.add(W.keep(tag));
  spots.push({ n, my, x: cx, z: o.z ?? 1, kid: [cx + o.kid[0], o.kid[1]] });
}

// ---------- the kid, as in main.js ----------
const q = makeCast('hero', () => {}, { kit: 'day1' });
const hero = W.adopt({ g: q.ch.root, ch: q.ch, anim: q.anim, act: q.act, def: q.def, id: 'hero' }); hero.ch.blushEars = earBlush(hero.ch); W.setPlayer(hero); W.setTime(0);
let now = 0;
const go = i => { now = (i + spots.length) % spots.length; const s = spots[now]; hero.g.position.set(s.kid[0], ground(...s.kid), s.kid[1]); hero.g.rotation.y = 0; $('name').textContent = `${now + 1} · ${s.my}`; W.snapCam(); };
$('prev').onclick = () => go(now - 1); $('next').onclick = () => go(now + 1);
W.tick(() => { const t = W.time(); swings.forEach((g, i) => { g.rotation.x = Math.sin(t * 2.1 + i) * .16; }); });
W.start();
const at = P.get('at'), k = spots.findIndex(s => s.n === at); go(k >= 0 ? k : (+at || 1) - 1);
if (missing.length) console.warn('kit: not in art/town.glb', missing);
window.kit = { W, hero, spots, go, missing, has }; // docs/town/shots.cjs
