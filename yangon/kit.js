// yangon/kit.js — T27 parts K1 and K2 (docs/plans/T27-kit.md): the parts of art/town.glb in a row on a plain yard, in the game's light, with the
// ordinary kid walking among them and each one's name on a board. Page: kit.html. A tool for the creator, not part of the game.
// kit.html?set=plants: the forty plants of art/plants.glb instead (T30, docs/plans/T30-plants.md), each with the colours the game may pass.
//   ?set=core: T29's row, the old core's buildings made anew (docs/plans/T29-core-look.md), a grown-up by each door
//   ?set=flats: T37's parts for the flats and the shop-houses (docs/plans/T37-flats.md)
//   ◀ ▶ go from part to part (?at=3 or ?at=pole_tangle starts at one) · walk with the stick / WASD · Z C or ⟲ ⟳ turn · wheel / pinch zoom
// The parts are put down with place() like the town's, so bake() merges them; the swing hangs with hang() and swings.
// The ?v= below are the game's of the day this was written; an older number still loads today's file, so they need no bumping.
import { createWorld, PAL } from '../world.js?v=45';
import { makeCast, earBlush } from '../cast.js?v=36';
import { has, hang, model, place } from '../props.js?v=9';
import { shwedagon } from './set.js?v=50';

const $ = id => document.getElementById(id), P = new URLSearchParams(location.search);
// name · Burmese · w = room it takes in the row · ry = turned, to show its better side · kid = where he stands, from the part's middle · z = zoom · r = what you bump into (half w, half d)
const KIT = [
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
  // ---- the second batch (K2). at = [half w, half d, x, z] boxes you bump into, for the ones you can walk into or under
  ['stupa', 'စေတီ', { w: 7.4, kid: [1.15, 3], z: 1.35, off: -.6, r: [1.92, 1.92] }],
  ['dhamma_hall', 'ဓမ္မာရုံ', { w: 10, kid: [1.7, 2.9], off: -1, r: [3.3, 2.2] }],
  ['rail_halt', 'ဘူတာရုံလေး', { w: 10.5, kid: [-.3, 1.3], r: [4, .8] }],
  ['timber_house', 'သစ်သားအိမ်', { w: 8, kid: [-.1, 2.2], off: -.8, r: [2.1, 1.7] }],
  ['mango_tree', 'သရက်ပင်', { w: 6.6, kid: [.95, .9], r: [.32, .32] }],
  ['row_house', 'တန်းလျား', { w: 14.5, kid: [.2, 1.9], off: -.9, r: [2, 1.45], rz: -.45, look: [{ x: -4 }, { x: 0, tint: { wall: '#bfd9c4', door: '#8a5a3a' } }, { x: 4, tint: { wall: '#f4e6c8', door: '#5585bd' } }] }],
  ['rail_track', 'ရထားလမ်း', { w: 14, kid: [.9, 1.35], r: null, look: [{ x: -3 }, { x: 3 }] }],
  ['rail_gate', 'ရထားဂိတ်', { w: 8.6, kid: [.35, .75], r: null, look: [{ x: -1 }], at: [[.75, .65, -2.65, -.5], [2.3, .12, .9, 0]] }],
  ['goal_post', 'ဂိုးတိုင်', { w: 5, kid: [.55, .55], r: null, at: [[.06, .06, -1.5, 0], [.06, .06, 1.5, 0], [1.5, .08, 0, -.9]] }],
  ['swing_set', 'ကျောင်းဒန်း', { w: 5, kid: [0, .95], r: [1.35, .3] }],
  ['bench_shade', 'ဇရပ်', { w: 5, kid: [.0, 1.15], r: [1.15, .75] }],
  ['cycle_repair', 'စက်ဘီးပြင်ဆိုင်', { w: 4.4, kid: [1.35, .6], r: [1.1, .5] }],
  ['tailor_table', 'စက်ချုပ်ဆိုင်', { w: 3.6, kid: [.95, .4], r: [.55, .35] }],
  ['lottery_table', 'ထီဆိုင်', { w: 6.2, kid: [-.2, .85], r: [.5, .4], look: [{ x: -1.2 }, { x: 1.2, tint: { shade: '#2f6fb0', shadeb: '#fbf4e6' } }] }],
  ['flower_stall', 'ပန်းဆိုင်', { w: 4, kid: [1.15, .6], r: [.8, .5] }],
  ['ice_cart', 'ရေခဲခြစ်လှည်း', { w: 4.2, kid: [1.1, .6], r: [.75, .4] }],
  ['book_rack', 'စာအုပ်အငှားဆိုင်', { w: 4, kid: [-.3, .85], r: [.75, .35] }],
  ['rice_bins', 'ဆန်ဆိုင်', { w: 4.2, kid: [1.25, .55], r: [.95, .55] }],
  ['drain_slab', 'ရေမြောင်း', { w: 10, kid: [.6, .85], r: null, look: [{ x: -2 }, { x: 2 }] }],
  // T32: the parts of yangon/drains.js; there the water is drawn for the whole net, here a strip of still water lies in them
  ['drain_run', 'ရေမြောင်း (အဖုံးမပါ)', { w: 6, kid: [.6, .85], r: null }], ['drain_cover', 'မြောင်းဖုံး', { w: 4.6, kid: [.1, .9], r: null, look: [{ x: -.5 }, { x: .5 }] }], ['drain_cover_broken', 'မြောင်းဖုံး (ကျိုး)', { w: 3.6, kid: [.9, .7], r: null }], ['drain_grate', 'သံဇကာ', { w: 3.6, kid: [.9, .7], r: null }],
  ['drain_end', 'မြောင်းဝ', { w: 3.6, kid: [.8, .6], ry: -.6, r: null }], ['drain_plank', 'ပျဉ်တံတား', { w: 3.6, kid: [.9, .7], r: null }], ['drain_pipe', 'ရေဆိုးပိုက်', { w: 3.2, kid: [.8, .5], ry: .5, r: null }], ['drain_sludge', 'မြောင်းနုန်း', { w: 3.4, kid: [1, .5], r: null }], ['drain_slipper', 'ဖိနပ်တစ်ဖက်', { w: 3, kid: [.7, .4], r: null }], ['paper_boat', 'စက္ကူလှေ', { w: 3, kid: [.7, .4], r: null }],
  ['mural_wall', 'ပန်းချီနံရံ', { w: 6, kid: [.05, .75], r: [2, .12] }],
  ['bamboo_barrier', 'ဝါးအတား', { w: 5.6, kid: [-.1, 1.05], r: [1.6, .7] }],
  ['fence_bamboo', 'ဝါးခြံစည်းရိုး', { w: 4.4, kid: [.5, .7], r: [1.5, .08] }],
  ['fence_gap', 'ခြံပေါက်', { w: 4.6, kid: [1, .75], r: null, at: [[.5, .08, -1, 0], [.5, .08, 1, 0]] }],
  ['swing_bough', 'ဒန်းကိုင်း', { w: 5.6, kid: [.85, .5], r: null, at: [[.3, .3, -1.75, 0]] }],
];
// T30 · name · Burmese (the creator's to correct; tridax has none yet) · how wide it is · the other colours it comes in
const PLANTS = [
  ['pl_hibiscus', 'ခေါင်ရမ်း', 2, { flower: '#f08aa8' }, { flower: '#f2c84a' }],
  ['pl_bougainvillea', 'စက္ကူပန်း', 2.5, { flower: '#f08a3c' }, { flower: '#fbf7ee' }],
  ['pl_ixora', 'ပုဏ္ဏရိပ်', 1.5, { flower: '#f08a3c' }, { flower: '#f2c84a' }],
  ['pl_jasmine', 'စံပယ်', 1.3],
  ['pl_frangipani', 'တရုတ်စကား', 3.2, { flower: '#f08aa8' }],
  ['pl_oleander', 'နွယ်သာကီ', 2.3, { flower: '#fbf7ee' }, { flower: '#d8323a' }],
  ['pl_peacock', 'စိန်ပန်းကလေး (ဒေါင်းဆုပ်)', 2.3],
  ['pl_zalat', 'ဇလပ်', 1.9],
  ['pl_lantana', 'စိန်နားကပ်', 1.6],
  ['pl_thabyay', 'သပြေ', 1.3],
  ['pl_ngu', 'ငုဝါ', 2.8],
  ['pl_canna', 'ဗုဒ္ဓသရဏ', 1.2, { flower: '#f2c84a' }],
  ['pl_crinum', 'ကိုယ်ရံကြီး', 1.6],
  ['pl_ruellia', 'စင်ဒရဲလားပန်း', .9],
  ['pl_periwinkle', 'သင်္ဘောမညိုး', .7, { flower: '#fbf7ee' }],
  ['pl_marigold', 'ထပ်တရာ', .7, { flower: '#f2d84a' }],
  ['pl_cockscomb', 'ကြက်မောက်', .7, { flower: '#f08aa8', flowerb: '#f6b3c4' }],
  ['pl_portulaca', 'ဆယ်နာရီပန်း', .8],
  ['pl_adenium', 'မလေးစကား', .8],
  ['pl_croton', 'ရွက်လှ', .9],
  ['pl_ti', 'ဇော်ဂျီတောင်ဝှေး', 1.1, { leaf: '#6f9a4a', leafb: '#8cbf5e' }],
  ['pl_snake', 'နဂါးစက်', .6],
  ['pl_chilli', 'ငရုတ်ပင်', .7],
  ['pl_rangoon_creeper', 'ထားဝယ်မှိုင်း', 2.4],
  ['pl_butterfly_pea', 'အောင်မဲညို', 2.4],
  ['pl_ivy_gourd', 'ကင်းပုံ', 2.4],
  ['pl_creeping_daisy', 'ပန်းဗိဇပ်', 1.1],
  ['pl_mimosa', 'ထိကရုံး', .9],
  ['pl_tridax', 'tridax daisy', .7],
  ['pl_grass', 'မြေဇာမြက်', .6],
  ['pl_cogon', 'သက်ကယ်', .9],
  ['pl_taro', 'ပိန်း', 1.3],
  ['pl_elephant_ear', 'ဆင်နားရွက်ပိန်း', 1.8],
  ['pl_hyacinth', 'ဗေဒါ', 1.2],
  ['pl_lotus', 'ပဒုမ္မာကြာ', 1.3, { flower: '#fbf7ee', flowerb: '#fbf7ee' }],
  ['pl_banana', 'ငှက်ပျော', 2.8],
  ['pl_papaya', 'သင်္ဘော', 2.2],
  ['pl_moringa', 'ဒန့်သလွန်', 2.5],
  ['pl_lemongrass', 'စပါးလင်', 1.2],
  ['pl_bamboo', 'ဝါး', 2.6],
].map(([n, my, w, ...tints]) => { const step = w + .35, k = tints.length, W = step * (k + 1), big = w > 2, tall = ['pl_frangipani', 'pl_ngu', 'pl_banana', 'pl_papaya', 'pl_moringa', 'pl_bamboo'].includes(n);
  return [n, my, { w: Math.max(3.2, W + 1.4), kid: [W / 2 + .1, big ? .7 : .45], z: tall ? 1.2 : 1, r: null, look: [undefined, ...tints].map((tint, i) => ({ x: (i - k / 2) * step, tint })) }]; });
