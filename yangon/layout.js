// yangon/layout.js — T27 P0: where everything in the ward is. Data only. Move a district by changing its `at`; its buildings, landmarks, people, mission marks and
// map area go with it, and the roads, the island and the camera's bounds follow.
//
// The sheet: the ward is drawn on one sheet of paper, metres, x east, z south (docs/MAP.md). Every number below and in set.js's builders is where a thing stands
// ON THE SHEET. A district lies with its middle at `sheet` there and is put down in the world with that middle at `at`; while the two are the same the world is the sheet.
// So a place is always district + offset: P('market', 4.0, 23.1).
// T27 R: the ward at ×2.4 (x −48…62, z −56…64). The core and the main street lie where they were drawn; the south town is put down 27 m further south; round them six districts
// that Part D built on (plots.js). The sheet was drawn for the small ward, so the new boxes lie over the south town's there (over: true: a script that asks whose box a place on the sheet is in must skip them).
const LANE_W = 3.0, LANE_E = 2.4;                          // T12 (issue #41 §2): ① back lane + side lane (were 2.0) · the east lane (was 1.6)
const BACK_Z1 = -1.4, SIDE_X1 = -2.6, EAST_X0 = 9.0;       // the lot side of the three lanes: fixed; the outer rows stand off from it
const OZ = BACK_Z1 - LANE_W - -3.4, OX = SIDE_X1 - LANE_W - -4.6, EX = EAST_X0 + LANE_E - 10.6; // how far T12 moved each outer row: north −1.0 · west −1.0 · east +.8
const WEST = -10 + OX, NORTH = -10 + OZ, EAST_LANE = EAST_X0 + LANE_E, EAST = 34; // the edges of the ward as it was drawn (−11, −11, 34): the core's and the south town's outer edges
const W0 = -48, N0 = -56, E1 = 62, S1 = 64, SOUTHWARD = 27;                      // the whole ward's edges · how far the south town moved from where it was drawn

// box: the ground it takes on the sheet (the island is all of them together) · sheet: its middle there · at: where that middle goes
export const DISTRICTS = {
  home:      { box: [WEST, NORTH, EAST_LANE, 5.8], sheet: [2.6, 1.9],   at: [2.6, 1.9] },     // ① the lanes, the flats, the home, the lot (its middle: the pandal)
  yards:     { box: [EAST_LANE, NORTH, EAST, 0],     sheet: [22.7, -5.4], at: [22.7, -5.4] },   // the compounds, the chinlone court, the condo, the lane behind the shops
  shops:     { box: [10.6, 0, EAST, 5.8],          sheet: [22.3, 2.9],  at: [22.3, 2.9] },    // ② the shop row and its apron
  street:    { box: [W0, 5.8, E1, 13.0],           sheet: [7, 9.4],     at: [7, 9.4] },       // ② the main street, its pavements, the bus stop: the whole ward from west to east
  cross:     { box: [11.8, 13.0, 14.2, S1],        sheet: [13.0, 38.5], at: [13.0, 38.5] },   // the market street, south from the main street to the ward's edge
  market:    { box: [WEST, 13.0, 11.8, 30.1],      sheet: [.9, 21.1],   at: [.9, 21.1 + SOUTHWARD] },     // ③ the two lanes, the sheds, the back lane
  monastery: { box: [14.2, 13.0, EAST, 29.3],       sheet: [20.3, 19.4], at: [20.3, 19.4 + SOUTHWARD] },   // ④ its yard, the compound and the flats east of it, the trishaw stand
  tea:       { box: [WEST, 30.1, 11.8, 37],        sheet: [6.1, 33.0],  at: [6.1, 33.0 + SOUTHWARD] },    // the big tea shop, its kitchen yard, the market's loading yard
  school:    { box: [14.2, 29.3, EAST, 37],         sheet: [20.3, 33.2], at: [20.3, 33.2 + SOUTHWARD] },   // the ward school, Htoo Htoo's house behind it
  // T27 R, D: the new ground
  north:     { box: [WEST, N0, EAST, NORTH],       sheet: [11.5, -33.5], at: [11.5, -33.5], over: true },
  west:      { box: [W0, N0, WEST, 5.8],           sheet: [-29.5, -25.1], at: [-29.5, -25.1], over: true },
  east:      { box: [EAST, N0, E1, 5.8],           sheet: [48, -25.1],  at: [48, -25.1],  over: true },
  band:      { box: [W0, 13.0, E1, 13.0 + SOUTHWARD], sheet: [7, 26.5], at: [7, 26.5],    over: true }, // between the main street and the south town; the market street crosses it
  southwest: { box: [W0, 40, WEST, S1],            sheet: [-29.5, 52],  at: [-29.5, 52],  over: true },
  southeast: { box: [EAST, 40, E1, S1],            sheet: [48, 52],     at: [48, 52],     over: true },
};
/* ?debug&shift=market:10,school:-6 (metres along z; or x/z: market:3/10): the same as changing `at`, for docs/map/move.cjs */
const Q = new URLSearchParams(globalThis.location?.search ?? '');
if (Q.has('debug')) for (const s of (Q.get('shift') ?? '').split(',').filter(Boolean)) { const [k, v] = s.split(':'), m = v.split('/').map(Number), D = DISTRICTS[k]; if (!D) throw new Error('?shift: no district ' + k); D.at = [D.at[0] + (m.length > 1 ? m[0] : 0), D.at[1] + m.at(-1)]; }

// ---------- sheet → world ----------
export const shiftOf = d => { const D = DISTRICTS[d]; return D ? { x: D.at[0] - D.sheet[0], z: D.at[1] - D.sheet[1] } : { x: 0, z: 0 }; };
const S = Object.fromEntries(Object.keys(DISTRICTS).map(k => [k, shiftOf(k)]));
const X = (d, x) => x + S[d].x, Z = (d, z) => z + S[d].z;
export const P = (d, x, z) => [X(d, x), Z(d, z)];               // a point [x, z] of the world
const PP = (dx, x, dz, z) => [X(dx, x), Z(dz, z)];              // where two meet: x from one district, z from the other (a lane's mouth on the street)
const all = (d, o) => Object.fromEntries(Object.entries(o).map(([k, [x, z, ...r]]) => [k, [...P(d, x, z), ...r]])); // { name: [x, z, …] } of one district
const way = (d, ...l) => l.map(([x, z]) => P(d, x, z));
const rect = (d, x0, x1, z0, z1) => ({ x0: X(d, x0), x1: X(d, x1), z0: Z(d, z0), z1: Z(d, z1) });

// ---------- the island and what the camera may centre on ----------
const boxes = Object.entries(DISTRICTS).map(([k, { box: [x0, z0, x1, z1] }]) => rect(k, x0, x1, z0, z1));
export const BOUNDS = { x0: Math.min(...boxes.map(b => b.x0)), x1: Math.max(...boxes.map(b => b.x1)), z0: Math.min(...boxes.map(b => b.z0)), z1: Math.max(...boxes.map(b => b.z1)) };
export const CAM_BOUNDS = { ...BOUNDS }; // the camera may centre on you anywhere. (It was held 7 m in from the west, 3 east, 6 north, 1.5 south: for the fixed view that looked over the island's rim from the south-east, and so that no house of the town outside came before the lens. The view turns now, so an uneven margin only pushed you out of the picture; the houses outside stand back instead, sky.js)

// ---------- lanes and roads ----------
export const LANES = {
  back: rect('home', SIDE_X1 - LANE_W, EAST_LANE, BACK_Z1 - LANE_W, BACK_Z1),                                  // the home lane: x −5.6…11.4, z −4.4…−1.4
  side: { ...rect('home', SIDE_X1 - LANE_W, SIDE_X1, BACK_Z1 - LANE_W, 0), z1: Z('street', 5.8) },             // out to the street: x −5.6…−2.6
  east: rect('home', EAST_X0, EAST_LANE, -10.6, BACK_Z1),                                                     // past ④'s compound: x 9.0…11.4
};
// ② the main street: two lanes each way (drive on the right), a row of white blocks down the middle, broken only where it meets the side lane and the market
// street — the zebra crossings are there. west / east: lane centres (westbound kerb/inner, eastbound inner/kerb) · lines: between them · walk: its pavements' outer edges
const sz = z => Z('street', z);
export const ROAD = { z0: sz(6.6), z1: sz(12.2), mid: sz(9.4), west: [7.25, 8.55].map(sz), east: [10.25, 11.55].map(sz), lines: [7.9, 10.9].map(sz), walk: [5.8, 13.0].map(sz) };
export const CROSSINGS = [X('street', -22), X('home', -3.4), X('cross', 13.0), X('street', 40)]; // west to east (T27 R: the outer two are where Part D brings two new streets down; the median is solid between crossings)
export const MARKET_ST = { x0: X('cross', 11.8), x1: X('cross', 14.2), mid: X('cross', 13), z0: ROAD.walk[1], dash: sz(13.6) }; // the market street, on past the market to the tea shop and the school
const { x0: BX0, x1: BX1, z0: BZ0, z1: BZ1 } = BOUNDS, M0 = MARKET_ST.x0, SOUTH = ROAD.walk[1];

