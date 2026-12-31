// yangon/green.js — T30: the small and medium plants of the ward (art/plants.glb, docs/plans/T30-plants.md). main.js calls buildGreen() once, when everything else that builds scenery
// is done: solids and see-through boxes are counted by index in the checks, so what is here comes behind them. Everything goes down through place(); what has no see-through box of its own is
// merged here in squares of its own (bake()'s 8 m ones cost 40 more draws in the views across the ward, a plant or two in each): the weeds by themselves, drawn only near by.
// Every place is a row of a table below. Each one is looked at before it goes down (why()): off the roads, courts and people's ways, clear of what you can use and of the story's
// places; a row that does not hold is left out and noted in W.green.skip (docs/green/check.cjs wants that empty). Dice of its own, never the town's W.rnd().
import { has, place } from '../props.js?v=9';
import { weld } from '../lean.js?v=2';
import { BANANAS } from './plots.js?v=8';
import { BOUNDS, RECTS, DAY1, LIFE, PLAY, M1, M2, M6, MARBLES, DRAWN as D } from './layout.js?v=6';

const WEEDY = { cell: 40, far: 32, cast: false }, BIG = { cell: 37, far: 45, cast: true }; // a square's side (m), how far from the camera it is still drawn (11 m behind the kid; a tuft is 4 px high there), whether it throws a shadow
const S = 0, N = Math.PI, E = Math.PI / 2, WEST = -Math.PI / 2;
// part: [half its width, its height, what you bump into (0: you walk through it), its colours: the first most often]
const RED = '#d8323a', PINK = '#f08aa8', YEL = '#f2c84a', ORA = '#f08a3c', WHITE = '#f3eee0', f = (...l) => l.map(flower => ({ flower }));
const PART = {
  hibiscus: [.85, 1.82, .3, f(RED, PINK, YEL)], bougainvillea: [1.2, 2.08, 0, f('#d6399a', ORA, WHITE)], ixora: [.6, 1.11, .3, f('#e0392f', ORA, YEL)], jasmine: [.55, .91, .3], frangipani: [1.4, 3.14, .3, f(WHITE, PINK)], oleander: [.95, 2.3, .3, f(PINK, WHITE, RED)],
  peacock: [1, 2.37, .25], zalat: [.8, 1.56, .3], lantana: [.7, .89, 0], thabyay: [.55, 2.57, .3], ngu: [1.2, 3.76, .25], canna: [.5, 1.62, .25, f('#e0392f', YEL)], crinum: [.7, 1.13, .3], ruellia: [.36, .89, 0],
  periwinkle: [.22, .52, 0, f(PINK, WHITE)], marigold: [.2, .61, 0, f('#f29a2e', '#f2d84a')], cockscomb: [.18, .6, 0, [{}, { flower: PINK, flowerb: '#f6b3c4' }]], portulaca: [.25, .19, 0], adenium: [.25, .68, 0], croton: [.32, 1.08, 0], ti: [.4, 1.24, 0, [{}, { leaf: '#6f9a5a', leafb: '#8cae5e' }]], snake: [.15, .66, 0], chilli: [.21, .57, 0],
  rangoon_creeper: [1.1, 1.64, 0], butterfly_pea: [1.05, 1.48, 0], ivy_gourd: [1, 1.56, 0],
  creeping_daisy: [.5, .2, 0], mimosa: [.35, .22, 0], tridax: [.21, .3, 0], grass: [.25, .22, 0], cogon: [.35, 1, 0],
  taro: [.5, 1.02, .25], elephant_ear: [.75, 1.82, .3], hyacinth: [.44, .39, 0], lotus: [.5, .88, 0], banana: [1.2, 2.97, .3], papaya: [.9, 3.44, .25], moringa: [1.1, 3.45, .25], lemongrass: [.55, .91, 0], bamboo: [1.1, 3.75, .3],
};

