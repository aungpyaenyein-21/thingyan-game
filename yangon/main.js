// yangon/main.js — the ward and day 1 of the story (SCENARIO v7 §3 · docs/script/DAY1.md · T23a): wake at home, the gang's huddle and
// May Thu's list, the bowl lent to Nga Zwe, five activities in a fixed order (their missions: m1.js, m2.js, padauk.js, m3.js) with the whole ① quarter to roam
// in between, the mandat at five o'clock, the bowl that is gone, the night at home. day.js runs the clock, the sky and the goal line;
// story.js holds the lines; acts.js drives an activity; crew.js the four friends; list.js May Thu's paper; mandat.js the mandat; carry.js
// what you hold. The shops, the tea shop's people and the street life stay; nothing is out of range on day 1.
import { LOCAL_ON, validateGlb, saveLocalModel, clearLocalModel } from '../gltfchibi.js?v=8'; // T19b
import { createWorld, PAL, SKINS } from '../world.js?v=46';
import { buildSet, MM, ground, areaAt, shwedagon } from './set.js?v=51';
import { BOUNDS, CAM_BOUNDS, SURROUND, LANES, ROAD, MARKET_ST, MARKET, AREAS, MAP, LIFE, DAY1, CHECKS } from './layout.js?v=5'; // T27 P0: every place in the ward
import { createHud, play } from './hud.js?v=15';
import { openBarber, openClothes, redress } from './wardrobe.js?v=25';
import { buildRooms } from './rooms.js?v=39';
import { icon, TEA_MENU, teaColor } from './icons.js?v=1';
import { startLife } from './life.js?v=53';
import { createSound } from '../sound.js?v=7';
import { makeCast, earBlush } from '../cast.js?v=35';
import { createCarry, ITEMS } from '../carry.js?v=11';
import { makeBike, seatOn } from '../bike.js?v=12';
import { load as loadSave, save as store, fresh } from './save.js?v=30';
import { createDay, debugStart, STEPS, STEP_LABELS, STAGE_HOUR, ix } from './day.js?v=33';
import { createStory, GOALS, NIGHT } from './story.js?v=19';
import { createMandat, PART_NAME } from './mandat.js?v=11';
import { createDirector } from './talk.js?v=14';
import { createCrew } from './crew.js?v=4';
import { createList, SHEET, ACT_OF, flowers } from './list.js?v=18';
import { createActs } from './acts.js?v=8';
import { createMarbles } from './marbles.js?v=10'; // T26 A6
import { hang } from '../props.js?v=8'; // the Blender props (docs/PROPS.md)
import { createM1 } from './m1.js?v=10';
import { createM2 } from './m2.js?v=12';
import { createPadauk } from './padauk.js?v=10';
import { createM3 } from './m3.js?v=9';
import { buildGreen } from './green.js?v=7'; // T30: the plants
import { buildDrains } from './drains.js?v=2'; // T32: the ward's drains and the water in them
import { createPlay } from './play.js?v=8'; // T31: things to do on your way
import { createBreeze } from './breeze.js?v=2'; // T33: petals, leaves, dust

const W = createWorld({ bounds: BOUNDS, ground, paintSky: shwedagon, camBounds: CAM_BOUNDS, view: 16, camera: 'orbit', wind: true, surround: { rects: SURROUND.map(r => ({ ...r, c: PAL[r.c] ?? r.c })) } });
const { THREE, scene, mesh, box, cyl, stripeTex, bubbleTex, bean, rnd, pick } = W;
const L = buildSet(W); W.fades = L.roofFade; // T24: prewarmed with the occluders
const ROOMS = buildRooms(W); // the tea shop, the tailor's, the barber's off the street; home on the lane
const hud = createHud(W);
const sound = createSound(W); W.onFx = (n, p) => sound.fx(n, p); // ambience + effects, no music yet
const V = (x, z, y = 0) => new THREE.Vector3(x, y, z), v = new THREE.Vector3(), $ = id => document.getElementById(id);
const DEBUG = new URLSearchParams(location.search).has('debug');

// ---------- save + the day ----------
const S = loadSave(); debugStart(S);
if (DEBUG) S.mode = new URLSearchParams(location.search).get('mode') === 'easy' ? 'easy' : 'normal'; // T26: checks play normal unless they ask
const save = () => store(S);
if (S.replay) { if (S.step === 'done') { S.real = { step: 'done' }; S.step = S.replay; } else S.replay = null; } // T26 A5: a mission tried again from the end card (the save stays on the ended day)
const day = createDay(W, hud, S, { out: () => story.play('out'), busy: () => !!story?.playing, save });

// ---------- carry (T4): the bowl, what you hold; mandat (its seat is a carry target) ----------
const cw = createCarry(scene, { onMessage: t => { if (!story?.playing) hud.toast(t); } });
W.tick(dt => cw.update(dt));
const mandat = createMandat(W, { at: L.STAGE, carry: cw, onBreak: why => hud.toast(mandat.rules.text(why)) });

// ---------- people: the named cast (cast.js) joins the town through W.adopt; the rest are world.js beans ----------
const npc = (o, y) => { const c = bean({ prop: 'none', print: '', ...o }); if (y !== undefined) c.g.position.y = y; return c; };
const face = (c, t = W.player) => { const p = t.g ? t.g.position : t; c.g.rotation.y = Math.atan2(p.x - c.g.position.x, p.z - c.g.position.z); };
const put = (c, x, z, ry, y) => { c.walkGen = (c.walkGen ?? 0) + 1; /* a walk still on its way does not pull him back to its end (T26) */ c.g.position.set(x, y ?? (x > 100 ? .05 : ground(x, z)), z); if (ry !== undefined) c.g.rotation.y = ry; c.g.visible = true; }; // x > 100: inside a room
const hide = c => { c.g.visible = false; };
const balloons = [];
function person(id, x, z, ry = 0) {
  const p = makeCast(id, (t, o) => { if ((t === 'lob' || t === 'throw') && o && id !== 'mom0') onThrowFx(c, t, o); }, { kit: S.day === 1 ? 'day1' : undefined }); // T5b: day 1 = nobody has a pump yet
  const c = W.adopt({ g: p.ch.root, ch: p.ch, anim: p.anim, act: p.act, def: p.def, id });
  put(c, x, z, ry); return c;
}
const AT0 = DAY1.START;
const hero = person('hero', ...AT0.hero, Math.PI); hero.ch.blushEars = earBlush(hero.ch); // at the door (HOME_OUT below)
W.setPlayer(hero); const pc = cw.carrier(hero);
const mom = person('mom0', ...AT0.mom0, Math.PI); // (MUM_DAY below)
const bwabwa = person('bwabwa', 0, 0); const bwc = cw.carrier(bwabwa, { npc: true });
const ngazwe = person('ngazwe', ...AT0.ngazwe, Math.PI / 2);
const maythu = person('maythu', ...AT0.maythu), phoekyaw = person('phoekyaw', ...AT0.phoekyaw), chocho = person('chocho', ...AT0.chocho, Math.PI / 2);
const sayagyi = person('sayagyi', ...AT0.sayagyi);
const thura = person('thura', 0, 0); // ④'s boy with the vegetable basket (1-9, 1-10)
const GANG = [ngazwe, maythu, phoekyaw, chocho];
const kozaw = npc({ age: 'adult', hair: 'spiky', topStyle: 'jacket', bottom: 'pants', hat: 'none', x: AT0.kozaw[0], z: AT0.kozaw[1], ry: Math.PI }); // Ko Zaw brings his string of lights to the lot (M3)
const PEOPLE = { hero, mom, bwabwa, ngazwe, maythu, phoekyaw, chocho, sayagyi, kozaw, thura }; // (+ the grown-ups of the ward, below)
const crew = createCrew(W, { members: GANG, hero, ground, inRoom: () => !!inside, busy: () => hud.busy() || !!story?.playing });
const marbles = createMarbles({ W, S, save, hud, sound, hero }); // T26 A6: glass marbles off the long walks
const list = createList({ S, hud, at: id => ({ cloth: BUCKET_SPOT, speaker: L.UNCLE, blossom: L.SCHOOL_TREE, lights: L.LIGHTS, flags: L.GROCER, floor: L.STAGE, ribbon: L.CLOTHES, pipe: L.TEA })[id] ?? null });
const bowl = cw.item('bowl', 0, 0); // ငွေဖလား — Bwa Bwa's silver bowl
// T5b: the bamboo bench by the door (set.js L.BENCH) is a carry target like the mandat's seat — the bowl sits on it all of T5b-1, and T5b-2's 「ဖလား ယူ」 lifts it from here
const benchSock = new THREE.Object3D(); benchSock.position.set(L.BENCH.at.x, L.BENCH.top, L.BENCH.at.z); scene.add(benchSock);
const bench = cw.target(benchSock, 'ခုံ', { accepts: it => it?.kind === 'bowl' });
function bowlOnBench() {
  if (bowl.by) { bowl.by.release(true); bowl.by = null; } if (bowl.at) { bowl.at.item = null; bowl.at = null; }
  scene.attach(bowl.g); benchSock.add(bowl.g); bowl.g.position.set(0, 0, 0); bowl.g.scale.setScalar(1); bowl.g.rotation.set(0, 0, 0);
  bowl.state = 'placed'; bowl.at = bench; bench.item = bowl; bowl.g.visible = true;
}

// ---------- the ward's grown-ups (beans) ----------
// Auntie Sein up on her 3rd-floor balcony with the rope bucket (M1, m1.js); U Ba Tin by his door on the side lane (M2)
const AB = L.flatsA.bal(3, 2);
const auntie = npc({ hair: 'bun', flower: true, age: 'adult', skin: SKINS[1], shirt: '#e9a0b4', topStyle: 'yinphone', bottom: 'htamein', bottomColor: ['#7a4a9a', '#c79be0'], hat: 'none', build: 'round' });
auntie.g.position.copy(AB.at(-.3, .08, -.08)); auntie.dry = true;
const UNCLE = L.UNCLE; // by his door (set.js: it moved west with flats B, T12)
const uncle = npc({ age: 'elder', hair: 'short', topStyle: 'taikpon', shirt: '#f3ead8', bottom: 'longyi', hat: 'none', x: UNCLE.x, z: UNCLE.z, ry: Math.PI / 2 });
// ① vegetable seller with her cart at the corner, calling out
const vendor = npc({ hair: 'bun', age: 'adult', skin: SKINS[2], shirt: '#e9b44c', topStyle: 'yinphone', bottom: 'htamein', bottomColor: ['#6e4428', '#a8743a'], hat: 'bucket' });
const cart = W.keep(new THREE.Group()); scene.add(cart);
{
  const o = { parent: cart };
  W.swap(() => {
  box(1.1, .3, .7, '#a8744a', 0, .55, 0, o); for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(.26, .04, 6, 14), '#2b2730', 0, .3, s * .4, o);
  for (const s of [-1, 1]) box(.05, .05, .5, '#8a5a3a', -.75, .82, s * .25, o);
  for (let i = 0; i < 6; i++) mesh(new THREE.IcosahedronGeometry(.13, 0), pick([PAL.leaf, PAL.leafLight]), -.3 + (i % 3) * .3, .95, (i < 3 ? -.15 : .15), o);
  for (let i = 0; i < 4; i++) mesh(new THREE.SphereGeometry(.07, 8, 6), PAL.red, .35 + (i % 2) * .12, .92, -.2 + (i >> 1) * .14, o);
  }, () => { for (const [n, x, z, ry, s = 1] of [['chinpaung', -.36, -.2, .2, 1.1], ['kanzun', -.34, .16, -.15, 1.1], ['cabbages', 0, -.16, 1], ['eggplants', .02, .19, .3, 1.05], ['tomatoes', .37, -.17, 0, 1.05], ['chillies', .38, .19, 1, 1.1]]) hang(cart, n, x, .8, z, { ry, s }); return hang(cart, 'cart'); });
}
const call = W.speak(new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTex('ဟင်းသီး~ ဟင်းရွက်~'), depthWrite: false }))); call.scale.set(2.8, .88, 1); call.position.y = 2.3; call.visible = false; vendor.g.add(call);
const VD = { callT: 2 }, CORNER = V(...DAY1.CORNER); // ① where the side lane meets the back lane
vendor.g.position.set(CORNER.x, ground(CORNER.x, CORNER.z + .7), CORNER.z + .7); vendor.g.rotation.y = Math.PI;
cart.position.set(CORNER.x, .02, CORNER.z); W.solid(CORNER.x, CORNER.z, 1.3, .8);
cyl(.03, .03, 2.1, '#8f8794', CORNER.x + .55, .02, CORNER.z + .2, 5, { parent: cart.parent }); mesh(new THREE.CylinderGeometry(.02, 1.0, .32, 8, 1, true), new THREE.MeshLambertMaterial({ map: stripeTex('#4f8f5a', '#fff6ea', 8), side: THREE.DoubleSide }), CORNER.x + .55, 2.1, CORNER.z + .2);
// ③ the big tea shop by the market is packed inside; the barber and the tailor work in their shops on ②
const TR = ROOMS.tea, seat = (o, st) => { const c = npc({ ...o, x: st.x, z: st.z, ry: st.ry }, .05 + (st.lift || 0)); c.anim.setLoop('sit'); return c; };
const teaBoss = npc({ age: 'adult', hair: 'short', topStyle: 'tank', shirt: '#fff6ea', bottom: 'longyi', hat: 'none', x: TR.boss.x, z: TR.boss.z }, .05);
[0, 1, 3].forEach((t, i) => seat({ age: i === 1 ? 'elder' : 'adult' }, TR.tables[t].seats[i % 2]).anim.setLoop(i === 1 ? 'idle' : 'eat'));
seat({ age: 'adult', hair: 'spiky', hairColor: '#4a2e22', topStyle: 'jacket', shirt: '#2e3a59', bottom: 'pants', hat: 'none' }, TR.tables[2].seats[1]);
const oldMen = TR.tables[5].seats.map(st => seat({ age: 'elder', topStyle: 'taikpon', bottom: 'longyi' }, st)); // two old men at their usual table, putting the world to rights
seat({ age: 'adult' }, TR.tables[1].seats[0]).anim.setLoop('eat'); // palata and tea, alone with the TV
const MY_TABLE = TR.tables[4];
const betelMan = npc({ age: 'elder', hair: 'short', topStyle: 'shirt', shirt: '#dfe8f0', bottom: 'longyi', hat: 'none', x: DAY1.BETEL_MAN[0], z: DAY1.BETEL_MAN[1] }, .14);
const barber = npc({ age: 'adult', hair: 'spiky', hairColor: '#2b1d1a', topStyle: 'shirt', shirt: '#fff6ea', bottom: 'pants', hat: 'none', x: ROOMS.barber.boss.x, z: ROOMS.barber.boss.z }, .05);
const tailor = npc({ age: 'adult', hair: 'bun', topStyle: 'yinphone', shirt: '#7a4a9a', bottom: 'htamein', hat: 'none', x: ROOMS.clothes.boss.x, z: ROOMS.clothes.boss.z, ry: Math.PI }, .05);
const phoneGirl = npc({ age: 'adult', hair: 'long', topStyle: 'tee', shirt: '#f2c14e', bottom: 'skirt', hat: 'none', x: DAY1.PHONE_GIRL[0], z: DAY1.PHONE_GIRL[1] }, .14);
const frondMan = npc({ age: 'adult', hair: 'short', topStyle: 'tank', shirt: '#86b96d', bottom: 'longyi', hat: 'bucket', x: DAY1.FROND_MAN[0], z: DAY1.FROND_MAN[1] });
const mohingaLady = npc({ age: 'adult', hair: 'bun', topStyle: 'yinphone', shirt: '#e9a0b4', bottom: 'htamein', hat: 'none', x: DAY1.MOHINGA_LADY[0], z: DAY1.MOHINGA_LADY[1], ry: 0 });
// ④ pagoda + monastery: monks are never splashed (dry) and never joked about
const ROBE = { topStyle: 'long', shirt: '#9a3a2a', bottom: 'longyi', bottomColor: ['#8a3a2a', '#a8432f'], hair: 'buzz', hairColor: '#3a2a26', hat: 'none', thanaka: false, flower: false, garland: false };
const novices = [npc({ ...ROBE, age: 'kid', x: L.WELL.x, z: L.WELL.z + .2 }), npc({ ...ROBE, age: 'kid', x: L.POND.x - .4, z: L.POND.z + 1 })];
const abbot = npc({ ...ROBE, age: 'elder', x: L.MONASTERY.x, z: L.MONASTERY.z - .4, ry: 0 });
[...novices, abbot].forEach(m => { m.dry = true; });
W.idlers.push(auntie, uncle, betelMan, barber, tailor, phoneGirl, teaBoss);
// the ward's life (life.js) follows the day's phase
// T12 quiet zones (issue #41 §1): the house front is ±8 m from the door, i.e. the whole back lane end to end, and the east
// lane off it; and where the gang gathers. No extras spawn, park, idle or pass there (the story's own people do)
const life = startLife(W, { L, BOUNDS, ground, phase: () => ({ morning: 'morning', day: 'day', five: 'late', night: 'evening' }[day.at] ?? 'day'),
  quiet: [LANES.back, LANES.east, DAY1.QUIET] });
