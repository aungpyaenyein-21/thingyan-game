// yangon/plots.js — T27 D2: the ward's new ground, built of the town kit (art/town.glb, docs/plans/T27-kit.md: every part's foot, origin and tint names).
// Called by set.js at the end of buildSet(): `block`, `trishaw`, `pickup`, `bunting` and `frond` are its own. A number here is a place on the sheet, as in set.js's blocks;
// the middles that other files will want (May Thu's yard, the banyan …) are in layout.js (DRAWN). No people here, no words, nothing that moves.
// What is taller than 2 m by a walk is see-through (tall()), one box per house or pair: the walls round it are not in it, they are lower than the kid.
import { PAL } from '../world.js?v=46';
import { has, parts, place, hang } from '../props.js?v=8';
import { BOUNDS, BUNTING, TRACK, LIFE, DRAWN as D, PLAY, BIRDS } from './layout.js?v=5';

const S = 0, N = Math.PI, E = Math.PI / 2, WEST = -Math.PI / 2; // which way a front looks: south (+z), north, east, west
const WALLS = ['#f4e6c8', '#bfd9c4', '#f1c2b8', '#cfe0e6', '#ecd5a0'], DOORS = ['#8a5a3a', '#4a78a8', '#3f7a5a', '#a8434a'], WASH = [undefined, { longyi: '#3f6f52', htamein: '#8a4f9a', shirt: '#2f6fb0', towel: '#bfd9c4' }, { longyi: '#a8434a', htamein: '#e2b45a', shirt: '#fff6ea', towel: '#e9a0b4' }];

// T36: the parts of art/town.glb whose top is at most .40 m over their own ground: what a kid hops (world.js solid(…, { hop: true })). Made by `node docs/moving/tops.cjs` from the
// parts' boxes in the file (the glb arrives after the solids are made, so it cannot be asked while the ward is built); run it again when the kit changes.
const HOP = ["tyre_swing","laundry_line","drain_slipper","drain_grate","drain_plank","drain_cover_broken","drain_cover","drain_run","paper_boat","drain_sludge","drain_end","drain_slab","rail_track"];

export const BANANAS = []; // where the bananas stand, [x, z] in the world (none of their districts is moved): green.js puts the Blender ones there (T30)