// T27 D1: the ward's new streets. x and z are the world's (they run through several districts, which all lie where they were drawn); what they join in the south town is taken from there
const WS = [X('west', -24), X('west', -20)], ES = [X('east', 38), X('east', 42)], STL = [X('north', 8.4), X('north', 12)], NZ = z => Z('north', z), WZ = z => Z('west', z), POCKET = Z('southwest', 61.5); // W-street, E-street, station lane; the first two end in a pocket short of the ward's edge
const pavement = (z0, z1) => [[BX0, WS[0]], WS, [WS[1], ES[0]], ES, [ES[1], BX1]].map(([x0, x1], i) => ({ x0, x1, z0, z1, h: i % 2 ? .09 : .14, c: 'walk' })); // the kerb is dropped where W- and E-street cross
const lane = (x0, x1, z0, z1, c = '#cdc2b6', h = .05) => ({ x0, x1, z0, z1, h, c }), WORN = '#c9a67c', earth = (x0, x1, z0, z1) => lane(x0, x1, z0, z1, WORN, .02);
export const STREETS = [
  lane(...WS, NZ(-48), ROAD.walk[0]), lane(...WS, SOUTH, POCKET), lane(...ES, NZ(-48), ROAD.walk[0]), lane(...ES, SOUTH, POCKET),   // W-street, E-street
  lane(WS[0], ES[1], NZ(-15.5), NZ(-11.5)), lane(LANES.east.x0, LANES.east.x1, NZ(-11.5), LANES.east.z0),                            // N-street, and its stub down to the east lane
  lane(WS[0], ES[1], NZ(-48), NZ(-45)), lane(...STL, NZ(-45), NZ(-15.5)),                                                            // the rail lane · station lane
  lane(WS[0], ES[1], Z('band', 36.5), Z('band', 40)),                                                                                // F-street, the market's front
  lane(X('yards', EAST), ES[0], Z('yards', -2.2), Z('yards', -.4)),                                                                  // the lane behind the shops, on to E-street
  lane(WS[1], X('market', -9.6), Z('market', 16.0), Z('market', 17.8), '#bdb2a6'), lane(WS[1], X('market', -9.6), Z('market', 28.95), Z('market', 30.1)), // the market's lane 1 and its back lane, on to W-street
  lane(X('monastery', 23), ES[0], Z('monastery', 27.7), Z('monastery', 29.2)),                                                       // north of the school, from the trishaw stand to E-street
  earth(X('west', -44), WS[0], WZ(-31.5), WZ(-28.5)), earth(X('west', -44), X('west', -41), WZ(-28.5), WZ(1.5)), earth(X('west', -41), WS[0], WZ(-1.5), WZ(1.5)), // the west loop
  earth(WS[1], STL[0], NZ(-31), NZ(-29.5)),                                                                                          // the mango path through the back gardens
  earth(X('yards', 19), X('yards', 21), NZ(-11.5), Z('yards', -8.2)),                                                                // the kids' way through from N-street to the chinlone court
  earth(M0 - 2, M0, SOUTH, Z('band', 36.5)), earth(MARKET_ST.x1, MARKET_ST.x1 + 2, SOUTH, Z('band', 36.5)),                          // earth either side of the market street in the band
  // T27 D2: floors you can stand on. The halt's platform, three steps up from the rail lane · the stupa's white platform · the aprons before the shop corners east (bare: only a height, the thing on it is drawn elsewhere)
  lane(X('north', 13), X('north', 27), NZ(-50.4), NZ(-48.6), '#cfc8bc', .4), lane(X('north', 13), X('north', 27), NZ(-48.6), NZ(-48.3), '#bfb6a8', .28), lane(X('north', 13), X('north', 27), NZ(-48.3), NZ(-48), '#b3a99c', .16),
  lane(X('band', 16.4), X('band', 36), Z('band', 15.6), Z('band', 34.6), '#f3ecdc', .12),
  lane(ES[1] + .9, X('east', 58), Z('east', 2.6), ROAD.walk[0], '#cfc4b4', .1), lane(ES[1] + .9, X('band', 58), Z('band', 14.2), Z('band', 17.6), '#cfc4b4', .06), // (T32: they begin behind the drain along E-street)
  ...[0, 1, 2, 3, 4].map(i => ({ ...rect('band', 44 + 4 * i - .5, 44 + 4 * i + .5, 13.0, 14.2), h: .2, bare: true })),                // over the drain, a slab at a time
];

// walk heights: asphalt .045, raised sidewalks .14, concrete lanes .05, everything else .01 (first match wins) · c: a PAL name or a colour
export const RECTS = [
  { x0: BX0, x1: BX1, z0: ROAD.z0, z1: ROAD.z1, h: .045, c: 'road' },          // ② main street: two lanes each way, a line of white blocks down the middle
  ...pavement(ROAD.walk[0], ROAD.z0),                                          // its north sidewalk
  { x0: X('shops', 10.6), x1: X('shops', EAST), z0: Z('shops', 3.2), z1: ROAD.walk[0], h: .14, c: 'walk' }, // the shop fronts' apron (T37: the fronts stand on z 3.2, they were on 4.4)
  { ...rect('shops', 11, 33.6, 1.6, 3.2), h: .14, c: 'walk' }, // the floor of the shops' rooms
  { ...rect('street', -12.05, -9.15, 5.3, 5.8), h: .14, c: 'walk' },           // T37: the bus shelter's own slab, on the verge behind the pavement
  ...pavement(ROAD.z1, SOUTH),                                                 // south sidewalk
  { x0: M0, x1: MARKET_ST.x1, z0: MARKET_ST.z0, z1: BZ1, h: .045, c: 'road' }, // market street, on past the market to the tea shop and the school (cross street)
  { ...LANES.back, h: .05, c: '#cdc2b6' },                                     // ① back lane along the flats (the home lane)
  { ...LANES.side, h: .05, c: '#cdc2b6' },                                     // ① side lane out to the street
  { ...LANES.east, h: .05, c: '#cdc2b6' },                                     // east lane past the compounds
  { x0: LANES.east.x1, x1: X('yards', EAST), z0: Z('yards', -2.2), z1: Z('yards', -.4), h: .05, c: '#cdc2b6' },    // back lane behind the shops
  { x0: X('market', -9.6), x1: M0, z0: Z('market', 16.0), z1: Z('market', 17.8), h: .05, c: '#bdb2a6' },   // ③ market lane 1
  { ...rect('tea', 9.8, 0, 30.2, 35.8), x1: M0, h: .08, c: '#d9cdb8' },        // the tea shop's tiled terrace along the market street
  { x0: X('market', -9.6), x1: M0, z0: Z('market', 28.95), z1: Z('market', 30.1), h: .05, c: '#cdc2b6' },  // the back lane behind the market, out to the market street
  { x0: X('market', -9.6), x1: M0, z0: Z('market', 22.6), z1: Z('market', 24.4), h: .05, c: '#bdb2a6' },   // ③ market lane 2
  { ...rect('market', -9.5, 9.9, 18.8, 21.8), h: .06, c: '#cfc8bc' },          // ③ concrete floor of market shed 1 (walk in)
  { ...rect('market', -9.5, 9.9, 25.6, 28.8), h: .06, c: '#cfc8bc' },          // ③ …and shed 2
  ...STREETS,
];
const FAR = 150; // how far they go on: past where the fog has taken everything (115 m from the lens)
export const SURROUND = [ // the main street and the market street carry on past the ward (sky.js)
  ...[[ROAD.z0, ROAD.z1, 'road'], [ROAD.walk[0], ROAD.z0, 'walk'], [ROAD.z1, SOUTH, 'walk']].flatMap(([z0, z1, c]) => [{ x0: BX0 - FAR, x1: BX0, z0, z1, c }, { x0: BX1, x1: BX1 + FAR, z0, z1, c }]),
  { x0: M0, x1: MARKET_ST.x1, z0: BZ1, z1: BZ1 + FAR, c: 'road' },
  ...[[-1.1, -.55, '#c9beb6'], [-.55, -.45, '#a8a0a4'], [-.45, .45, '#b8aaa0'], [.45, .55, '#a8a0a4'], [.55, 1.1, '#c9beb6']].flatMap(([a, b, c]) => [[BX0 - FAR, BX0], [BX1, BX1 + FAR]].map(([x0, x1]) => ({ x0, x1, z0: Z('north', -52) + a, z1: Z('north', -52) + b, c })))]; // T27 D2: and the railway: ballast and two rails
// T23a: no circled numbers in the names or on the minimap: ① is the creator's whole-map quarter, ②–④ are future quarters, so sub-area numbers would confuse
// T27 R: a name keeps to its own district; the ground nobody has built on has none (no toast; plain ground on the minimap)
const area = (id, name, c, r) => ({ id, short: '', name, ...r, c }), MARKET_NAME = 'ဈေး', KYAUNG_NAME = 'ဘုန်းကြီးကျောင်း';
export const AREAS = [ // for the minimap and the "you are here" toast (first match wins)
  area(8, 'ရွှေလမင်း လက်ဖက်ရည်ဆိုင်', '#f4b8b0', { ...rect('tea', 2.4, 0, 29.6, 37), x1: M0 }),
  area(7, 'ရပ်ကွက် မူလတန်းကျောင်း', '#cfe6c4', rect('school', 14.6, 26, 29.6, 37)),
  area(1, 'အိမ်နဲ့ လမ်းကြား', '#f4c9a8', { ...rect('home', WEST, EAST_LANE, NORTH, 0), z1: ROAD.walk[0] }),
  area(2, 'ရပ်ကွက်လမ်းမ', '#c9b6d6', { x0: BX0, x1: BX1, z0: ROAD.walk[0], z1: SOUTH }),
  area(2, 'ရပ်ကွက်လမ်းမ', '#e9c8d8', { ...rect('shops', 10.6, EAST, 0, 0), z1: ROAD.walk[0] }),
  area(6, 'ခြံဝင်းတွေ · ခြင်းလုံးကွင်း', '#d8d0a0', rect('yards', EAST_LANE, EAST, NORTH, 0)),
  area(3, MARKET_NAME, '#f2d39a', { ...rect('market', WEST, 0, 13.0, 30.1), x1: M0 }),
  area(3, MARKET_NAME, '#f2d39a', rect('tea', WEST, 2.4, 30.1, 37)),                        // the yard behind the tea shop's kitchen, where the market unloads
  area(4, KYAUNG_NAME, '#f6e7b8', { ...rect('monastery', 0, EAST, 13.0, 29.3), x0: MARKET_ST.x1 }),
  area(4, KYAUNG_NAME, '#f6e7b8', { ...rect('school', 0, EAST, 29.3, 37), x0: MARKET_ST.x1 }), // Htoo Htoo's house, behind the school
  area(3, 'ဈေးလမ်း', '#b8a8c8', { x0: M0, x1: MARKET_ST.x1, z0: MARKET_ST.z0, z1: BZ1 }),
];
// T27 D5, what else the maps draw: every street (the asphalt last), and the new places as plain patches of colour, without a name
export const MAP = {
  streets: [...RECTS.filter(r => !r.bare && r.h <= .05 && ['#cdc2b6', '#bdb2a6', WORN].includes(r.c)).map(r => ({ ...r, c: r.c === WORN ? '#c9a67c' : '#ddd3c8' })), { x0: BX0, x1: BX1, z0: ROAD.z0, z1: ROAD.z1, c: '#7d7085' }, { x0: M0, x1: MARKET_ST.x1, z0: MARKET_ST.z0, z1: BZ1, c: '#7d7085' }],
  patches: [{ ...rect('band', -18, 10, 16, 34), c: '#cf8f5a' }, { ...rect('band', 16.4, 36, 15.6, 34.6), c: '#fbf4e6' }, { ...rect('band', 19.6, 25.2, 22.2, 27.8), c: '#e2b45a' }, // the football ground · the stupa's platform, the stupa
    { x0: BX0, x1: BX1, z0: Z('north', -53), z1: Z('north', -51), c: '#8f8794' }, { ...rect('north', 13, 27, -50.4, -47.6), c: '#e9845f' }, { ...rect('west', -41, -33.6, -28.5, -21.6), c: '#cf8f5a' }, { ...rect('west', -40.2, -35, -28.2, -23), c: '#4f8f5a' }], // the railway, the halt's platform · the banyan on its square
};
export const MARKET = { x0: X('market', WEST), x1: M0, z0: Z('market', 13.0), z1: Z('tea', 37) }; // in here you are in the market (the roofs fade, the sound); the tea shop's side too, as always