life.knot(oldMen, true);
const JOURNAL = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 84; const q = c.getContext('2d'); q.fillStyle = '#f6f1e6'; q.fillRect(0, 0, 64, 84);
  q.fillStyle = '#c8553d'; q.fillRect(4, 4, 56, 10); q.fillStyle = '#7a8fd0'; q.fillRect(6, 20, 26, 22); q.fillStyle = '#5a5560'; for (let y = 22; y < 80; y += 6) q.fillRect(y < 44 ? 36 : 6, y, y < 44 ? 22 : 52, 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }); })();
const journal = (c, y = .56, z = .3) => { const g = new THREE.Group(); c.g.add(g); g.position.set(0, y, z); for (const s of [-1, 1]) mesh(new THREE.PlaneGeometry(.26, .34), JOURNAL, s * .12, 0, 0, { parent: g, cast: false }).rotation.y = -s * .4; return g; };
{ // the tea shop is full — pairs over their tea, talking; on their own, most have a journal open
  const look = () => ({ age: pick(['adult', 'adult', 'adult', 'elder']), hat: 'none' });
  for (const [t, both] of [[0, 0], [3, 0], [6, 1], [7, 0], [8, 1], [9, 1], [10, 1], [11, 0]]) {
    const tb = TR.tables[t], who = (both ? tb.seats : [tb.seats[t < 6 ? 1 : 0]]).map(st => seat(look(), st));
    if (who.length > 1) life.knot(who, true); else if (t % 2) journal(who[0]); else who[0].anim.setLoop('eat');
  }
}
journal(oldMen[0]);
const ROOM_FLOOR = () => .05, AI = TR.aisle;
const trayOf = c => { const g = new THREE.Group(); c.g.add(g); g.position.set(0, .76, .38); cyl(.2, .2, .03, '#9aa3ad', 0, 0, 0, 12, { parent: g }); for (const dx of [-.07, .08]) cyl(.05, .04, .1, '#c8945a', dx, .03, 0, 8, { parent: g }); return g; };
const BOY = { age: 'adult', hair: 'short', build: 'slim', topStyle: 'shirt', shirt: '#fff6ea', bottom: 'longyi', hat: 'none' };
npc({ age: 'adult', hair: 'short', topStyle: 'tank', shirt: '#fff6ea', bottom: 'longyi', hat: 'none', x: TR.boss.x - 1.6, z: TR.boss.z, ry: 0 }, .05); // the palata man at his griddle
box(.9, .08, .5, '#3b3040', TR.boss.x - 1.6, TR.bar.top, TR.bar.z); cyl(.22, .22, .02, '#e8b85a', TR.boss.x - 1.6, TR.bar.top + .08, TR.bar.z, 12); /* T35: his griddle goes with the counter */
const DOOR_POST = V(TR.door.x + 1.4, TR.door.z - .9);
const doorBoy = npc({ ...BOY, x: DOOR_POST.x, z: DOOR_POST.z, ry: -Math.PI / 2 }, .05); doorBoy.floor = ROOM_FLOOR; doorBoy.tray = trayOf(doorBoy); doorBoy.tray.visible = false;
let rounds = 0; // bumped whenever he's called away, so the old round of tables just stops
async function waitTables(gen) {
  const live = () => gen === rounds && !doorBoy.asking;
  for (;;) {
    await life.wait(2 + rnd() * 3); if (!live()) return;
    const t = pick(TR.tables.filter(t => t !== MY_TABLE)), ax = AI.xs.reduce((a, x) => Math.abs(x - t.x) < Math.abs(a - t.x) ? x : a);
    doorBoy.tray.visible = true; await life.walk(doorBoy, [[ax, AI.zs[0]], [ax, t.z]], 'carry'); if (!live()) return;
    doorBoy.g.rotation.y = Math.sign(t.x - ax) * Math.PI / 2; doorBoy.tray.visible = false; doorBoy.anim.play('wave');
    await life.wait(1.4); if (!live()) return;
    await life.walk(doorBoy, [[ax, AI.zs[0]], [TR.counter.x, TR.counter.z]]); if (!live()) return;
    doorBoy.g.rotation.y = Math.PI; if (rnd() < .4) life.say(doorBoy, pick(['ပေါ့ဆိမ့် နှစ်ခွက်!', 'ပလာတာ တစ်ချပ်!', 'ကျဆိမ့် တစ်ခွက်!', 'ရေနွေးကြမ်း ထပ်!']), 1.6, 1.6);
  }
}
waitTables(rounds);
const paperMan = npc({ age: 'elder', hair: 'short', topStyle: 'shirt', shirt: '#dfe8f0', bottom: 'longyi', hat: 'bucket', x: AI.xs[2], z: AI.zs[2] }, .05); paperMan.floor = ROOM_FLOOR;
journal(paperMan, .95, .32);
(async () => { const P = [[AI.xs[2], AI.zs[2]], [AI.xs[0], AI.zs[2]], [AI.xs[0], AI.zs[1]], [AI.xs[2], AI.zs[1]]]; for (let k = 1; ; k++) { await life.walk(paperMan, [P[k % 4]], 'carry'); await life.wait(1 + rnd() * 2); } })();
async function greet() {
  const p = W.player.g.position;
  rounds++; doorBoy.asking = true; doorBoy.tray.visible = false; await life.walk(doorBoy, [[p.x + 1.0, p.z - .6]]); face(doorBoy);
  life.say(doorBoy, 'ထိုင်ပါ! ဘာသောက်မလဲ', 4, 1.6);
  await life.wait(9); if (doorBoy.asking) boyBack();
}
const boyBack = () => { doorBoy.asking = false; const gen = ++rounds; life.walk(doorBoy, [DOOR_POST]).then(() => { doorBoy.g.rotation.y = -Math.PI / 2; if (gen === rounds) waitTables(gen); }); };

W.addPet('dog', 'house', ...DAY1.PETS.house); // home dog on the porch step
const stray = W.addPet('cat', 'house', ...DAY1.PETS.stray); // cat at the stairwell (hidden in 1-5: Shwe Wa has a ginger coat too)
W.addPet('dog', 'walker', ...DAY1.PETS.walker, { roam: DAY1.PETS.roam });
W.addPet('dog', 'shop', ...DAY1.PETS.tea);      // waiting by the tea shop for scraps
W.addPet('dog', 'shop', ...DAY1.PETS.mohinga);  // and by the mohinga pot
W.addPet('dog', 'park', ...DAY1.PETS.stand);    // asleep in the shade at the trishaw stand
W.addPet('cat', 'house', ...DAY1.PETS.pharmacy); // pharmacy step
{ const was = W.seed(); W.seed(270531); /* T27 D5: two more, with dice of their own */ W.addPet('dog', 'park', ...DAY1.PETS.orchard); // in the shade of the south-east pocket
  const [x, z, y] = DAY1.PETS.wall, c = W.addPet('cat', 'house', x, z); c.held = true; c.g.position.y = y; c.g.rotation.y = Math.PI / 2; c.anim.setLoop('sit'); c.hit = () => { c.anim.soak(); c.anim.play('hop'); c.anim.emote('bang'); }; W.seed(was); } // she stays up on the west wall, wet or not
// ---------- T23a: the rest of day 1's people (beans) ----------
const grocer = npc({ age: 'adult', hair: 'short', topStyle: 'shirt', shirt: '#dfe8f0', bottom: 'longyi', hat: 'none', x: L.GROCER.x, z: L.GROCER.z - 1.0, ry: 0 }); // the grocer in front of his shop (1-8)
const htoohtoo = npc({ age: 'kid', hair: 'short', topStyle: 'tee', shirt: '#6fbf73', bottom: 'shorts', hat: 'none' }); // on the school swing (1-6)
const umyint = npc({ age: 'elder', hair: 'short', topStyle: 'taikpon', shirt: '#dfe8f0', bottom: 'longyi', hat: 'none' }); // his father, on the porch step
const passers = { kids: [0, 1].map(() => npc({ age: 'kid', hair: 'short', topStyle: 'tank', bottom: 'shorts', hat: 'none', prop: 'bucket' })), men: [0, 1].map(i => npc({ age: 'adult', hair: i ? 'spiky' : 'short', topStyle: i ? 'tank' : 'shirt', bottom: i ? 'shorts' : 'longyi', hat: 'none', prop: 'bucket' })) }; // 1-2 (the bucket on the huddle) · 1-10 (they splash Thura)
for (const c of [...passers.kids, ...passers.men]) { c.g.visible = false; c.dry = false; }
Object.assign(PEOPLE, { auntsein: auntie, ubatin: uncle, vendor, grocer, htoohtoo, umyint });
for (const c of [...Object.values(PEOPLE), ...passers.kids, ...passers.men]) c.star = true; for (const c of [hero, ...GANG]) c.full = true; // T27 P1: they never sleep far off; the five always have their full body
{ const sw = L.SWING.position; htoohtoo.g.position.set(sw.x, .22, sw.z); htoohtoo.g.rotation.y = Math.PI; htoohtoo.anim.setLoop('sit'); }
{ umyint.g.position.set(L.DAD.x, .2, L.DAD.z); umyint.g.rotation.y = Math.PI; umyint.anim.setLoop('sit'); }
W.idlers.push(grocer);

// ---------- talk outside the story (ambient lines, unchanged from the ward) ----------
const talk = (lines, done, who) => { if (who) { face(who); W.talkWith = who; } hud.talk(lines, () => { W.talkWith = null; done?.(); }); }; // T2: the camera frames you and whoever you're talking to

// ---------- the water: your splash / balloon, the gang's pumps and balloons ----------
const GRAV = -11;
// a jet of water from p to a point: ballistic, t s in the air (n drops, a little spread) — up into a bucket, onto a roof
function jet(from, to, { n = 22, t = .55, spread = .25, own = null } = {}) {
  const vx = (to.x - from.x) / t, vz = (to.z - from.z) / t, vy = (to.y - from.y) / t - .5 * GRAV * t;
  for (let i = 0; i < n; i++) W.spawn(from.clone().add(V((rnd() - .5) * .15, (rnd() - .5) * .15, rnd() * .1)), V(vx + (rnd() - .5) * spread * 3, vy + (rnd() - .5) * spread * 2, vz + (rnd() - .5) * spread * 3), { own, s: .8 + rnd() * .4 });
  W.onFx?.('splash', from);
}
// a pump stream from someone's nozzle (Nga Zwe's ပြွတ်): a thin line of drops over a moment
function stream(c, to, dur = .6) {
  let t = 0; const step = dt => { t += dt; if (t > dur) return true; const n = c.ch.pump ?? (c.ch.gun?.visible ? c.ch.gun : null) ?? c.ch.arms[1].hand; const from = n.getWorldPosition(new THREE.Vector3()); jet(from, to.isVector3 ? to : to(), { n: 2, t: .45, spread: .08, own: c.g }); };
  streams.push(step); W.onFx?.('squirt', c.g.position);
}
const streams = []; W.tick(dt => { for (let i = streams.length - 1; i >= 0; i--) if (streams[i](dt)) streams.splice(i, 1); });
// balloons (ပူဖောင်း): an arc, and on landing a burst
const BALLOON = new THREE.SphereGeometry(.09, 10, 8), BMAT = new THREE.MeshLambertMaterial({ color: '#4fb3d9' });
function lobBalloon(c, from, far = 5) {
  const m = W.keep(new THREE.Mesh(BALLOON, BMAT)); m.position.copy(from); scene.add(m);
  const r = c.g.rotation.y; balloons.push({ m, vel: V(Math.sin(r) * far * .9, Math.cos(r) * far * .9, 4.2), own: c.g });
}
W.tick(dt => { for (let i = balloons.length - 1; i >= 0; i--) { const b = balloons[i]; b.vel.y += GRAV * dt; b.m.position.addScaledVector(b.vel, dt);
  if (b.m.position.y < .12) { const p = b.m.position.clone().setY(.15); W.splash(p, b.vel.clone().setY(0).normalize(), 30, b.own); W.onFx?.('splash', p); scene.remove(b.m); balloons.splice(i, 1); } } });
function onThrowFx(c, t, hand) { // a 'lob' (May Thu) or a 'throw' (you, with a balloon — not the bowl) left the hand
  if (c === hero && (pc.busy?.kind === 'throw' || pc.item)) return;
  lobBalloon(c, hand.getWorldPosition(new THREE.Vector3()));
}
// your E with nothing to do: the bucket heave (world.js). One tool on day 1 — no 「R · ပြောင်း」
S.tool = 'bucket'; hud.tool('bucket'); $('tool').querySelector('small')?.remove(); $('hintr').hidden = true;

