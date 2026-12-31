// yangon/flats.js — T37 (docs/plans/T37-flats.md): Yangon's walk-up flats and shop-houses, put together from the parts of art/flats.glb (art/props_flats.py).
// What stands in which bay: layout.js FLATS and SHOPS. A bay nobody wrote down by hand is diced from the block's own seed (props.js dice(): never the town's W.rnd()).
// Everything in here is W.M(colour, smooth) like the kit's parts, so a block, being one see-through box, bakes into few meshes: the walls (they cast), the rails and
// the clutter (they do not), the windows (they glow), the boards, the grille's picture.
//   createFlats(W, …) → { flats(x, z, rotY, table, seed) → { g, balconies, bal(u, f), course, front }, shopHouse(table, seed) → { shutter, door, close(), mouth() } }
import { dice, hits, place } from '../props.js?v=9';
import { SHOP } from './layout.js?v=6';

export const BASE = .14, GROUND = 2.2, STOREY = 2.0, BAY = 2.6, LOGGIA = .9; // the plinth · floor to floor: the ground storey, the upper ones · a bay's width · how deep the balconies go into the frame
export const floorY = f => BASE + (f ? GROUND + STOREY * (f - 1) : 0);
const SM = { flatShading: false }, NC = { cast: false };
const dark = (THREE, c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();

export function createFlats(W, { PAL, MM }) {
  const { THREE, textTex, solid } = W, SHOW = /[?&]debug/.test(location.search) && /[?&]hits/.test(location.search); // ?debug&hits: the hit boxes, red hard, turquoise soft
  const at = o => (w, h, d, c, x, y, z, cast = true) => W.mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'string' ? W.M(c, SM) : c, x, y + h / 2, z, { parent: o, cast }); // a plain box standing on y: 12 triangles
  const pane = (o, w, h, m, x, y, z, ry = 0) => { const q = W.mesh(new THREE.PlaneGeometry(w, h), typeof m === 'string' ? W.M(m) : m, x, y, z, { parent: o, cast: false }); q.rotation.y = ry; return q; };
  const board = (o, txt, bg, fg, w, h, x, y, z, size) => pane(o, w, h, new THREE.MeshLambertMaterial({ map: textTex(txt, bg, fg, 512, Math.round(512 * h / w), size) }), x, y, z);
  // the grille from the third storey up: a picture instead of rods (one-sided)
  const pic = (h, draw) => { const c = document.createElement('canvas'); c.width = 256; c.height = h; const g = c.getContext('2d'); g.fillStyle = g.strokeStyle = '#3f5f58'; draw(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return new THREE.MeshLambertMaterial({ map: t, alphaTest: .42 }); };
  const FRONT = { // a whole bay's front each, 2.42 wide, drawn like its rods
    cage: pic(192, g => { for (let i = 0; i < 12; i++) g.fillRect(i * 21.4 + 9, 0, 3.4, 192); for (const y of [0, 54, 104, 186]) g.fillRect(0, y, 256, 5); g.fillRect(0, 0, 4, 192); g.fillRect(252, 0, 4, 192); g.lineWidth = 3; for (let x = -51; x < 256; x += 36.6) for (const s of [0, 1]) { g.beginPath(); g.moveTo(x, s ? 57 : 107); g.lineTo(x + 50, s ? 107 : 57); g.stroke(); } }),
    curly: pic(84, g => { for (const y of [22, 73]) g.fillRect(0, y, 256, 4); g.lineWidth = 3; for (let i = 0; i < 6; i++) { const x = i * 42.7 + 21, q = i % 2 ? 1 : -1; if (i) g.fillRect(i * 42.7 - 1.5, 0, 3.4, 76); g.beginPath(); g.arc(x + q * 3, 38, 8, q > 0 ? 0 : Math.PI, q > 0 ? 5 : -2, q < 0); g.stroke(); g.beginPath(); g.arc(x - q * 3, 60, 8, q > 0 ? Math.PI : 0, q > 0 ? 8 : -5, q < 0); g.stroke(); g.beginPath(); g.moveTo(x - q * 5, 40); g.lineTo(x + q * 5, 58); g.stroke(); g.fillRect(x - 3, 10, 6, 6); } }) };

  // one bay of an upper storey: the loggia, its front, what hangs on it. X its middle in the building's frame, y its floor, Z the frame's front, k how much wider than the kit's bay
  function bay(o, c, X, y, Z, k, f, tint, note) {
    const p = (n, x = 0, dy = 0, dz = 0, opt = {}) => place(W, n, X + x * k, y + dy, Z + dz, { parent: o, tint, ...opt });
    p(c.bay === 'shutters' ? 'bay_shutters' : 'bay_door', 0, 0, 0, { sx: k });
    const w = (BAY - .18) * k; // (rods on the two low storeys, a picture above; a plain rail costs so little that it stays)
    if (c.front === 'plain' || f < 2) p('front_' + c.front, 0, 0, 0, { sx: k, cast: false });
    else { const h = c.front === 'cage' ? 1.8 : .76; pane(o, w, h, FRONT[c.front], X, y + h / 2 + .01, Z - .03); at(o)(w, .05, .06, tint.rail, X, y + (c.front === 'cage' ? 1.28 : .75), Z - .03, false); }
    for (const [n, x = 0, dy = 0, dz = 0, t] of c.put ?? []) { p(n, x, dy, dz, { cast: false, tint: { ...tint, ...t } }); note?.(n, X + x * k, y + dy, Z + dz); }
    if (c.front === 'cage') note?.('front_cage', X, y, Z);
  }
  // a bay that is not written down: which wall, which front, and in about one bay of two one thing hung on it
  const roll = (seed, u, f) => { const r = k => dice(seed % 9973, u * 3.7 + 1, f * 5.3 + 2, k), q = r(3), s = r(5) < .5 ? -1 : 1;
    const put = q < .16 ? [['wash_pole', .45 * s, 0, 0, { longyi: ['#7a3f52', '#3f6f52', '#4a5aa8'][r(6) * 3 | 0], shirt: ['#2f6fb0', '#c8553d', '#6fa98a'][r(7) * 3 | 0] }]] : q < .28 ? [['awning_zinc', .5 * s]] : q < .39 ? [['aircon', .85 * s, .12]] : q < .52 ? [['rail_pots', .4 * s]] : [];
    return { bay: r(1) < .5 ? 'door' : 'shutters', front: r(2) < .4 ? 'curly' : r(2) < .68 ? 'cage' : 'plain', put }; };
  // the sides and the back: plain windows with a sill, a back door, a pipe, now and then an aircon
  function rear(o, w, zb, d, n, seed, { door = 0, sides = [-1, 1], trim }) { // door: in which column of windows
    const b = at(o), cols = Math.max(1, Math.round(w / 2)), z0 = zb - .012;
    for (let f = 0; f < n; f++) { const y = floorY(f) + .75;
      for (let c = 0; c < cols; c++) { const x = -w / 2 + (c + .5) * w / cols;
        if (!f && c === door) { b(.8, 1.6, .05, '#6f5a52', x, BASE, zb - .01, false); continue; }
        pane(o, .6, .8, PAL.window, x, y + .4, z0, Math.PI); b(.76, .06, .12, trim, x, y - .06, zb - .04, false); if (f && dice(seed % 997, c, f, 9) < .2) place(W, 'aircon', x + .7, y - .45, zb, { parent: o, ry: Math.PI, cast: false }); }
      for (const s of sides) { if (f || s > 0) { pane(o, .55, .75, PAL.window, s * (w / 2 + .045), y + .4, zb + d * .36, s * Math.PI / 2); b(.1, .06, .7, trim, s * (w / 2 + .05), y - .06, zb + d * .36, false); } b(.05, .1, d + .02, trim, s * (w / 2 + .03), floorY(f + 1) - .16, zb + d / 2, false); } }
    W.cyl(.045, .045, floorY(n) - BASE, W.M('#3f7fc0', SM), w / 2 - .18, BASE, zb - .07, 6, { parent: o, cast: false });
  }
  // the body behind the fronts (deep: how far they go in), its end walls, the roof
  function body(o, w, d, n, deep, wall, trim, room = 0) { // room: how deep the ground storey is open (a shop's), its floor is the pavement's
    const b = at(o), H = floorY(n) - BASE, low = room ? GROUND - .15 : 0; b(w + .06, BASE, d + (room ? -room : .06), '#a89f98', 0, 0, -room / 2); if (room) b(w, low, d - room, wall, 0, BASE, -room / 2); b(w, H - low, d - deep, wall, 0, BASE + low, -deep / 2);
    for (const s of [-1, 1]) { b(.05, H, d, wall, s * (w / 2 + .015), BASE, 0); b(.1, .42, d, wall, s * (w / 2 - .02), floorY(n), 0); } b(w, .42, .1, wall, 0, floorY(n), -d / 2 + .05); b(w + .1, .06, .18, trim, 0, floorY(n) + .36, -d / 2 + .05, false);
    b(w - .1, .04, d - .1, '#b7ada6', 0, floorY(n) - .03, 0, false);
  }

  // ---------- a block of walk-up flats: bays 2.6 m wide round an open stair, along x, the front +z ----------
  function flats(fx, fz, rotY, T, seed) { return W.occluder(() => {
    const g = new THREE.Group(); g.position.set(fx, 0, fz); g.rotation.y = rotY; W.scene.add(g);
    const { units, floors, wall, no } = T, Wd = units * BAY, D = 3, Z = D / 2, stair = units >> 1, trim = '#fbf4e6', tint = { wall, frame: trim, shut: T.shut, rail: '#3f5f58', dado: T.dado, stain: dark(THREE, wall, .86) }, balconies = [], course = [];
    body(g, Wd, D, floors, LOGGIA, wall, trim);
    const NEAR = T.course; // the column of mission 1's bucket and the one beside it: their hit boxes, x along the front from the building's middle, y over the street, z out from the front
    for (let u = 0; u < units; u++) { const X = -Wd / 2 + BAY * (u + .5), o = { parent: g, tint };
      const note = NEAR?.includes(u) ? f => (part, x, y, z) => hits(part).forEach(h => course.push({ part, kind: h.kind, u, f, x0: x + h.x0, x1: x + h.x1, y0: y + h.y0, y1: y + h.y1, z0: z - Z + h.z0, z1: z - Z + h.z1 })) : () => null;
      place(W, 'parapet', X, floorY(floors), Z, o);
      for (let f = 0; f < floors; f++) { const y = floorY(f), hand = T.hand?.[`${u},${f}`], n = note(f);
        const hang = l => { for (const [p, x = 0, dy = 0, dz = 0, t] of l ?? []) { place(W, p, X + x, y + dy, Z + dz, { ...o, cast: false, tint: { ...tint, ...t } }); n?.(p, X + x, y + dy, Z + dz); } };
        if (u === stair) { place(W, f ? 'stair_storey' : 'stair_ground', X, y, Z, o); hang(hand?.put); if (!f) board(g, 'တိုက် ' + MM(no), trim, '#5a3550', 1.0, .25, X, y + 1.85, Z + .033, 84); continue; }
        if (!f) { place(W, 'flat_ground', X, y, Z, o); hang(hand?.put); continue; }
        bay(g, { ...roll(seed, u, f), ...hand }, X, y, Z, 1, f, tint, n);
        balconies.push({ u, f, at: (dx = 0, dy = 0, dz = 0) => g.localToWorld(new THREE.Vector3(X + dx, y - .08 + dy, Z - LOGGIA / 2 + dz)) }); // dy .08 = on its floor · dz ±.45 = the back wall, the rail
      } }
    rear(g, Wd, -Z, D, floors, seed, { trim });
    for (const [x, tank] of T.tanks) place(W, 'water_tank', x, floorY(floors), -.3, { parent: g, tint: { tank } });
    if (SHOW) for (const h of course) { const m = W.keep(new THREE.Mesh(new THREE.BoxGeometry(h.x1 - h.x0, h.y1 - h.y0, h.z1 - h.z0), new THREE.MeshBasicMaterial({ color: h.kind === 'hard' ? '#ff2020' : '#20e0ff', wireframe: true }))); m.position.set((h.x0 + h.x1) / 2, (h.y0 + h.y1) / 2, Z + (h.z0 + h.z1) / 2); g.add(m); }
    g.updateMatrixWorld();
    const c = Math.abs(Math.cos(rotY)) > .5; solid(fx, fz, c ? Wd : D + .2, c ? D + .2 : Wd);
    return { g, balconies, course, front: Z, bal: (u, f) => balconies.find(b => b.u === u && b.f === f) };
  }); }

  // ---------- a shop-house of the row: a shop you can see into, its counter across the mouth, flats above. Its back on z 0, its front on z 3.2 ----------
  const shutterM = (() => { const t = W.stripeTex('#b4bcc4', '#8f99a3', 14); t.center.set(.5, .5); t.rotation = Math.PI / 2; return new THREE.MeshLambertMaterial({ map: t }); })();
  function shopHouse(T, seed) { return W.occluder(() => {
    const { x, w, floors, wall } = T, D = SHOP.depth, Z = D / 2, trim = '#fbf4e6', g = new THREE.Group(); g.position.set(x, 0, Z); W.scene.add(g);
    const tint = { wall, frame: trim, shut: T.shut, rail: '#3f5f58', dado: T.dado, stain: dark(THREE, wall, .86), band: T.bg, curtain: T.curtain ?? '#d9803f', ...T.goods }, o = { parent: g, tint }, b = at(g), n = Math.max(1, Math.round(w / BAY)), k = w / n / BAY, bw = w / n;
    body(g, w, D, floors, LOGGIA, wall, trim, SHOP.room); place(W, 'shop_ground', 0, BASE, Z, { ...o, sx: w / BAY });
    board(g, T.sign, T.bg, T.fg ?? '#fff6ea', w - .16, .43, 0, BASE + 2.06, Z + .108, T.sign.length > 14 ? 40 : 50);
    for (let i = 0; i < n; i++) { const X = -w / 2 + bw * (i + .5); place(W, 'parapet', X, floorY(floors), Z, { ...o, sx: k }); for (let f = 1; f < floors; f++) bay(g, { ...roll(seed, x + i, f), ...T.hand?.[`${i},${f}`] }, X, floorY(f), Z, k, f, tint); }
    rear(g, w, -Z, D, floors, seed + x * 10 | 0, { door: T.back ?? 0, sides: T.sides ?? [], trim });
    // the room: what is on its back wall, the counter (a shop you walk into leaves a way in beside it)
    const back = Z - SHOP.room, cz = Z - .22;
    for (const [q, s = 1] of T.shelves ?? []) place(W, 'shop_shelves', q, BASE, back, { ...o, sx: s });
    if (T.mirror) { b(1.5, .06, .1, trim, -.35, BASE + .78, back + .06, false); b(1.5, .06, .06, trim, -.35, BASE + 1.5, back + .04, false); pane(g, 1.44, .66, '#bcd8dc', -.35, BASE + 1.17, back + .02); for (const [i, c] of ['#e0574f', '#3f6fa8', '#f2c14e'].entries()) b(.09, .16, .07, c, -.9 + i * .16, BASE + .84, back + .08, false);
      for (const q of [-.75, .05]) { b(.44, .1, .44, '#c8403a', q, BASE + .42, back + .62); b(.44, .5, .09, '#c8403a', q, BASE + .5, back + .85); b(.1, .42, .1, '#9aa3ad', q, BASE, back + .62); } }
    const c0 = -w / 2 + .1 + (T.enter ? 1 : 0), cw = w / 2 - .1 - c0; place(W, 'shop_counter', c0 + cw / 2, BASE, cz, { ...o, sx: cw / 2.4 });
    if (T.enter) b(.8, .02, .5, '#a85a48', -w / 2 + .6, BASE, Z - .3, false); // the mat at the way in
    if (T.billboard) { for (const s of [-1, 1]) b(.08, 1.2, .08, '#8f8794', s * (w / 2 - .4), floorY(floors) + .35, .4, false); board(g, T.billboard, '#f2c14e', '#2b2730', w - .3, 1, 0, floorY(floors) + 1.35, .45, 64); }
    if (T.tank) place(W, 'water_tank', T.tank[0], floorY(floors), -.5, { parent: g, tint: { tank: T.tank[1] } });
    const shutter = W.keep(new THREE.Mesh(new THREE.BoxGeometry(w - .2, 1.78, .03), shutterM)); shutter.position.set(0, BASE + .89, Z + .02); shutter.visible = false; g.add(shutter); // pulled down at night
    solid(x, (D - SHOP.room) / 2, w, D - SHOP.room);
    return { shutter, door: new THREE.Vector3(T.enter ? x - w / 2 + .75 : x, 0, D + .55), close() { for (const s of [-1, 1]) solid(x + s * (w / 2 - .05), D - SHOP.room / 2, .1, SHOP.room); }, mouth: () => solid(x, D - .2, w, .4) }; // where you stand to go in · the room's side walls · the counter
  }); }
  return { flats, shopHouse };
}