export function buildPlots(W, { block, trishaw, pickup, bunting, frond }) {
  if (!has('row_house')) return; // without the kit the new ground stays bare
  const { THREE, box, cyl, mesh, solid, sag, nearM } = W;
  // ---------- how things are put down ----------
  const turn = (x, z, ry, dx, dz) => [x + dx * Math.cos(ry) + dz * Math.sin(ry), z - dx * Math.sin(ry) + dz * Math.cos(ry)];
  const block4 = (x, z, ry, hw, hd, dx = 0, dz = 0, o) => { const [a, b] = turn(x, z, ry, dx, dz), side = Math.abs(Math.sin(ry)) > .7; solid(a, b, (side ? hd : hw) * 2, (side ? hw : hd) * 2, o); }; // what you bump into: half its width and depth, where its middle is (quarter turns)
  const put = (n, x, z, ry = 0, foot = null, o = {}) => { place(W, n, x, o.y ?? .01, z, { ry, ...o }); if (foot) block4(x, z, ry, foot[0], foot[1], foot[2], foot[3], HOP.includes(n) && !(o.y > .05) && !(o.s > 1) ? { hop: true } : undefined); }; /* T36: a part on the ground whose top a kid hops */
  const tall = f => W.occluder(f), low = f => W.occluder(f, { low: true }); // low: one side of a wall round a yard, see-through when you are right behind it (T27 D5)
  const earth = (x0, x1, z0, z1, c = '#cfae86', h = .015) => box(x1 - x0, h, z1 - z0, c, (x0 + x1) / 2, 0, (z0 + z1) / 2, { cast: false });
  const wall = (x0, z0, x1, z1, c = '#e9e1d2') => { const w = Math.abs(x1 - x0), d = Math.abs(z1 - z0), along = w > d, X = (x0 + x1) / 2, Z = (z0 + z1) / 2; box(along ? w : .18, .9, along ? .18 : d, c, X, .01, Z); box(along ? w + .06 : .26, .06, along ? .26 : d + .06, '#cbbfae', X, .9, Z, { cast: false }); solid(X, Z, along ? w : .18, along ? .18 : d); };
  // a wall with ways through it: gaps = [middle, width]
  const walled = (a, b, at, alongX, gaps, c) => { let p = a; for (const [m, w] of [...gaps, null].map(g => g ?? [b, 0])) { const q = m - w / 2; if (q - p > .1) alongX ? wall(p, at, q, at, c) : wall(at, p, at, q, c); p = m + w / 2; } };
  const post = (x, z, c = '#d9cdb8', h = 1.25) => { box(.3, h, .3, c, x, .01, z); box(.38, .08, .38, '#cbbfae', x, h, z, { cast: false }); };
  const row = (x, z, ry, n, k = 0) => { { const [a, b] = turn(x, z, ry, 0, .3), side = Math.abs(Math.sin(ry)) > .7, w = (side ? 5.2 : n * 4 + .6) / 2, d = (side ? n * 4 + .6 : 5.2) / 2; earth(a - w, a + w, b - d, b + d, '#cdb793', .012 + (n % 3) * .001); } for (let i = 0; i < n; i += 2) tall(() => { for (let j = i; j < Math.min(n, i + 2); j++) { const [a, b] = turn(x, z, ry, (j - (n - 1) / 2) * 4, 0); put('row_house', a, b, ry, [2, 1.45, 0, -.45], { tint: { wall: WALLS[(j * 2 + k) % 5], door: DOORS[(j + k) % 4] } }); } }); }; // n units side by side, x, z the middle of the line; two to a see-through box
  const house = (x, z, ry, k = 0) => tall(() => put('timber_house', x, z, ry, [2.35, 1.75], { tint: { wall: ['#c79a6c', '#b98a64', '#a9b89a', '#c9a98a'][k % 4], shut: DOORS[(k + 1) % 4] } }));
  // a house behind walls: the front wall has a gate before the steps (x 1.4 of the house), the yard lies between
  const compound = (x0, x1, z0, z1, ry, k = 0, c) => { const sx = Math.round(Math.sin(ry)), sz = Math.round(Math.cos(ry)), X = sx ? (sx > 0 ? x0 : x1) + sx * 2.9 : (x0 + x1) / 2, Z = sz ? (sz > 0 ? z0 : z1) + sz * 2.9 : (z0 + z1) / 2, [gx, gz] = turn(X, Z, ry, 1.4, 0), gate = [[sz ? gx : gz, 1.7]];
    earth(x0, x1, z0, z1, '#d8bf98'); low(() => walled(x0, x1, z0, true, sz < 0 ? gate : [], c)); low(() => walled(x0, x1, z1, true, sz > 0 ? gate : [], c)); low(() => walled(z0, z1, x0, false, sx < 0 ? gate : [], c)); low(() => walled(z0, z1, x1, false, sx > 0 ? gate : [], c));
    for (const s of [-1, 1]) sz ? post(gx + s * .98, sz > 0 ? z1 : z0) : post(sx > 0 ? x1 : x0, gz + s * .98); house(X, Z, ry, k); };
  const mango = (x, z, ry = 0, s = 1) => tall(() => { put('mango_tree', x, z, ry, null, { s, sway: { up: .24 * s, y0: 1.8 * s, y1: 4.9 * s, pow: 1.3, ph: Math.abs(x * .13 + z * .17) % 1 } }); W.trees.push([x, z, 3.4 * s]); solid(x, z, .6, .6); });
  const wash = (x, z, ry = 0, k = 0) => { for (const s of [-1.25, 1.25]) { const [a, b] = turn(x, z, ry, s, 0); cyl(.04, .05, 1.8, nearM(PAL.bamboo), a, .01, b, 6); solid(a, b, .16, .16); } if (PLAY.LINES.some(([a, b]) => Math.hypot(a - x, b - z) < .1)) { const g = W.keep(new THREE.Group()); g.position.set(x, 1.74, z); g.rotation.set(0, ry, 0, 'YXZ'); W.scene.add(g); hang(g, 'laundry_line', 0, 0, 0, { tint: WASH[k % 3] }); (W.lines ??= []).push({ g, x, z, ry }); return; } /* (T31: it flaps when you run through, play.js) */
    put('laundry_line', x, z, ry, null, { y: 1.74, near: true, tint: WASH[k % 3], sway: { down: 1, y0: 1.72, ax: Math.sin(ry), az: Math.cos(ry) } }); };
  const pots = (x, z, ry = 0) => put('pot_row', x, z, ry, [.78, .28]), drums = (x, z, ry = 0, bowl) => put('water_drums', x, z, ry, [.9, .3], bowl ? { tint: { bowl } } : {}), pump = (x, z, ry = 0) => put('hand_pump', x, z, ry, [.3, .35]);
  const tank = (x, z, c) => put('water_tank', x, z, 0, [.5, .5], { near: true, tint: c ? { tank: c } : undefined }), tree = (x, z, s = .85) => W.padauk(x, z, s, false);
  const shelter = (x, z, ry = 0) => tall(() => put('bench_shade', x, z, ry, [1.15, .5, 0, -.2]));
  const tyre = (x, z, ry = 0) => { put('swing_bough', x, z, ry, [.3, .3, -1.75, 0], { near: true }); }; // (T31: the tyre itself hangs in play.js, and swings)
  const LEAF = (() => { const g = new THREE.PlaneGeometry(1.5, .42, 5, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getX(i) / 1.5 + .5, v = p.getY(i); p.setXYZ(i, t * 1.35, Math.sin(t * 2.3) * .5 - t * .25 + Math.abs(v) * .3, v * Math.sin(Math.PI * (.12 + t * .84))); } g.computeVertexNormals(); return g; })();
  const banana = (x, z) => { BANANAS.push([x, z]); solid(x, z, .3, .3); if (has('pl_banana')) return; /* the code-built leaves: only without art/plants.glb */ cyl(.08, .13, 1.2, '#a9b06c', x, .01, z, 7); for (let i = 0; i < 6; i++) { const l = mesh(LEAF, W.M(i % 2 ? '#7fae5a' : '#6fa04a', { side: THREE.DoubleSide, flatShading: false }), x, 1.12 + (i % 3) * .08, z); l.rotation.y = i * 1.05 + x; l.scale.setScalar(.85 + (i % 3) * .12); } };
  const fence = (x, z, ry = 0, n = 1, gap = -1) => { for (let i = 0; i < n; i++) { const [a, b] = turn(x, z, ry, (i - (n - 1) / 2) * 3, 0); put(i === gap ? 'fence_gap' : 'fence_bamboo', a, b, ry); if (i === gap) for (const s of [-1, 1]) block4(a, b, ry, .5, .08, s, 0); else block4(a, b, ry, 1.5, .08); } };

  // T32: the drains that were here first are part of the ward's net now (drains.js): you may step into them, so their solids are kept in their places in the list and stop nobody (.3 m, the body, is added all round: world.js collide)
  const NONE = [-.6, -.6], old = (x, z, i) => { if (i) return place(W, 'drain_slab', x, .01, z); for (const p of parts('drain_slab')) { const g = p.geo.clone(), a = g.attributes.position; for (let k = 0; k < a.count; k++) a.setX(k, Math.max(a.getX(k), -1.1)); mesh(g, W.M(p.color, { flatShading: false }), x, .01, z); } }; // (the first of a row begins at x 42.9: the trunk's line comes through there)

  // ---------- north: the back lanes behind the home row ----------
  block('north');
  { const [px, pz] = D.SWINGS, [wx, wz] = D.WATER_POINT;
    [[-14.6, -7.7], [-6.9, 0], [.8, 7.7]].forEach(([a, b], i) => compound(a, b, -23.6, -16, S, i, ['#e9e1d2', '#dfe6d6', '#f0d9cc'][i]));           // on N-street, facing the home row's backs
    [[-19.4, -12.8], [-12.0, -5.4], [-4.6, 1.6]].forEach(([a, b], i) => compound(a, b, -44.5, -37.2, N, i + 1, ['#f0d9cc', '#e9e1d2', '#dfe6d6'][i])); // on the rail lane
    for (const [x, z, r] of [[-16.6, -34.4, 0], [-10.4, -26.3, 1.4], [-4.8, -34.2, 2.6], [1.6, -26.4, .7], [5.4, -34.4, 3.8]]) mango(x, z, r);          // the back gardens, either side of the mango path
    fence(-13.4, -32.3, 0, 2, 1); fence(2.6, -32.2, 0, 2, 0); fence(-3.4, -28.2, 0, 2); pots(-6.6, -28.6); pots(-9.6, -32.9, N); wash(-1.0, -33.6, .2, 1); wash(5.0, -27.0, 0, 2); tank(-12.6, -24.9, '#3a3446');
    earth(px - 6, px + 6, pz - 4, pz + 4, '#c99a6b'); put('swing_frame', px - 3.2, pz - .8, 0, [1.35, .3], { near: true }); tyre(px + 2.6, pz + 1.0); shelter(px + .6, pz - 3.1); pots(px + 5.0, pz - 3.4); tree(px - 5.0, pz - 3.0, .95);   // the playground, across N-street from the chinlone court
    fence(px - 4.5, pz - 4.3, 0, 1); fence(px + 4.5, pz - 4.3, 0, 1);
    row(32, -18.0, S, 2, 0); row(35.6, -30.4, E, 3, 2); wash(30.6, -21.6, 0, 0); wash(31.4, -28.0, E, 1); wash(31.4, -32.4, E, 2); tank(32.4, -23.6); pots(28.6, -16.6); pots(37.4, -36.9, E);
    earth(wx - 2.4, wx + 2.6, wz - 2.2, wz + 2.4, '#cfc0ae'); pump(wx - .8, wz, 0); drums(wx + 1.3, wz - 1.1); drums(wx + 1.5, wz + 1.3, E, '#e0574f');
    fence(22.8, -44.4, 0, 4, 2); mango(17.6, -33.4, 1); mango(25.4, -36.6, 2.2); tree(14.4, -29.0, .8); fence(21, -28.4, 0, 3, 2);
    put('mural_wall', -3.2, -11.3, N, [2, .12]); pots(-6.4, -11.25, N); wash(1.6, -10.3, 0, 1); drums(5.4, -10.4, N);                                 // the kids' own wall, behind the flats
  }
  // ---------- the halt of the circular railway, along the north edge ----------
  block('halt');
  { const [hx, hz] = D.HALT, [gx, gz] = D.CROSSING, B = BOUNDS;
    for (let x = B.x0 + 3; x - 3 < B.x1; x += 6) place(W, 'rail_track', Math.min(x, B.x1 - 3), .012, TRACK);
    solid((B.x0 + B.x1) / 2, (B.z0 - 50.55) / 2, B.x1 - B.x0, -50.55 - B.z0);                                                                         // nobody walks on the line
    const Z = -48.75; fence(-21.2, Z, 0, 18); fence(43.7, Z, 0, 11); fence(60.4, Z, 0, 1); fence(27.2, -49.8, E, 1);
    put('rail_gate', gx, gz, 0, [.75, .65, -1.65, -.5], { near: true }); block4(gx, gz, 0, 2.3, .15, 2.5, 0); post(12.8, gz, '#e9e1d2', 1.1);          // shut: nobody crosses
    put('rail_halt', hx, hz, 0, [1.35, .32, 2, 0]); block4(hx, hz, 0, .86, .1, -1.6, .1);
    box(2.6, .1, .4, '#8a5a3a', 24.2, .78, -49.9); for (const s of [-1, 1]) box(.1, .4, .36, '#7a828a', 24.2 + s * 1.0, .4, -49.9); solid(24.2, -49.9, 2.6, .4);
    earth(2.2, 18, -45, -39.9, '#d3c6b2', .03);
    put('fritter_stall', 5.0, -41.6, 0, [.75, .35]); shelter(15.6, -41.0); trishaw(3.6, -43.7, .5, .03); trishaw(6.0, -43.9, -.3, .03); put('pole_tangle', 13.0, -44.2, 0, [.15, .15], { near: true }); pots(17.2, -43.6, E);
    for (const [s, x, y, z] of [[1, 19.4, 2.95, -49.3], [-1, .2, 3.6, -41.2]]) sag(new THREE.Vector3(13 + s * .9, 3.14, -44.1), new THREE.Vector3(x, y, z), .5);
  }
  // ---------- west: the banyan square, the loop, May Thu's house ----------
  block('west');
  { const [bx, bz] = D.BANYAN, [mx, mz] = D.MAYTHU_HOME;
    earth(-41, -33.6, -28.5, -21.6, '#c99a6b'); tall(() => put('banyan_shrine', bx, bz, 0, [1.3, 1.3])); pump(-34.8, -26.8, WEST); drums(-34.6, -23.4, E); pots(-39.9, -22.4, 0);
    compound(-40.2, -33.2, -39.6, -32, S, 3, '#dfe6d6'); compound(-32.4, -25.4, -39.6, -32, S, 1, '#f0d9cc');                                         // north side of the loop
    row(-38.0, -16, WEST, 3, 1); wash(-35.0, -18.6, E, 2); wash(-35.0, -14.4, E, 0); tank(-35.2, -11.8); pots(-39.8, -9.4, WEST);                      // along its west lane
    compound(-32.6, -25.0, -26.6, -18.8, E, 0, '#e9e1d2');                                                                                            // on W-street
    // May Thu's: a timber house facing south; her yard before it stays open, the washing hangs along its sides
    earth(-34.6, -25.4, -12.4, -1.9, '#d8bf98'); low(() => walled(-34.6, -25.4, -1.9, true, [[mx + 1.4, 1.9]], '#f1c2b8')); for (const l of [[-34.6, -12.4, -25.4, -12.4], [-34.6, -12.4, -34.6, -1.9], [-25.4, -12.4, -25.4, -1.9]]) low(() => wall(...l, '#f1c2b8')); for (const s of [-1, 1]) post(mx + 1.4 + s * 1.05, -1.9);
    house(mx, mz, S, 2); wash(-33.8, -4.6, E, 0); wash(-26.2, -4.6, E, 1); wash(-33.8, -8.6, E, 2); drums(-26.6, -7.4, 0, '#e0574f'); pots(-32.9, -7.2);
    tyre(-42.2, 3.8); tree(-38.0, 3.6, .95); pots(-34.4, 3.9); tree(-28.6, 3.4, .8); fence(-31.6, -15.2, 0, 3, 1);
    // the west edge: one long back wall, trees over it
    wall(-45.4, -48.6, -45.4, 5.6); for (const [z, s] of [[-43, .9], [-33.5, 1], [-24, .9], [-13, 1.05], [-4, .9]]) tree(-46.8, z, s); tree(-38.6, -44.4, 1); mango(-31.0, -44.2, 1); fence(-29.9, -41.2, 0, 3); wash(-26.6, -44.4, 0, 1);
  }
  // ---------- the strip between W-street and the flats ----------
  block('strip');
  { row(-18.0, -3.4, WEST, 4, 3); wash(-13.4, -8.6, E, 1); wash(-13.4, -3.2, E, 2); tank(-14.8, -.6, '#3a3446'); drums(-12.0, -10.6); put('fritter_stall', -14.0, 4.3, 0, [.75, .35], { tint: { stool: '#4f9a5a' } }); pots(-17.6, 5.2); }
  // ---------- the football ground ----------
  block('ball');
  { const [x, z] = D.BALL, line = (w, d, a, b) => box(w, .012, d, '#e8d6b4', a, .018, b, { cast: false });
    earth(x - 14, x + 14, z - 9, z + 9, '#c99a6b', .02); for (const s of [-1, 1]) { line(27, .1, x, z + s * 8.6); line(.1, 17.2, x + s * 13, z); line(.1, 6, x + s * 10, z); line(3, .1, x + s * 11.5, z - 3); line(3, .1, x + s * 11.5, z + 3);
      put('goal_post', x + s * 13, z, -s * E, null, { near: true }); solid(x + s * 13.5, z, 1.1, 3.1); /* the goal is one block: between its posts and the net a friend who cut the corner got stuck */ mesh(new THREE.CircleGeometry(1.5, 12), '#dcbb8c', x + s * 12.2, .026, z, { cast: false }).rotation.x = -Math.PI / 2; } line(.1, 17.2, x, z);
    mesh(new THREE.RingGeometry(2.4, 2.5, 24), '#e8d6b4', x, .034, z, { cast: false }).rotation.x = -Math.PI / 2;
    shelter(-15.6, 35.3, N); pots(-18.4, 35.5); shelter(4.6, 35.3, N); tree(-18.8, 31.4, .85); }
  // ---------- band west: two brick lines round a court ----------
  block('rows');
  { const [x, z] = D.COURT; earth(x - 9, x + 12, z - 3.6, z + 3.6, '#d3c0a2'); row(x, z - 3.6, S, 4, 0); row(x, z + 3.6, N, 4, 2);
    wash(x - 5.4, z, E, 0); wash(x - .4, z, E, 1); wash(x + 4.6, z, E, 2); drums(x - 8.6, z + .6, E); pots(x - 2.0, z - 1.9); pots(x + 3.8, z + 1.9, N);                                                                // the washing across the court
    fence(x - 9.6, z, E, 2); mango(-42.6, 16.8, 2); tree(-31.4, 16.6, .85); mango(-29.4, 34.0, .6); tank(-37.6, 33.6); wash(-41.6, 34.2, 0, 1); wall(-45.4, 14, -45.4, 38.5); }
  // ---------- the stupa on its white platform ----------
  block('stupa');
  { const [x, z] = D.STUPA, [hx, hz] = D.HALL, [gx, gz] = D.STUPA_GATE, x0 = gx, x1 = 35.8, z0 = 15.8, z1 = 34.4, GOLD = '#e2b45a', C = '#fbf4e6';
    walled(x0, x1, z0, true, [], C); walled(x0, x1, z1, true, [], C); wall(x1, z0, x1, z1, C); walled(z0, z1, x0, false, [[gz, 2.6]], C);
    for (const s of [-1, 1]) { box(.42, 1.6, .42, C, x0, .01, gz + s * 1.5); cyl(0, .26, .5, GOLD, x0, 1.6, gz + s * 1.5, 6); solid(x0, gz + s * 1.5, .42, .42); }
    for (const [a, b, c, d] of [[x0 + .6, x1 - .6, z0 + .6, z0 + .72], [x0 + .6, x1 - .6, z1 - .72, z1 - .6], [x1 - .72, x1 - .6, z0 + .72, z1 - .72], [x0 + .6, x0 + .72, z0 + .72, gz - 1.3], [x0 + .6, x0 + .72, gz + 1.3, z1 - .72]]) box(b - a, .02, d - c, GOLD, (a + b) / 2, .115, (c + d) / 2, { cast: false }); // a gold line round the floor
    tall(() => { box(5.6, .24, 5.6, C, x, .12, z); box(5.7, .05, 5.7, GOLD, x, .32, z, { cast: false }); box(4.7, .22, 4.7, C, x, .36, z); place(W, 'stupa', x, .58, z, { ry: WEST }); }); solid(x, z, 5.6, 5.6);
    tall(() => put('dhamma_hall', hx, hz, WEST, [3.3, 2.25, 0, 0], { y: .12 }));
    put('stand', 18.4, 30.8, E, [.6, .5], { y: .12 }); pots(18.6, 17.0); pots(27.6, 33.6, N); tree(18.4, 33.0, .8); tree(27.4, 17.4, .85);
    put('flower_stall', 15.95, 30.4, WEST, [.8, .4]); }
  // ---------- the market's front, on F-street: small corners with gaps to the field between ----------
  block('front');
  { const up = ([x, z, y]) => new THREE.Vector3(x, y, z); for (const [a, b, d] of BUNTING.band) { for (const [x, z] of [a, b]) { cyl(.045, .055, 3.2, nearM(PAL.bamboo), x, .01, z, 6); solid(x, z, .16, .16); } bunting(up(a), up(b), d); }
    put('cycle_repair', -8.6, 35.6, 0, [1.1, .5]); put('tailor_table', -5.6, 35.7, 0, [.55, .4]);
    put('ice_cart', 8.2, 35.5, 0, [.8, .4], { tint: { awn: '#e0574f' } }); put('rice_bins', 17.8, 35.65, 0, [.95, .55]); put('lottery_table', 20.6, 35.7, 0, [.5, .4]);
    put('flower_stall', 32.2, 35.6, 0, [.8, .45]); put('book_rack', 35.0, 35.6, 0, [.75, .35]); }
  // T33: a bundle of paddy ears hung out for the sparrows, at a timber house and at the stupa's hall (birds.js has the birds)
  for (const [x, y, z, ry] of BIRDS.SHEAVES) { const bit = (g, c, dx, dy, dz) => mesh(g, nearM(c), x + dx, y - dy, z + dz, { cast: false }); bit(new THREE.CylinderGeometry(.006, .006, .16, 3), '#8a6a44', 0, .08, 0); bit(new THREE.CylinderGeometry(.02, .045, .16, 6), '#b99a4e', 0, .22, 0); bit(new THREE.CylinderGeometry(.052, .052, .04, 6), '#c2503c', 0, .29, 0);
    for (let i = 0; i < 9; i++) { const a = ry + i * 2.4, r = i ? .05 + (i % 3) * .012 : 0, m = bit(new THREE.ConeGeometry(.034, .4 + (i % 3) * .05, 4, 1, true), i % 2 ? '#d9b64e' : '#e8c860', Math.sin(a) * r, .48, Math.cos(a) * r); m.rotation.set(-Math.cos(a) * r * 4, 0, Math.sin(a) * r * 4); } }
  { const [x, z] = BIRDS.BOWL, bit = (g, c, y, dx = 0, dz = 0) => mesh(g, nearM(c), x + dx, y, z + dz, { cast: false }); bit(new THREE.BoxGeometry(.34, .04, .26), '#8a5a3a', .4); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bit(new THREE.BoxGeometry(.035, .38, .035), '#6a4a34', .2, a * .14, b * .1); bit(new THREE.CylinderGeometry(.14, .095, .1, 10), '#c9ced6', .47); bit(new THREE.SphereGeometry(.125, 8, 4, 0, 6.2832, 0, 1.2).scale(1, .45, 1), '#fff8e8', .49); } // rice in a tin bowl on a stool, by n2's gate (no solid: you walk past it)
  // ---------- east: frontage on E-street and on the main street's end ----------
  block('eastend');
  { row(44.6, -26, WEST, 4, 1); row(44.6, -5.4, WEST, 2, 0); row(51.2, .2, S, 3, 2); put('rice_bins', 48.0, 3.0, 0, [.95, .5]); put('book_rack', 55.8, 3.0, 0, [.75, .35]); put('generator', 58.4, 2.6, 0, [.65, .4]);
    walled(-46, -11, 49.4, false, [[-36.2, 1.8]], '#dfe6d6'); wash(47.6, -24, E, 0); wash(47.6, -29.6, E, 2); tank(47.6, -19.2); mango(44.8, -38.6, 1.2); pots(43.4, -34.8, WEST); tree(45.6, -13.6, .9); tree(54.6, -8.0, .9);
    for (const [z, s] of [[-45, .9], [-34, 1], [-23, .9], [-12, 1], [-2, .85]]) tree(60.2, z, s); put('bamboo_barrier', 60.0, 4.4, 0, [1.6, .5], { near: true }); }
  block('fareast');
  { row(49.4, 20.0, N, 4, 1); put('generator', 44.0, 16.6, N, [.65, .4], { tint: { engine: '#c8553d' } }); put('ice_cart', 52.8, 16.4, N, [.8, .4], { tint: { cart: '#5f9a4a' } }); put('cycle_repair', 47.6, 16.7, N, [1.1, .5]);
    for (let i = 0; i < 5; i++) { const x = 44 + 4 * i; old(x, 13.6, i); for (const s of [-1, 1]) solid(x + s * 1.25, 13.6, ...NONE); }
    row(44.6, 31, WEST, 3, 3); wash(47.8, 28.6, E, 1); wash(47.8, 33.0, E, 0); mango(54.6, 28.8, 2); wall(51, 24.4, 51, 38.6, '#e9e1d2'); drums(43.6, 38.4, WEST); for (const [z, s] of [[19, .9], [29, 1], [38, .9]]) tree(60.2, z, s); put('bamboo_barrier', 60.0, 15.4, 0, [1.6, .5], { near: true, tint: { tarp: '#2f6fb0' } }); }
  // ---------- the two pockets in the south ----------
  block('southwest');
  { const [x, z] = D.YARD; earth(x - 8, x + 8, z - 6, z + 6, '#cfae86'); wall(x - 8, z - 6, x + 8, z - 6); wall(x - 8, z + 6, x + 8, z + 6); wall(x - 8, z - 6, x - 8, z + 6); walled(z - 6, z + 6, x + 8, false, [[z, 5]]); for (const s of [-1, 1]) post(x + 8, z + s * 2.6);
    mesh(new THREE.RingGeometry(2.7, 3.6, 28), '#bd9a70', x + 2.6, .03, z, { cast: false }).rotation.x = -Math.PI / 2; pickup(x + 1.6, z - 3.2, 0);                                                                                 // where the pickup turns
    for (let r = 0; r < 2; r++) { for (let i = 0; i < 9; i++) frond(x - 6.6 + (i % 2) * .3, .08 + i * .06, z - 3.9 + r * 3.4 + (i % 3) * .4, i % 3 === 0, (i % 4 - 1.5) * .06, 2.3); solid(x - 5.4, z - 3.5 + r * 3.4, 2.6, 1.3); }
    for (let i = 0; i < 12; i++) { const b = cyl(.05, .05, 3.4, i % 4 ? PAL.bamboo : '#a9a85a', x - 6.6 + i * .15, .02, z + 5.35, 6); b.rotation.x = .24; } solid(x - 5.8, z + 5.3, 2.2, .8);
    for (let i = 0; i < 9; i++) { const b = cyl(.05, .05, 4.2, i % 3 ? PAL.bamboo : '#a9a85a', x - 1.4, .06 + (i >> 2) * .1, z + 4.4 + (i % 4) * .13 - 2.1, 6); b.rotation.z = Math.PI / 2; b.position.set(x - .6, .08 + (i >> 2) * .1, z + 4.4 + (i % 4) * .13); } solid(x - .6, z + 4.6, 4.2, .6, { hop: true }); /* T36: canes lying on the ground, .33 m at the highest */
    put('bamboo_barrier', x + 4.6, z + 4.7, 0, [1.6, .6], { near: true }); drums(x + 6.8, z - 5.2); tree(x - 9.6, z - 3, 1); tree(x - 9.6, z + 4, .9); mango(-29.4, 43.2, 1); tree(-39.6, 43.0, .9); wall(-45.4, 41, -45.4, 62); tree(-16.4, 50.4, 1); fence(-15.6, 46.6, 0, 2, 1); mango(-14.8, 60.2, 2); pots(-18.6, 53.8, WEST); }
  block('southeast');
  { const [x, z] = D.ORCHARD; earth(x - 8, x + 8, z - 6, z + 6, '#c4b083'); wall(x + 8, z - 6, x + 8, z + 6, '#dfe6d6'); fence(x - .5, z - 6.2, 0, 5, 3); mango(x - 3.6, z - 3.2, .4); mango(x + 4.2, z + 3.0, 2.4); tyre(x + 1.2, z + .4); for (const [a, b] of [[4.8, -3.6], [6.2, -2.2], [5.6, -4.6], [-5.6, 3.2], [-4.4, 4.2]]) banana(x + a, z + b);
    for (let i = 0; i < 3; i++) { old(x - 6 + i * 4, z + 6.4, i); for (const s of [-1, 1]) solid(x - 6 + i * 4 + s * 1.25, z + 6.4, ...NONE); }
    mesh(new THREE.CircleGeometry(1.5, 14), '#8f9a80', x + 7.4, .03, z + 6.5, { cast: false }).rotation.x = -Math.PI / 2; const o = cyl(.34, .34, .7, '#a8a29c', x + 6.2, .3, z + 6.4, 10); o.rotation.z = Math.PI / 2; solid(x + 6.2, z + 6.4, .7, .7);                                                       // the drain's outfall
    pots(43.4, 47.0, WEST); tree(45.0, 42.6, .9); for (const [q, s] of [[46, .9], [58, 1]]) tree(60.2, q, s); }
  // ---------- vegetable beds, a worn path through them: the north's east half, behind the houses on E-street, west of the market ----------
  block('gardens');
  { const LEAFY = new THREE.IcosahedronGeometry(.17, 0), GREENS = ['#7fae5a', '#5f9a4a', '#a9b84f', '#8a5f86'];
    const beds = (x, z, n, long = 3.4, ry = 0, k = 0) => { for (let i = 0; i < n; i++) { const [a, b] = turn(x, z, ry, (i - (n - 1) / 2) * 1.5, 0), side = ry ? 1 : 0; box(side ? long : 1, .07, side ? 1 : long, '#8a6248', a, .01, b, { cast: false }); // n beds side by side, a step between them; what grows there one kind a bed
      if ((i + k) % 4 === 3) continue; /* one just dug over */ for (let j = 0; j < 8; j++) { const [p, q] = turn(a, b, ry, (j % 2 - .5) * .42, (j - 3.5) * long / 8.4), m = mesh(LEAFY, GREENS[(i + k) % 4], p, .13, q, { cast: false }); m.scale.set(1.1, .75, 1.1); m.rotation.y = i + j; } } };
    const path = (x0, x1, z0, z1) => earth(x0, x1, z0, z1, '#c9a67c', .018);
    path(23.4, 24.6, -44.9, -25.8); path(12, 23.4, -27, -25.8); beds(20.0, -41.2, 3); beds(28.2, -40.6, 3, 3.4, 0, 1); beds(20.4, -31.0, 3, 3, 0, 2); beds(28.2, -31.4, 3, 3.4, 0, 0); banana(26.2, -43.0); banana(27.4, -42.7); banana(16.2, -38.4); fence(28.0, -35.0, 0, 2);
    path(42, 54.6, -36.8, -35.6); path(53.4, 54.6, -35.6, -9.8); path(42, 53.4, -11, -9.8); beds(57.2, -32, 2, 4); beds(51.6, -31.4, 2, 4, 0, 1); beds(57.2, -25.2, 2, 4, 0, 2); beds(51.6, -20.4, 2, 4, 0, 0); banana(56.4, -39.4); banana(57.6, -38.6); banana(51.4, -25.6); fence(57.2, -29.2, 0, 1); wash(56.6, -15.6, 0, 2);
    path(-14.7, -13.5, 44.8, 56); beds(-16.6, 53.6, 2, 2.8, 0, 1); beds(-17.8, 47.8, 1, 2, 0, 0); banana(-12.2, 48.4); banana(-11.9, 53.6); wash(-17.4, 60.2, 0, 1); beds(-11.2, 60.3, 1, 3, 0, 2); }
  // ---------- the kids' three water stations (T27 D5): a small pandal on the street's edge, drums beside it; the kids: folk.js ----------
  block('stations');
  LIFE.FOLK.STATIONS.forEach(({ at: [x, z, ry], drums: [a, b, r], tint }) => { tall(() => put('mini_pandal', x, z, ry, [1.15, .7], { tint })); drums(a, b, r, tint.tarp); });
  block(null);
}