// ---------- the houses of plots.js that get something: middle, the way the front looks. A row beneath is told from there: dx along the front (to the right as you look out), dz out of the door ----------
// T33: how far the top goes at full wind, a share of its height; what stands at a wall half of it, along the wall (§11 L3)
const LIMP = { grass: .24, cogon: .22, lemongrass: .2, tridax: .2, mimosa: .06, creeping_daisy: .05, snake: .04, adenium: .05, crinum: .09, hyacinth: .05, lotus: .1, taro: .1, elephant_ear: .1, thabyay: .08, bamboo: .11, banana: .13, papaya: .07, moringa: .09, ngu: .06, frangipani: .05 }, CROWN = { banana: .27, papaya: .6, moringa: .55, ngu: .5, frangipani: .5, bamboo: .15 }; // CROWN: the trunk below that share of its height stands still
const HOUSE = { // timber houses: walls round the yard, the front one at dz 4.7 (the rail lane's: 4.4), the gate and the steps at dx 1.4
  n1: [-11.15, -20.7, S], n2: [-3.45, -20.7, S], n3: [4.25, -20.7, S], r1: [-16.1, -40.1, N], r2: [-8.7, -40.1, N], r3: [-1.5, -40.1, N], w1: [-36.7, -36.7, S], w2: [-28.9, -36.7, S], ws: [-29.7, -22.7, E], mt: [-30, -9.6, S],
  // brick lines, a unit every 4 m: the door at dx −.85 of each, its window at .98, the eave to dz 2
  A: [32, -18, S], B: [35.6, -30.4, E], C: [-38, -16, WEST], D: [-18, -3.4, WEST], F: [-36, 21.4, S], G: [-36, 28.6, N], H: [44.6, -26, WEST], I: [44.6, -5.4, WEST], J: [51.2, .2, S], K: [49.4, 20, N], L: [44.6, 31, WEST] };