// ---------- the story runner + the day's beats ----------
// M1 (1-4, m1.js): Auntie Sein's shopping — its bucket, its cues, its fixed shots for the director
const m1 = createM1({ W, hud, day, crew, sound, PEOPLE, AB, cart: CORNER, cartFront: V(...DAY1.CART_FRONT), put, face, wait: s => wait(s), jet, holdable, take: it => takeNow(it), letGo: () => letGo() });
// M2 (1-5, m2.js): Shwe Wa, the fish, the amplifier carried with Phoe Kyaw
const m2 = createM2({ W, hud, day, crew, PEOPLE, L, cart: V(...DAY1.CART_FRONT), put, face, wait: s => wait(s), jet, holdable, take: it => takeNow(it), letGo: () => letGo(), stray, playing: () => !!story?.playing, bubble: (t, at, secs) => cueBubble(t, at, secs) });
// 1-6 (padauk.js, T23c): after Htoo Htoo, the ladder carried with Nga Zwe, the climb, the timing presses
const padauk = createPadauk({ W, hud, day, crew, PEOPLE, L, put, face, wait: s => wait(s), walk: (...a) => walk(...a), cut: f => cut(f), fast: () => !!window.zone?.fast, step: () => S.step });
// 1-7 (m3.js, T23c): three coils handed up to Ko Zaw, then 30 s guarding the plug box from splashers
const m3 = createM3({ W, hud, day, crew, life, PEOPLE, L, kids: passers.kids, put, face, wait: s => wait(s), walk: (...a) => walk(...a), jet: (...a) => jet(...a), holdable, take: it => takeNow(it), letGo: () => letGo(), look: b => lightsLook(b), playing: () => !!story?.playing, fast: () => !!window.zone?.fast });
// 1-8 (T23c): the grocer out of his doorway onto the pavement, side-on to the street, the five to his east, and a fixed shot for May Thu's row 1
// (in the doorway he had the five facing into his shop: the free framing could only show his back, or theirs)
const SHOP = {
  marks() { put(grocer, ...DAY1.SHOP.grocer, Math.PI / 2); grocer.anim.setLoop('idle');
    for (const [m, x, z] of DAY1.SHOP.five.map(([k, x, z]) => [PEOPLE[k], x, z])) { put(m, x, z); m.anim.setLoop('idle'); face(m, grocer); } },
  shots: { shop: { target: V(...DAY1.SHOP.cam, .45), dist: 3.4, az: -.79, elev: .3 } } }; // from the street, south-west: May Thu three-quarter on, him side-on
// 1-6's monastery rows (the flower for Bwa Bwa): the yard is small (the compound wall 1.7 m south of her mat, the hall north, the tank east, the abbot by the steps, a novice at the well), so he stands south-west of her and both shots frame the two of them round their middle: her lines high from the south-south-east over the low compound wall, his from the hall's steps, north-north-west. Each face about 70° off the lens (nearer is behind a wall or the other's head); both heads inside a phone's 20° frame. Free framing on a phone had her at the edge, half cut, the wall filling the frame, and left her out of his line
const MONK_SHOTS = { monk: { get target() { return V((MONK.x + MONK_H.x) / 2, (MONK.z + MONK_H.z) / 2, .75); }, dist: 4.0, az: .39, elev: .5 }, monkHero: { get target() { return V((MONK.x + MONK_H.x) / 2, (MONK.z + MONK_H.z) / 2, .75); }, dist: 3.0, az: -2.75, elev: .5 } };
const story = createStory({ W, hud, who: k => PEOPLE[k] ?? null, name: () => S.name, girl: () => !!S.girl, fast: () => !!window.zone?.fast, autotalk: () => new URLSearchParams(location.search).has('autotalk'), cue: (k, id) => { director?.cue(k); return runCue(k, id); } });
// T10: the talk director — a shot per line, mouths, gestures, listeners (yangon/talk.js); ?talk=0 = the old two-shot talk context
const director = new URLSearchParams(location.search).get('talk') === '0' || !W.orbit ? null : createDirector({ W, hud, who: k => PEOPLE[k] ?? null, cast: () => Object.values(PEOPLE),
  room: () => inside ? { open: Math.PI / 4, x0: ROOMS[inside].bounds.x0, z0: ROOMS[inside].bounds.z0 } : null, // rooms.js: the back (−z) and left (−x) walls, open towards +x +z
  fast: () => !!window.zone?.fast, playerName: () => S.name, shots: { ...m1.shots, ...m2.shots, ...padauk.shots, ...m3.shots, ...SHOP.shots, ...MONK_SHOTS, lot: { target: V(...DAY1.LOT_SHOT, .5), dist: 4.3, az: .95, elev: .34 } } }); // lot: the five on the lot, from the south-east (1-9, 1-10)
W.talkDirector = !!director;
{ // T12: a scene clears the stage — extras within 10 m walk off and stay off till a little after it (life.clearFor); story.js untouched
  const play0 = story.play; let on = 0; // T10: a scene is also one take for the director (begin … end, skip-safe)
  story.play = (id, beat) => { if (on++ === 0) director?.begin(); life.clearFor(600); return play0(id, beat).finally(() => { if (--on === 0) { life.clearFor(8, null); director?.end(); } }); };
}
const wait = s => life.wait(window.zone?.fast ? Math.min(s, .2) : s);
const walk = (c, pts, loop = 'walk', max = 9) => { const gen = c.walkGen = (c.walkGen ?? 0) + 1; // a newer walk cancels this one's "arrive anyway"
  return Promise.race([life.walk(c, pts, loop), life.wait(max)]).then(() => { if (c.walkGen !== gen) return; life.halt(c); const e = pts[pts.length - 1], [x, z] = e.isVector3 ? [e.x, e.z] : e; if (Math.hypot(c.g.position.x - x, c.g.position.z - z) > .3) put(c, x, z); }); }; // never stuck: arrive anyway
const advance = next => { S.step = next; save(); };
// ---------- fixed spots ----------
const HOME_OUT = V(...DAY1.HOME_OUT), MUM_DAY = V(...DAY1.MUM_DAY);
// 1-2: where the gang stops in front of you (a loose arc 2–2.5 m from the door, bench + bowl stay in frame to the east) and where they come in from (the west end of the home lane)
const ring = (deg, r) => [+(HOME_OUT.x - r * Math.cos(deg * Math.PI / 180)).toFixed(2), +(HOME_OUT.z + r * Math.sin(deg * Math.PI / 180)).toFixed(2)]; // a point r m from the hero's spot, deg° round from west (0) through south (90)
const ARC = { ngazwe: ring(5, 2.3), maythu: ring(35, 2.1), chocho: ring(62, 2.2), phoekyaw: ring(105, 2.4) };
const LANE_IN = DAY1.LANE_IN;
const BIKE_PARK = V(...DAY1.BIKE_PARK), BUCKET_SPOT = m1.spot;
const HUDDLE = V(HOME_OUT.x - 2.3, HOME_OUT.z + 1.0);        // the ring of five (1-2)
const LOT_FRONT = V(L.STAGE.x, L.STAGE.z + 1.9);              // you come back to the lot here (1-9)
const BOWL_AT = V(...DAY1.BOWL_AT);                                   // the lot's north-east corner, on the road edge: where Nga Zwe sets the bowl down (1-9) and it is gone (1-10)
const MONK = V(L.MONASTERY.x - .6, L.MONASTERY.z + 1.0);       // Bwa Bwa, seated at the monastery all day (ဥပုသ်)
const MONK_H = V(MONK.x - .8, MONK.z + .7); // 1-6's flower scene: you, in front of Bwa Bwa (MONK_SHOTS)
const { AT5, HERO5 } = DAY1; // the five at the lot's east side, open to the south-east (T26 B4: the `lot` shot sees every face, the mandat and the house behind them, and never the bus stop)
const ALL6 = ['floor', 'cloth', 'speaker', 'blossom', 'lights', 'flags'];
// T26 B4: the camera while you build (it stays on the mandat and you) and on the finished one, and where the five stand to look at it
const BUILD_CAM = { dist: 9, az: 1.1, elev: .5, t: .7 }, HOLD_CAM = { dist: 8.7, az: .95, elev: .2 }, WATCH = DAY1.WATCH; // (both from the south-east, over the corner between the bus stop and the shops)

// Phoe Kyaw's bike and his two buckets (1-2 on, he leaves them at the lot)
const bike = makeBike({ color: '#6b7a3a' }); scene.add(W.keep(bike.g)); bike.g.visible = false;
const pails = W.keep(new THREE.Group()); scene.add(pails);
for (const dx of [-.22, .22]) { const made = hang(pails, 'bucket', dx, 0, 0, { tint: dx < 0 ? '#c8553d' : '#2f6fb0', rz: 0 }); if (!made) cyl(.16, .12, .26, '#c8553d', dx, 0, 0, 12, { parent: pails }); const w = mesh(new THREE.CircleGeometry(.145, 14), '#3fd3e0', dx, made ? .205 : .265, 0, { parent: pails, cast: false }); w.rotation.x = -Math.PI / 2; }

// ---------- what you hold: carry.js items with their own look (the cloth, the string of lights, an empty bucket as a shield) ----------
function holdable(kind, name, build) {
  const it = cw.item(kind === 'shield' ? 'bucket' : 'basket', hero.g.position.x, hero.g.position.z);
  it.def = { ...ITEMS[kind === 'shield' ? 'bucket' : 'basket'], name, size: 'front', weight: .2, wet: false };
  if (build) { for (const m of it.body.children.filter(m => m.isMesh)) it.body.remove(m); build(it.body); }
  else it.body.traverse(m => { if (m.isMesh && m.geometry.type === 'CircleGeometry') m.visible = false; }); // the shield bucket is empty
  return it;
}
const clothLook = b => mesh(new THREE.BoxGeometry(.4, .16, .3), new THREE.MeshLambertMaterial({ map: stripeTex('#f48fb1', '#fff6ea', 6) }), 0, .08, 0, { parent: b });
const lightsLook = b => { if (hang(b, 'coil', 0, .02, 0, { s: 1.05 })) return; for (let i = 0; i < 10; i++) mesh(new THREE.SphereGeometry(.045, 6, 5), i % 2 ? '#ffd23f' : '#ff8ad8', Math.cos(i * .63) * .16, .06 + (i % 3) * .02, Math.sin(i * .63) * .12, { parent: b, cast: false }); };
const takeNow = it => { pc.pick(it); }; // bend, both hands, up to the chest
const letGo = () => { const it = pc.item ?? pc.busy?.it; pc.busy = null; if (it && it !== bowl && it.state !== 'gone') cw.remove(it); pc.release(true); }; // empty hands now (never mid-pick: carry would put it back)
// ---------- the scenes ----------
const five = () => [hero, ...GANG];
const deliver = k => { if (!S.got.includes(k)) S.got.push(k); mandat.drop(k); if (k === 'speaker') { L.AMP.g.visible = false; L.AMP.solid.x0 = L.AMP.solid.x1 = 1e9; } GANG.forEach(g => g.g.visible && g.anim.emote('heart')); save(); }; // an activity's item to the lot (a pile); the list ticks it
let huddling = false, murmur = 0, music = false, benchReady = false, benchDone = null, checking = null, thuraP = Promise.resolve(), armed19 = false, lotAllowed = true;
W.tick(() => { if (huddling && !maythu.anim.one && maythu.g.visible) maythu.anim.play('note'); }); // May Thu keeps writing while the five murmur
const dark = () => +$('fade').style.opacity > .99, snapNow = W.snapCam;
W.snapCam = () => { // (T26 B3) in the dark, indoors, at the start: at once. On the open picture: a hop under 6 m glides (the follow camera goes there by itself), a longer one comes up out of black
  const o = W.orbit?.state; if (!o || dark() || inside || W.time() < .5 || window.zone?.fast) return snapNow(); const p = W.cam.position.clone(), was = { az: o.az, dist: o.dist, el: o.el }, tgt = o.target.clone(); snapNow(); const far = W.cam.position.distanceTo(p); if (far < .05) return;
  if (far < 6) { Object.assign(o, was); o.target.copy(tgt); W.cam.position.copy(p); return; } hud.fade(true, 0).then(() => hud.fade(false, 300)); };
if (W.orbit) W.orbit.onJump = () => { if (!dark() && !window.zone?.fast && W.time() > .5) hud.fade(true, 0).then(() => hud.fade(false, 300)); };
const cut = async (fn, card) => { // T26 B3: the one way a scene changes: out .3 s → everything changes in the dark (a time card ≤ 1.2 s there) → in .3 s
  await hud.fade(true, 300); hud.clear(); const c = card ? day.timecard(card, 1200) : null; fn?.(); W.snapCam(); await c; await hud.fade(false, 300); };
const toMonastery = () => { put(bwabwa, MONK.x, MONK.z, Math.PI); bwabwa.anim.setLoop('floor'); bwabwa.dry = true; }; // 「ဘုန်းကြီးကျောင်း သွားလိုက်ဦးမယ်」: she is there from the huddle till the evening
const glintTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), g = q.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,250,220,.9)'); g.addColorStop(1, 'rgba(255,240,200,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64);
  q.fillStyle = '#fff'; q.fillRect(30, 2, 4, 60); q.fillRect(2, 30, 60, 4); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const glint = (c, secs = .7, y = 1.0, size = .9) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.position.set(0, y, .1); c.g.add(s); let t = 0;
  streams.push(dt => { t += dt; const k = t / secs; s.scale.setScalar(Math.sin(Math.min(1, k) * Math.PI) * size + .01); if (k >= 1) { c.g.remove(s); return true; } }); };