// ---------- T32: the ward's drains (docs/plans/T32-drains.md; drains.js builds them and runs the water) ----------
// The ground falls to the south-east: every line ends in E-street's trunk, the trunk in the pond of the south-east pocket; the big road's water comes in along `east`.
// way: from where the water comes to where it goes (straight, along x or z; that order is the direction of the flow and nothing else is) · w: its width · to: the line it runs into
// open unless `cross` says otherwise: [from, to (along the line, the smaller first), what, why]
//   slab / grate / plank: a flush cover, no higher than .06 · lid: the cover where two lines meet · road: under a street, a lane or a house: nothing is drawn, the channel ends at a headwall and begins again
//   old: T27's drain_slab stands there (plots.js), only the water is drawn · run: how fast it goes on day 1 (m/s)
const DX = 42.4, DZ = 13.6; // the trunk's middle line · the main street's drain
export const DRAINS = {
  level: .05, flood: .12, pond: [57.4, 58.5], pipe: 56.55, // the water over the ground, on day 1 and when the pandals' water comes · where it ends, and the pipe's mouth before it
  lines: {
    trunk: { way: [[DX, -45], [DX, 58.4]], to: 'pocket', run: .7, cross: [
      [-36.8, -35.6, 'slab', 'the path to the beds'], [-33.45, -32.25, 'slab', 'a door of brick line H'], [-29.45, -28.25, 'slab', 'a door of H'], [-25.45, -23.3, 'slab', 'a door of H, grandma on her step'], [-21.45, -20.25, 'slab', 'a door of H'],
      [-17, -9.7, 'slab', 'station 3, its pipe, N-street, the path to the beds'], [-8.85, -7.65, 'slab', 'a door of brick line I'], [-4.85, -3.65, 'slab', 'a door of I'], [3.4, 4.8, 'slab', 'the shop corners’ apron'],
      [5.8, 6.6, 'grate', 'the north pavement'], [6.6, 12.2, 'road', 'the main street'], [12.2, 13.1, 'grate', 'the south pavement'], [13.1, 14.1, 'lid', 'the main street’s two drains come in'], [15.2, 16.4, 'slab', 'the shop corners’ apron'], [17.8, 22.4, 'road', 'under the end house of brick line K'],
      [25.55, 26.75, 'slab', 'a door of brick line L'], [29.6, 30.7, 'plank', 'a door of L'], [33.55, 34.75, 'slab', 'a door of L'], [39.9, 40.9, 'lid', 'F-street’s drain comes in'], [45.3, 46.3, 'slab', 'the orchard’s fence'], [54.9, 55.9, 'lid', 'the market street’s covered drain comes in'], [57.9, 58.4, 'lid', 'the turn to the pond']] },
    pocket: { way: [[DX, 58.4], [55.75, 58.4]], to: null, run: .7, cross: [[42.4, 42.9, 'lid', 'the turn'], [42.9, 54, 'old', '']] },
    east: { way: [[62, DZ], [DX, DZ]], to: 'trunk', run: .5, cross: [[42.9, 62, 'old', ''], [42.4, 42.9, 'lid', 'the turn']] },
    main: { way: [[-48, DZ], [DX, DZ]], to: 'trunk', run: .5, cross: [
      [-36.6, -35.4, 'slab', 'to the court'], [-24.9, -23.9, 'lid', 'W-street’s drain comes in'], [-23.9, -20.1, 'road', 'W-street'], [-20.1, -19.1, 'lid', 'W-street’s drain goes on'], [-14.5, -13.3, 'slab', 'to the football ground'], [-4.6, -2.2, 'grate', 'the zebra'], [3.4, 4.6, 'slab', 'to the football ground'],
      [9.8, 11.8, 'grate', 'the market street’s verge'], [11.8, 14.2, 'road', 'the market street'], [14.2, 16.2, 'grate', 'its other verge'], [22.5, 25, 'slab', 'the men who stand and talk'], [30.4, 31.6, 'slab', 'behind the stupa’s wall'], [38, 41.9, 'road', 'E-street'], [41.9, 42.4, 'lid', 'the trunk']] },
    north: { way: [[-20, -15.75], [DX, -15.75]], w: .5, to: 'trunk', run: .5, cross: [
      [-20, -15.9, 'slab', 'station 1 and its puddle'], [-10.85, -8.65, 'slab', 'a gate'], [-3.15, -.95, 'slab', 'a gate'], [4.55, 6.75, 'slab', 'a gate'], [8.3, 12.1, 'road', 'the station lane'], [18.9, 21.1, 'slab', 'the kids’ way'], [28.3, 29.9, 'slab', 'a door of brick line A'], [32.3, 35.2, 'slab', 'a door of A, the bicycles'], [38, 42.4, 'road', 'E-street']] },
    band: { way: [[15.25, DZ], [15.25, 40.4]], w: .5, to: 'front', run: .5, cross: [[13.6, 14.2, 'road', 'under the main street’s grate'], [14.2, 36.5, 'slab', 'people walk this verge from end to end'], [36.5, 39.9, 'road', 'F-street'], [39.9, 40.4, 'lid', 'F-street’s drain']] },
    west: { way: [[-24.4, -45], [-24.4, DZ]], to: 'main', run: .5, cross: [[-31.5, -28.5, 'road', 'the west loop'], [-25.2, -23, 'slab', 'a gate'], [-1.5, 1.5, 'road', 'the west loop'], [5.8, 6.6, 'grate', 'the north pavement'], [6.6, 12.2, 'road', 'the main street'], [12.2, 13.1, 'grate', 'the south pavement'], [13.1, 13.6, 'lid', 'the main street’s drain']] },
    west2: { way: [[-19.6, DZ], [-19.6, 40.4]], to: 'front', run: .5, cross: [[13.6, 14.1, 'lid', 'the main street’s drain'], [21.4, 22.6, 'slab', 'to the football ground'], [30.4, 31.6, 'slab', 'to the football ground'], [36.5, 39.9, 'road', 'F-street'], [39.9, 40.4, 'lid', 'the turn']] },
    front: { way: [[-19.6, 40.4], [DX, 40.4]], to: 'trunk', run: .5, cross: [[-19.6, -19.1, 'lid', 'the turn'], [-11, 11.8, 'slab', 'the market’s front: trishaws, a stall, the sheds’ mouths'], [11.8, 14.2, 'road', 'the market street'], [14.75, 15.75, 'lid', 'the market street’s covered drain comes in'], [22.4, 23.6, 'slab', 'to the trishaw stand'], [38, 41.9, 'road', 'E-street'], [41.9, 42.4, 'lid', 'the trunk']] },
    market: { way: [[14.5, 41], [14.5, 55.4]], w: .4, to: 'back', run: .5, cross: [[41, 43, 'slab', 'the way to the monastery’s gate'], [43.9, 55.4, 'slab', 'the way to the monastery’s gate']] }, // one slab is gone, across from the market's first lane
    back: { way: [[14.5, 55.4], [DX, 55.4]], w: .4, to: 'trunk', run: .5, cross: [[14.5, 42.4, 'road', 'the lane north of the school']] },
  },
  PIPES: [-30.3, -22.3, -5.7, 28.7, 32.7, 36.7],                                                     // the houses' waste pipes over the trunk (z): brick lines H, I, L
  SLUDGE: [[43.3, -40.9, .4], [28.9, 14.5, 1.9]], SLIPPERS: [[42.55, 35.9, .7], [6.2, 13.5, 2.1]],   // dug out and left to dry · in the water: [x, z, ry]
};
MAP.drains = Object.values(DRAINS.lines).flatMap(({ way: [[a, b], [c, d]], w = .8, cross }) => { const along = a !== c, lo = Math.min(along ? a : b, along ? c : d), hi = Math.max(along ? a : b, along ? c : d); let p = lo; const out = [];
  for (const [f, t] of [...cross.filter(q => q[2] === 'road').sort((p, q) => p[0] - q[0]), [hi, hi]]) { if (f - p > .5) out.push(along ? { x0: p, x1: f, z0: b - w / 2, z1: b + w / 2, c: '#5fa3b3' } : { x0: a - w / 2, x1: a + w / 2, z0: p, z1: f, c: '#5fa3b3' }); p = t; } return out; }); // a thin blue line on the maps

// ---------- what stands between the districts: puddles, trees, poles, wires, paper flags ([x, z, y] where a height is needed) ----------
export const PUDDLES = [[...P('home', -3.6, -2.2), .45], [...P('home', 6.2, -2.6), .5], [...P('home', -3.4, 3.2), .4], [...P('market', 4, 18.0), .5], [...P('market', -5, 21.9), .45], [...P('home', 9.8, -6), .4], [...P('street', 20, 11.4), .5]]; // …, radius
const tree = (d, x, z, size) => [...P(d, x, z), size, (x * 7 + z * 3) % 6.28];                      // …, size, turned (by its place on the sheet: a moved tree keeps its look)
export const TREES = { home: [tree('home', 2.2, -4.4 + OZ, .8), tree('home', 9.8, -2.4, .95)],
  ward: [tree('street', -6.5, 12.65, .8), tree('street', 5.6, 12.65, .75), tree('street', 17.5, 12.65, .8), tree('street', 29.5, 12.65, .8), tree('home', 10.2, 1.4, .8), tree('market', -9.4, 14.6, .8), tree('monastery', 21.9, 25.7, .8)],
  road: [[-17, .75], [-30, .8], [-43.5, .8], [45.3, .8], [55.3, .75]].map(([x, k]) => tree('street', x, 12.65, k)) }; // T27 R: the main street's new ends, one every 12 m or so as before, between the poles