// ---------- the table: [part, x, z, turn (none: the dice), size, 'w': it stands against a wall or fence, 'soft': nothing to bump into, the short way from the school to the lot goes by] · with a house's name first: [house, part, dx, dz, turn, size, 'w'] ----------
const YARDS = [
  ['n1', 'hibiscus', -2.6, 3.6, , .9], ['n1', 'chilli', .3, 2.7], ['n1', 'lemongrass', 2.9, 3.8, , .8], ['n2', 'jasmine', -2.7, 3.9], ['n3', 'zalat', -2.6, 3.7, , .85], ['n3', 'lemongrass', 2.8, 3.9, , .7],
  ['r1', 'ixora', -2.7, 3.6], ['r1', 'chilli', .3, 2.7], ['r2', 'hibiscus', 2.7, 1.1, , .75], ['r3', 'ruellia', -2.8, 3.8], ['r3', 'ruellia', -2.2, 3.9], ['r3', 'lemongrass', 2.7, 3.6, , .75],
  ['w1', 'jasmine', -2.7, 3.8], ['w1', 'chilli', .2, 2.7], ['w2', 'hibiscus', -2.6, 3.7, , .85], ['ws', 'zalat', 2.9, 3.8, , .8], ['ws', 'lemongrass', -2.9, 3.9, , .8], ['mt', 'jasmine', 3.7, 7.0],
  ['lemongrass', 22.4, -38.8], ['chilli', 18.0, -38.8], ['chilli', 18.6, -38.9], ['lemongrass', 30.4, -38.2], ['lemongrass', 55.6, -21.8], ['chilli', 49.6, -28.6], ['lemongrass', -18.7, 55.2], ['lemongrass', 47.8, 47.6],
];
const FRONTS = [ // pots under the eave, by the window: [house, the unit's middle, what stands there]
  ['A', -2, 'periwinkle marigold'], ['B', 0, 'croton'], ['B', -4, 'marigold marigold snake'], ['B', 4, 'ti periwinkle'], ['C', 0, 'cockscomb periwinkle'], ['C', 4, 'croton'], ['D', -6, 'periwinkle portulaca marigold'], ['D', 2, 'ti'], ['D', 6, 'cockscomb cockscomb'],
  ['F', 2, 'adenium'], ['F', 6, 'marigold periwinkle chilli'], ['G', -6, 'croton snake'], ['G', 2, 'periwinkle'], ['H', -6, 'marigold cockscomb'], ['H', -2, 'ti'], ['H', 6, 'periwinkle periwinkle'], ['I', -2, 'croton portulaca'], ['J', 0, 'adenium marigold'], ['J', 4, 'snake snake croton'],
  ['K', -2, 'periwinkle cockscomb'], ['K', 6, 'ti marigold'], ['L', -4, 'chilli'], ['L', 0, 'marigold periwinkle'],
].flatMap(([h, u, l]) => l.split(' ').map((p, i) => [h, p, u + .62 + i * .52, 1.5 + (i % 2) * .12, , , 'w'])).concat([ // by the steps of the timber houses, and along the shops' corners
  ['n1', 'periwinkle', .3, 2.45], ['n2', 'croton', .25, 2.5], ['n2', 'marigold', -.3, 2.6], ['n3', 'cockscomb', .3, 2.5], ['r2', 'marigold', .3, 2.5], ['r2', 'periwinkle', -.25, 2.6], ['r3', 'ti', .2, 2.5], ['w1', 'marigold', -.35, 2.6], ['w2', 'adenium', .25, 2.5], ['ws', 'periwinkle', .3, 2.5], ['ws', 'croton', -.3, 2.6]]), WALLS = [ // flat behind: on the end wall of a brick line, on a fence (both sides of one that is seen from both)
  ['A', 'bougainvillea', 4.05, -.45, E, .95, 'w'], ['D', 'bougainvillea', 8.05, -.45, E, .95, 'w'], ['G', 'bougainvillea', -8.05, -.45, WEST, 1, 'w'], ['J', 'bougainvillea', 6.05, -.45, E, .9, 'w'], ['L', 'bougainvillea', -6.05, -.45, WEST, 1, 'w'],
  ['B', 'butterfly_pea', -6.05, -.45, WEST, 1.1, 'w'], ['C', 'ivy_gourd', 6.05, -.45, E, 1.15, 'w'], ['F', 'rangoon_creeper', 8.05, -.45, E, 1.1, 'w'], ['H', 'ivy_gourd', -8.05, -.45, WEST, 1.1, 'w'], ['I', 'butterfly_pea', -4.05, -.45, WEST, 1.1, 'w'], ['K', 'ivy_gourd', -8.05, -.45, WEST, 1.1, 'w'],
  ['butterfly_pea', -14.9, -32.22, S, .86, 'w'], ['ivy_gourd', -14.9, -32.38, N, .82, 'w'], ['rangoon_creeper', 4.1, -32.12, S, .8, 'w'], ['butterfly_pea', 4.1, -32.28, N, .86, 'w'], ['rangoon_creeper', -1.9, -28.28, N, .8, 'w'], ['ivy_gourd', -1.9, -28.12, S, .82, 'w'],
  ['rangoon_creeper', -28.6, -15.12, S, .8, 'w'], ['butterfly_pea', -28.6, -15.28, N, .86, 'w'], ['ivy_gourd', -29.9, -41.28, N, .82, 'w'], ['ivy_gourd', 46.5, 45.72, N, .82, 'w'], ['butterfly_pea', 46.5, 45.88, S, .86, 'w'], ['rangoon_creeper', 55.5, 45.72, N, .8, 'w'], ['ivy_gourd', 55.5, 45.88, S, .82, 'w'],
  ['butterfly_pea', -17.1, 46.68, S, .86, 'w'], ['ivy_gourd', 26.5, -34.92, S, .82, 'w'], ['butterfly_pea', 21.3, -44.48, N, .86, 'w'],
  ...[[-41, 'ivy_gourd'], [-29, 'rangoon_creeper'], [-14, 'butterfly_pea'], [-2, 'ivy_gourd'], [34.8, 'butterfly_pea'], [47, 'rangoon_creeper'], [56, 'ivy_gourd']].map(([x, p]) => [p, x, -48.67, S, p === 'rangoon_creeper' ? .8 : .84, 'w']), // the railway's fence
], CLUSTERS = [ // at corners, fence ends and the feet of walls, with gaps between them
  ...[['peacock', -26.8, 15.3], ['oleander', -27, 42.5], ['oleander', -27.2, -46.7], ['peacock', 14.6, -33.3], ['oleander', 44.7, -42.3], ['peacock', 35.4, 50.8], ['oleander', 35.2, 61.4]].map(p => [...p, , .84]), // (just under 2 m: no see-through box)
  ['hibiscus', -26.4, -16.7], ['lantana', -25.1, -15.7], ['cogon', -26.2, -15.5], ['cogon', -25.6, -47], ['cogon', -26, -46], ['lantana', -25.2, 14.3], ['hibiscus', -26.4, 35.3], ['lantana', -25.1, 34.3], ['cogon', -25.3, 33.2], ['lantana', -25.1, 42.1], ['cogon', -25.5, 43.3], ['cogon', -25.2, 60.8], ['cogon', -25, 59.7],
  ['lantana', -17.6, 14.5], ['cogon', -18.7, 14.3], ['ixora', -17.4, 41.5], ['lantana', -15.5, 41.6], ['lantana', -8.2, 14.5], ['jasmine', -7, 14.7], ['ixora', 1.6, 14.5, , , 'soft'], ['crinum', 5.6, 14.5],
  ['lantana', 20.4, 14.6], ['cogon', 18.7, 14.9], ['ixora', 27.2, 14.7], ['hibiscus', 33.6, 14.85, , .8, 'w'], ['hibiscus', 36.8, 20.4, , .8, 'w'], ['lantana', 36.8, 21.9], ['zalat', 36.8, 30.9, , .85, 'w'], ['cogon', 36.5, 32.2], ['hibiscus', 25, 35.35, , .75, 'w'], ['lantana', 28.8, 35.5, , .85],
  ['ixora', 36.9, -22.4], ['lantana', 36.9, -38.3, , .9], ['cogon', 37.2, -39.3], ['ixora', 13.1, -17.9], ['lantana', 13, -23.4], ['cogon', 13, -24.4], ['cogon', 13.1, -34.4], ['jasmine', 7.2, -25.3], ['hibiscus', 6.2, -38.2],
  ['cogon', 43.2, -44.3], ['cogon', 43, -43.1], ['lantana', 43.4, -38.4], ['lantana', 36.7, 49.7], ['cogon', 36.9, 51.7], ['hibiscus', 44.7, 44.4], ['lantana', 43.3, 44.9], ['zalat', 45.6, 39.7], ['jasmine', 34.9, -10.4, , .9], ['crinum', -36.4, 3.9, , .9], ['ruellia', -31, 4.4], ['ruellia', -30.4, 4.2],
  ['zalat', 35.4, -7.6, , .9], ['lantana', 36.9, -6.3], ['hibiscus', 35.62, 2.0, , .9], ['lantana', 36.8, 3.7], ['jasmine', 43.5, 1.3], ['hibiscus', -14.6, -27, , .85], ['jasmine', -7.4, -27.2], ['lantana', -12.4, -33.9], ['ixora', -39.6, -3.1], ['crinum', -37.3, -4.4], ['lantana', -34.7, -42.3], ['zalat', -38.6, -41.9, , .9], ['hibiscus', 48.3, -6.4, , .9], ['jasmine', 49.8, 30.9], ['ruellia', 48.5, 34.6], ['ruellia', 49, 34.9],
], WET = [ // beside the drains, the pumps, the tanks; the hyacinth on the water itself (its height over the ground last)
  ...[[45.2, 13.6], [50.75, 13.6], [57.2, 13.6], [45.25, 58.4], [50.8, 58.4]].map(([x, z]) => ['hyacinth', x, z, , .42, 'w', .06]), ['hyacinth', 58.4, 58.2, , .9, 'w', .035], ['hyacinth', 56.9, 57.5, , .7, 'w', .035],
  ['taro', 59, 59.8], ['elephant_ear', 59, 56.6, , .9], ['taro', 43.7, 59.4], ['taro', 49.6, 59.4], ['taro', 50.4, 59.6, , .8], ['crinum', 46.5, 59.6], ['canna', 53.4, 59.6], ['canna', 53.9, 59.3, , .85],
  ['canna', 31, -42.6, , .95], ['canna', 30.8, -41.8, , .85], ['taro', 31.2, -39.7], ['taro', 36.9, -43.2, , .9], ['taro', -33.3, -25.4, , .9], ['canna', -33.4, -24.6, , .9], ['canna', -27, 28.7, , .9, 'w'], ['canna', 45, -15.5], ['taro', -35.3, -10.6], ['taro', 31.4, -24], ['taro', -13.6, -24.9, , .9],
  ['elephant_ear', -38.9, 33.6], ['taro', 48.4, -18.3], ['taro', 6.9, -10.5, , .85], ['elephant_ear', 47, 39.3, , .9],
], HOLY = [ // the kyaung's yard · the stupa's floor, in its corners, outside the round
  ['ixora', 25, 45.6, , .62, 'w'], ['ixora', 25, 46.5, , .62, 'w'], ['ixora', 25, 47.4, , .62, 'w'], ['crinum', 24.95, 44.1, , .75, 'w'], ['ixora', 29.6, 16.75, , .55, 'w'], ['ixora', 30.5, 16.75, , .55, 'w'], ['ixora', 32.5, 16.75, , .55, 'w'], ['ixora', 33.4, 16.75, , .55, 'w'],
  ['thabyay', 16.24, 22.9, 0, .7, 'w'], ['thabyay', 16.24, 27.1, 1, .7, 'w'], ['thabyay', 15.75, 43.6, 2, .75, 'w'], ['thabyay', 15.75, 48.2, 3, .75, 'w'],
  ['frangipani', 24.5, 42.1, , .63, 'w'], ['crinum', 34.8, 20.2, , .8, 'w'], ['periwinkle', 18.4, 34, , , 'w'], ['jasmine', 34.9, 30.4, , .75, 'w'], ['marigold', 28.8, 33.6, , , 'w'], ['marigold', 29.3, 33.7, , , 'w'],
], EDGES = [ // the ward's edges and the empty lots: at their sides and corners, the middle stays open
  ['bamboo', -43.2, -46.4], ['bamboo', -36.2, -47, , .9], ['bamboo', 57.8, -46.6], ['bamboo', 56, -47.2, , .8], ['bamboo', -43.6, 62], ['bamboo', -34.8, 62.2, , .9], ['bamboo', 58.4, 62], ['bamboo', -43.6, 36.6, , .9], ['bamboo', 49.8, 62, , .9], // (nobody's way goes by these: no see-through box)
  ['lantana', -44.3, -37], ['lantana', -44.5, 4.6], ['lantana', -44.4, 33.6], ['lantana', -40.2, 62.6], ['lantana', -29.6, 62.4], ['lantana', 58.8, -41.6], ['lantana', 59, -17], ['lantana', 59.2, 24.8], ['lantana', 58.9, 35.6], ['hibiscus', 52.6, 25.4], ['zalat', -31.6, 35.4], ['hibiscus', 47.6, 62.2], ['lantana', 52.6, 62.4],
];
const BEDS = [[31.4, 18.1, .62], [32.4, 31.6, .62]], JAR = [19.6, 33.6];
// what stands over 2 m: one see-through box round each line (a clump), built last
const CLUMPS = {
  edges: [[['bamboo', 49.4, 36.6, , .85]], [['banana', 57.2, 33], ['banana', 55.7, 34.3, , .75]], [['banana', 54.2, -4.6, , .9]], [['papaya', -36.6, 34.4]], [['moringa', 53.4, 36.8]]],
  holy: [[['frangipani', 31.4, 18.1, , .9]], [['frangipani', 32.4, 31.6, , .8]]],
  verges: [[['ngu', -32.4, 3.65, , .9]], [['ngu', -26.5, 17.7, , .95]], [['ngu', 35.3, 43.5]], [['ngu', 55.6, 41.6]], [['frangipani', -27.4, 61.6, , .85]]],
  yards: [[['n1', 'papaya', 2.7, 2.6]], [['n3', 'papaya', 2.75, 2.7, , .9]], [['r2', 'papaya', -2.8, 3.4, , .95]], [['w1', 'papaya', 2.8, 2.9, , .9]], [['papaya', 48, -33.2]], [['papaya', 26.8, -38.2]],
    [['r1', 'moringa', 2.7, 2.6, , .9]], [['w2', 'moringa', 2.75, 3.4, , .85]], [['moringa', 16.6, -30.8]], [['moringa', 57.4, -12.6]],
    [['banana', -42.6, -42.4], ['banana', -43.6, -40.4, , .75]], [['banana', 47.4, -42.9], ['banana', 46.9, -44.6, , .75]], [['banana', -43.0, 59.0], ['banana', -41.4, 60.4, , .75]]],
};
// (T32: the rows that lay where the drains run now stand on their banks; no row was put in or taken out, so the dice of every other plant stay)
// weeds in groups of three to five along a line: [x0, z0, x1, z1, how far either side, groups, which (g grass, d creeping daisy, m mimosa, t tridax, c cogon)]
const LOW = new Set(['grass', 'creeping_daisy', 'mimosa', 'tridax', 'cogon']);
const WEED = { g: 'grass', d: 'creeping_daisy', m: 'mimosa', t: 'tridax', c: 'cogon' };
const WEEDS = [
  [-44.6, -46, -44.6, -30, .4, 5, 'ccg'], [-42, -47.4, -27, -47.4, .7, 4, 'ccg'], [-44.6, 15, -44.6, 37, .4, 4, 'cgg'], [-44.6, 42, -44.6, 61, .4, 4, 'ccg'], [-42, 62.8, -26, 62.8, .6, 4, 'cgt'], [59.6, -46, 59.6, -3, .8, 8, 'ccg'], [59.6, 18, 59.6, 38, .8, 4, 'ccg'], [59.6, 42, 59.6, 62, .8, 4, 'ccg'], [43, 62.8, 58, 62.8, .6, 4, 'cgt'], [44, -47.6, 55, -47.6, .5, 3, 'ccg'], // the edges
  [-41, -42.5, -27, -45.5, 1.2, 3, 'gtc'], [-42, 31.6, -28, 32.6, .8, 3, 'gdt'], [44, 40.6, 58, 43.6, 1, 3, 'gtd'], [52.6, 27, 52.6, 38, .8, 3, 'gct'], [15, -36.5, 22, -36, 1, 2, 'gt'],                                                          // the lots, thinly
  [-25.2, -44.5, -25.2, -16, .3, 6, 'ggdt'], [-25.2, -11, -25.2, 4.5, .3, 4, 'gdm'], [-24.5, 14, -24.5, 22, .4, 2, 'gt'], [-24.5, 28.5, -24.5, 36, .4, 2, 'gdc'], [-24.5, 41, -24.5, 61, .4, 5, 'gtm'],                              // W-street, its west side
  [-19.7, -44.4, -19.7, -37.4, .15, 2, 'gt'], [-19.6, -36, -19.6, -18, .3, 4, 'gdm'], [-18.7, 14, -18.7, 36, .4, 5, 'gdt'], [-19.5, 45, -19.5, 61, .4, 4, 'gtd'],                                                                  // … its east side
  [-14.5, -16.36, 7.7, -16.36, .14, 5, 'gt'], [13.2, -16.4, 13.2, -23, .3, 3, 'gd'], [-19, -11.2, 7.6, -11.2, .25, 5, 'gmt'], [12.6, -11.2, 37, -11.2, .25, 4, 'gt'],                                                            // N-street
  [-18, 36.25, 9, 36.25, .2, 5, 'gt'], [17, 36.25, 37, 36.25, .2, 4, 'gm'], [-19, 41.2, -11.5, 41.2, .3, 2, 'gd'], [-44, 41.4, -26, 41.4, .8, 4, 'ggct'],                                                                       // F-street
  [37.6, -44, 37.6, -17, .35, 6, 'gdt'], [37.6, 14, 37.6, 36, .35, 5, 'gmd'], [37.5, 41, 37.5, 54.5, .4, 4, 'gt'], [43.2, -44.5, 43.2, -37, .3, 2, 'gd'], [43.25, -34, 43.25, -19, .35, 3, 'gt'], [43.25, 24, 43.25, 37, .35, 3, 'gm'], [43.3, 41, 43.3, 60, .4, 5, 'gdt'], // E-street
  [-23, -48.4, 7, -48.4, .2, 6, 'gt'], [28.5, -48.4, 41, -48.4, .2, 3, 'gd'], [7.9, -36.5, 7.9, -17, .3, 5, 'gdm'], [12.4, -38, 12.4, -17, .3, 5, 'gt'],                                                                       // the rail lane, the station lane
  [-45, 5.35, -25, 5.35, .3, 4, 'gt'], [-45, 14.4, -25, 14.4, .3, 4, 'gdm'], [-19, 14.4, 9, 14.4, .3, 6, 'gtm'], [17, 14.4, 37, 14.4, .3, 4, 'gd'],                                                                         // the main street, behind its pavements
  [-19, -31.4, 7.6, -31.4, .3, 5, 'gtm'], [-19, -29.1, 7.6, -29.1, .3, 5, 'gd'], [-40.6, -21, -40.6, -2, .3, 4, 'gt'], [-40, 1.9, -25, 1.9, .3, 3, 'gd'], [-44.4, -27, -44.4, 1, .3, 5, 'ggc'],                                // the mango path, the west loop
];