// T26 B4: the mandat with your own hands. raise(k): he bends at the pile, the part goes up from it (~1.2 s), the two nearest friends lift with him, one of them cheers; saved after each
const left = () => ALL6.filter(k => !S.parts.includes(k)), D2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const nextPile = () => { const l = left(); return !l.length ? null : l[0] === 'floor' ? 'floor' : l.reduce((a, k) => D2(mandat.pileAt(k), hero.g.position) < D2(mandat.pileAt(a), hero.g.position) ? k : a); }; // the floor first, then whichever is nearest
let building = null, pen = null;
const lotCam = (t = .6) => W.orbit?.focus(V(...DAY1.LOT_CAM, 1.15), { dist: 8.5, az: .95, elev: .3, t }); // T26 B4: 1-9 and the start of 1-10 are seen from here (between the lines too): the follow camera had the bus stop in front
// ---------- 1-10's chase (T26 B5): the lane behind the shops, from its corner by the lot to the condo's blue board, 21 m ----------
const CHASE = { from: V(...DAY1.CHASE.from), way: DAY1.CHASE.way, v: 2.85, slow: 2.3, sprint: 4.6, puddle: V(...DAY1.CHASE.puddle), man: V(...DAY1.CHASE.man), door: V(...DAY1.CHASE.door) }; // way: round the board's east end at the last two
const NIGHT_AT = [...DAY1.NIGHT_AT, -Math.PI / 2]; // 1-11 starts here: on the home lane, the door in the picture
let chasing = null; const chaseEye = new THREE.Object3D(); chaseEye.position.copy(V(...DAY1.EYE0)); scene.add(chaseEye);
const puddle = W.keep(new THREE.Group()); puddle.visible = false; scene.add(puddle); puddle.position.set(CHASE.puddle.x, W.ground(CHASE.puddle.x, CHASE.puddle.z) + .012, CHASE.puddle.z);
for (const [r, c, o, y] of [[1, '#6f8f9c', .55, 0], [.86, '#8fd3e0', .75, .004]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 26).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false })); m.position.y = y; m.scale.set(.75, 1, 1.15); puddle.add(m); }
W.tick(dt => {
  const C = chasing, h = hero.g.position; if (!C) return; C.t += dt;
  chaseEye.position.set(h.x + 1.6, .9, DAY1.LANE_MID + (h.z - DAY1.LANE_MID) * .6); // a little ahead of him, along the lane
  if (W.steer?.x > .3 && h.x > DAY1.GAP.x0 && h.x < DAY1.GAP.x1) { const e = DAY1.GAP.z - h.z; h.z += Math.sign(e) * Math.min(Math.abs(e), 3 * dt); } // the gap between the melon stall and the tree is .8 m wide: running at it is enough, you slide in
  const p = thura.g.position, gap = p.x - h.x > -1 ? D2(p, h) : 0;
  if (!C.gone) { // Thura: his own pace, easier when you are far back (he looks round and laughs at you); his sprint once you are 2 m behind, till he is round the corner
    C.near = Math.min(C.near, gap); if (gap < 2.2) C.run = true;
    C.v += ((C.run ? CHASE.sprint : gap > 7.5 ? CHASE.slow : CHASE.v) - C.v) * Math.min(1, dt * 5); const [x, z] = CHASE.way[C.wp], d = Math.hypot(x - p.x, z - p.z), st = Math.min(d, C.v * dt);
    if (thura.anim.loop !== 'run') thura.anim.setLoop('run'); if (d > 1e-3) { p.x += (x - p.x) / d * st; p.z += (z - p.z) / d * st; let a = Math.atan2(x - p.x, z - p.z) - thura.g.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); thura.g.rotation.y += a * Math.min(1, dt * 10); } p.y = ground(p.x, p.z);
    if (Math.abs(p.x - CHASE.puddle.x + 1.2) < .15 && thura.anim.one !== 'jump') thura.anim.play('jump'); // (he knows it: that is how you see it can be jumped)
    if (d < .15 && ++C.wp >= CHASE.way.length) { C.gone = C.t; hide(thura); }
  }
  if (C.trip > 0 && (C.trip -= dt) <= 0) hero.anim.skip(99); // the slip / the stumble is over: on you go
  if (!C.wet && D2(h, CHASE.puddle) < .85 && hero.anim.one !== 'jump') { C.wet = true; C.trip = .4; hero.anim.play('startle'); W.splash(V(h.x, h.z, .2), V(0, 0, 0), 16, hero.g); W.onFx?.('splash', h); }
  const m = passers.men[0], mp = m.g.position; // the man with his bucket: out of the shop's back door as you come
  if (!C.man && CHASE.man.x - h.x < 6.5) { C.man = 1; walk(m, [[CHASE.man.x, CHASE.man.z + .5]], 'walk', 4).then(() => face(m, hero)); }
  if (C.man === 1 && D2(h, mp) < .62) { C.man = 2; C.trip = .6; hero.anim.play('startle'); m.anim.play('laugh'); h.x -= .15; }
  if (Math.abs(h.x - C.x0) > 1.2) C.moved = true; if (!C.past && !C.moved && C.t > 1.6) { C.past = true; crew.follow(false); const [a, b] = DAY1.CHASE.past; GANG.forEach((g, i) => walk(g, [[a[0], a[1] + i * .15], [b[0] + i * .9, b[1] + (i % 2) * .5]], 'run', 8)); } // you stand: the friends run past you
  if (C.res && (C.gone && (C.t - C.gone > (D2(h, V(...CHASE.way[3])) < 9 ? .35 : 1.2) && (C.moved || C.t > 10)) || C.t > 14)) { const r = C.res; C.res = null; r(); }
});
async function gather() { // the four come up to where he is; nobody moves him
  const h = hero.g.position, b = -1; // from the lane's west: they were behind him; two on each side, so the camera there sees his face
  await Promise.race([Promise.all([[ngazwe, .75, .95], [maythu, .65, -.95], [chocho, 1.5, -.9], [phoekyaw, 1.75, 1.05]].map(async ([c, dx, dz]) => { const q = V(h.x + b * dx, h.z + dz); W.collide(q); if (D2(c.g.position, q) > 9) crew.put(c, q.x - 3.5, q.z); await walk(c, [[q.x, q.z]], 'run', 2.6); face(c, hero); })), wait(2.8)]);
  let a = Math.atan2(b, 0) - hero.g.rotation.y; hero.g.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)); // he turns round to them
}
// ---------- 1-2: the friends come to you (T26 B2) ----------
const met = new Map(), WEST = { ngazwe: 5, maythu: 35, chocho: 62, phoekyaw: 105 }; // who is here, and where round you each stands (° from west through south: the arc of the approved shots)
let coming = null; const comeP = V(0, 0), comeQ = new THREE.Vector3();
const comeAt = k => { const h = hero.g.position, a = WEST[k.id] * Math.PI / 180, r = k === maythu ? 2.0 : 2.2; comeQ.set(h.x - r * Math.cos(a), 0, h.z + r * Math.sin(a)); W.collide(comeQ); return comeQ; };
async function meet(ks, who, loop) { // they come to where you are; the lines start when all of them are there, or after 8 s wherever they are
  for (const k of ks) { met.set(k, { go: true, loop, stuck: 0 }); k.hit = () => { k.anim.soak(.6); k.anim.play('startle'); wait(1.2).then(() => { if (!k.anim.one) k.anim.play('laugh'); }); }; } // a splash: he flinches, then laughs
  coming = ks[0]; hud.cinematic(false); day.goal(GOALS.wait[who]); const t0 = W.time();
  await new Promise(r => { streams.push(() => { if (ks.some(k => met.get(k)?.go) && W.time() - t0 < 8) return; r(); return true; }); });
  coming = null; day.goal(''); /* he is here: nobody to wait for any more */ for (const k of ks) face(k, hero);
}
W.tick(dt => { // whoever is here stays round you: you walk off, they come along
  if (!hud.loose() || inside) return;
  for (const [k, m] of met) {
    if (k.anim.one || k.anim.hold || !k.g.visible) continue; const p = k.g.position, q = comeAt(k), h = D2(p, hero.g.position); if (p.x < DAY1.LANE_WALK[0] && q.x > p.x + 1) { q.x = p.x + 2; q.z = DAY1.LANE_WALK[1]; } /* in from the west along the house side of the lane: the vendor and the trishaws stand on the other */ const d = D2(p, q);
    if (!m.go) { m.rest = (m.rest ?? 0) - dt; if (m.rest > 0 || h < 3 && h > .7 && ![...met.keys()].some(o => o !== k && D2(o.g.position, p) < .8)) continue; m.go = true; m.stuck = 0; m.loop = d > 3.5 ? 'run' : 'jog'; }
    if (d < .25 || m.stuck > .6) { m.go = false; m.rest = m.stuck > .6 ? 1.5 : .3; m.stuck = 0; k.anim.setLoop('idle'); face(k, hero); continue; }
    if (k.anim.loop !== m.loop) k.anim.setLoop(m.loop); const st = Math.min(d, (k.anim.speed || 1.5) * dt), x = p.x, z = p.z; p.x += (q.x - x) / d * st; p.z += (q.z - z) / d * st; W.collide(p); p.y = ground(p.x, p.z);
    m.stuck = D2(p, { x, z }) < st * .3 ? m.stuck + dt : 0; let a = Math.atan2(q.x - x, q.z - z) - k.g.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); k.g.rotation.y += a * Math.min(1, dt * 10);
  }
});
const looseOff = () => { hud.loose(false); pen = null; for (const k of met.keys()) { k.hit = null; k.anim.setLoop('idle'); } met.clear(); };
const buildEye = new THREE.Object3D(); scene.add(buildEye); W.tick(() => { if (building) buildEye.position.copy(L.STAGE).lerp(hero.g.position, .4).setY(1.0); }); // between the mandat and him
async function raise(k) {
  const B = building, at = mandat.pileAt(k), n = GANG.filter(g => g.g.visible).sort((a, b) => D2(a.g.position, at) - D2(b.g.position, at)).slice(0, 2); B.busy = true;
  face(hero, at); hero.anim.play('pick'); await wait(.4); W.onFx?.('hit', at);
  face(hero, L.STAGE); hero.anim.play('handup'); for (const g of n) { face(g, L.STAGE); g.anim.play('handup'); }
  await mandat.add(k, { fly: true }); W.onFx?.('handbell', L.STAGE);
  S.parts.push(k); S.got = S.got.filter(x => x !== k); save(); list.tick(k); day.goal(GOALS.build9(S.parts.length)); n[S.parts.length % 2]?.anim.play('cheer'); GANG.forEach(g => g.g.visible && g.anim.emote('heart'));
  B.busy = false; if (!left().length) { building = null; await wait(.5); B.res(); }
}
W.tick(() => { // a soft edge while a scene leaves you the controls but needs you near (1-2, 1-9): you slide along it
  if (!pen || W.frozen || hero.arrive || inside) return; const p = hero.g.position, x = Math.max(pen.x0, Math.min(pen.x1, p.x)), z = Math.max(pen.z0, Math.min(pen.z1, p.z)); if (x === p.x && z === p.z) return;
  if (Math.abs(x - p.x) + Math.abs(z - p.z) > 1.5) return; p.x = x; p.z = z; });