export const WIRES = { poles: way('home', [-5.0 + OX, -3.85 + OZ], [1.6, -3.85 + OZ], [7.1, -3.85 + OZ], [-5.0 + OX, 1.4], [-5.0 + OX, 5.4]),
  drops: [[0, [-2.3, -5.06 + OZ, 4.28], .3], [2, [4.2, -4.75 + OZ, 2.9], .3], [2, [6.6, -4.75 + OZ, 2.9], .2], [3, [-5.76 + OX, -1.2, 4.28], .3], [2, [7.6, 1.4, 3.1], .6]].map(([i, [x, z, y], d]) => [i, [...P('home', x, z), y], d]), // from pole i into the flats and the home, how much it sags (T37: one to a block of flats, at the stair)
  north: [-8, -1, 6, 11, 16, 21, 26, 31].map(x => P('street', x, 6.3)), south: [-8, -1, 6, 11, 16, 21, 26, 31].map(x => P('street', x + .4, 12.7)),
  road: [[-15, -20, -27, -34, -41], [36, 42.5, 47.5, 52.5, 57.5]].map(l => l.map(x => [P('street', x, 6.3), P('street', x + .4, 12.7)])) }; // T27 R: the poles on from the first and from the last of those, [north, south], about as far apart as at that end, and none in front of a crossing
export const BUNTING = { post: P('home', -1.1, -.5), lines: [[[...P('home', -5.75 + OX, 2.7), 3.4], [...P('home', -1.1, -.5), 3.1], .5], [[...P('market', 11.4, 15.4), 3.0], [...P('monastery', 14.6, 19.2), 2.8], .4] /* over the market street, from the market's sign to the monastery's gate (T27 R: it hung from the main street's corner, 33 m off now) */,
  [[...P('market', -8, 15.6), 2.4], [...P('market', 10, 15.6), 2.4], .3], [[...P('market', -8, 22.2), 2.4], [...P('market', 10, 22.2), 2.4], .3]] };
BUNTING.band = [16, 22, 28, 34].map(z => [[...P('band', 9.9, z), 3.1], [...P('band', 16.1, z), 3.1], .4]);                                                      // T27 D2: over the market street in the band, each on two bamboo posts on the verges
export const SHED2_IN = way('market', [-8.9, 29.5], [-8.9, 27.2], [-5.2, 27.2]); // the porters: round the back lane into shed 2's aisle

// ---------- the blocks set.js builds, in this order. in: the district it stands in · seed: where the town's dice stand when it starts (T27 P0: each block has dice of its own,
// started from the number the one long sequence had there, so today's town comes out and a block put in, taken out or changed leaves the others as they are) ----------
export const BLOCKS = {
  flatsA: { in: 'home', seed: 20270413 }, flatsB: { in: 'home', seed: 486642714 }, home: { in: 'home', seed: 2040159865 }, lot: { in: 'home', seed: 1857837121 },
  shops: { in: 'shops', seed: 672819325 }, yards: { in: 'yards', seed: 437304811 },
  market: { in: 'market', seed: 1195428659 }, sheds: { in: 'market', seed: 1357261598 }, stalls: { in: 'market', seed: 287038136 },
  monastery: { in: 'monastery', seed: 1963900643 }, palm: { in: 'market', seed: 71548848 }, east: { in: 'monastery', seed: 71548848 }, stand: { in: 'monastery', seed: 594129359 }, flats7: { in: 'monastery', seed: 1618724124 },
  tea: { in: 'tea', seed: 1864442335 }, school: { in: 'school', seed: 400159662 }, streets: { in: null, seed: 1698284164 }, stop: { in: 'street', seed: 851584777 },
  road: { in: null, seed: 20270417 }, // T27 R: the main street's new ends
  // T27 D2: the new plots (plots.js), one after the other behind everything that was there
  north: { in: 'north', seed: 101270 }, halt: { in: 'north', seed: 101271 }, west: { in: 'west', seed: 101272 }, strip: { in: 'west', seed: 101273 }, ball: { in: 'band', seed: 101274 }, rows: { in: 'band', seed: 101275 },
  stupa: { in: 'band', seed: 101276 }, front: { in: 'band', seed: 101277 }, eastend: { in: 'east', seed: 101278 }, fareast: { in: 'band', seed: 101279 }, southwest: { in: 'southwest', seed: 101280 }, southeast: { in: 'southeast', seed: 101281 },
  stations: { in: null, seed: 101283 }, // T27 D5: the kids' three water stations
  gardens: { in: null, seed: 101282 }, // T27 Db: the vegetable beds on the three stretches that were bare
};
// ---------- T37: the flats, bay by storey (flats.js puts them up from art/flats.glb) ----------
// units: how many bays, the open stair in the middle one (units >> 1) · floors: storeys with the ground one · hand: 'bay,storey' written by hand, { bay: 'door' | 'shutters', front: 'plain' | 'curly' | 'cage',
// put: [[a part, along the bay, up from its floor, out, its colours]] }; what is not here is diced from the block's own seed · course: the two bays whose hit boxes mission 1 wants (L.flatsA.course) · tanks on the roof: [x, colour]
const PIPE = ['downpipe', 1.26, 0, .03];
export const FLATS = {
  flatsA: { no: 32, units: 4, floors: 4, wall: '#f4dfae', shut: '#5fa8a0', dado: '#8fb5b0', tanks: [[-3.2, '#4f83c4']], course: [2, 3],
    hand: { // Auntie Sein's bay (3) on the fourth floor (storey 3), over a plain rail, nothing before her; the stair's bay (2) beside it. Her rope falls .55 east of the bay's middle: what hangs below her keeps clear of it
      '3,3': { bay: 'shutters', front: 'plain', put: [] }, '3,2': { bay: 'door', front: 'curly', put: [['awning_zinc', -.55], ['aircon', -.8, .12], PIPE] }, '3,1': { bay: 'shutters', front: 'curly', put: [['wash_pole', -.52], PIPE] }, '3,0': { put: [['downpipe', 1.26, .2, .03]] },
      '2,1': { put: [['rail_pots', 0]] }, '2,2': { put: [['dish', -.75, .76]] }, '2,3': {} } },
  flatsB: { no: 18, units: 4, floors: 4, wall: '#c4dfcf', shut: '#4f8f8a', dado: '#e6c78e', tanks: [[3.0, '#4f83c4']],
    hand: { '1,1': { bay: 'shutters', front: 'plain', put: [] } } }, // the rail Shwe Wa walks on (1-5): seen from the lane
  flats7: { no: 7, units: 2, floors: 3, wall: '#f1c9b8', shut: '#6f9a78', dado: '#b98f7a', tanks: [[-1.2, '#3a3446']],
    hand: { '0,1': { front: 'curly', put: [['rail_pots', -.3], PIPE] }, '0,0': { put: [['downpipe', 1.26, .2, .03]] }, '0,2': { bay: 'shutters', front: 'plain', put: [['dish', .8, .78], PIPE] } } },
};
// the shop row, west to east: [x its middle, w] on the sheet, the back on z 0, the front on z 3.2; the shop's room is 1.6 deep, its keeper stands in KEEPER (z), the counter closes its mouth
// goods: the colours of what is on the shelves (a, b, c) and in the counter · shelves: [along the room, how much wider] · enter: a way in beside the counter (rooms.js) · sides: which end walls are seen · back: the back door's column
export const SHOP = { depth: 3.2, room: 1.6 }, KEEPER = 2.3;
export const SHOPS = {
  grocer: { x: 13.6, w: 5.2, floors: 3, wall: '#f1b9b0', shut: '#5fa8a0', dado: '#8fb5b0', sign: 'ရွှေလမင်း ကုန်စုံဆိုင်', bg: '#c8553d', fg: '#ffe7a3', goods: { a: '#e0574f', b: '#f2c14e', c: '#6fa98a', counter: '#a8744a' }, shelves: [[-1.25], [.5]], sides: [-1, 1], tank: [-1.2, '#4f83c4'], hand: { '0,1': { front: 'curly', put: [['awning_zinc', .4]] }, '1,1': { bay: 'shutters', front: 'curly', put: [['wash_pole', -.4]] } } },
  barber: { x: 18.5, w: 2.8, floors: 3, wall: '#c4dfcf', shut: '#4f7fa8', dado: '#6f8fb5', sign: 'ဆံပင်ညှပ်ဆိုင်', bg: '#3f6fa8', goods: { counter: '#5f86b0', goods: '#e0574f' }, mirror: true, enter: true, sides: [-1], hand: { '0,1': { bay: 'shutters', front: 'plain', put: [['rail_pots', 0]] } } },
  clothes: { x: 21.9, w: 3.4, floors: 3, wall: '#edc47e', shut: '#7a5a8a', dado: '#c79be0', sign: 'ရွှေရည် အထည်ဆိုင်', bg: '#7a4a9a', goods: { a: '#ff7f6b', b: '#4fb3d9', c: '#8bd17c', counter: '#8a5a3a' }, shelves: [[-.1, 1.2]], enter: true, sides: [1], back: 1, tank: [.5, '#3a3446'], hand: { '0,1': { front: 'curly', put: [['aircon', .95, .12]] } } },
  phone: { x: 26.1, w: 3.0, floors: 4, wall: '#8fc4bf', shut: '#e2b45a', dado: '#f2d38a', sign: 'ဖုန်း · SIM ကတ် · ငွေဖြည့်', bg: '#f2c14e', fg: '#2b2730', goods: { a: '#3f6fa8', b: '#f2c14e', c: '#e0574f', counter: '#e9e6ea', goods: '#3f6fa8' }, shelves: [[-.05, 1.1]], sides: [-1], billboard: '4G ရပြီ!', hand: { '0,1': { bay: 'door', front: 'cage', put: [['dish', -.8, .78]] } } }, // 2016–17: 4G arrives, everyone's first smartphone
  pharmacy: { x: 29.1, w: 2.6, floors: 3, wall: '#f1c9b8', shut: '#6f9a78', dado: '#cfe3d2', sign: 'ဆေးဆိုင်', bg: '#3f7a5a', goods: { a: '#fbf4e6', b: '#8fc4a8', c: '#6fa9d0', counter: '#e6efe6', goods: '#6fa98a' }, shelves: [[0]], hand: { '0,1': { bay: 'shutters', front: 'curly', put: [['rail_pots', -.3]] } } },
  books: { x: 32.1, w: 3.0, floors: 4, wall: '#f4dfae', shut: '#a85a48', dado: '#d9b98f', sign: 'စာအုပ် · စာရေးကိရိယာ', bg: '#c8553d', goods: { a: '#c8553d', b: '#3f6fa8', c: '#e2b45a', counter: '#8a5a3a' }, shelves: [[-.05, 1.1]], sides: [1], tank: [0, '#4f83c4'], hand: { '0,1': { bay: 'door', front: 'plain', put: [['wash_pole', .4]] } } },
};
export const PEOPLE_SEED = 851584777; // …and where they stand when the town is up and the people come in