// ---- ?set=core (T29). roof = a second part put on it with model(), as the market will · man = the grown-up, by the door (x, z, the floor's height) · signs = [words, back, front, w, h, x, y, z, ry, size]: the names that
// yangon/set.js draws, where the part has its bare board for them · more(X, Z) = what else stands there in the game
const counters = (d, ...rows) => (X, Z) => rows.forEach((cuts, k) => { for (let i = 0; i < cuts.length; i += 2) { const a = cuts[i], b = cuts[i + 1], z = Z + (k ? 1 : -1) * (d / 2 - .6); W.box(b - a, .5, .7, '#bfb6a8', X + (a + b) / 2, .06, z); W.box(b - a + .04, .06, .74, '#e4dccd', X + (a + b) / 2, .56, z); W.solid(X + (a + b) / 2, z, b - a, .7); } });
const SCHOOL_SIGN = [['အ.မ.က (၁၂) · အခြေခံပညာ မူလတန်းကျောင်း', '#4f8f5a', '#fff6ea', 6.4, .42, 0, 2.18, 2.13, 0, 34]];
const TEA_SIGNS = [[0, 3.375, 0, 7.2, 6.77], [0, -3.375, Math.PI, 7.2, 6.77], [-3.785, 0, -Math.PI / 2, 4.8, 4.6]].flatMap(([x, z, ry, a, b]) => [['ရွှေလမင်း လက်ဖက်ရည်ဆိုင်', '#c8553d', '#ffe7a3', a, .62, x, 2.6, z, ry, 30], ['လက်ဖက်ရည် · ပလာတာ · ပေါက်စီ · မုန့်ဟင်းခါး', '#fbf4e6', '#5a3a8a', b, .3, x, 2.07, z, ry, 20]]);
const CORE = [
  ['home_house', 'မောင်မောင့်အိမ်', { w: 9, kid: [.4, 2.1], off: -1.6, r: [2.75, 1.75], man: [-.2, 1.65], signs: [['အမှတ် ၁၂', '#fff6ea', '#5a3550', .9, .3, -1.2, 2.11, 2.795, 0, 46]] }],
  ['yard_house_pink', 'ခြံဝင်းအိမ် (ပန်းရောင်)', { w: 6.6, kid: [.1, 2], off: -1.8, r: [1.6, 2.3], man: [-.35, 1.15] }],
  ['yard_house_teal', 'ခြံဝင်းအိမ် (စိမ်းပြာ)', { w: 6.2, kid: [-.1, 2], off: -1.8, r: [1.3, 2.3], man: [-.45, 1.15] }],
  ['htoo_house', 'ထူးထူးတို့အိမ်', { w: 8.2, kid: [.6, 2], off: -1.6, r: [2.3, 1.6], man: [-.05, 1.3] }],
  ['market_shed_a', 'ဈေးရုံ', { w: 24, kid: [.6, 1.6], off: -1.2, r: null, roof: 'market_shed_a_roof', man: [-7.1, -1.2], more: counters(3, [-8.8, -7.75, -6.65, 2.65, 3.75, 8.8], [-8.8, -7.75, -6.65, .75, 1.85, 8.8]), signs: [['ရပ်ကွက် ဈေး', '#c8553d', '#ffe7a3', 3, .55, 0, 2.58, 1.55, 0, 60]] }],
  ['market_shed_b', 'ဈေးရုံ (တောင်ဘက်)', { w: 24, kid: [.6, 1.6], off: -1.4, r: null, roof: 'market_shed_b_roof', man: [2.2, -1.4], more: counters(3.2, [-8.8, -2.55, -1.45, .05, 1.15, 2.65, 3.75, 5.25, 6.35, 8.8], [-8.8, 8.8]) }],
  ['kyaung', 'ဘုန်းကြီးကျောင်း', { w: 10, kid: [.5, 2.1], off: -2, r: [3.2, 2.1], man: [-1.35, .8] }],
  ['kyaung_gate_roof', 'ဘုန်းကြီးကျောင်း မုခ်ဦး', { w: 5.4, kid: [.3, 1.2], off: 0, y: 2.5, r: null, man: [-.35, .5], more: (X, Z) => { for (const s of [-1, 1]) { W.box(.4, 2.2, .4, '#fbf4e6', X + s, .02, Z); W.solid(X + s, Z, .4, .4); } W.box(2.4, .3, .4, '#fbf4e6', X, 2.2, Z); } }],
  ['trike_stand', 'ဆိုက်ကားဂိတ်', { w: 6, kid: [.5, 1.7], off: -.4, r: null, man: [-.4, -.1], signs: [['ဆိုက်ကားဂိတ်', '#2f6f8f', '#fff6ea', 1.8, .4, 0, 2.08, .925, 0, 60]] }],
  ['tea_hall', 'လက်ဖက်ရည်ဆိုင်', { w: 11, kid: [.5, 1.7], off: -2.6, r: [3.5, 1.35], rz: -1.4, man: [-.4, -.4, .07], signs: TEA_SIGNS }],
  ['school_block', 'မူလတန်းကျောင်း', { w: 12.4, kid: [.6, 1.9], off: -1.5, r: [4.5, 1.2], man: [-1.25, .15, .07], signs: SCHOOL_SIGN }],
  ['school_block_3', 'မူလတန်းကျောင်း (တံခါး ၃ ပေါက်)', { w: 12.4, kid: [.6, 1.9], off: -1.5, r: [4.5, 1.2], man: [-1.25, .15, .07], signs: SCHOOL_SIGN }],
];
// ---- ?set=flats (T37): a storey's part stands on the ground, so what is under its floor is not seen; what hangs on a front hangs at its own height
const up = (n, my, o = {}) => [n, my, { w: 4, kid: [.6, 1.3], off: -.6, r: null, y: .18, ...o }], FLATS = [
  up('bay_door', 'ဝရန်တာ · သံဇကာတံခါး'), up('bay_shutters', 'ဝရန်တာ · ရွက်လှဲတံခါး'), up('front_plain', 'လက်ရန်း (ရိုးရိုး)'), up('front_curly', 'လက်ရန်း (ပန်းနွယ်)'), up('front_cage', 'သံဇကာ အပြည့်'), up('stair_storey', 'လှေကား (အပေါ်ထပ်)'), up('stair_ground', 'လှေကားဝ', { y: 0 }),
  up('flat_ground', 'မြေညီထပ် အခန်း', { y: 0 }), up('shop_ground', 'ဆိုင်ခန်း', { y: 0, off: 0, man: [-.3, -.9] }), up('parapet', 'ခေါင်မိုးစွန်း'), up('wash_pole', 'အဝတ်လှန်းဝါး', { w: 3.2 }), up('awning_zinc', 'သွပ်အမိုး', { w: 3.2, y: 0 }), up('aircon', 'အဲယားကွန်း', { w: 3 }), up('dish', 'စလောင်း', { w: 3 }),
  up('downpipe', 'ရေပိုက်', { w: 3 }), up('rail_pots', 'ပန်းအိုး', { w: 3 }), up('shop_counter', 'ကောင်တာ', { y: 0 }), up('shop_shelves', 'ကုန်စင်', { y: 0 }),
];
const SET = P.get('set') ?? 'town', ROW = { plants: PLANTS, core: CORE, flats: FLATS }[SET] ?? KIT;
const LEN = ROW.reduce((a, r) => a + r[2].w, 0), B = { x0: -9, x1: LEN + 8, z0: -7, z1: 16 };
const path = z => z > 1.9 && z < 4.6, ground = (x, z) => path(z) ? .02 : .01;
const W = createWorld({ bounds: B, ground, paintSky: shwedagon, camBounds: { x0: 0, x1: LEN, z0: -3, z1: 6 }, view: 16, camera: 'orbit', surround: { rects: [] } }), { THREE, scene } = W;