const dirTo = (c, p) => { let d = Math.atan2(p.x - c.g.position.x, p.z - c.g.position.z) - c.g.rotation.y; return Math.atan2(Math.sin(d), Math.cos(d)); };
const CUES = {
  // 1-2 (T5b): Nga Zwe runs in alone and empty-handed; May Thu + Cho Cho walk up together, each shows a splash once; Phoe Kyaw last, on the bike
  // T26 B2: you have the controls all the while (hud.loose); each comes to where you are and the lines start there. FREE cues: the goal says who you wait for
  ngazwe: async () => { put(ngazwe, ...LANE_IN.ngazwe, Math.PI / 2); await meet([ngazwe], 'ngazwe', 'run'); },
  maythuchocho: async () => {
    put(maythu, ...LANE_IN.maythu, Math.PI / 2); put(chocho, ...LANE_IN.chocho, Math.PI / 2); await meet([maythu, chocho], 'maythu', 'jog');
    const lot = V(L.STAGE.x, L.STAGE.z); for (const k of [maythu, chocho]) face(k, lot);
    maythu.act('lob'); await wait(.5); chocho.act('squirt'); { const p = chocho.g.position, d = Math.max(1, D2(p, lot)); stream(chocho, V(p.x + (lot.x - p.x) / d * 3, p.z + (lot.z - p.z) / d * 3, .3), .6); } await wait(1.1); // both show theirs once, into the empty lot
    face(maythu, hero); face(chocho, hero);
  },
  bike: async () => {
    bike.g.visible = true; bike.g.position.copy(V(...DAY1.BIKE_IN)); bike.g.rotation.y = Math.PI / 2; seatOn(bike, phoekyaw, 'saddle'); phoekyaw.g.visible = true;
    bike.g.add(pails); pails.visible = true; pails.rotation.set(0, Math.PI / 2, 0); pails.position.set(-.42, .68, 0); // his two buckets on the rack
    coming = phoekyaw; hud.cinematic(false); day.goal(GOALS.wait.phoekyaw); phoekyaw.act('ring'); W.onFx?.('bike', bike.g.position);
    const from = bike.g.position.clone(), to = BIKE_PARK.clone(), d = from.distanceTo(to); let t = 0;
    await new Promise(r => { const step = dt => { t += dt * 4 / d; const k = Math.min(1, t); bike.g.position.lerpVectors(from, to, k); bike.roll(dt * 4); if (k >= 1) { r(); return true; } }; streams.push(step); });
    scene.attach(phoekyaw.g); phoekyaw.g.rotation.set(0, 0, 0); /* T16: attach left the bike's tilt in x / z, so his yaw was off the body's real heading */ put(phoekyaw, ...DAY1.OFF_BIKE); phoekyaw.anim.setLoop('idle'); // (the bike stays parked at the lane corner, the buckets on its rack)
    await meet([phoekyaw], 'phoekyaw', 'jog'); phoekyaw.anim.play('splash'); await wait(.8);
  },
  // 1-2 continued (DAY1 §၃): the five put their heads together; Bwa Bwa goes to the monastery; two cards; May Thu's list
  huddle: async () => {
    looseOff(); crew.follow(false);
    const spots = five().map((_, i) => { const a = i / 5 * Math.PI * 2 + .5; return [HUDDLE.x + Math.cos(a) * .85, HUDDLE.z + Math.sin(a) * .85]; });
    await Promise.all(five().map((c, i) => walk(c, [spots[i]], 'jog', 2.6)));
    five().forEach((c, i) => { c.g.rotation.y = Math.atan2(HUDDLE.x - spots[i][0], HUDDLE.z - spots[i][1]); c.anim.setLoop('huddle'); });
    W.orbit?.focus(V(HUDDLE.x, HUDDLE.z, 1.0), { dist: 7.5, elev: .55, t: .7 });
    huddling = true; murmur = .35; await wait(1.5);
  },
  bwabwaOut: async () => {
    put(bwabwa, HOME_OUT.x + .2, HOME_OUT.z - .8, Math.PI); bwabwa.ch.umbrellaOpen?.(false); bwabwa.anim.setLoop('idle');
    await walk(bwabwa, [[HOME_OUT.x - .4, HOME_OUT.z + .5]], 'walk', 5);
    face(bwabwa, L.BENCH.at); await wait(.7); face(bwabwa, hero); // a glance at the bowl on the bench: still there
  },
  bwabwaLeave: () => { walk(bwabwa, [[HOME_OUT.x - .8, DAY1.DOOR_Z], ...DAY1.BWABWA_WAY], 'walk', 24).then(() => { if (ix(S, S.step) <= ix(S, '1-4')) toMonastery(); }); },
  card15: () => day.timecard('၁၅ မိနစ် အကြာ', 1400),
  card30: () => day.timecard('နာရီဝက် အကြာ', 1400),
  bucketOnRing: async () => { // 💦 two kids run past and empty a bucket on the ring; Phoe Kyaw is soaked and keeps eating, May Thu turns her back and shields her book
    const [a, b] = passers.kids;
    [a, b].forEach((k, i) => { put(k, HUDDLE.x - 5.5, HUDDLE.z + (i ? .9 : -.9), Math.PI / 2); k.anim.setLoop('run'); });
    await Promise.all([a, b].map((k, i) => walk(k, [[HUDDLE.x - 1.9, HUDDLE.z + (i ? .6 : -.6)]], 'run', 3)));
    maythu.anim.play('shield'); a.anim.play('splash'); jet(V(a.g.position.x + .3, a.g.position.z, 1.1), V(HUDDLE.x, HUDDLE.z, .9), { n: 46, t: .45, spread: .3, own: a.g });
    await wait(.45); for (const k of [phoekyaw, ngazwe, hero]) k.anim.soak(); phoekyaw.anim.setLoop('huddle');
    await wait(.5); [a, b].forEach((k, i) => walk(k, [[HUDDLE.x + 6, HUDDLE.z + (i ? 1.4 : -1.4)]], 'run', 4).then(() => hide(k)));
    await wait(.8);
  },
  closebook: async () => { huddling = false; murmur = 0; for (const k of five()) { k.anim.setLoop('idle'); k.anim.away = 0; } maythu.anim.play('closebook'); await wait(1.1); },
  list: async () => { hud.cinematic(false); await list.open(); W.orbit?.release(); hud.cinematic(true); hud.loose(true); /* the list is closed: the controls are yours from here, the talk goes on beside you */ S.listed = true; save(); list.refresh(); },
  chochoRun: () => { walk(chocho, [DAY1.CHOCHO_TO], 'run', 4); },
  // 1-3 (DAY1 §၄)
  lookBack: async () => { hero.anim.glanceDir = 1; hero.anim.play('glance'); await wait(.9); }, // a glance the way Bwa Bwa went: she is not there
  offerBowl: async () => { // the 「offer」 is playing; at its held beat the bowl changes hands
    if (hero.anim.one === 'offer') await wait(Math.max(0, .75 - hero.anim.oneT));
    letGo(); bowl.g.visible = false; bowl.state = 'gone'; ngazwe.ch.tool = 'bowl'; ngazwe.ch.bowlAt = null;
  },
  potSplash: async () => { face(ngazwe, hero); ngazwe.anim.play('splash'); await wait(.55); hero.anim.soak(); W.onFx?.('splash', hero.g.position); await wait(.7); }, // 💦 he dips the bowl in the pot and lets you have it
  gangRun: async () => { // all five after Cho Cho
    crew.follow(false); const [a, b] = DAY1.GANG_WAY;
    await Promise.all([ngazwe, maythu, phoekyaw, chocho, hero].map((k, i) => walk(k, [[a[0] - i * .3, a[1] + (i % 2 ? .6 : -.6)], [b[0] - i * .15, b[1] + (i % 2 ? .5 : -.5)]], 'run', 7)));
  },
  // 1-4 … 1-8: the staging a script row names (the missions' own cues are in their files)
  bell: () => { phoekyaw.act('ring'); W.onFx?.('bike', phoekyaw.g.position); },
  ladderStays: () => {},
  cutMonastery: () => cut(() => { hero.ch.blossom && (hero.ch.blossom.visible = true); life.clearFor(600, V(MONK.x, MONK.z)); /* visitors in the yard go off for the scene */ toMonastery(); put(hero, MONK_H.x, MONK_H.z); face(hero, bwabwa); face(bwabwa, hero);
    for (const [m, dx, dz] of [[maythu, -2.0, -.7], [chocho, -1.4, -1.2], [ngazwe, -.7, -1.4], [phoekyaw, -2.2, .1]]) { crew.put(m, MONK.x + dx, MONK.z + dz); m.anim.setLoop('idle'); face(m, bwabwa); } }), /* (the four on the hall side, behind the two in both monk shots: crew.ring stood one in the lens) */
  takeBlossom: () => { if (hero.ch.blossom) hero.ch.blossom.visible = false; bwabwa.anim.emote('heart', 2); },
  sweets: async () => { for (const k of five()) k.anim.emote('heart', 1.5); grocer.anim.play('laugh'); phoekyaw.act('loop:munch'); await wait(1.6); phoekyaw.anim.setLoop('idle'); },
  pile: id => { const it = story.SCENES[id].item; deliver(it); list.tick(it); },
  // 1-9 (DAY1 §၁၀)
  setdown: async () => {
    await walk(ngazwe, [[BOWL_AT.x - .7, BOWL_AT.z + .4]], 'jog', 4); face(ngazwe, BOWL_AT);
    ngazwe.anim.play('setdown'); W.orbit?.focus(V(BOWL_AT.x - .2, BOWL_AT.z, .4), { dist: 4.5, az: .95, elev: .45, t: .5 }); await wait(2.6); // the camera rests on the bowl (it is on the ground after .6 s), no line
    walk(ngazwe, [[BOWL_AT.x - 1.8, BOWL_AT.z + 1.8]], 'walk', 4);
  },
  build: () => new Promise(res => { // T26 B4 (it changes DAY1 correction 28: the build was skipped by the card)
    if (!left().length) return res(); building = { res, busy: false }; pen = DAY1.PEN_LOT; ngazwe.ch.bowlAt ??= V(BOWL_AT.x, BOWL_AT.z, .06); ngazwe.ch.tool = 'bowl';
    crew.follow(true); crew.ambient(false); hud.cinematic(false); day.goal(GOALS.build9(S.parts.length)); W.orbit?.focus(buildEye, BUILD_CAM);
  }),
  holdMandat: async () => { // the finished mandat, from the lot's open side, nothing in front
    pen = null; hud.cinematic(true); crew.follow(false); crew.ambient(true); W.orbit?.focus(V(L.STAGE.x + .9, L.STAGE.z - .9, 1.4), { ...HOLD_CAM, t: .5 });
    for (const [c, x, z] of WATCH.map(([k, x, z]) => [PEOPLE[k], x, z])) walk(c, [[x, z]], 'jog', 3).then(() => { face(c, L.STAGE); c.anim.play('cheer'); });
    await wait(1.3); day.photo?.take?.(); await wait(1.7);
  },
  cardHour: async () => {
    await cut(() => {
      for (const k of ALL6) { mandat.add(k, { instant: true }); if (!S.parts.includes(k)) S.parts.push(k); } S.got = []; save(); list.refresh();
      day.clock(17, 0); music = true; lotCam(.01);
      lot5(); day.goal('');
    }, 'တစ်နာရီ အကြာ');
  },
  thura: () => { thuraP = thuraPass(); },
  fiveSplash: async () => { lotCam();  // 💦 glad, they splash one another; Nga Zwe with his bare hands (the bowl is on the ground by the road)
    for (const [a, b, act] of [[hero, ngazwe, 'splash'], [ngazwe, hero, 'handsplash'], [maythu, phoekyaw, 'lob'], [phoekyaw, maythu, 'splash'], [chocho, hero, 'squirt']]) {
      face(a, b); if (act === 'lob') maythu.act('lob'); else if (act === 'squirt') { chocho.act('squirt'); stream(chocho, V(b.g.position.x, b.g.position.z, 1), .5); } else a.anim.play(act);
      await wait(.6);
    }
    await wait(.5);
  },
  whistle: async () => {
    await Promise.race([thuraP, wait(1)]); // (he has the bowl in his basket and is walking off)
    put(sayagyi, ...DAY1.SAYA.in, -Math.PI / 2); sayagyi.act('whistle'); sound.fx('handbell', sayagyi.g.position);
    for (const k of [hero, ngazwe, maythu, phoekyaw]) k.anim.hold = true; // everyone stops mid-splash
    W.orbit?.focus(V(...DAY1.FREEZE_CAM, 1.0), { dist: 6.5, elev: .3, az: .8, t: .4 }); // the freeze, from the south-east (T26: the bus stop is out of the picture)
    walk(chocho, [[ngazwe.g.position.x - .4, ngazwe.g.position.z - .35]], 'run', 2).then(() => face(chocho, hero)); // Cho Cho ducks behind Nga Zwe
    await wait(.6); put(sayagyi, ...DAY1.SAYA.lot, Math.PI); await walk(sayagyi, [DAY1.SAYA.stand], 'walk', 2.5); sayagyi.act('loop:handsback'); face(sayagyi, V(L.STAGE.x, L.STAGE.z));
  },
  longBell: async () => { lotCam(); phoekyaw.anim.hold = false; phoekyaw.act('ring'); sound.fx('bike', phoekyaw.g.position); await wait(.9); phoekyaw.act('ring'); sound.fx('bike', phoekyaw.g.position); await wait(.7); for (const k of five()) k.anim.hold = false; },
  sayaLeave: () => { walk(sayagyi, DAY1.SAYA.off, 'walk', 12).then(() => hide(sayagyi)); },
  // 1-10 (DAY1 §၁၁)
  patdown: async () => { ngazwe.anim.play('patdown'); await wait(2.4); },
  pointSet: () => { ngazwe.anim.pointDir = dirTo(ngazwe, BOWL_AT); },
  checkBowl: () => new Promise(res => { W.orbit?.release(); W.orbit?.face(Math.PI / 4); /* (from his own side, the south, the bus stop hid him) */ hud.cinematic(false); checking = { res, t: 0 }; }), // the player walks to the place; the five follow and gather
  startle: async () => { hud.cinematic(true); crew.ring(V(BOWL_AT.x, BOWL_AT.z), { r: 1.6, spread: 70 }); for (const k of five()) k.anim.play('startle'); await wait(1.3); },
  far: async () => { // the far shot: Thura at the east corner of the lane, bystanders splash him, something glints in the basket
    const [m1, m2] = passers.men; put(m1, ...DAY1.FAR.men[0], Math.PI); put(m2, ...DAY1.FAR.men[1], -Math.PI / 2); put(thura, ...DAY1.FAR.thura, Math.PI / 2); thura.anim.setLoop('walk'); thura.ch.goggles && (thura.ch.gogglesUp = true);
    W.orbit?.focus(V(...DAY1.FAR_CAM, 1.0), { dist: 11, elev: .28, az: -Math.PI / 2, t: .9 }); /* from the west, looking east along the lane */
    const wk = walk(thura, [...DAY1.FAR.way, [CHASE.from.x, CHASE.from.z]], 'walk', 8); await wait(1.4);
    for (const m of [m1, m2]) { m.anim.play('splash'); jet(V(m.g.position.x, m.g.position.z, 1.1), V(thura.g.position.x, thura.g.position.z, 1.0), { n: 24, t: .4, own: m.g }); }
    glint(thura, .6); await wait(.7); glint(thura, .6); await wk; face(thura, hero);
  },
  chase: async () => { // T26 B5: run after him. He is ~6 m ahead and a little slower than your run; a puddle (jump, or slip) and a man who steps out (go round, or stumble); with you 2 m behind he sprints and is round the corner. He always gets away
    hud.cinematic(false); day.goal(GOALS.chase); crew.follow(true); const C = chasing = { t: 0, gone: 0, near: 99, still: 0, x0: hero.g.position.x, v: 0, wp: 0, past: false, trip: 0, man: 0, res: null };
    W.quiet = true; /* no area names while you run */ W.orbit?.focus(chaseEye, { dist: 7.5, elev: .36, az: -Math.PI / 2, t: .5 }); puddle.visible = true;
    const m = passers.men[0]; put(m, CHASE.door.x, CHASE.door.z, Math.PI); m.anim.setLoop('idle'); hide(passers.men[1]);
    await new Promise(r => { C.res = r; }); chasing = null; W.quiet = false;
    const near = C.near; hud.cinematic(true); crew.follow(false); hide(thura);
    if (near < 2.6) { hero.anim.play('catch'); hero.anim.face?.('worry', 3); } else if (near < 6) { hero.anim.emote('drop', 1.6); hero.anim.droop = .5; } else hero.anim.emote('dots', 1.6); // a hand's breadth off · out of breath · never in it
    const h = hero.g.position; W.orbit?.focus(V(h.x - .9, h.z, .5), { dist: 5.8, elev: .3, az: -Math.PI / 2, t: .7 }); // from the lane's west: he has turned round to them, Mum's call finds all five
    await gather(); hero.anim.droop = 0; await wait(.2);
  },
  walkHome: async () => { // the five go home, heads down
    for (const k of five()) k.anim.droop = 1;
    { const h = hero.g.position; W.orbit?.focus(V(h.x - 1.6, h.z, .8), { dist: 6.5, elev: .28, az: -Math.PI / 2 - .3, t: .5 }); }
    five().forEach((k, i) => walk(k, [[k.g.position.x - 6 - (i % 2), k.g.position.z]], 'walk', 5)); await wait(1.8); // T26 B3: a few steps, then dark (he used to walk the whole way under the story's hand)
    await cut(() => { for (const k of five()) life.halt(k); for (const k of GANG) { hide(k); k.anim.droop = 0; } puddle.visible = false; W.orbit?.release(); put(hero, ...NIGHT_AT); advance('1-11'); stage('1-11'); });
  },
  // 1-11 (DAY1 §၁၂)
  towel: async () => { // Mum tosses the face towel from the doorway
    mom.anim.play('wave'); const cloth = mesh(new THREE.BoxGeometry(.24, .05, .18), '#f4f1e8', 0, 0, 0, { cast: false }); const from = mom.ch.arms[1].hand.getWorldPosition(new THREE.Vector3()); let t = 0;
    await wait(.3); hero.anim.play('catch');
    await new Promise(r => { streams.push(dt => { t += dt / .45; const k = Math.min(1, t), to = hero.ch.sockets.chest.getWorldPosition(new THREE.Vector3()); cloth.position.lerpVectors(from, to, k); cloth.position.y += Math.sin(k * Math.PI) * .35; cloth.rotation.y += dt * 9; if (k >= 1) { scene.remove(cloth); r(); return true; } }); });
    await wait(1.2);
  },
  toRoom: async () => { // after the wash: the floor beside Bwa Bwa, the padauk on the shrine shelf
    await hud.fade(true, 300); hud.clear(); const m = ROOMS.home.mat; hide(mom); /* T23c: she has gone back in (at the door she stood in front of Bwa Bwa in row 2's picture) */ put(bwabwa, m.x + .9, m.z + .8, 0, .05); bwabwa.anim.setLoop('floor'); bwabwa.dry = false; /* the two sit across a line that is side-on to the room's camera */
    hero.g.position.set(m.x + 2.3, .05, m.z - .6); face(bwabwa, hero); face(hero, bwabwa); hero.anim.setLoop('floor'); W.snapCam(); await hud.fade(false, 300);
  },
  choice: () => new Promise(r => hud.menu({ title: 'မြေး၊ ဒီနေ့ သင်္ကြန် ဘယ်လို လည်ခဲ့လဲ။', close: null, items: NIGHT.map(([k, label]) => ({ label, on: () => { S.night[S.day - 1] = k; save(); r({ beat: k }); } })) })),
  ears: () => { hero.ch.blushEars(true); hero.anim.face?.('lie', 4); hero.anim.droop = 1; }, // not a lie: he did not dare tell
  sleep: async () => { // to his own mat, lie down on it, the camera on him, then the fade
    const m = ROOMS.home.mat; hero.anim.setLoop('idle'); await new Promise(r => day.walkTo(V(m.x + 1.0, m.z), r));
    hero.g.position.set(m.x, .05, m.z); hero.g.rotation.y = Math.PI / 2; hero.anim.droop = 0; hero.anim.away = 0; hero.anim.setLoop('sleep');
    W.orbit?.focus(V(m.x, .3, m.z), { dist: 5.2, elev: .62, t: .5 }); await wait(2.6);
    await hud.fade(true, 1200); advance('done'); hero.ch.blushEars(false); await day.title(2); day.card('ရက် ၂ — မကြာခင်');
  },
};
async function thuraPass() { // 1-9, in the background: ④'s boy with his basket walks along the road past the bowl and takes it, without being seen
  put(thura, ...DAY1.THURA.from, Math.PI / 2); thura.anim.setLoop('walk');
  await walk(thura, [[BOWL_AT.x - .6, BOWL_AT.z - .7]], 'walk', 10);
  thura.anim.play('pick'); await wait(.7); ngazwe.ch.tool = 'none'; ngazwe.ch.bowlAt = null; // the bowl is gone
  walk(thura, DAY1.THURA.off, 'jog', 8).then(() => hide(thura)); await wait(1.2); // (T26 B2: the whistle does not wait till he is out of sight)
}
Object.assign(CUES, m1.cues, padauk.cues, m3.cues); // 1-7: plugRing, plugShock, lightsOn // 1-6: followHtoo, sway, cutTree // 1-4: bucketDown, clothDown, vendorSplash
const runCue = (k, id) => { if (k.startsWith('goal:')) { day.goal(GOALS[k.slice(5)]); return; } if (!CUES[k]) console.warn('unknown cue', k); /* (T23c: every cue in story.js exists now: a new one without its function shows in every check) */ return CUES[k]?.(id); };
// story bubbles (「ဟာ」 at the slip, 「ဒင်း」 over ④'s yard): our own HTML, because world.js hides its speech layer while a scene
// is busy (body.busy #bubbles) — and these two only ever happen inside one. Timed in game time, so a slow frame can't eat them.
const cueCss = document.createElement('style'); cueCss.textContent = `.cuebub{position:fixed;z-index:6;left:0;top:0;padding:3px 12px 4px;border:2px solid #5a3550;border-radius:14px;background:#fff6ea;color:#5a3550;font:16px/1.5 "Noto Sans Myanmar",sans-serif;white-space:nowrap;pointer-events:none;transform:translate(-50%,-100%)}`; document.head.appendChild(cueCss);
const cues = [], cp = new THREE.Vector3();
function cueBubble(text, at, secs = 1.6) { const el = document.createElement('div'); el.className = 'cuebub'; el.textContent = text; el.style.display = 'none'; document.body.appendChild(el); cues.push({ el, at, end: W.time() + secs }); }
W.tick(() => { for (let i = cues.length - 1; i >= 0; i--) { const c = cues[i]; if (W.time() > c.end) { c.el.remove(); cues.splice(i, 1); continue; }
  cp.copy(typeof c.at === 'function' ? c.at() : c.at).project(W.cam); const on = cp.z < 1 && Math.abs(cp.x) < 1.05 && Math.abs(cp.y) < 1.05;
  c.el.style.display = on ? 'block' : 'none'; if (on) { c.el.style.left = ((cp.x * .5 + .5) * innerWidth).toFixed(0) + 'px'; c.el.style.top = ((-cp.y * .5 + .5) * innerHeight - 8).toFixed(0) + 'px'; } } });