export function buildGreen(W) {
  if (!has('pl_grass')) return;
  const { THREE, cyl, solid } = W, cells = new Map(), list = [], skip = [], [KX, KZ] = D.BALL, [PX, PZ] = D.SWINGS;
  let s = 30112; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, pick = a => a[(rnd() * a.length) | 0];
  // ---------- where nothing may stand ----------
  const points = (o, out = []) => { if (Array.isArray(o)) { const a = typeof o[0] === 'string' ? o.slice(1) : o; if (typeof a[0] === 'number') { if (typeof a[1] === 'number') out.push([a[0], a[1]]); } else for (const v of o) points(v, out); } else if (o && typeof o === 'object') { if ('x0' in o) return out; for (const v of Object.values(o)) points(v, out); } return out; };
  const { SEATS, ROUND, PIGEONS, GOALS, TRAIN, ...THINGS } = PLAY, F = LIFE.FOLK;
  const near = [...PLAY.BIKES.map(b => [...b.at, 1.75]), ...PLAY.SEESAWS.map(([x, z]) => [x, z, 2.6]), ...points([THINGS, SEATS, F.STILL, F.STATIONS, LIFE.BROWSE, MARBLES, DAY1.PETS]), ...PIGEONS.map(p => [...p.at, p.r]), [...D.MAYTHU_YARD, 2.4]], story = points([DAY1, M1, M2, M6, LIFE.KNOTS, LIFE.KADAW]);
  const lines = [...F.ROUNDS, ...F.RIDES].flatMap(({ way }) => way.map((p, i) => [...p, ...way[(i + 1) % way.length]])).concat([[10.6, 13, 10.6, 36.5], [11.8, 13, 11.8, 36.5], [14.2, 13, 14.2, 36.5], [15.4, 13, 15.4, 36.5]], [LIFE.TO_KYAUNG, LIFE.MARKET_IN, LIFE.MARKET_OUT, M6.HOME_WAY].flatMap(l => l.slice(1).map((p, i) => [...l[i], ...p])));
  const floors = [...RECTS.filter(r => !r.bare && r.c !== '#f3ecdc'), { x0: KX - 14, x1: KX + 14, z0: KZ - 9, z1: KZ + 9 }, { x0: PX - 6, x1: PX + 6, z0: PZ - 4, z1: PZ + 4 },
    ...[[23.4, 24.6, -44.9, -25.8], [12, 23.4, -27, -25.8], [42, 54.6, -36.8, -35.6], [53.4, 54.6, -35.6, -9.8], [42, 53.4, -11, -9.8], [-14.7, -13.5, 44.8, 56]].map(([x0, x1, z0, z1]) => ({ x0, x1, z0, z1 }))]; // the worn paths through the beds (plots.js, gardens)
  const off = (x, z, [a, b, c, d]) => { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return Math.hypot(x - a - u * t, z - b - v * t); };
  const from = (x, z, b) => Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.z0 - z, 0, z - b.z1)); // how far outside a rectangle
  const aprons = Object.entries({ A: 2, B: 3, C: 3, D: 4, F: 4, G: 4, H: 4, I: 2, J: 3, K: 4, L: 3 }).map(([k, n]) => { const [x, z, q] = HOUSE[k], u = Math.round(Math.sin(q)), v = Math.round(Math.cos(q)), w = u ? 2.6 : n * 2 + .3, d = u ? n * 2 + .3 : 2.6; return { x0: x + .3 * u - w, x1: x + .3 * u + w, z0: z + .3 * v - d, z1: z + .3 * v + d }; });
  const had = W.solids.slice(); // (what stood there before the plants)
  function why(part, x, z, size, wall) {
    const [r0, h0] = PART[part], r = r0 * size, h = h0 * size;
    if (x < BOUNDS.x0 + .4 || x > BOUNDS.x1 - .4 || z > BOUNDS.z1 - .4 || z < -50) return 'the edge';
    for (const [a, b, c = 1.2] of near) if (Math.hypot(x - a, z - b) < c + r * .6) return `in use (${a}, ${b})`;
    if (h > .5) for (const [a, b] of story) if (Math.hypot(x - a, z - b) < 3) return `the story (${a}, ${b})`;
    for (const l of lines) if (off(x, z, l) < .4 + r * .6) return `a way (${l})`;
    const d = Math.min(...floors.map(b => from(x, z, b))); if (d < (wall ? .01 : h > .5 ? r * .7 : .08)) return 'a road or a court'; if (h > 1.25 && !wall && d < 2) return `${d.toFixed(1)} m from a road, ${h.toFixed(1)} m high`;
    if (!wall && Math.hypot(x - ROUND.at[0], z - ROUND.at[1]) < ROUND.r1 + r * .6) return 'round the stupa';
    if (h < .4 && !wall && aprons.some(b => from(x, z, b) < .1)) return 'swept earth before a brick line';
    if (!wall) for (const b of had) if (from(x, z, b) < Math.min(.45, r * .5)) return `something stands there (${b.x0.toFixed(1)}, ${b.z0.toFixed(1)})`;
    return '';
  }
  const WALLED = /^(n|r|w)\d|^ws$|^mt$/; /* (a yard: the .9 m wall is between it and the road) */
  const at = row => { if (!HOUSE[row[0]]) return row; const [k, part, dx, dz, ry, ...o] = row, [x, z, q] = HOUSE[k]; return [part, x + dx * Math.cos(q) + dz * Math.sin(q), z - dx * Math.sin(q) + dz * Math.cos(q), ry === undefined ? undefined : ry + q, o[0], o[1] ?? WALLED.test(k), o[2]]; };
  const into = kind => ({ M: c => c, mesh(g, color, x, y, z) { const m = new THREE.Object3D(), k = [kind.cell, Math.floor((x - BOUNDS.x0) / kind.cell), Math.floor((z - BOUNDS.z0) / kind.cell)].join(); m.position.set(x, y, z); if (!cells.has(k)) cells.set(k, { kind, l: [] }); cells.get(k).l.push({ g, o: m, color: new THREE.Color(color) }); return m; } }), weedy = into(WEEDY), big = into(BIG); // what place() needs of a world: here it only collects
  function plant(row, { must = true, to } = {}) {
    const [part, x, z, ry = rnd() * Math.PI * 2, size = .92 + rnd() * .16, wall, y] = at(row), [, , hit, dye] = PART[part], tint = dye && (rnd() < .5 ? dye[0] : pick(dye)), no = why(part, x, z, size, wall);
    if (no) { if (must) skip.push(`${part} (${x.toFixed(1)}, ${z.toFixed(1)}): ${no}`); return; }
    const y0 = y ?? W.ground(x, z), h = PART[part][1] * size, turned = at(row)[3], face = turned !== undefined && Math.abs(Math.sin(turned * 2)) < .01 ? turned : HOUSE[row[0]]?.[2] ?? null, sway = { up: (LIMP[part] ?? .16) * h * (wall ? .5 : 1), y0: y0 + h * (CROWN[part] ?? 0), y1: y0 + h, ph: Math.abs(x * .13 + z * .17) % 1, ...(wall && face !== null ? { ax: Math.cos(face), az: -Math.sin(face) } : {}) };
    if (!place(to ?? (LOW.has(part) ? weedy : big), 'pl_' + part, x, y0, z, { ry, s: size, tint, sway })) return;
    if (hit && wall !== 'soft' && !(z > 40 && x > -11 && x < 34)) solid(x, z, hit, hit); /* (nothing new to bump into in the south town's old part) */ list.push({ part, x, z, s: size, h: PART[part][1] * size, wall: !!wall });
  }
  // on the stupa's floor: a whitewashed ring of earth for what has a trunk, a big glazed jar of water for the lotus
  for (const [x, z, r0] of BEDS) { const y = W.ground(x, z); cyl(r0, r0 + .05, .16, '#fbf4e6', x, y, z, 12); cyl(r0 - .1, r0 - .1, .02, '#a57c58', x, y + .16, z, 12, { cast: false }); }
  { const [x, z] = JAR, y = W.ground(x, z); cyl(.4, .27, .6, '#6a4a34', x, y, z, 12); cyl(.43, .43, .07, '#7d5a40', x, y + .56, z, 12); cyl(.36, .36, .01, '#5f8f96', x, y + .63, z, 12, { cast: false }); solid(x, z, .7, .7); plant(['lotus', x, z, .6, .62, 'w', y + .64]); }
  for (const row of [...YARDS, ...FRONTS, ...WALLS, ...CLUSTERS, ...WET, ...HOLY, ...EDGES]) plant(row);
  for (const [x0, z0, x1, z1, wide, n, mix] of WEEDS) for (let i = 0; i < n; i++) {
    const t = (i + .15 + rnd() * .7) / n, cx = x0 + (x1 - x0) * t, cz = z0 + (z1 - z0) * t, a = Math.atan2(z1 - z0, x1 - x0), k = 3 + (rnd() * 2.4 | 0), first = pick([...mix]);
    for (let j = 0; j < k; j++) { const u = (rnd() - .5) * 2.2, v = (rnd() * 2 - 1) * wide; plant([WEED[j < 2 ? first : rnd() < .6 ? 'g' : pick([...mix])], cx + u * Math.cos(a) - v * Math.sin(a), cz + u * Math.sin(a) + v * Math.cos(a), undefined, .85 + rnd() * .4], { must: false }); } }
  // T27's bananas (plots.js keeps what you bump into): a clump for every one, two or three that stand together
  const near3 = []; for (const b of BANANAS) { const c = near3.find(l => l.some(q => Math.hypot(q[0] - b[0], q[1] - b[1]) < 2.6)); c ? c.push(b) : near3.push([b]); }
  for (const l of near3) W.occluder(() => l.forEach(([x, z], i) => { const size = [.95, .72, .6][i] ?? .6; place(W, 'pl_banana', x, W.ground(x, z), z, { ry: x * 1.7 + z, s: size, sway: { up: .36 * size, y0: .8 * size, y1: 2.96 * size, ph: Math.abs(x * .13 + z * .17) % 1 } }); list.push({ part: 'banana', x, z, s: size, h: 2.97 * size, old: true }); }), { low: true });
  for (const l of Object.values(CLUMPS).flat()) W.occluder(() => l.forEach(r => plant(r, { to: W })), { low: true });
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }); mat.userData.sway = true; W.dress(mat);
  const squares = [...cells.values()].map(({ kind, l }) => { const m = new THREE.Mesh(weld(l.map(({ g, o, color }) => { o.updateMatrix(); return { g, m: o.matrix, color, sway: o.userData.sway }; }), { color: true }), mat); m.receiveShadow = true; m.customDepthMaterial = W.wind.depth; W.scene.add(m);
    return { m, kind, at: [...new Set(l.map(({ o }) => o.position.x + ',' + o.position.z))].map(k => k.split(',').map(Number)) }; });
  // a square is drawn while one plant of it is near enough to the camera, and into the shadow picture (12 m round where the camera looks) while one can be in it
  const close = (l, p, r) => l.some(([x, z]) => (x - p.x) ** 2 + (z - p.z) ** 2 < r * r);
  W.tick(() => { const eye = W.cam.position, to = W.orbit?.state.target ?? W.player.g.position, back = Math.max(0, eye.distanceTo(to) - 11); /* zoomed out: as much farther */ for (const { m, kind, at: l } of squares) { m.visible = close(l, eye, kind.far + back); m.castShadow = kind.cast && close(l, to, 19); } });
  W.green = { list, skip, squares: squares.map(q => q.m) };
}