// ---------- landmarks: set.js's L (the ones that are made while building — the shops' doors, the seats, the flats' balconies — it adds itself) · [x, z, y = 0] on the sheet ----------
const MARKS = {
  home: { HOME: [5.6, -6.5 + OZ], BENCH: [5.7, -4.7], STAGE: [2.6, 1.9], SIGN: [-.6, .6], POTS: [8.0, -.6], // T12: the home one row further from the lot (the lane is 3 m now) · T5b: the bamboo bench by the door, east of it and out of the lane · the lot's middle (the pandal) · its board · the charity water-pot stand
    AMP: [-5.3 + OX, -1.55], ROOF: [-4.75 + OX, -1.55, 1.75], UNCLE: [-5.15 + OX, -.7], CAR: [-3.95 + OX, 4.3] }, // U Ba Tin's amplifier, the zinc over it, where he stands by his door (T12: moved west with flats B) · the old car against the side lane's west edge (1.7 m clear beside it)
  yards: { FIELD: [20, -5.4], FENCE4: [11.14 + EX, -3.4, 1.95], LAND4: [11.14 + EX + 1.36, -3.35] },     // the chinlone lot, a patch of beaten earth between two compound walls · the bowl goes over the pink compound's fence in 1-7 and lands in its yard
  shops: { BETEL: [16.7, 4.4] },
  street: { STOP: [-10.6, 5.65] },                                                                        // T37: west of U Ba Tin's lane, back on the verge (the pavement before it stays open); it stood before the lot, (2.6, 6.2)
  market: { FRONDS: [-6.6, 24.1], MOHINGA: [9.4, 15.8], LIGHTS: [4.0, 23.1] },                            // the frond + bamboo yard · the mohinga stall · the lights + electrics stall
  monastery: { GATE: [15.8, 18.8], MONASTERY: [21.2, 18.6 + 4.0 / 2 + 1.5], BELL: [17.2, 16.1], WELL: [17.0 + .9, 22.8], POND: [23.6 - 1.8, 23.1], STAND: [18.6, 27.0] },
  tea: { TEA: [10.4, 33.0], UNLOAD: [-6.4 - 1.6, 31.4] },                                                 // in off the terrace · where the porters take the baskets off the back of the pickup
  // T27 D2: the new plots' middles
  north: { SWINGS: [20, -20], WATER_POINT: [34, -42], GARDENS: [-6, -30.2], HALT: [17.4, -49.3], CROSSING: [8.2, -49.2] },
  west: { BANYAN: [-37.6, -25.6], MAYTHU_HOME: [-30, -9.6], MAYTHU_YARD: [-30, -4.6] },                   // May Thu's yard: 6 × 5 m open before her house (day 3's washing)
  band: { BALL: [-4, 25], COURT: [-36, 25], STUPA: [22.4, 25], HALL: [32.2, 25], STUPA_GATE: [16.6, 25] },
  southwest: { YARD: [-32, 52] }, southeast: { ORCHARD: [50, 52] },
  school: { SCHOOL_TREE: [20.6, 35.3], SCHOOL: [14.8 - .6, 34.6], DAD: [29.4 - .2, 31.8 + 3.2 / 2 + 1.2] }, // the one padauk in the ward that's out in flower · the gate · where Htoo Htoo's father sits on the porch step
};
export const TRACK = P('north', 0, -52)[1];                                                                // the railway's middle line, along the north edge from end to end
export const DRAWN = Object.assign({}, ...Object.values(MARKS));                                          // …on the sheet, for the builders in set.js
export const PLACES = Object.assign({}, ...Object.entries(MARKS).map(([d, m]) => all(d, m)));             // …in the world
export const EDGE = { OX, OZ, EX };                                                                       // for the builders of the outer rows