// ---------- rooms: walk in off the street (shops) or the lane (home) ----------
let inside = null, backTo = null, seated = null;
const ROOM_NAME = { tea: 'ရွှေလမင်း လက်ဖက်ရည်ဆိုင်', clothes: 'ရွှေရည် အထည်ဆိုင်', barber: 'ဆံပင်ညှပ်ဆိုင်', home: '' };
const homeLamp = new THREE.PointLight('#ffcf94', 0, 12, 1.1); homeLamp.position.set(192, 2.2, 0); scene.add(homeLamp); // T23a: a lamp for the home room at night, so faces read (the room is lit by the dim night sky only)
function setInside(name, at) { const r = ROOMS[name]; inside = name; homeLamp.intensity = name === 'home' && W.night() > .3 ? 16 : 0; if (hero.ch.tools.includes('bucket')) hero.ch.tool = 'none'; /* the bucket stays outside */ W.setRoom(r); hero.g.position.set(at?.x ?? r.spawn.x, .05, at?.z ?? r.spawn.z); hero.g.rotation.y = Math.PI; W.snapCam(); day.range.watch(false); }
function setOutside(at) { homeLamp.intensity = 0; stand(); W.setRoom(null); inside = null; if (hero.ch.tools.includes('bucket')) hero.ch.tool = 'bucket'; hero.g.position.set(at.x, ground(at.x, at.z), at.z); hero.g.rotation.y = 0; W.snapCam(); day.range.watch(true); }
async function enter(name) {
  hud.cinematic(true); await hud.fade(true, 300); hud.clear();
  backTo = name === 'home' ? HOME_OUT.clone() : W.player.g.position.clone(); setInside(name);
  await hud.fade(false, 300); hud.cinematic(false); if (ROOM_NAME[name]) hud.area(ROOM_NAME[name]);
  if (name === 'tea') greet();
  if (name === 'home' && S.step === '1-11') scene111in(); // night: Mum's towel at the door, Bwa Bwa on the floor …
}
async function goOut() {
  hud.cinematic(true); await hud.fade(true, 300); hud.clear();
  if (inside === 'home' && S.step === '1-1') { setOutside(HOME_OUT); advance('1-2'); stage('1-2'); scene12(); return hud.fade(false, 300); } // out into the lane: Scene B starts at once, and you can walk
  setOutside(backTo ?? HOME_OUT); await hud.fade(false, 300);
  hud.cinematic(false);
}
function sitAt(st, lift = st.lift || 0) { const p = W.player; p.g.position.set(st.x, .05, st.z); p.g.rotation.y = st.ry; p.anim.setLoop('sit'); W.lift = lift; seated = { ry: st.ry }; }
function stand() { if (!seated) return; seated = null; W.lift = 0; W.player.anim.setLoop('idle'); }
W.tick(() => { if (seated && W.player.anim.loop !== 'sit') { seated = null; W.lift = 0; } });
const cup = (t, color, dx = 0) => W.keep(mesh(new THREE.CylinderGeometry(.06, .05, .12, 8), color, t.x + dx, (t.top ?? .41) + .06, t.z + .05));
const plate = (t, dx = 0) => { cyl(.14, .14, .02, '#fff6ea', t.x + dx, t.top ?? .47, t.z - .1, 12); return mesh(new THREE.SphereGeometry(.08, 8, 6), '#e8b85a', t.x + dx, (t.top ?? .47) + .05, t.z - .1); };
function order(t, st) { // pick a drink and something to eat from the picture menu; the boss brings it over
  sitAt(st);
  hud.menu({ title: '☕ ဘာသောက်မလဲ', close: 'မမှာတော့ဘူး', items: TEA_MENU.drinks.map(([k, n, d]) => ({ label: n, note: d, img: icon(k), on: () => {
    let picked = false;
    hud.menu({ title: '🍞 ဘာစားမလဲ', close: 'သောက်ရုံပဲ', items: TEA_MENU.snacks.map(([k2, n2, d2]) => ({ label: n2, note: d2, img: icon(k2), on: () => { picked = true; serve(k, n, k2, k2 === 'none' ? '' : n2); } })),
      onClose: () => { if (!picked) serve(k, n, 'none', ''); } });
    return true;
  } })) });
  function serve(k, n, k2, n2) { setTimeout(() => { if (k !== 'greentea') cup(t, teaColor(k), st.x < t.x ? -.2 : .2); if (k2 !== 'none') plate(t, st.x < t.x ? -.15 : .15); teaBoss.anim.play('wave');
    talk([['လက်ဖက်ရည်ဆိုင် ဆရာ', `${n}${n2 ? ' နဲ့ ' + n2 : ''} ရပါပြီ~`]], null, teaBoss); }, 700); } // (teaBoss: who's talking, for the camera)
}
const dress = () => { redress(W, S); save(); };
function sitBarber() { const ch = ROOMS.barber.chairs[0]; sitAt(ch, ch.lift); talk([['ဆံပင်ညှပ်ဆရာ', 'ထိုင် ထိုင်… ပုံတွေ ကြည့်ပြီး ရွေး။']], () => openBarber({ W, hud, S, dress, onClose: () => { stand(); barber.anim.play('wave'); } }), barber); }
function tryOn() { const p = W.player, m = ROOMS.clothes.mirror; p.g.position.set(m.x, .05, m.z); p.g.rotation.y = -Math.PI / 2; talk([['အထည်ဆိုင် မမ', 'မှန်ရှေ့မှာ ဝတ်ကြည့်။']], () => openClothes({ W, hud, S, dress, onClose: () => tailor.anim.play('wave') }), tailor); }
function toRoomChair() { const c = ROOMS.home.chair; put(bwabwa, c.x, c.z, c.ry, .05 + c.lift); bwabwa.anim.setLoop('sit'); }

// ---------- stage(step): where everyone is when a scene starts (a new game, a reload, the picker, the next scene) ----------
// 1-4 … 1-8 are "pending": the activity has not started, you are roaming and the four trail you (crew.js); 1-9 pending = roam back to the lot
function stage(step) {
  const H = ROOMS.home, n = ix(S, step), ge = id => n >= ix(S, id), lt = id => n < ix(S, id), roam = ge('1-4') && lt('1-9');
  day.clock(STAGE_HOUR[step], 0);
  day.goal({ '1-3': GOALS.build, '1-9': GOALS['list.9'], '1-11': GOALS.nobody, done: GOALS.nobody }[step] ?? (roam ? GOALS['list.' + step.slice(2)] : ''));
  // family: Mum is in the house (the door, in the morning and at night); Bwa Bwa at the bench → home till she leaves in 1-2 → the monastery all day → home on the floor at night
  if (['pro', '1-1', '1-11', 'done'].includes(step)) put(mom, H.mom.x, H.mom.z, H.mom.ry, .05); else put(mom, H.mat.x - .4, H.mat.z + 1.9, Math.PI * .75, .05);
  bwabwa.ch.umbrellaOpen?.(false); if (bwabwa.ch.cane) bwabwa.ch.cane.userData.open = false; bwabwa.dry = false; bwabwa.anim.hold = false;
  if (step === 'pro') { put(bwabwa, L.BENCH.at.x - .5, L.BENCH.at.z + .45, Math.atan2(.5, -.45)); bwabwa.anim.setLoop('idle'); } // (pro: she stands at the bench's left end, turned in to the bowl, so the camera still sees it)
  else if (lt('1-3')) toRoomChair(); else if (lt('1-11')) toMonastery(); else { put(bwabwa, H.mat.x + .6, H.mat.z - .6, Math.PI / 2, .05); bwabwa.anim.setLoop('floor'); }
  // the bowl: on the bench until Nga Zwe borrows it (1-3), then in his hand until he sets it down (1-9), then gone
  if (bowl.by) { bowl.by.release(true); bowl.by = null; } if (bowl.at) { bowl.at.item = null; bowl.at = null; }
  if (lt('1-4')) bowlOnBench(); else { scene.attach(bowl.g); bowl.state = 'gone'; bowl.g.visible = false; }
  ngazwe.ch.bowlAt = null; ngazwe.ch.tool = ge('1-4') && lt('1-10') ? 'bowl' : 'none';
  // the gang, and who passes through
  for (const k of GANG) { k.g.visible = false; k.anim.setLoop('idle'); k.anim.hold = false; k.anim.droop = 0; k.anim.away = 0; }
  for (const k of [thura, sayagyi, ...passers.kids, ...passers.men]) hide(k);
  hero.anim.droop = 0; hero.anim.away = 0; hero.anim.hold = false; hero.ch.blossom && (hero.ch.blossom.visible = false);
  scene.attach(pails); pails.visible = false; bike.g.visible = false;
  if (ge('1-2') && step !== '1-2') { bike.g.visible = true; bike.g.position.copy(BIKE_PARK); bike.g.rotation.y = Math.PI / 2; bike.g.add(pails); pails.visible = true; pails.rotation.set(0, Math.PI / 2, 0); pails.position.set(-.42, .68, 0); }
  // the people of the ward keep their places (Ko Zaw by his stall; the grocer, Htoo Htoo and U Myint where the scenes find them)
  put(kozaw, L.LIGHTS.x + .9, L.LIGHTS.z + .4, Math.PI);
  htoohtoo.g.position.set(L.SWING.position.x, .22, L.SWING.position.z); htoohtoo.g.rotation.y = Math.PI; htoohtoo.anim.setLoop('sit');
  // the mandat as far as it has got; today's hauls (the piles) by the lot
  for (const k of S.parts) mandat.add(k, { instant: true }); for (const k of ALL6) mandat.drop(k, S.got.includes(k) || k === 'floor' && !S.parts.includes(k)); // (the old bamboo lies there from the start)
  padauk.stage(ge('1-7')); // the ladder: at the house till 1-6 is done, then left at the tree
  m3.stage(ge('1-8')); // the three strings along the back lane: up and lit once 1-7 is done
  m2.stage(ge('1-6')); // Shwe Wa: nowhere till 1-5's mission finds her, then on her cushion by U Ba Tin
  const ampHere = !S.got.includes('speaker') && !S.parts.includes('speaker'); L.AMP.g.visible = ampHere; L.AMP.g.position.copy(L.AMP.at).setY(.02); L.AMP.g.rotation.y = 0; L.AMP.solid.x0 = ampHere ? L.AMP.at.x - .2 : 1e9; L.AMP.solid.x1 = ampHere ? L.AMP.at.x + .2 : 1e9;
  letGo(); huddling = false; murmur = 0; music = ge('1-10'); checking = null; benchReady = false; day.range.set(null);
  // you
  if (step === '1-1') setInside('home', V(H.mat.x + .5, H.mat.z + .4));
  else if (step === 'done') { setInside('home', V(H.mat.x, H.mat.z)); hero.g.rotation.y = Math.PI / 2; hero.anim.setLoop('sleep'); }
  else { if (inside) setOutside(HOME_OUT); else day.range.watch(true);
    if (step === '1-9' || step === '1-10') put(hero, ...HERO5, -1); else if (step === '1-11') put(hero, ...NIGHT_AT); else if (step !== 'pro') put(hero, HOME_OUT.x, HOME_OUT.z, Math.PI);
    W.snapCam(); }
  if (step === '1-11') hero.anim.droop = 1;
  if (step === '1-3') { for (const k of GANG) { put(k, ...ARC[k.id], 0); face(k, hero); } put(chocho, ...DAY1.CHOCHO_TO, Math.PI / 2); }
  else if (roam) crew.snap();
  else if (step === '1-9' || step === '1-10') for (const k of GANG) { put(k, ...AT5[k.id]); face(k, hero); }
  crew.follow(false);
  hero.g.visible = step !== 'pro'; hero.ch.blushEars(false); $('end').hidden = true; list.refresh();
  { // T16: moods per step (story.js lines change them as they play; this is where a reload / the picker / ?step= starts): Scene B opens with everyone who knows sad (Phoe Kyaw arrives knowing nothing); line 25 turns them back to ok
    const sad = step === '1-2' ? ['hero', 'ngazwe', 'maythu', 'chocho'] : []; for (const [k, p] of Object.entries(PEOPLE)) p.anim.mood?.(sad.includes(k) ? 'sad' : null);
  }
  if (DEBUG) console.log('stage', step);
}

// ---------- the flow: what starts each scene ----------
// T5b-1 Prologue (~15 s, no lines, a tap skips): the bowl on the bamboo bench, the title over it, Bwa Bwa polishes it twice and goes in; cut inside → the 「ရက် ၁」 card → 1-1
async function scenePro() {
  hud.cinematic(true); $('title').style.top = '17%'; // (up out of the way: the bowl on the bench stays in view under it)
  let skipped = false, skipRes; const sk = new Promise(r => { skipRes = r; }), onSkip = () => { skipped = true; skipRes(); };
  addEventListener('pointerdown', onSkip, { once: true }); addEventListener('keydown', onSkip, { once: true });
  const w = s => skipped ? 0 : Promise.race([wait(s), sk]);
  W.orbit?.focus(V(L.BENCH.at.x - .3, L.BENCH.at.z + .2, 1.0), { dist: 7.5, elev: .42, t: .01 });
  await w(1.6);
  for (let i = 0; i < 2 && !skipped; i++) { bwabwa.anim.play('polish'); if (i) $('title').classList.add('gone'); await w(1.8); }
  if (!skipped) await Promise.race([walk(bwabwa, [[HOME_OUT.x, HOME_OUT.z - .7]], 'walk', 2.4), sk]);
  removeEventListener('pointerdown', onSkip); removeEventListener('keydown', onSkip);
  bwabwa.anim.skip?.(99); hide(bwabwa); $('title').classList.add('gone');
  await hud.fade(true, 300); $('title').style.top = ''; W.orbit?.release(); advance('1-1'); stage('1-1'); // (scene11: the day's card on the dark, then in)
  scene11();
}
async function scene11() {
  hud.cinematic(true); await hud.fade(true, 0); $('title').style.zIndex = '6'; await day.title(1, 1300); $('title').style.zIndex = ''; await hud.fade(false, 300);
  hud.loose(true); tutorial(); await story.play('1-1'); hud.loose(false); day.goal(DOOR); // T26 B2: you can walk about the room while Mum speaks (no walking out before she has)
}
let tut = null; const DOOR = 'တံခါးက အပြင် ထွက်';
function tutorial() { // 1-1: walk, run, jump — one hint at a time, until you've done each once
  const P = matchMedia('(pointer:coarse)').matches;
  const steps = [['walk', P ? 'ဘယ်ဘက်ကို ဆွဲ — လမ်းလျှောက်' : 'WASD — လမ်းလျှောက်'], ['run', P ? 'ဝေးဝေး ဆွဲ — ပြေး' : 'Shift — ပြေး'], ['jump', P ? '⏫ — ခုန်' : 'Space — ခုန်'], ['door', DOOR]];
  tut = { i: 0, steps, t: 0 };
}
W.tick(dt => {
  if (!tut || hud.busy() && !hud.loose()) return;
  const a = hero.anim, [k, text] = tut.steps[tut.i] ?? [];
  if (story.playing && k !== 'walk' && k !== 'run') return; // (the jump button is behind the lines; the door is shut till Mum has spoken)
  if (!k || ix(S, S.step) >= ix(S, '1-3')) { tut = null; return; } // (by the first mission you've found your feet)
  if ((k === 'walk' && ['walk', 'jog', 'run'].includes(a.loop)) || (k === 'run' && a.loop === 'run') || (k === 'jump' && a.one === 'jump') || (k === 'door' && !inside)) { tut.i++; tut.t = 0; return; }
  if ((tut.t -= dt) <= 0) { tut.t = story.playing ? 8 : 3; hud.toast(text); }
});
// T35: once per save, after 20 s outdoors without having turned the view: how to look round (never, if he finds it by himself first)
let lookT = 0; W.tick(dt => { if (S.lookHint || !W.orbit) return; if (W.looks) { S.lookHint = true; save(); return; } if (inside || tut || W.frozen || hud.busy() || story.playing) return;
  if ((lookT += dt) > 20) { S.lookHint = true; save(); hud.toast(matchMedia('(pointer:coarse)').matches ? 'ညာဘက်ကို ဆွဲပြီး လှည့်ကြည့်ပါ' : 'လက်နှစ်ချောင်းနဲ့ ပွတ်ပြီး လှည့်ကြည့်ပါ'); } });