// ---------- the yard: earth, a sandy path along the row ----------
W.box(B.x1 - B.x0, .3, B.z1 - B.z0, PAL.sand, (B.x0 + B.x1) / 2, -.29, (B.z0 + B.z1) / 2, { cast: false });
W.box(B.x1 - B.x0, .02, 2.7, PAL.dust, (B.x0 + B.x1) / 2, 0, 3.25, { cast: false });

// ---------- the row ----------
const swings = [], spots = [], missing = []; let x = 0;
const put = (n, X, tint, ry = 0, z = 0, y = 0) => { if (!place(W, n, X, .01 + y, z, { tint, ry })) missing.push(n); };
for (const [n, my, o] of ROW) {
  const cx = x + o.w / 2; x += o.w;
  for (const l of o.look ?? [{ x: 0 }]) {
    const X = cx + l.x;
    if (n === 'laundry_line') { for (const s of [-1.25, 1.25]) { W.cyl(.045, .05, 1.85, '#b8924a', X + s, 0, 0, 7); W.solid(X + s, 0, .2, .2); } if (!place(W, n, X, 1.75, 0, { tint: l.tint })) missing.push(n); }
    else if (n === 'tyre_swing') { // a beam between two forked posts stands in for the branch it will hang from
      for (const s of [-.95, .95]) { W.cyl(.06, .08, 2.3, PAL.trunk, X + s, 0, 0, 7); W.solid(X + s, 0, .25, .25); } W.box(2.2, .1, .1, PAL.trunk, X, 2.24, 0);
      const g = W.keep(new THREE.Group()); g.position.set(X, 2.24, 0); scene.add(g); if (hang(g, n)) swings.push(g); else missing.push(n); }
    else { put(n, X, l.tint, o.ry, o.off, o.y); if (o.r) W.solid(X, (o.off ?? 0) + (o.rz ?? 0), o.r[0] * 2, o.r[1] * 2); }
    if (n === 'swing_bough') { const g = W.keep(new THREE.Group()); g.position.set(X, 2.3, 0); scene.add(g); if (hang(g, 'tyre_swing')) swings.push(g); }
    if (n === 'pole_tangle') for (const [dx, y, z, d] of [[.62, 4.08, .07, .35], [-.62, 4.08, .07, .35], [.95, 3.16, .14, .5], [-.95, 3.14, .14, .5], [.95, 3.08, .2, .6], [-.95, 3.04, .2, .6]]) // the town's own wires go on from its ends
      W.sag(new THREE.Vector3(X + dx, y, z), new THREE.Vector3(X + Math.sign(dx) * 7, y + .1, z - 5), d);
    // the climbers hang on a fence, the bougainvillea leans on a wall, the water plants lie on water
    if (['pl_rangoon_creeper', 'pl_butterfly_pea', 'pl_ivy_gourd'].includes(n)) place(W, 'fence_bamboo', X, .01, -.06);
    if (n === 'pl_bougainvillea') W.box(2.3, 1.5, .1, PAL.card, X, 0, -.06);
    if (n === 'pl_hyacinth' || n === 'pl_lotus') W.cyl(.66, .66, .012, '#3fd3e0', X, 0, 0, 14);
    if (n === 'drain_slab' || n === 'drain_run') W.box(4, .01, .5, '#7d9088', X, .05, 0, { cast: false });
    if (n === 'mini_pandal') { W.solid(X - .5, .65, 1.1, .15); W.solid(X + .6, .2, .55, .55); }
  }
  for (const [w, d, px, pz] of o.at ?? []) W.solid(cx + px, pz, w * 2, d * 2);
  if (o.roof) { const g = model(o.roof); if (g) { g.position.set(cx, .01, o.off); scene.add(W.keep(g)); } else missing.push(o.roof); }
  o.more?.(cx, o.off);
  for (const [t, bg, fg, w, h, px, py, pz, ry, size] of o.signs ?? []) { const m = W.mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: W.textTex(t, bg, fg, 512, Math.round(512 * h / w), size) }), cx + px, .01 + py, o.off + pz, { cast: false }); m.rotation.y = ry; }
  if (o.man) { const m = W.bean({ prop: 'none', print: '', age: 'adult', hair: 'short', topStyle: 'taikpon', shirt: '#dfe8f0', bottom: 'longyi', hat: 'none' }); m.g.position.set(cx + o.man[0], ground(cx, o.man[1]) + (o.man[2] ?? 0), o.man[1]); m.g.rotation.y = 0; }
  // its name: a board on a peg at the path's edge, on the side the kid does not stand
  const side = o.kid[0] > 0 ? -1 : 1, bx = cx + side * Math.min(1.35, o.w / 2 - .5), bz = n === 'banyan_shrine' ? 2.25 : o.kid[1] > 1.6 ? o.kid[1] + .1 : 1.75;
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
if (missing.length) console.warn(`kit: not in art/${SET === 'plants' ? 'plants' : 'town'}.glb`, missing);
window.kit = { W, hero, spots, go, missing, has }; // docs/town/shots.cjs