// ---------- day 1: where people stand, walk and are looked at from (main.js) · [x, z, (y | a direction)] ----------
export const DAY1 = {
  ...all('home', {
    HOME_OUT: [4.4, -3.3 + OZ], MUM_DAY: [6.9, -3.5 + OZ],                                       // the door and Mum's spot by it (T12: with the home row, 1 m further from the lot)
    CORNER: [-2.0, -1.0], CART_FRONT: [-1.7, -2.0], BIKE_IN: [-2.95, 5.2], BIKE_PARK: [-2.95, -1.7], OFF_BIKE: [-2.3, -2.2], // the vegetable cart, where the side lane meets the back lane · its customers' side · Phoe Kyaw rides in, parks, stands by it
    BOWL_AT: [5.9, -1.0], NIGHT_AT: [7.0, -2.5], CHOCHO_TO: [-4.6, -2.6],                         // the lot's north-east corner, on the road edge: where Nga Zwe sets the bowl down (1-9) and it is gone (1-10) · 1-11 starts here: on the home lane, the door in the picture · Cho Cho runs ahead (1-2)
    LOT_SHOT: [5.3, 3.4], LOT_CAM: [4.5, 1.7], FREEZE_CAM: [5.2, 2.6], FAR_CAM: [7.8, -2.3], HERO5: [6.1, 3.0], FACE5: [5.5, 3.6], MAP_HOME: [4.4, -8.6] }), // what the camera looks at · you, among the five on the lot · the home's name on the opened map
  START: all('home', { hero: [4.4, -3.3 + OZ], mom0: [6.9, -3.5 + OZ], ngazwe: [-3.3, -2.3], maythu: [-5.6 + OX, 1.6], phoekyaw: [-2.95, 5.2], chocho: [-3.9, -3.1 + OZ], sayagyi: [7, 4], kozaw: [-.5, 3.4] }),
  LANE_IN: all('home', { ngazwe: [-5.0, -2.4], maythu: [-5.1, -2.0], chocho: [-4.7, -2.7] }),      // 1-2: the west end of the home lane
  AT5: all('home', { ngazwe: [5.1, 4.4], maythu: [4.7, 3.25], phoekyaw: [5.3, 2.6], chocho: [4.45, 3.95] }), // the five at the lot's east side, open to the south-east (T26 B4)
  WATCH: Object.entries(all('home', { hero: [5.5, 3.3], ngazwe: [4.7, 4.3], maythu: [6.3, 2.5], chocho: [5.6, 4.4], phoekyaw: [6.5, 3.5] })).map(([k, p]) => [k, ...p]), // …looking at the finished pandal
  BWABWA_WAY: way('home', [-3.0, -1.9], [-4.2, -2.3], [-4.0, 1.5]), DOOR_Z: Z('home', -1.9),        // to the monastery: across to the lane's middle, west, out by the side lane
  GANG_WAY: way('home', [-1.2, -2.5], [-4.4, -2.6]),
  SAYA: { in: P('home', 9.6, -2.0), lot: P('home', 7.6, -.2), stand: P('home', 7.0, 1.8), off: way('home', [8.2, -1.6], [9.8, -2.0]) }, // the headmaster (1-9)
  FAR: { men: way('home', [9.4, -1.7], [10.9, -3.5]), thura: P('home', 6.6, -2.3), way: way('home', [8.3, -2.3], [10.2, -2.2]) }, // 1-10's far shot
  THURA: { from: P('home', .5, -2.1), off: way('home', [10.2, -2.3], [10.2, -6]) },                 // ④'s boy takes the bowl (1-9)
  QUIET: { x: X('home', -3.3), z: Z('home', -2.3), r: 2.5 },                                        // where the gang gathers (life.js: no extras there)
  PEN_DOOR: rect('home', -.8, 9.4, -4.6, .9), PEN_LOT: rect('home', -2.4, 8.4, -4.2, 5.7),          // the soft edge: about 5 m round the door · the lot
  LANE_WALK: P('home', -.4, -3), LANE_MID: Z('home', -1.25),                                        // 1-2: in from the west along the house side of the lane · the middle the chase's camera keeps to
  EYE0: P('home', 0, 0),                                                                           // …and where that camera starts from (the first cut looks from here for a frame or two)
  GAP: { x0: X('home', 5.5), x1: X('home', 11), z: Z('home', -1.8) },                               // the chase: between the melon stall and the tree
  // 1-10's chase (T26 B5): the lane behind the shops, from its corner by the lot to the condo's blue board, 21 m; way: round the board's east end at the last two
  CHASE: { from: P('yards', 11.8, -1.9), way: way('yards', [15.5, -1.4], [19, -1.0], [24, -1.5], [32.6, -1.5], [33.35, -2.3], [33.3, -3.3]), puddle: P('yards', 17.4, -1.1), man: P('yards', 23.4, -1.3), door: P('shops', 22.75, -.4), past: [P('home', 10.4, -2.2), P('yards', 13.5, -1.6)] }, // door: the shop's back door the man comes out of · past: the friends run by you
  SHOP: { grocer: P('shops', 13.0, 4.45), cam: P('shops', 13.85, 4.52), five: Object.entries(all('shops', { maythu: [14.1, 4.55], hero: [14.7, 4.2], chocho: [14.5, 5.15], ngazwe: [15.05, 5.25], phoekyaw: [15.5, 4.8] })).map(([k, p]) => [k, ...p]) }, // 1-8, out on the pavement (T37: 1.2 m further back with the row)
  ...all('shops', { BETEL_MAN: [16.7, 3.4], GROCER_IN: [13.6, KEEPER], PHONE_GIRL: [26.1, KEEPER] }), ...all('market', { FROND_MAN: [-6.9, 25.1], MOHINGA_LADY: [9.4, 15.0], MAP_MARKET: [0, 22] }), ...all('school', { MAP_SCHOOL: [22, 33.5] }),
  PETS: { roam: { x0: X('home', WEST), x1: X('shops', EAST), z0: Z('home', NORTH), z1: SOUTH } /* where the walker wanders: the core and its piece of the street */, house: P('home', 3.6, -3.75 + OZ), stray: P('home', -2.0, -4.6 + OZ), walker: P('home', 0, -2.4), tea: P('tea', 11.2, 30.0), mohinga: P('market', 7.6, 25.6), stand: P('monastery', 21.0, 28.4), pharmacy: P('shops', 28.6, 3.75), orchard: P('southeast', 47.6, 54.6), wall: [...P('west', -45.4, -18.4), .97] /* up on the back wall */ },
};
// ---------- the street's own people (life.js) ----------
const PAVE = sz(6.05), M1Z = Z('market', 16.9), M2Z = Z('market', 23.5), CX = X('cross', 12.6);       // the north pavement's walking line · along the two market lanes · the market street's west side
export const LIFE = {
  KNOTS: { aunties: P('home', -.5, 2.6), men: P('street', 23.6, 13.1), market: P('market', 8.7, 23.5), yard: P('monastery', 20.4, 15.3) },
  MOHINGA: way('market', [8.0, 14.4], [10.8, 14.4]), BROWSE: way('market', [-5.6, 16.45], [2.2, 17.35], [-.4, 23.05], [7.2, 23.95]).map((p, i) => [...p, i % 2 ? 0 : Math.PI]), // the low tables · squatting over the trays (x, z, ry)
  STOP: { z: PAVE, in: [X('street', -12.3), X('street', -8.9)], seat: P('street', -10.6, 5.53), board: sz(6.45), door: sz(6.5), off: X('street', -14.0) }, // the bus stop: the line they walk, from the west / east, the bench, up to the door, the way off (T37: moved with MARKS.STOP)
  KERBS: { south: sz(11.7), north: sz(6.95) }, BIKES: [[X('cross', 13.85), sz(13.4)], [X('cross', 13.8), sz(11.7)]], // bicycles along each kerb · out of the market street
  TRIKE: P('home', -2.2, 1.0),                                                                       // the trishaw waits on the verge by the side lane (clear of the old car)
  TRIKE_OUT: [P('home', -2.2, 5.0), PP('home', -3.0, 'street', 7.4), PP('home', -3.1, 'street', 10.8), PP('cross', 11.6, 'street', 10.8), [CX, sz(13.8)], PP('cross', 13.0, 'street', 15), PP('cross', 13.0, 'market', 12.5), [CX, Z('market', 15.5)]], // T27 R: the market street is 27 m longer. West to east on it: people home from the market 10.9 and going there 11.4 (beside the road), the trishaw (its sidecar on the right: 13.0 going south, 12.3 coming back), bicycles 13.85, the pilgrims 14.8 (beside it)
  TRIKE_BACK: [PP('cross', 13.4, 'market', 14.8), PP('cross', 12.3, 'market', 12), PP('cross', 12.3, 'street', 15), PP('cross', 12.7, 'street', 13.1), PP('cross', 12.8, 'street', 7.6), PP('home', -2.0, 'street', 7.6), P('home', -2.2, 5.0), P('home', -2.2, 1.0)],
  FARE_IN: [PP('home', -3.1, 'street', 6.05), PP('home', -3.05, 'street', 5.9), P('home', -3.05, 2.8), P('home', -2.95, 1.7)], FARE_OFF: PP('cross', 12.0, 'market', 15.5),
  SIDEWALK: way('street', [-3.2, 12.18], [.2, 12.18], [.6, 12.65], [5.0, 12.65], [5.6, 12.3], [6.2, 12.65], [12.2, 12.65]), // the south pavement: past the kids' drum on the road edge, round the padauk tree
  ENDS: [X('home', WEST), X('shops', EAST)], FARTHER: SOUTHWARD, // T27 R: where the built street begins and ends (people and traffic come and go from there on, out of the picture: life.js) · how much farther the market and the monastery are than they were
  EDGE_Z: sz(12.2), FROM_EAST: [PP('cross', 14.6, 'street', 12.2), PP('cross', 13.4, 'street', 12.8)],
  MARKET_IN: [PP('cross', 11.9, 'street', 13.3), PP('cross', 11.4, 'street', 15), PP('cross', 11.4, 'market', 12), [CX, Z('market', 13.8)], [CX, M1Z]], MARKET_OUT: [[CX, Z('market', 13.8)], PP('cross', 10.9, 'market', 12), PP('cross', 10.9, 'street', 15)], // from the main street to the first lane · and back
  LANE_X: [-6.9, -4.3, -1.7, .9, 3.5, 6.1, 8.7].map(x => X('market', x)), LANE_Z: [M1Z, M2Z], LANE_END: PP('cross', 11.6, 'market', 0)[0], STREET_X: CX, // LANE_Z: the first, the second
  TO_KYAUNG: [PP('cross', 13.9, 'street', 13.4), PP('cross', 14.8, 'street', 15), PP('cross', 14.8, 'monastery', 12), PP('cross', 12.8, 'monastery', 13.8), PP('cross', 12.8, 'monastery', 18.8), ...way('monastery', [14.4, 18.8], [15.8, 18.8], [17.3, 19.0], [17.4, 21.8])], KADAW: P('monastery', 20.2, 22.9), // in at the gate, before the abbot
  LOLLY: { x: X('cross', 12.9), z0: Z('market', 13.6), z1: Z('tea', 32.1) },                          // the ice-lolly cart up and down the market street, from the market's corner to the tea shop (T27 R: not over the bare 27 m north of it)
  // T27 D5: the new ground's people (folk.js). STILL: [look, x, z, ry, loop, y of a seat, one-shots now and then]; night: they stay after dark; dry: nobody splashes them
  FOLK: {
    KICK: { at: P('band', -4, 25), r: 2.7, looks: ['boy', 'lad', 'boy', 'girl', 'lad', 'boy'] },
    STILL: {
      bench: { l: [['boy', -16.0, 35.64, Math.PI, 'sit', .24, ['wave', 'laugh']], ['man', -15.2, 35.64, Math.PI, 'sit', .24, ['wave']]] },                                                        // watching the ball, under the shelter
      stupa: { dry: true, night: true, l: [['grandma', 18.9, 23.7, Math.PI / 2, 'floor'], ['grandpa', 18.9, 26.4, Math.PI / 2, 'floor'], ['grandpa', 28.7, 27.6, 0, 'floor'], ['grandma', 28.7, 28.8, Math.PI, 'floor']] }, // two before the stupa's steps · two by the hall, talking
      pump: { l: [['woman', -35.95, -27.1, Math.PI / 2 - .3, 'squat'], ['miss', -34.7, -28.2, -.5], ['boy', -35.8, -28.3, .6]] },
      washing: { l: [['woman', -26.9, -6.5, Math.PI - .2, 'squat'], ['miss', -26.95, -4.7, Math.PI / 2, 'idle', null, ['handup', 'handup', 'wave']], ['woman', -34.3, -18.6, -Math.PI / 2, 'idle', null, ['handup']]] },        // May Thu's yard: at the drums, at the line (its middle stays open) · behind the brick line
      west: { l: [['grandpa', -38.6, -23.6, .2, 'floor'], ['boy', -41.2, 3.2, -1.1, 'idle', null, ['jump', 'wave', 'laugh']]] },                                                             // in the banyan's shade · by the tyre
      halt: { night: true, l: [['man', 23.7, -49.9, Math.PI, 'sit', .64], ['woman', 24.7, -49.9, Math.PI, 'sit', .64], ['man', 17.3, -48.95, Math.PI, 'idle', null, ['glance']]] },          // waiting for the train
      fritters: { l: [['woman', 4.3, -42.35, .2, 'vend'], ['man', 5.0, -40.95, Math.PI, 'eat', -.05], ['boy', 5.75, -41.1, Math.PI + .5, 'eat', -.05]] },
      swings: { l: [['girl', 16.25, -20.8, 0, 'sit', .26, ['laugh', 'wave']], ['boy', 17.35, -21.2, 0, 'sit', .27, ['wave']]] },
      east: { l: [['woman', 48.0, 2.15, 0, 'vend'], ['miss', 48.4, 3.95, Math.PI + .2], ['worker', 46.7, 15.8, .9, 'squat'], ['man', 52.8, 17.15, Math.PI, 'idle', null, ['call', 'wave']], ['grandma', 42.9, -23.9, -Math.PI / 2, 'floor']] }, // rice and who buys it · bicycles · ices · on her doorstep
      south: { l: [['worker', -35.6, 48.7, -Math.PI / 2, 'squat'], ['man', -35.6, 51.9, -Math.PI / 2, 'squat'], ['girl', 52.3, 53.0, -2.1, 'idle', null, ['jump', 'laugh', 'wave']], ['boy', 54.6, 57.3, .5, 'squat']] },
      beds: { l: [['grower', 20.75, -40.7, 1.2, 'squat'], ['grower', 51.6, -30.7, -1.3, 'squat'], ['worker', -16.6, 53.2, 1.4, 'squat']] },
      front: { l: [['man', -5.6, 34.95, 0, 'vend'], ['miss', 20.6, 34.95, 0, 'vend']] },                                                                                               // the tailor, the lottery table, on F-street
    },
    TALK: [['stupa', 2, 4], ['pump', 0, 3], ['bench', 0, 2]],                                          // who talks with whom: the group, from … to
    // round the new streets, for ever; at: which corner they set out from. Two go round the big ring, one each way, the others round one block
    ROUNDS: [
      { look: 'man', at: 1, way: [[-20.8, -12.6], [38.8, -12.6], [38.8, 3], [39.2, 6], [39.2, 12.8], [38.8, 16], [38.8, 37.3], [-20.8, 37.3], [-20.8, 16], [-21.2, 12.8], [-21.2, 6], [-20.8, 3]] }, { look: 'woman', at: 1, night: true, bag: true, way: [[-23.3, -14.8], [-23.3, 3], [-22.8, 6], [-22.8, 12.8], [-23.3, 16], [-23.3, 39.2], [41.1, 39.2], [41.1, 16], [40.8, 12.8], [40.8, 6], [41.1, 3], [41.1, -14.8]] },
      { look: 'miss', at: 1, night: true, way: [[9.3, -14.8], [9.3, -45.6], [-23.2, -45.6], [-23.2, -14.8]] }, { look: 'grandma', at: 2, way: [[-23, -30.8], [-42.9, -30.8], [-42.9, .6], [-23, .6]] },
      { look: 'man', at: 3, night: true, way: [[11.3, -15.0], [39.0, -15.0], [39.0, -45.7], [11.3, -45.7]] }, { look: 'girl', at: 2, way: [[17, 38.9], [39.2, 38.9], [39.2, 60.4], [40.8, 60.4], [40.8, 39.8]] }],
    RIDES: [{ look: 'lad', colour: '#c8553d', at: 3, way: [[-21.5, -13.3], [39.6, -13.3], [39.6, 38], [-21.5, 38]] }, { look: 'miss', colour: '#7a5a8a', at: 0, way: [[-22.5, -14.1], [-22.5, 38.6], [40.4, 38.6], [40.4, -14.1]] }],
    // the kids' water stations: the pandal [x, z, ry] · its drums · the kids at the street's edge · where they fill up
    STATIONS: [
      { at: [-18, -17.1, 0], drums: [-15.8, -16.9, 0], drum: [-17.4, -16.9], kids: [[-18.9, -15.85, 0], [-17.3, -15.85, 0]], tint: { tarp: '#e0574f' } },
      { at: [-26, 25, Math.PI / 2], drums: [-25.8, 27.3, Math.PI / 2], drum: [-25.8, 24.4], kids: [[-24.6, 25.9, Math.PI / 2], [-24.6, 24.3, Math.PI / 2]], tint: { tarp: '#3f6fa8', board: '#e9b44c' } },
      { at: [43.5, -13.5, -Math.PI / 2], drums: [43.4, -16.0, -Math.PI / 2], drum: [43.3, -12.9], kids: [[42.1, -14.3, -Math.PI / 2], [42.1, -12.7, -Math.PI / 2]], tint: { tarp: '#e9b44c', board: '#4f8f5a' } }],
  },
  DRUM: P('street', -1.7, 12.65), KIDS: way('street', [-2.5, 12.6], [-.9, 12.6]),                     // the kids with a drum of water by the road
};
// ---------- T31: what you can use on your way (play.js) · [x, z, (ry | r | y)] · in the world, on ground that lies where it was drawn ----------
export const PLAY = {
  PIPE: { pole: [42.3, -11.7], reach: 2.2, y: 2.3, drums: [43.4, -16.0] },                              // the E-street station's spray pipe: a bamboo pole at the street's edge, its arm out over the street
  BALLOONS: [-20.1, -16.3],                                                                              // the N-street station's crate of water balloons
  PUMPS: [{ at: [33.2, -42], ry: 0 }, { at: [-34.8, -26.8], ry: -Math.PI / 2 }],                          // the hand pumps of plots.js: you stand behind the handle, the water comes out in front
  DRINK: [{ at: [7.05, .3], look: P('home', 8.0, -.6) }, { at: P('band', 19.5, 30.8), look: P('band', 18.4, 30.8) }], // the two water-pot stands
  STONE: P('west', -33.1, -3.0),                                                                         // May Thu's thanaka stone, in the corner of her yard
  BOATS: [[42.4, 26.15], [31, 13.6]],                                                                    // T32: a folded paper boat on a slab over the drain, by brick line L and behind the stupa
  PUDDLES: [[33.3, -41.0, .55], [-36.0, -26.6, .5], [-16.6, -15.2, .5], [-23.7, 26.9, .55], [40.9, -15.6, .55]], // by the pumps and the stations' drums: [x, z, radius]
  TYRES: [[22.6, -19], [-42.2, 3.8], [51.2, 52.4]], SWINGSET: [16.8, -20.8],                              // the tyres hang from plots.js's boughs; the playground's swing set
  SEESAWS: [[19.6, -17.4], [.6, 35.1]],                                                                  // the playground · by the football ground's shade: [x, z, ry], the plank along x
  SEATS: { // where you can sit: [x, z, the way you look, the root's height over the ground]; one list is one bench
    playground: [[20.3, -23.44, 0, .24], [20.95, -23.44, 0, .24]], fritters: [[15.3, -41.34, 0, .24], [15.95, -41.34, 0, .24]], ball: [[4.8, 35.64, Math.PI, .24], [4.18, 35.64, Math.PI, .24]],
    halt: [[18.4, -49.56, Math.PI, .19], [19.0, -49.56, Math.PI, .19], [19.8, -49.56, Math.PI, .19], [20.4, -49.56, Math.PI, .19]], banyan: [[-36.32, -25.35, 1.4, .1], [-36.4, -25.98, 1.87, .1]] },
  TRAIN: { rail: -52, stop: 6.6, east: 92, west: -88, bell: [8.2, -49.2], line: [15.4, 20.2, 24.6] },    // it comes from the east; the loco stands at stop (the crossing), its two coaches along the platform · where the three who wait step up to the line
  GOALS: { x: [-17, 9], z: 25, half: 1.4, mid: -4 },                                                     // the football ground's goal lines
  PIGEONS: [{ at: P('band', 24.0, 30.6), n: 8, r: 1.7 }, { at: [10.6, -40.6], n: 6, r: 1.4 }],            // the stupa's floor · the halt's forecourt
  ROUND: { at: P('band', 22.4, 25), r0: 3, r1: 8.5, hti: 4.3 },                                          // once round the stupa, clockwise
  LINES: [P('west', -33.8, -4.6), [-1.0, -33.6], P('band', -41.4, 25)],                                   // the washing that flaps: May Thu's yard, a north compound, the rows
  SLABS: [[48, 13.6], P('southeast', 48, 58.4), P('west', -42.5, -11)],                       // a loose slab: under the east frontage, in the south-east pocket, on the west lane
  BIKES: [{ at: [-8.6, 35.3], stall: true }, { at: [-31.3, -7.2], ry: .1, colour: '#4a78a8' }, { at: [34.2, -15.7], ry: -.15, colour: '#8a4f9a' }], // the repair stall · May Thu's house · a row by N-street
  KADAW: [19.05, 25], ICE: [{ at: [8.2, 36.2], seller: [8.2, 34.75, 0] }, { at: [52.8, 15.7], who: 3 }],  // before the stupa's niche · the two ice carts: where you stand, who serves
};
// ---------- T33: what the wind and running feet lift (breeze.js), the birds (birds.js) · tables of their own, outside PLAY (green.js keeps its plants off everything in there) · in the world ----------
// where fallen leaves gather: [x, z, half its width, half its depth, how many, m mango brown · p padauk yellow]
export const LEAVES = [
  [-16.6, -34.0, 2.4, 1.6, 9, 'm'], [-10.4, -26.9, 2.2, 1.5, 8, 'm'], [-4.8, -33.8, 2.2, 1.5, 8, 'm'], [1.6, -27, 2.2, 1.6, 8, 'm'], [5.4, -34, 2, 1.6, 7, 'm'], [17.6, -33.4, 2.2, 2.2, 8, 'm'], [25.4, -36.6, 2, 2, 7, 'm'], [44.8, -38.4, 1.6, 2.2, 7, 'm'], [54.6, 28.8, 2.2, 2.2, 8, 'm'], [-42.4, 17.2, 1.8, 2.2, 8, 'm'], [-29.4, 34.6, 2.2, 1.4, 7, 'm'], [-31, -44.2, 2.4, 1.6, 8, 'm'], [-29.4, 43.4, 2.2, 1.6, 8, 'm'], [-14.8, 60, 2, 1.8, 8, 'm'], [46.4, 48.9, 2.2, 1.8, 9, 'm'], [54.2, 55, 2.2, 1.6, 8, 'm'], [-37.4, -23.4, 3, 1.4, 10, 'm'], // under the mangoes, the banyan
  [1.6, -4.7, 1.8, .5, 7, 'p'], [9.9, -3.2, 1, 1.4, 7, 'p'], [-6.5, 12.6, 2, .4, 7, 'p'], [5.4, 12.6, 2, .4, 7, 'p'], [17.5, 12.6, 2, .4, 7, 'p'], [29.5, 12.6, 2, .4, 7, 'p'], [-17, 12.6, 2, .4, 6, 'p'], [-30, 12.6, 2, .4, 6, 'p'], [45.3, 12.6, 2, .4, 6, 'p'], [20.6, 61.6, 2, 1.6, 10, 'p'], [18.4, 32.4, 1, 1.2, 6, 'p'], [15.4, -23.2, 1.5, 1.4, 7, 'p'], // under the padauks, along the kerb
  [-5.0, -4.0, .5, 1.1, 6, 'p'], [-21, -11.8, 1.6, .4, 6, 'm'], [2, -15.2, 3.5, .3, 7, 'm'], [38.6, -14.9, .5, 1.1, 6, 'm'], [-23.6, -29.8, .4, 1.2, 6, 'm'], [9, -44.4, .6, .8, 5, 'm'], [-6, 36.8, 3.5, .3, 7, 'p'], [27, 36.8, 3.5, .3, 7, 'p'], [-19.8, 36.9, .8, .4, 5, 'p'], [38.3, 24, .3, 2.5, 6, 'm'], // the lanes' corners, kerbs and wall feet
];
// bare earth that dusts, with its colour (never where RECTS has a street or a floor of another colour, nor where it is wet: breeze.js)
export const DUSTY = { worn: WORN, floors: [
  { ...rect('band', -18, 10, 16, 34), c: '#c99a6b', ball: true }, { ...rect('north', 14, 26, -24, -16), c: '#c99a6b' }, { ...rect('west', -41, -33.6, -28.5, -21.6), c: '#c99a6b' }, { ...rect('southeast', 42, 58, 46, 58), c: '#c4b083' }, { ...rect('southwest', -40, -24, 46, 58), c: '#cfae86' }, // the football ground · the playground · the banyan's square · the orchard · the yard
  ...STREETS.filter(r => r.c === WORN).map(({ x0, x1, z0, z1, c }) => ({ x0, x1, z0, z1, c })), ...[[23.4, 24.6, -44.9, -25.8], [12, 23.4, -27, -25.8], [42, 54.6, -36.8, -35.6], [53.4, 54.6, -35.6, -9.8], [42, 53.4, -11, -9.8], [-14.7, -13.5, 44.8, 56]].map(([x0, x1, z0, z1]) => ({ x0, x1, z0, z1, c: WORN }))] }; // the worn paths