async function scene12() { // Scene B (lines 10–36: the gang gathers, the huddle, May Thu's list) runs straight into 1-3
  crew.follow(false); hud.loose(true); pen = DAY1.PEN_DOOR; // about 5 m round the door
  await story.play('1-2'); advance('1-3'); scene13();
}
async function shine() { while (benchReady && S.step === '1-3') { glint(bowl, .9, .16, .5); await wait(2.4); } } // the bowl catches the sun (DAY1 §၄) until you take it
async function scene13() { // DAY1 §၄: Nga Zwe has nothing to splash with; you lend him grandfather's bowl
  hud.loose(true); pen = DAY1.PEN_DOOR; for (const k of [ngazwe, maythu, phoekyaw]) met.set(k, { go: false, rest: .3, stuck: 0 });
  await story.play('1-3'); looseOff(); // lines 1-6 (+ the glance)
  W.orbit?.release(); hud.cinematic(false); benchReady = true; day.goal(GOALS.bowl); shine(); // (the huddle's camera focus would stay on that spot: back to you)
  await new Promise(r => { benchDone = r; }); // the player walks to the bench and presses 「ဖလား ယူ」
  benchReady = false; looseOff(); hud.cinematic(true); face(hero, benchSock); takeNow(bowl); await wait(1.2);
  const hp = hero.g.position; await walk(ngazwe, [[hp.x - 1.1, hp.z + .4]], 'walk', 5); face(ngazwe, hero); face(hero, ngazwe);
  await story.play('1-3', 'take'); // line 7 … 9 (the bowl changes hands, the pot splash, the run)
  advance('1-4'); crew.snap(); arm('1-4');
}
function arm(step) { // roaming: the next activity's spot is the only live one
  crew.follow(true); acts.arm(null);
  if (step === '1-9') { armed19 = true; lotAllowed = true; day.goal(GOALS['list.9']); return; }
  if (ACTS[step]) { acts.arm(step); day.goal(GOALS['list.' + step.slice(2)]); }
}
// 1-9: back at the lot with everything → 「နောက်နေ့ ဆက်သွားမလား」 → ဟုတ် / ခဏ (keep roaming, ask again next time you come back)
function ask19() {
  if (!armed19 || story.playing || hud.busy()) return; lotAllowed = false; let yes = false;
  hud.menu({ title: 'နောက်နေ့ ဆက်သွားမလား', close: 'ခဏ', items: [{ label: 'ဟုတ်', on: () => { yes = true; } }], onClose: () => { if (yes) { armed19 = false; scene19(); } } });
}
const lot5 = () => { for (const k of GANG) { put(k, ...AT5[k.id]); k.anim.setLoop('idle'); face(k, V(...DAY1.FACE5)); } put(hero, ...HERO5); face(hero, ngazwe); }; // the five in their arc on the lot (1-9, 1-10)
async function scene19(again = false) { // again: a reload with part of it up
  if (again) { lotCam(.01); await story.play('1-9', 'again'); advance('1-10'); return scene110(); }
  crew.follow(false); hud.cinematic(true); day.goal('');
  await cut(() => { lot5(); lotCam(.01); });
  await story.play('1-9'); advance('1-10'); scene110();
}
async function scene110() { crew.follow(false); hud.cinematic(true); lotCam(.8); await story.play('1-10'); scene111(); }
function scene111() { hud.cinematic(false); day.goal(GOALS.nobody); } // you walk home along the lane (past the empty bench); the door starts the scene (enter('home'))
async function scene111in() {
  const H = ROOMS.home; hud.cinematic(true); /* Mum at the door, side-on to the room's camera, facing him: not behind him */
  put(mom, H.mom.x + .9, H.mom.z - .9, 0, .05); hero.g.position.set(H.mom.x - 1.0, .05, H.mom.z + .3); face(mom, hero); face(hero, mom); W.snapCam();
  await story.play('1-11'); hud.cinematic(true);
} // (the night ends on a black screen and the card: no control back)

// ---------- the five activities (acts.js): where each starts. ACTS[id].mission: 1-4 m1.js · 1-5 m2.js · 1-6 padauk.js · 1-7 m3.js · 1-8 none (fetch only) ----------
const gp = c => V(c.g.position.x, c.g.position.z);
const ACTS = {
  '1-4': { who: 'auntsein', label: 'ပိတ်စ — အန်တီစိန်', at: () => BUCKET_SPOT, r: 3.6, stage: () => m1.stage('bucket'), mission: m1.mission },
  '1-5': { who: 'ubatin', label: 'အသံချဲ့စက် — ဦးဘတင်', at: () => V(UNCLE.x, UNCLE.z), r: 3.6, stage: () => crew.ring(gp(uncle), { r: 2.2 }), mission: m2.mission, cleanup: m2.cleanup },
  '1-6': { who: 'umyint', label: 'ပိတောက်ပန်း — မူလတန်းကျောင်း', at: () => L.SCHOOL_TREE, r: 4.6, stage: () => padauk.marks(), mission: padauk.mission, cleanup: padauk.cleanup },
  '1-7': { who: 'kozaw', label: 'မီးကြိုး — ကိုဇော်', at: () => V(L.LIGHTS.x, L.LIGHTS.z), r: 3.6, stage: () => m3.marks(), mission: m3.mission, cleanup: m3.cleanup },
  '1-8': { who: 'grocer', label: 'စက္ကူအလံ — ကုန်စုံဆိုင်', at: () => V(L.GROCER.x, L.GROCER.z), r: 3.0, press: false, stage: () => SHOP.marks() },
};
const dayCut = Object.create(day, { timecard: { value: async text => { // the hour card at the head of each mission sits on a dark cut; acts.js then sets the scene, and the picture comes back on the first line's shot
  await hud.fade(true, 300); hud.clear(); await day.timecard(text, 1200); setTimeout(() => { W.snapCam(); hud.fade(false, 300); }, window.zone?.fast ? 0 : 60); } } });
const acts = createActs({ S, hud, day: dayCut, story, crew, ACTS, SCENES: story.SCENES, PEOPLE, hero, wait, advance: next => { advance(next); }, arm: next => { arm(next); }, goalOf: id => GOALS['list.' + id.slice(2)], list, save, time: () => W.time(),
  replay: { before: id => { if (id === '1-4') m1.cues.bucketDown(); }, after: async () => { await wait(3); Object.assign(S, S.real); delete S.real; S.replay = null; save(); const P = keep(); location.search = P.size ? '?' + P : '?'; } } }); // T26 A5: back to the end card

// ---------- what you can do, where (E prompts; goal() = the goal marker points here) ----------
const homeOk = () => !building && ['1-4', '1-5', '1-6', '1-7', '1-8', '1-9', '1-11'].includes(S.step) && !acts.running;
const SPOTS = [
  // home
  { at: () => HOME_OUT, r: 1.1, label: () => inside || !homeOk() || story.playing ? null : 'အိမ်ထဲ ဝင်', goal: () => S.step === '1-11' && !inside && !story.playing, run: () => enter('home') },
  { at: () => ROOMS.home.door, mark: () => ROOMS.home.door.clone().add(V(0, -.8, -1.7)) /* (low, just inside the mat: the mat itself is below the picture) */, r: .9, label: () => inside === 'home' && !story.playing && (S.step === '1-1' || homeOk()) ? 'အပြင် ထွက်' : null, goal: () => S.step === '1-1' && !story.playing, run: goOut },
  // 1-3: the bowl on the bench
  { at: () => V(L.BENCH.at.x, L.BENCH.at.z), mark: () => V(L.BENCH.at.x, L.BENCH.at.z, -.9) /* (low: the porch roof would hide it) */, stand: () => V(L.BENCH.at.x - .4, L.BENCH.at.z + 1.0), r: 1.7, label: () => benchReady && bowl.state === 'placed' && !pc.item && !pc.busy && !story.playing ? 'ဖလား ယူ' : null, goal: () => benchReady && bowl.state === 'placed', run: () => { benchDone?.(); benchDone = null; } },
  // 1-4 … 1-8 (the activity's own spot, and its missions' presses) — acts.js
  ...acts.spots(), m2.spot, padauk.spot, // (m2.spot: the goal marker over Shwe Wa after 25 s of not finding her)
  // 1-9: back at the lot: the menu
  { auto: true, at: () => LOT_FRONT, r: 3.2, label: () => armed19 && lotAllowed && !story.playing && !hud.busy() && !inside ? 'မဏ္ဍပ်' : null, goal: () => armed19 && !story.playing, run: ask19 },
  // 1-9: the six things on the lot, put up one by one
  { hold: true /* (the mark stays while a part goes up) */, at: () => mandat.pileAt(nextPile() ?? 'floor'), r: 1.5, label: () => building && !building.busy && nextPile() ? `${PART_NAME[nextPile()]} — ဆောက်` : null, goal: () => !!building && !!nextPile(), run: () => raise(nextPile()) },
  { auto: true, at: () => comeP.copy(coming.g.getWorldPosition(comeQ)).setY(0), stand: () => hero.g.position.clone(), r: 0, label: () => null, goal: () => !!coming, run() {} }, // 1-2: the marker is over the friend who is on the way
  { auto: true, at: () => thura.g.position, stand: () => hero.g.position.clone(), r: 0, label: () => null, goal: () => !!chasing && !chasing.gone, run() {} }, // 1-10's chase: the marker is over the boy
  // 1-10: the place where the bowl was left
  { at: () => BOWL_AT, r: 1.6, label: () => checking ? 'ချထားခဲ့တဲ့ နေရာ' : null, goal: () => !!checking, run: () => { const c = checking; checking = null; c?.res(); } },
  // the shops
  { at: () => L.BARBER, r: 1.3, label: () => W.night() > .3 || acts.running ? null : 'ဆံပင်ညှပ်ဆိုင်ထဲ ဝင်', goal: () => false, run: () => enter('barber') },
  { at: () => L.CLOTHES, r: 1.3, label: () => W.night() > .3 || acts.running ? null : 'အထည်ဆိုင်ထဲ ဝင်', goal: () => false, run: () => enter('clothes') },
  { at: () => L.TEA, r: 1.4, label: () => W.night() > .3 || acts.running ? null : 'လက်ဖက်ရည်ဆိုင်ထဲ ဝင်', goal: () => false, run: () => enter('tea') },
  ...['tea', 'clothes', 'barber'].map(n => ({ at: () => ROOMS[n].door, r: .9, label: () => inside === n ? 'အပြင် ထွက်' : null, goal: () => false, run: goOut })),
  { at: () => V(MY_TABLE.seats[0].x, MY_TABLE.seats[0].z), r: 1.1, label: () => inside === 'tea' && !seated ? 'ထိုင်ပြီး မှာစား ☕' : null, goal: () => false, run: () => order(MY_TABLE, MY_TABLE.seats[0]) },
  // ambient
  { at: () => vendor.g.position, r: 1.6, label: () => W.night() > .3 || story.playing || acts.running ? null : 'ဟင်းသီးဟင်းရွက်သည်', goal: () => false, run: () => talk([['ဟင်းသီးဟင်းရွက်သည်', 'ချဉ်ပေါင်ရွက်~ ပဲပင်ပေါက်~ ခရမ်းချဉ်သီး~']], null, vendor) },
  { at: () => L.BELL, r: 1.4, label: () => 'ခေါင်းလောင်း ထိုး', goal: () => false, run: () => { W.player.anim.play('wave'); sound.fx('bell', L.BELL); hud.toast('ဒေါင်… ဒေါင်… ဒေါင်… သာဓု'); } },
];
W.tick(dt => { // walk-up triggers: an auto spot runs by itself once you're in its circle
  if (checking && !story.playing && (checking.t += dt) > 30) { const c = checking; checking = null; crew.ring(V(BOWL_AT.x, BOWL_AT.z), { r: 1.6 }); put(hero, BOWL_AT.x - 1.6, BOWL_AT.z + 1.0); c.res(); } // nobody went: they walk there themselves
  if (!lotAllowed && armed19 && hero.g.position.distanceTo(V(LOT_FRONT.x, hero.g.position.y, LOT_FRONT.z)) > 6.4) lotAllowed = true; // 「ခဏ」: ask again when you come back
  if (W.frozen || hud.busy() || story.playing) return;
  const p = hero.g.position;
  for (const s of SPOTS) if (s.auto && s.label() && s.at().distanceTo(v.copy(p).setY(s.at().y)) < s.r) { s.run(); break; }
});

// ---------- your E: talk / spots first (hud.play), then the rules, then water ----------
const here = play(W, hud, { spots: SPOTS, goals: goalsAt, areaAt, mapAt: () => inside && (backTo ?? HOME_OUT) }).here;
const onSpot = W.onAction;
W.onAction = () => {
  if (onSpot()) return true;
  if (W.frozen || inside) return !!inside; // no water indoors
  if (pc.item || W.handsFull) return true; // hands full
  if (!mandat.canFire(hero.g.position)) { hud.toast(mandat.rules.text('mandat')); return true; } // rule 4: not in the mandat
  return false; // the bucket heave (world.js)
};
function goalsAt() {
  if (story.playing) return [];
  const g = SPOTS.filter(s => s.goal() && (s.label() || s.auto || s.hold)).map(s => s.mark?.() ?? s.at()), A = ACTS[acts.running];
  return g.length || !A || S.goal !== GOALS['list.' + acts.running.slice(2)] ? g : [A.at()]; // (T26 B6: the mission is on but its first press is not up yet: the mark stays where the goal line says)
}
hud.initMap([...AREAS, ...MAP.patches, ...MAP.streets, ...MAP.drains], BOUNDS,
  [{ label: 'အိမ်', x: DAY1.MAP_HOME[0], z: DAY1.MAP_HOME[1] - 7 }, { label: 'ကွက်လပ်', x: L.STAGE.x, z: L.STAGE.z + 7.5 }, { label: 'ဈေး', x: DAY1.MAP_MARKET[0], z: DAY1.MAP_MARKET[1] - 8 }, { label: 'ဘုန်းကြီးကျောင်း', x: L.MONASTERY.x + 19, z: L.MONASTERY.z - 7 }, { label: 'မူလတန်းကျောင်း', x: DAY1.MAP_SCHOOL[0] + 18, z: DAY1.MAP_SCHOOL[1] - 6 }]); // T26 B6: the names on the opened map

// ---------- the ward's own ticks: the vendor's call, the gang at play, lamps, shutters, the market roofs, the sound ----------
let roofA = 1, roofA0 = 1, wasClosed = null, lampK = -1;
const WATER_AT = [L.STAGE.clone(), ...LIFE.FOLK.STATIONS.map(s => V(s.at[0], s.at[1]))], BELLS_AT = [L.MONASTERY, L.STUPA], nearest = (p, l) => Math.min(...l.map(q => p.distanceTo(q))); // T27 D5: a sound comes from the nearest of its places
W.tick((dt, T) => {
  const p = hero.g.position;
  VD.callT -= dt; if (VD.callT < 0 && vendor.g.visible) { call.visible = !call.visible; VD.callT = call.visible ? 2.6 : 5 + rnd() * 3; if (call.visible && !vendor.anim.one) vendor.anim.play('call'); }
  const offMarket = Math.max(MARKET.x0 - p.x, p.x - MARKET.x1, MARKET.z0 - p.z, p.z - MARKET.z1), inMarket = !inside && offMarket < 0; /* (metres outside it) */ roofA += ((inMarket ? .15 : 1) - roofA) * Math.min(1, dt * 4); if (Math.abs(roofA - (inMarket ? .15 : 1)) < .01) roofA = inMarket ? .15 : 1;
  if (roofA !== roofA0) { roofA0 = roofA; for (const m of L.roofFade) W.fadeTo(m, roofA); } // T24: see-through only while fading
  const lit = THREE.MathUtils.clamp((W.dusk() - .7) / .3, 0, 1) * (.5 + .5 * W.night());
  if (Math.abs(lit - lampK) > .005) { lampK = lit; const bk = W.orbit ? .55 : 1; L.lamp.bulb.color.setRGB(.85 + 2.0 * lit * bk, .82 + 1.5 * lit * bk, .77 + .6 * lit * bk); L.lamp.glow.opacity = .5 * lit; }
  const shut = W.night() > .3; if (shut !== wasClosed) { wasClosed = shut; for (const n of [vendor, frondMan, mohingaLady, betelMan, phoneGirl]) n.g.visible = !shut; call.visible = false; for (const sh of L.shutters) sh.visible = shut; }
  { let crowd = 0; for (const ch of W.chars) if (ch.on && ch !== hero && ch.g.parent === scene && Math.abs(ch.g.position.x - p.x) + Math.abs(ch.g.position.z - p.z) < 7) crowd++;
    const mk = THREE.MathUtils.clamp(1 - offMarket / 18, 0, 1); /* T27 D5: heard from F-street and the football ground (it was 6 m) */
    let engine = THREE.MathUtils.clamp((p.x - 50) / 8, 0, 1) * .2; /* T27 D5: the big road beyond the ward's east end, faint */ for (const vp of life.vehicles()) engine = Math.max(engine, 1 - Math.hypot(vp.x - p.x, vp.z - p.z) / 9);
    sound.env({ phase: { morning: 'morning', day: 'day', five: 'late', night: 'evening' }[day.at] ?? 'day', night: W.night(), inside, engine, market: shut ? 0 : mk, crowd: Math.max(murmur, music ? .6 : 0, Math.min(1, crowd / 10)),
      water: THREE.MathUtils.clamp(1 - nearest(p, WATER_AT) / 9, 0, 1), kyaung: THREE.MathUtils.clamp(1 - nearest(p, BELLS_AT) / 14, 0, 1), wind: Math.max(0, W.wind.at(p.x, p.z) - .12), tree: THREE.MathUtils.clamp(1.25 - W.trees.reduce((m, [x, z]) => Math.min(m, Math.hypot(x - p.x, z - p.z)), 99) / 8 * 1.25, 0, 1) }); }
  W.wind.mood = { morning: 1.7, day: 1, five: .75 }[day.at] ?? 1.3; // T33: gusts are rare in the morning, more frequent in the afternoon
  for (const s of L.spin) s.rotation.y += dt * 2;
  for (const f of TR.spin) f.rotation.y += dt * 9;
});
$('goal').addEventListener('click', () => $('goal').classList.toggle('open'));
/* T13: restart = the story starts over, the hero stays (name, look, girl); the URL keeps girl / name / tune / debug / dt, never ?new (that would wipe the hero too) */
const keep = () => { const P = new URLSearchParams(location.search); for (const k of ['new', 'day', 'step']) P.delete(k); return P; };
function restart() {
  const F = fresh();
  for (const k of ['name', 'look', 'girl', 'goggles', 'mode', 'asked', 'marks', 'marbles', 'finds', 'photo']) if (S[k] !== undefined) F[k] = S[k]; // (T26: the level, the card that asked for it, the best flowers, the marbles found and the pandal's picture survive a restart)
  store(F); const P = keep(); location.search = P.size ? '?' + P : '?';
}
/* T26 A7: ⚙ — one card over a still game (W.paused): volume (sound.js), picture (world.js #gfx), the level, controls, credits, restart; the scene / model pickers only with ?debug */
let cfgOpen = false, pausedWas = false;
const lvShow = () => { for (const b of $('cfg').querySelectorAll('.seg button')) b.classList.toggle('on', b.dataset.mode === (S.mode ?? 'normal')); };
function openCfg() { if (cfgOpen) return; cfgOpen = true; pausedWas = !!W.paused; W.paused = true; lvShow(); $('lvnote').hidden = true; $('cfgdbg').hidden = !DEBUG; $('cfg').hidden = false; document.body.classList.add('cfg'); $('cfgx').focus({ preventScroll: true }); }
function closeOpts() { if (!cfgOpen) return; cfgOpen = false; W.paused = pausedWas; $('cfg').hidden = true; $('ctls').hidden = true; document.body.classList.remove('cfg'); }
$('opt').addEventListener('click', e => { e.stopPropagation(); openCfg(); });
$('cfgx').addEventListener('click', e => { e.stopPropagation(); closeOpts(); });
$('cfg').addEventListener('pointerdown', e => e.stopPropagation());
addEventListener('pointerdown', e => { if (cfgOpen && !e.target.closest?.('#cfg,#ctls,#credits,#opt')) closeOpts(); }); // a tap beside the card: back to the game
for (const b of $('cfg').querySelectorAll('.seg button')) b.addEventListener('click', e => { e.stopPropagation(); if (S.mode === b.dataset.mode) return; S.mode = b.dataset.mode; S.asked = true; save(); lvShow(); $('lvnote').hidden = !acts.running; }); // applied from the next mission (missions read S.mode when they start)
$('ctl').addEventListener('click', e => { e.stopPropagation(); $('cfg').hidden = true; $('ctls').hidden = false; $('ctlx').focus({ preventScroll: true }); });
$('ctlx').addEventListener('click', e => { e.stopPropagation(); $('ctls').hidden = true; if (cfgOpen) $('cfg').hidden = false; });
$('ctls').addEventListener('pointerdown', e => e.stopPropagation());
addEventListener('keydown', e => { if (!cfgOpen) return; if (e.code === 'Escape') { if (!$('ctls').hidden) $('ctlx').click(); else closeOpts(); } if (!e.target.closest?.('#cfg,#ctls,#confirm,#pick,#credits')) e.stopImmediatePropagation(); }, true); // (the game's keys wait)
for (const id of ['confirm', 'pick']) $(id).addEventListener('pointerdown', e => e.stopPropagation());
$('eagain').addEventListener('click', e => { e.stopPropagation(); restart(); });
/* T26 A5: the end of the day — May Thu's page (six ticks, the flowers), the pandal's picture, the marbles, and two ways on: the day again, or one mission again (back here after it, the better mark kept, parts / the pandal untouched) */
day.onCard = () => {
  const items = SHEET.today[0][1].flatMap(g => g[1]), ok = id => S.parts.includes(id) || S.got.includes(id);
  $('epage').replaceChildren(...items.map(([id, name]) => { const li = document.createElement(ACT_OF[id] ? 'button' : 'li'); li.className = ok(id) ? 'done' : ''; li.append(name, ' ');
    if (ACT_OF[id]) { li.type = 'button'; li.dataset.act = ACT_OF[id]; li.append(flowers(S.marks[ACT_OF[id]] ?? 0)); li.addEventListener('click', ev => { ev.stopPropagation(); if (!$('end').classList.contains('pick')) return; S.replay = li.dataset.act; save(); const P = keep(); location.search = P.size ? '?' + P : '?'; }); }
    const t = document.createElement('u'); t.textContent = ok(id) ? '✓' : ''; li.append(t); return li; }));
  $('ephoto').querySelector('img').hidden = !S.photo; if (S.photo) $('ephoto').querySelector('img').src = S.photo;
  $('emarb').textContent = `🔵 ဂေါ်လီ ${MM(S.marbles?.length ?? 0)}/${MM(marbles.total)} · 🎏 ${MM(S.finds?.length ?? 0)}/${MM(things.total)}`; /* (T31: what you found to do on your way: the count alone, no word) */ $('end').classList.remove('pick'); $('eday').hidden = false; $('eone').hidden = false;
};
$('eone').addEventListener('click', e => { e.stopPropagation(); const on = $('end').classList.toggle('pick'); $('eone').textContent = on ? '← နောက်သို့' : '🌼 တစ်ခု ပြန်ကစားမယ်'; $('ebody').textContent = on ? 'ဘယ်ဟာ ပြန်ကစားမလဲ' : ''; if (on) $('epage').querySelector('button')?.focus({ preventScroll: true }); });
$('end').addEventListener('pointerdown', e => e.stopPropagation());
$('redo').addEventListener('click', e => { e.stopPropagation(); closeOpts(); $('pick').hidden = true; $('confirm').hidden = false; });
$('cyes').addEventListener('click', e => { e.stopPropagation(); restart(); });
$('cno').addEventListener('click', e => { e.stopPropagation(); $('confirm').hidden = true; });
$('scn').addEventListener('click', e => {
  e.stopPropagation(); closeOpts(); $('confirm').hidden = true;
  $('phead').textContent = 'ရက် ' + MM(S.day);
  $('plist').replaceChildren(...(STEPS[S.day] ?? []).map(id => {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.step = id; b.textContent = STEP_LABELS[id] ?? id; b.classList.toggle('on', id === S.step);
    b.addEventListener('click', ev => { ev.stopPropagation(); const P = keep(); P.set('day', S.day); P.set('step', id); location.search = '?' + P; });
    return b;
  }));
  $('pick').hidden = false;
});
/* T19b: play with a .glb from this device; it never leaves it */
$('mdr').hidden = !LOCAL_ON;
$('mdl').addEventListener('click', e => { e.stopPropagation(); $('mdf').value = ''; $('mdf').click(); });
$('mdf').addEventListener('click', e => e.stopPropagation());
$('mdf').addEventListener('change', async () => {
  const f = $('mdf').files?.[0]; if (!f) return;
  try {
    if (f.size > 20 * 1024 * 1024) throw new Error('size');
    const buf = await f.arrayBuffer(); await validateGlb(buf); await saveLocalModel(buf);
  } catch (e) { console.info('T19b: file refused (' + (e?.message || e) + ')'); hud.toast('ဒီဖိုင် မသုံးနိုင်ဘူး'); return; }
  location.reload();
});
$('mdr').addEventListener('click', async e => { e.stopPropagation(); await clearLocalModel(); location.reload(); });
$('pno').addEventListener('click', e => { e.stopPropagation(); $('pick').hidden = true; });

// ---------- T31: things to do on your way (play.js): only while you roam between the activities of day 1, by daylight ----------
buildDrains(W); // T32: (play.js asks it where the water is)
const things = createPlay({ W, S, save, hud, sound, life, crew, hero, GANG, SPOTS, lobBalloon, stream, handsFull: () => !!(pc.item || pc.busy || W.handsFull),
  ok: () => homeOk() && S.step !== '1-11' && !story.playing && !inside && !checking && !chasing && W.night() <= .3 });

createBreeze(W, { hero, GANG, kick: life.folk.kick, pools: things.POOLS });

// ---------- go ----------
stage(S.step); save();
buildGreen(W); // T30: behind everything that builds scenery, before the bake
W.start();
if (DEBUG) window.zone = { W, S: () => S, day, story, director, m1: m1.debug, m2: m2.debug, padauk: padauk.debug, m3: m3.debug, get mission() { return acts.running === '1-5' ? m2.debug : acts.running === '1-6' ? padauk.debug : acts.running === '1-7' ? m3.debug : null; }, rooms: ROOMS, inside: () => inside, mandat, cw, pc, hero, people: PEOPLE, SPOTS, hud, here, sound, L, life, bowl, acts, list, crew, passers, thura, glint, things, CUES, marbles, at: CHECKS, CHASE, get chasing() { return chasing; },
  talking: () => hud.talking(), mini: () => hud.mini(), stage, bench, bowlOnBench, ARC, pails, bike, BOWL_AT, MONK, HUDDLE, L, goals: goalsAt, get building() { return building; }, buildCam: BUILD_CAM, holdCam: HOLD_CAM, fast: false,
  // tests: do what the goal points at — go there and press E (an auto spot just needs you there)
  next() {
    if (hud.busy() || story.playing) return 'busy';
    const s = SPOTS.find(s => s.goal() && (s.label() || s.auto)); if (!s) return this.mission?.win() ? 'win' : null; // a mission with no spot to go to (the cat): win() plays it through
    const at = s.stand?.() ?? s.at().clone().add(V(s.auto ? .4 : .25, s.auto ? .4 : .25)), lab = s.label(); hero.g.position.set(at.x, W.ground(at.x, at.z), at.z); snapNow();
    if (!s.auto) s.run(); return lab ?? 'auto';
  },
  choose(k) { const b = k === 'later' ? $('mclose') : $('mlist').querySelectorAll('button')[m1.debug.right ?? 0]; if (k === 'dots') $('mlist').querySelectorAll('button')[1]?.click(); else b?.click(); } }; // the menus: 'later' = 「ခဏ」 · 'now' / 'yes' = the first button (1-4's cart: the right one) · 'dots' = the second
if (S.step !== 'pro') $('title').classList.add('gone'); // pro keeps the page's 「သင်္ကြန်ပွဲ」 title; scene11 shows the day's card itself
/* T26 A1: a fresh save asks the level once, before the prologue (under ?debug only with ?askmode) */
const askMode = () => new Promise(r => { const m = $('mode'); m.hidden = false; m.querySelector('button').focus({ preventScroll: true });
  for (const b of m.querySelectorAll('button')) b.onclick = e => { e.stopPropagation(); S.mode = b.dataset.mode; S.asked = true; save(); m.hidden = true; r(); }; });
$('mode').addEventListener('pointerdown', e => e.stopPropagation());
(S.step === 'pro' && !S.asked && (!DEBUG || new URLSearchParams(location.search).has('askmode')) ? askMode() : Promise.resolve()).then(() =>
({ pro: scenePro, '1-1': scene11, '1-2': scene12, '1-3': scene13, '1-4': () => arm('1-4'), '1-5': () => arm('1-5'), '1-6': () => arm('1-6'), '1-7': () => arm('1-7'), '1-8': () => arm('1-8'), '1-9': () => S.parts.length ? scene19(true) : arm('1-9'),
  '1-10': scene110, '1-11': scene111, done: () => day.card('ရက် ၂ — မကြာခင်') })[S.step]?.());