// the pigeons' other two floors (the first two: PLAY.PIGEONS) · where each flock sits, in the same order · the rows that never come down (birds.js). A wire: the middle of its span, from–to along it; a ridge: x0, z0, x1, z1, its height (docs/life/check.cjs lays a ray on each)
export const BIRDS = {
  FLOORS: [{ at: [7.5, 38.2], n: 8, r: 1.4 }, { at: [11.2, 55.6], n: 6, r: 1 }], // the market's front on F-street · the tea shop's corner
  PERCHES: [
    [{ ridge: [32.2, 23.3, 32.2, 26.7, 3.99], gap: [.36, .64] }, { wire: [13, 28], from: .25, to: .75 }],
    [{ ridge: [-2.6, -39.6, .4, -39.6, 3.77] }, { wire: [6.2, -42.6], from: .3, to: .5 }],
    [{ wire: [13, 34], from: .2, to: .75 }, { wire: [-1, 42.6], from: .5, to: .66 }],
    [{ ridge: [6.6, 60, 9, 60, 4.28] }, { wire: [13, 44.3], from: .25, to: .75 }],
  ],
  // the sparrows: [x, z, how many, how far apart] · where a paddy sheaf hangs, [x, y of its string, z, ry] · the tree they gather in at dusk (beside the kyaung)
  SPARROWS: [[-3.8, -14.5, 4, .7], [18.2, 47.4, 4, .8], [-2, 54.3, 3, .6], [10.3, 57.2, 4, .5]], // n2's gate on N-street · the kyaung's yard · the market's back lane · the tea shop's terrace
  EAVES: [[1.6, 2.24, 49.2], [-2.4, 2.24, 49.2], [10.2, 2.25, 59.4]], // where there is no bush to dive into: the market's cable, the tea shop's awning
  SHEAVES: [[-4.6, 2.16, -18.9, 0], [30.05, 2.62, 27.4, -Math.PI / 2]], ROOST: [21.9, 52.7],
  // rice: where you stand, where the handful lands, where the two crows wait · the bowl before n2 on its stool (the other is the rice shop's own bins) · before the east end's rice shop they come by themselves
  RICE: [{ at: [17, 36.75], to: [17.8, 38.4], crows: { wire: [13, 34], from: .87, to: .95 } }, { at: [-1.1, -14.7], to: [-1.2, -13], crows: { ridge: [-2, -21.17, -1.4, -21.17, 3.77] } }], BOWL: [-1.1, -15.35], EAST: [48, 4.6],
  ROWS: [{ n: 5, perches: [{ wire: [18.5, 6.3], from: .3, to: .6 }, { wire: [13.5, 6.3], from: .4, to: .7 }] }, { n: 4, perches: [{ wire: [13, 22], from: .35, to: .6 }, { wire: [13, 16], from: .4, to: .65 }] }, { n: 5, perches: [{ ridge: [2.6, -21.17, 4.4, -21.17, 3.77] }, { ridge: [-4.6, -21.17, -2.8, -21.17, 3.77] }] }], // the main street · the market street · N-street
};
// ---------- the missions ----------
export const M1 = { // 1-4, Auntie Sein's shopping: the five at the bucket / at the cart, the two fixed shots, the vendor's splash
  bucket: all('home', { hero: [.7, -4.1], ngazwe: [-.5, -3.9], maythu: [1.75, -3.9], chocho: [.1, -3.2], phoekyaw: [1.6, -3.0] }),
  cart: all('home', { hero: [-1.6, -2.1], ngazwe: [-.6, -1.5], maythu: [-.1, -2.0], chocho: [-2.4, -2.2], phoekyaw: [-3.4, -2.6] }),
  balconyCam: P('home', .6, -5.0), cartCam: P('home', -1.6, -1.5), splash: P('home', -1.1, -1.9),
};
const [aCar, bLane, cLane, dStand, eBench, mouth] = way('home', [-3.9, 2.4], [-4.6, -.6], [-4.2, -2.6], [6.4, -2.6], [5.0, -3.0], [-3.6, 6.1]);
export const M2 = { // 1-5, the cat: the water-pot stand's circle and the hop down from its roof · her ways on the ground between the perches, ≥ .5 m from the cart, the bike, the poles (docs/t26 grid of W.collide) · this morning's prints, to the car · T37: the bus shelter (3) stands west of the lane now, round the corner of flats B: by the lane's mouth
  stand: P('home', 6.95, .4), hop: P('home', 7.55, -.05), trail: way('home', [-5.6, -.6], [-5.0, .8], [-4.0, 2.5]),
  way: { '0>1': [aCar], '1>2': [bLane, cLane, dStand], '0>3': [mouth], '1>4': [bLane, cLane, eBench], '1>3': [aCar, mouth], '3>4': [mouth, aCar, bLane, cLane, eBench], '3>1': [mouth, aCar], '3>2': [mouth, aCar, bLane, cLane, dStand], '4>1': [eBench, cLane, bLane], '4>2': [dStand], '4>3': [eBench, cLane, bLane, aCar, mouth] },
};
export const M3 = { // 1-7, Ko Zaw's lights, on the market's second lane: the ladder's three places (one per string: either side of his stall, then one more; its foot on the lane's north edge) · the strings · the plug box · where you take a coil · the lane's middle · the friends in front of the stall · you in the plug's shot, and after it
  LADX: [2.4, 5.4, 8.4].map(x => X('market', x)), LAD_Z: Z('market', 22.9), STRING_Z: Z('market', 22.55), PLUG: P('market', 4.0, 24.2), STALL: P('market', 4.0, 22.85), LANE: P('market', 4.0, 23.55), FRIENDS_Z: Z('market', 22.85), HERO_Z: Z('market', 23.1), END_Z: Z('market', 23.4),
};
export const M6 = { // 1-6, the padauk: out of the west gate, round the school's south wall, up the 1.2 m gap between the yard and Htoo Htoo's house (half a metre off every wall) · inside the gate · who stands where as the ladder comes in
  HOME_WAY: way('school', [15.3, 34.6], [14.1, 34.6], [14.1, 29.25], [26.5, 29.25], [26.5, 35.0]), GATE: P('school', 15.9, 34.6), CARRY: all('school', { chocho: [16.4, 33.3], maythu: [17.0, 33.1], phoekyaw: [16.2, 36.0], htoohtoo: [18.6, 33.6] }),
};
export const MARBLES = [ // T26 A6, T27 D5 (twelve): id, x, z (checked against W.collide's grid and the camera), hidden
  ['road', ...PP('home', -6.2, 'street', 7.6)],       // where U Ba Tin's lane meets the main road, by the flats' corner
  ['lane', ...P('street', -9.5, 12.8)],               // the corner where the walk south turns down the west lane
  ['mohinga', ...P('market', 7.0, 17.6)],             // by the mohinga stall's stools, where kids eat
  ['passage', ...PP('cross', 12.0, 'street', 10.6)],  // the gap between the two roads, on the way back to the grocer
  ['shade', ...P('school', 22.0, 36.0), true],        // under the school's padauk, in its shade: the hard one (no glint)
  ['stand', ...P('band', 18.4, 31.75)],               // T27 D5, on the new ground: at the foot of the water-pot stand by the stupa
  ['sleepers', ...P('north', 26.5, -50.05)],          // the end of the halt's platform, by the sleepers (nobody can walk on the line)
  ['goal', ...P('band', -18.65, 25.4)],               // behind the west goal
  ['mango', ...P('north', -5.4, -30.9)],              // on the mango path
  ['banyan', ...P('west', -39.35, -26.3)],            // by the banyan's roots
  ['mural', ...P('north', -4.4, -10.6)],              // behind the painted wall
  ['outfall', ...P('southeast', 57.2, 59.1)],         // at the drain's outfall
];
// ---------- where the checks under docs/ stand (zone.at) ----------
export const CHECKS = {
  // docs/map/same.cjs: every district seen twice
  // T27 R: the ward's corners and the ends of its two streets
  nw: P('west', -46.5, -54.5), ne: P('east', 60.5, -54.5), sw: P('southwest', -46.5, 62.5), se: P('southeast', 60.5, 62.5), farWestEnd: P('street', -46.5, 9.4), farEastEnd: P('street', 60.5, 9.4), southEnd: P('cross', 13, 62.5), bandMid: P('cross', 13, 26),
  ...all('home', { door: [4.4, -4.0], bench: [6.6, -3.2], lot: [.2, .6], uncle: [-4.6, -.6], eastlane: [10.2, -6] }), ...all('yards', { court: [20, -5.4], condo: [27.9, -1.4] }), ...all('street', { stop: [-10.6, 7.0], shops: [15, 6.1], pharmacy: [29, 6.0] }),
  ...all('market', { mohinga: [6.2, 16.9], shed: [3.4, 23.5] }), ...all('monastery', { yard: [18.6, 21.6], stand: [16.4, 28.4] }), ...all('school', { school: [18.6, 34.0], htoo: [27.3, 34.4] }), ...all('tea', { terrace: [12.6, 33], kitchen: [-3.6, 33.6] }),
  // the missions' bots (docs/day1m, t26, talkcam, day1b, landscape)
  ...all('home', { prints: [-4.4, -.4], cartEast: [-.5, -2.6], cartWest: [-4, -2.6], flatsWall: [-8.6, -1.0], laneWest: [-4.2, -2.8], laneCart: [-2.0, -2.8], cart: [-2.0, -1.0], pastCart: [-.4, -2.8], aloof: [-4.5, -2.6], lotSouth: [2.6, 4.0], bikeRound: [-3.6, -3.3], laneMid: [1, -3.1] }),
  toCat: way('home', [-4, -2.6], [.5, -2.6], [.5, 2.3]), lotWalk: way('home', [1.5, -2.2], [7.5, -1.8], [5, -.2], [2, -3]), runEast: [X('home', 11.5), Z('home', -1.8), Z('home', -1.1)], puddleJump: [X('yards', 15.2), X('yards', 16.4)], // …the lane they run on till x, then z with the jump / without it
  ...all('school', { schoolGate: [16.4, 34.6], inYard: [16.6, 33.8], swing: [17.4, 35.2] }), farWest: P('tea', 5, 36), ...all('market', { stallWest: [.6, 23.6], idle: [-1.8, 23.6] }), lane2: Z('market', 23.6), plugLane: Z('market', 23.55), grocer: P('shops', 13.6, 7.5),
  // docs/perf, docs/camera, docs/ward, docs/map
  ...all('market', { shed1: [4.0, 21.6], lane1: [6.0, 16.5], lights: [4.0, 23.6], stalls: [9.4, 17.2] }), fade: way('market', [4.0, 21.6], [3.0, 21.4], [6.0, 21.6], [4.0, 25.4], [2.0, 25.6]), ...all('tea', { tea: [10.4, 33.0], teaStreet: [12.8, 32.5] }),
  ...all('street', { kerb: [1.5, 6], palette: [4.6, 6.25], middle: [11, 9.4], eastEnd: [26, 9.4], westEnd: [-3, 9.4], busStop: [-10.6, 6.2] }), ...all('home', { homeFront: [5.6, -2.6], homeLane: [4.4, -3.0], padauk: [9.8, -5.8], pole3: [2.1, 0], pole2: [1.9, -2.4], pole1: [0, 0] }),
};
