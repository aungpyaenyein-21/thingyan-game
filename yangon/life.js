// yangon/life.js — the ward going about its day: people chatting in knots, eating at the mohinga stall,
// vendors on their stools calling out, shoppers and old folk with offering trays in the morning, a trishaw doing the
// market run, bicycles, the odd car, the yellow YBS bus and the people waiting for it, kids with a drum of water by the
// road, chinlone once the day cools. None of it is a quest; it's the street. main.js owns the story people.
// T12 (issue #41 §1): quiet zones (main.js: the home lane, the east lane, where the gang gathers) — none of these extras
// spawn, park, idle or pass there; ① has them only on the side lane ↔ the main street. clearFor(secs): a story scene is on —
// extras within 10 m of you walk off past 12 m and stay away till it's over.
import { PAL, lump } from '../world.js?v=45';
import { has, hang, place } from '../props.js?v=9'; // the Blender props (docs/PROPS.md)
import { glbTrishaw } from './set.js?v=50';
import { makeChibi, ChibiAnimator } from '../chibi.js?v=52';
import { ROAD, LIFE } from './layout.js?v=6'; // T27 P0: every place in the ward
import { startFolk } from './folk.js?v=6'; // T27 D5: the new ground's people

const WEAVE = [{ weave: '#e0574f', weavb: '#ffc83d' }, { weave: '#2f6fb0', weavb: '#fbf4e6' }, { weave: '#4f8f5a', weavb: '#ffc83d' }]; // the plastic-strip baskets' colours
export function startLife(W, { L, BOUNDS, ground, phase, quiet = [] }) {
  const { THREE, scene, bean, mesh, box, cyl, textTex, bubbleTex, rnd, pick } = W;
  const V = (x, z) => new THREE.Vector3(x, 0, z);
  const group = () => { const g = W.keep(new THREE.Group()); scene.add(g); return g; };
  const npc = (o = {}) => { const c = bean({ prop: 'none', print: '', ...o }); c.g.position.y = ground(c.g.position.x, c.g.position.z); c.extra = true; return c; }; // extra: one of ours (main.js's story people are not)
  const away = new Map(); let clear = null; // T12 clearFor: extras sent off for a scene → how they were (put back after) · the scene's spot + until when
  const show = (c, on) => { const a = away.get(c); if (a) a.vis = on; else c.g.visible = on; }; // one who's been sent off stays off till they're back
  // quiet zones: rects { x0, x1, z0, z1 } or circles { x, z, r }
  const inQuiet = (x, z) => quiet.some(q => q.r !== undefined ? Math.hypot(x - q.x, z - q.z) < q.r : x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1);
  const isNight = () => W.night() > .3; // after dark the market packs up, the kids go in, the shops shut
  const morning = () => phase() === 'morning', evening = () => phase() === 'late' || phase() === 'evening';
  const lift = (c, y, k = .45) => { c.ty = { from: c.g.position.y, to: y, t: 0, k }; }; // ease the body up/down onto a seat

  // ---------- speech bubbles (street calls), one sprite per speaker, textures shared ----------
  const TEX = new Map(), tex = t => TEX.get(t) ?? (TEX.set(t, bubbleTex(t)), TEX.get(t));
  function say(c, text, dur = 2.4, y = 2.3) {
    if (!c.say) { c.say = W.speak(new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(text), depthWrite: false }))); c.say.scale.set(2.6, .82, 1); c.g.add(c.say); }
    const t = tex(text); c.say.material.map = t; c.say.userData.talk = false; c.say.scale.y = t.userData.tall ? 1.24 : .82; c.say.position.y = (y + (t.userData.tall ? .2 : 0)) / c.g.scale.x; c.say.visible = true; c.sayT = dur;
  }

  // ---------- a tiny script runtime: scripts are async functions that walk paths and wait ----------
  const jobs = [], walkers = new Set(), drivers = new Set(), people = [];
  const wait = s => new Promise(r => jobs.push({ t: s, r }));
  const until = f => new Promise(r => jobs.push({ f, r }));
  const pts = list => list.map(p => p.isVector3 ? p.clone() : V(p[0], p[1]));
  function walk(c, list, loop = 'walk') { return new Promise(r => { const w = { path: pts(list), pi: 0, walkLoop: loop, arrive: r }, a = away.get(c);
    if (a) { a.own = w; return; } // sent off: their own walk waits till they're back
    Object.assign(c, w); walkers.add(c); }); }
  const halt = c => { if (c.off || !walkers.delete(c)) return; c.arrive = null; c.anim.setLoop('idle'); }; // drop a walk that timed out: a left-over .arrive keeps the player's own input off
  const back = list => [...list].reverse();
  // T27 R: the main street is 110 m long now. Whoever comes from outside or goes home walks (rides, drives) as far as in the small ward, not the whole street: they start at the first place from there on that the camera does not see, and are gone at the first such place
  const fr = new THREE.Frustum(), fm = new THREE.Matrix4(), orb = new THREE.Sphere(), [ENDW, ENDE] = LIFE.ENDS;
  const seen = (x, z, r = 1.3) => { fr.setFromProjectionMatrix(fm.multiplyMatrices(W.cam.projectionMatrix, W.cam.matrixWorldInverse)); orb.center.set(x, .9, z); orb.radius = r; return fr.intersectsSphere(orb); };
  const gate = (s, z, out, r) => { const end = (s > 0 ? BOUNDS.x1 : BOUNDS.x0) + s * out; let x = (s > 0 ? ENDE : ENDW) + s * out; while ((end - x) * s > 0 && seen(x, z, r)) x += s * 3; return (end - x) * s > 0 ? x : end; }; // onto the street from the west (−1) / east (1)
  const gone = (p, s, out, r) => { const past = (p.x - (s > 0 ? ENDE : ENDW)) * s - out; return past > 0 && (!seen(p.x, p.z, r) || (p.x - (s > 0 ? BOUNDS.x1 : BOUNDS.x0)) * s > out); };
  const len = l => { let n = 0; for (let i = 1; i < l.length; i++) n += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); return n; };
  const asWas = (l, far = 0) => len(l) - far - (l[0][0] < ENDW ? ENDW - .6 - l[0][0] : l[0][0] - ENDE - .6); // a way in from the ward's edge: how long it was in the small ward
  const comeIn = (l, m) => { let i = l.length - 1, k = 0; for (; i > 0; i--) { const [bx, bz] = l[i], [ax, az] = l[i - 1], d = Math.hypot(ax - bx, az - bz); for (let q = Math.max(0, m - k); q < d; q += 1.5) { const x = bx + (ax - bx) * q / d, z = bz + (az - bz) * q / d; if (!seen(x, z)) return [[x, z], ...l.slice(i)]; } k += d; } return l; }; // the way l from m metres before its end, or farther back out of the picture
  async function leave(c, l, m) { const a = c.g.position.clone(); let n = 0; c.out = p => { n += Math.hypot(p.x - a.x, p.z - a.z); a.copy(p); return n > m && !seen(p.x, p.z); }; await walk(c, l); c.out = null; show(c, false); }
  function stepWalker(c, dt) {
    if (c.out && !c.off && c.out(c.g.position)) c.pi = c.path.length - 1, c.path[c.pi].copy(c.g.position); /* out of the picture on the way home: that's the end of it */
    const p = c.g.position, t = c.path[c.pi], dx = t.x - p.x, dz = t.z - p.z, d = Math.hypot(dx, dz);
    if (d < .12 || (c.extra && !c.off && inQuiet(t.x, t.z))) { if (++c.pi >= c.path.length) { walkers.delete(c); c.anim.setLoop('idle'); const r = c.arrive; c.arrive = null; r(); } return; } // (a point in a quiet zone is skipped)
    const pp = W.player.g.position, blocked = c !== W.player && !c.off && Math.hypot(pp.x - (p.x + dx / d * .45), pp.z - (p.z + dz / d * .45)) < .5; // give way to you (not yourself: a scripted walk of the hero's never moved)
    const held = c.extra && !c.off && clear && W.time() < clear.until && Math.hypot(t.x - clear.at.x, t.z - clear.at.z) < 11 && Math.hypot(p.x - clear.at.x, p.z - clear.at.z) > 10; // a scene on: no walking in on it
    if (blocked || held) { if (c.anim.loop !== 'idle' && !c.anim.one) c.anim.setLoop('idle'); return; }
    if (c.anim.loop !== c.walkLoop) c.anim.setLoop(c.walkLoop);
    let a = Math.atan2(dx, dz) - c.g.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); c.g.rotation.y += a * Math.min(1, dt * 8);
    const s = Math.min(d, c.anim.speed * (c.off ? 1.3 : 1) * dt); p.x += dx / d * s; p.z += dz / d * s; p.y = (c.floor ?? ground)(p.x, p.z); // c.floor: someone walking about inside a shop
  }
  // vehicles: a group that faces +x locally, moved along a path at its own speed (bike, trishaw, cart)
  function drive(v, list) { return new Promise(r => { v.path = pts(list); v.pi = 0; v.arrive = r; drivers.add(v); }); }
  function stepDriver(v, dt) {
    if (v.out?.(v.g.position)) v.pi = v.path.length - 1, v.path[v.pi].copy(v.g.position);
    const p = v.g.position, t = v.path[v.pi], dx = t.x - p.x, dz = t.z - p.z, d = Math.hypot(dx, dz);
    if (d < .15 || inQuiet(t.x, t.z)) { if (++v.pi >= v.path.length) { drivers.delete(v); v.moving = false; const r = v.arrive; v.arrive = null; r(); } return; }
    if (clear && W.time() < clear.until) { const c = clear.at, dn = Math.hypot(p.x - c.x, p.z - c.z); if (dn > 5 && dn < 16 && Math.hypot(p.x + dx / d * .3 - c.x, p.z + dz / d * .3 - c.z) < dn) { v.moving = false; return; } } // T23b: a story scene on — nothing rides in on it: one coming in waits 5–16 m out (one within 5 m goes on its way; the talk camera frames round it)
    const sx = Math.sin(v.g.rotation.y) * (v.side || 0), sz = Math.cos(v.g.rotation.y) * (v.side || 0); // a sidecar sweeps its own strip
    const what = blockedAhead(v, p.x, p.z, dx / d, dz / d, 1.4, .15) || (v.side ? blockedAhead(v, p.x + sx, p.z + sz, dx / d, dz / d, 1.2, .2) : null);
    v.blockT = what ? (v.blockT || 0) + dt : 0; v.moving = !what || (what !== 'you' && v.blockT > (v.giveUp ?? 1e9)); // never through you
    if (!v.moving) { if (v.bell && (what === 'you' || what?.g) && !(v.bellT > 0)) { v.bellT = 3; say(v.rider ?? v.who, v.bell, 1.4, 2.2); W.onFx?.('bike', v.g.position); } return; } // stop for whoever's in the way (and ring the bell)
    let a = Math.atan2(dx, dz) - Math.PI / 2 - v.g.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); v.g.rotation.y += a * Math.min(1, dt * 5);
    const s = Math.min(d, v.speed * dt); p.x += dx / d * s; p.z += dz / d * s; v.roll?.(s);
  }

  // what's in front of a vehicle heading (ux, uz): you, someone standing or walking, a car, the bus, another bike — so nobody drives through anybody
  function blockedAhead(self, px, pz, ux, uz, reach, pad = 0) {
    const hit = (x, z, w) => { const ax = x - px, az = z - pz, along = ax * ux + az * uz; return along > .05 && along < reach && Math.abs(-ax * uz + az * ux) < w + pad; };
    const pp = W.player.g.position; if (hit(pp.x, pp.z, .4)) return 'you';
    for (const c of W.chars) if (c.g.visible && c.g.parent === scene && c !== W.player && hit(c.g.position.x, c.g.position.z, .3)) return c;
    for (const o of CARS) if (o.on && o !== self) for (const k of [-.9, 0, .9]) if (hit(o.g.position.x + k, o.g.position.z, .5)) return 'car';
    if (self !== BUS && BUS.away <= 0) for (const k of [-2.1, -1, 0, 1, 2.1]) if (hit(bus.position.x + k, bus.position.z, .75)) return 'car';
    for (const o of [trike, ...bikes]) if (o !== self && o.g.visible) for (const k of o === trike ? [0, .5] : [0]) if (hit(o.g.position.x + Math.sin(o.g.rotation.y) * k, o.g.position.z + Math.cos(o.g.rotation.y) * k, .35)) return 'bike'; // the trishaw's sidecar too
    return null;
  }

  // ---------- people talking in a knot: one speaks (hands going), the others nod; now and then they all laugh ----------
  const knots = [];
  // lines: optional [speaker, text] in order — then they really say them (bubbles) when you're near enough to hear
  function knot(list, seated = false, lines = null) { const k = { ppl: list, t: rnd() * 2, who: -1, seated, lines, li: 0 }; list.forEach(c => { c.anim.chat = 'listen'; }); knots.push(k); return k; }
  function standingKnot(cx, cz, n, look = () => ({}), r = .62) {
    const list = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + rnd() * .4; const c = npc({ x: cx + Math.sin(a) * r, z: cz + Math.cos(a) * r, ...look(i) }); c.g.rotation.y = a + Math.PI; list.push(c); }
    return knot(list);
  }
  function stepKnot(k, dt) {
    if ((k.t -= dt) > 0 || !k.ppl.some(c => c.g.visible)) return;
    if (rnd() < .22 && k.who >= 0) { // something funny
      k.ppl.forEach((c, i) => { if (!c.anim.one) setTimeout(() => c.anim.play('laugh'), i * 90); }); k.ppl[k.who].anim.emote('haha', 1.4); k.t = 1.6; return;
    }
    let w; do w = (rnd() * k.ppl.length) | 0; while (w === k.who && k.ppl.length > 1);
    const pp = W.player.g.position, line = k.lines && Math.hypot(pp.x - k.ppl[0].g.position.x, pp.z - k.ppl[0].g.position.z) < 9 ? k.lines[k.li++ % k.lines.length] : null;
    if (line) { w = line[0]; say(k.ppl[w], line[1], 3.4, 2.1); k.ppl[w].say.userData.talk = true; } // a real conversation beats the street calls for a place on screen
    k.who = w; k.ppl.forEach((c, i) => { c.anim.chat = i === w ? 'speak' : 'listen'; }); if (rnd() < .3) k.ppl[w].anim.emote('dots', 1.2);
    k.t = line ? 3.6 + rnd() * 1.2 : 2.4 + rnd() * 3.5;
  }
  standingKnot(...LIFE.KNOTS.aunties, 2, i => ({ age: i ? 'adult' : 'elder', hair: pick(['bun', 'bob', 'long']), topStyle: 'yinphone', bottom: 'htamein', flower: true })); // ① aunties by the lot
  standingKnot(...LIFE.KNOTS.men, 2, () => ({ age: 'adult', bottom: pick(['longyi', 'longyi', 'pants']), hat: 'none' }), .5);                                // ② men on the corner
  const marketKnot = standingKnot(...LIFE.KNOTS.market, 3, () => ({ age: pick(['adult', 'elder']), hair: pick(['bun', 'short']), bottom: pick(['htamein', 'longyi']) }));        // ③ in the market lane
  const yardElders = standingKnot(...LIFE.KNOTS.yard, 2, () => ({ age: 'elder', topStyle: 'taikpon', bottom: 'longyi', hat: 'none' }), .5);              // ④ in the kyaung yard

  // ---------- ③ vendors on their low stools: fanning, watching, calling you over ----------
  const CALLS = ['ဝယ်ကြ~ ဝယ်ကြ~', 'လတ်လတ်ဆတ်ဆတ်~', 'ဈေးချိုတယ်နော်~', 'လာ လာ ကြည့်ဦး~', 'သင်္ကြန် ရေသေနတ်~'];
  const vendors = L.SEATS.filter((_, i) => !(i % 2)).map(st => {
    const c = npc({ age: pick(['adult', 'adult', 'elder']), hair: pick(['bun', 'bun', 'short']), topStyle: pick(['yinphone', 'tee', 'shirt']), bottom: pick(['htamein', 'longyi']), hat: pick(['none', 'bucket']), x: st.x, z: st.z, ry: st.ry });
    c.anim.setLoop('vend'); c.g.position.y = .04; c.callT = 3 + rnd() * 8; return c;
  });
  for (const st of L.SHED_SEATS) { // inside the sheds, up on the stall counters
    const c = npc({ age: pick(['adult', 'adult', 'elder']), hair: pick(['bun', 'bun', 'short']), topStyle: pick(['yinphone', 'tee']), bottom: pick(['htamein', 'longyi']), hat: 'none', x: st.x, z: st.z, ry: st.ry });
    c.anim.setLoop('vend'); c.g.position.y = st.y; c.callT = 3 + rnd() * 8; vendors.push(c);
  }
  // ③ the mohinga stall's low tables: breakfast eaters (two each, on tiny stools)
  const dayOnly = []; // market folk: gone home after dark
  for (const [tx, tz] of LIFE.MOHINGA) {
    for (const [sx, ry] of [[.45, -Math.PI / 2], [-.45, Math.PI / 2]]) { const c = npc({ age: pick(['adult', 'adult', 'elder', 'kid']), x: tx + sx, z: tz, ry }); c.anim.setLoop('eat'); c.g.position.y = -.08; dayOnly.push(c); }
    W.swap(() => { cyl(.1, .1, .16, '#e0574f', tx - .45, .02, tz, 8);
    for (const s of [-1, 1]) { cyl(.1, .07, .07, '#fff6ea', tx + s * .14, .32, tz, 10); cyl(.085, .085, .01, '#d9a04a', tx + s * .14, .39, tz, 10); } }, () => has('noodle_table') && place(W, 'tea_stool', tx - .45, .02, tz, { s: .45 })); // bowls of mohinga (the Blender table has its own)
  }
  // browsers squatting over the trays
  for (const [x, z, ry] of LIFE.BROWSE) { const c = npc({ age: pick(['adult', 'elder']), hair: pick(['bun', 'long', 'short']), x, z, ry }); c.anim.setLoop('squat'); dayOnly.push(c); }

  // the big tea shop's terrace by the market street: a few people over tea, talking (gone home after dark like the market)
  const terrace = L.TERRACE.filter((_, i) => i !== 2).map(st => { const c = npc({ age: pick(['adult', 'adult', 'elder']), x: st.x, z: st.z, ry: st.ry }); c.g.position.y = st.y; c.anim.setLoop(rnd() < .4 ? 'eat' : 'sit'); dayOnly.push(c); return c; });
  knot(terrace.slice(0, 2), true); 

  // ---------- ① the school's shut for Thingyan, but the yard isn't: a girl on the swing, her little brother waiting his turn ----------
  const swinger = npc({ age: 'kid', hair: 'pigtails', topStyle: 'tee', bottom: 'skirt', hat: 'none' }), waiting = npc({ age: 'kid', hair: 'buzz', bottom: 'shorts', hat: 'none', x: L.SWING.position.x + .9, z: L.SWING.position.z + .6, ry: -2.4 });
  L.SWING.add(swinger.g); swinger.g.position.set(0, -.98 - .24, 0); swinger.g.rotation.y = 0; swinger.anim.setLoop('sit'); dayOnly.push(swinger, waiting);
  W.tick((dt, T) => { L.SWING.rotation.x = swinger.g.visible ? Math.sin(T * 2.3) * .5 : 0; if (swinger.g.visible && rnd() < dt * .15) waiting.anim.play(pick(['jump', 'wave', 'laugh'])); });

  // ---------- behind the tea shop: the kitchen hands washing up, the cook at his stoves (smoke going up); the porters
  // carrying the pickup's baskets on their heads round the back lane into the market ----------
  const cook = npc({ age: 'adult', hair: 'short', topStyle: 'tank', shirt: '#fff6ea', bottom: 'longyi', hat: 'none', x: L.COOK.x, z: L.COOK.z, ry: L.COOK.ry });
  const washers = L.WASH.map(st => { const c = npc({ age: 'adult', hair: pick(['short', 'buzz']), build: 'slim', topStyle: 'tee', shirt: pick(['#e0574f', '#4fb3d9', '#f2c14e']), bottom: 'longyi', hat: 'none', x: st.x, z: st.z, ry: st.ry }); c.anim.setLoop('squat'); return c; });
  knot(washers, true); dayOnly.push(cook, ...washers);
  const puffM = new THREE.MeshBasicMaterial({ color: '#d9d2c4', transparent: true, opacity: .45, depthWrite: false });
  const puffs = L.STOVES.flatMap(p0 => [0, 1, 2].map(k => { const m = W.keep(mesh(new THREE.SphereGeometry(.14, 8, 6), puffM, p0.x, p0.y, p0.z, { cast: false })); m.userData = { p0, t: k / 3 }; return m; }));
  const headBasket = c => { const g = new THREE.Group(); c.g.add(g); g.position.set(0, 1.32, 0); W.swap(() => { cyl(.26, .2, .16, '#b8925a', 0, 0, 0, 10, { parent: g });
    for (let k = 0; k < 5; k++) mesh(new THREE.IcosahedronGeometry(.08, 0), pick([PAL.leaf, PAL.leafLight, '#e0574f']), -.12 + (k % 3) * .12, .17, k > 2 ? .07 : -.05, { parent: g }); }, () => hang(g, 'basket', 0, 0, 0, { s: 1.05, cast: false }) && hang(g, 'cabbages', 0, .19, 0, { cast: false })); return g; };
  const driver = npc({ age: 'adult', hair: 'short', topStyle: 'shirt', shirt: '#9aa3ad', bottom: 'longyi', hat: 'bucket', x: L.UNLOAD.x + 3.6, z: L.UNLOAD.z + 1.0, ry: -2.6 }); dayOnly.push(driver);
  async function porter(c, delay) {
    const load = headBasket(c); c.lean = true; await wait(delay);
    for (;;) {
      load.visible = true; if (rnd() < .3) say(c, pick(['ဖယ်ပါ~ ဖယ်ပါ~', 'ဟင်းရွက် ရောက်ပြီ~']), 1.6, 2.1);
      await walk(c, L.SHED2_IN, 'carry'); load.visible = false; c.anim.play('wave'); await wait(1.2);
      await walk(c, [...L.SHED2_IN].reverse().slice(1).concat([[L.UNLOAD.x, L.UNLOAD.z + (rnd() - .5) * .6]])); c.g.rotation.y = Math.PI / 2; await wait(1.5 + rnd() * 2);
    }
  }
  const porters = [0, 1].map(i => npc({ age: 'adult', hair: 'short', topStyle: 'tank', shirt: pick(['#fff6ea', '#c8a070']), bottom: 'longyi', hat: 'none', x: L.UNLOAD.x, z: L.UNLOAD.z + i * .5 }));
  porters.forEach((c, i) => { dayOnly.push(c); porter(c, i * 5); });
  W.tick(dt => { // smoke from the stoves, drifting up and fading
    for (const m of puffs) { const u = m.userData; u.t = (u.t + dt * .35) % 1; m.visible = cook.g.visible; m.position.set(u.p0.x + Math.sin(u.t * 5) * .12, u.p0.y + u.t * 1.6, u.p0.z + u.t * .3); m.scale.setScalar(.6 + u.t * 1.6); }
    puffM.opacity = .4; if ((cook.stirT = (cook.stirT ?? 3) - dt) < 0) { cook.stirT = 3 + rnd() * 4; if (cook.g.visible && !cook.anim.one) cook.anim.play(pick(['call', 'wave'])); }
  });

  // art/<name>.glb (sources in art/src/props.blend), cloned per use; null if it's missing (the code-built one stays)
  const glbs = {};
  const loadGlb = name => (glbs[name] ??= import('three/addons/loaders/GLTFLoader.js').then(({ GLTFLoader }) => new GLTFLoader().loadAsync(new URL(`../art/${name}.glb`, import.meta.url).href))
    .then(gl => lump(gl.scene, undefined, { colours: true }), e => { console.warn(`${name}.glb not loaded; code-built`, e?.message || e); return null; })) // T24: one mesh per material
    .then(src => { if (!src) return null; const m = src.clone(true); m.traverse(o => { if (o.isMesh) o.castShadow = true; }); return m; });
  // ---------- the YBS bus (yellow, 2017–) westbound in the kerb lane: stops, the conductor calls, people get on and off ----------
  const BUS = { len: 4.6, lane: ROAD.west[0], speed: 2.4, wait: 0, stopped: false, away: 2, boarding: 0, alight: false };
  const bus = group(), STOPX = L.STOP.x - 1.6; // bus x when its front door is at the shelter
  {
    const o = { parent: bus }, Y = '#f2c230';
    box(BUS.len, 1.5, 1.5, Y, 0, .32, 0, o); box(BUS.len + .02, .3, 1.52, '#3b3040', 0, .3, 0, o); box(BUS.len + .02, .1, 1.53, '#c8553d', 0, .78, 0, o);
    box(BUS.len - .2, .08, 1.3, '#e9e1d2', 0, 1.82, 0, o);
    for (let x = -1.8; x < 1.5; x += .7) for (const z of [-.76, .76]) box(.58, .5, .02, PAL.window, x, 1.02, z, o);
    box(.04, .7, 1.3, PAL.window, BUS.len / 2, .9, 0, o); box(.5, .9, .02, '#5a4a52', 1.7, .4, .76, o); // windscreen, front door
    for (const z of [-.77, .77]) { const t = mesh(new THREE.PlaneGeometry(.8, .3), new THREE.MeshLambertMaterial({ map: textTex('YBS', Y, '#2b2730', 256, 96, 70) }), -1.2, .58, z, { ...o, cast: false }); if (z < 0) t.rotation.y = Math.PI; }
    mesh(new THREE.PlaneGeometry(1.1, .26), new THREE.MeshLambertMaterial({ map: textTex('၃၆ ဆူးလေ', '#2b2730', '#ffb347', 256, 64, 40) }), BUS.len / 2 + .03, 1.62, 0, { ...o, cast: false }).rotation.y = Math.PI / 2;
    for (const wx of [-1.5, 1.4]) for (const wz of [-.72, .72]) { const w = mesh(new THREE.CylinderGeometry(.3, .3, .2, 12), '#2b2730', wx, .3, wz, o); w.rotation.x = Math.PI / 2; }
    loadGlb('bus').then(m => { if (!m) return; for (const c of bus.children) if (c.isMesh && !(c.geometry instanceof THREE.PlaneGeometry)) c.visible = false; bus.add(m); }); // art/bus.glb; the signs stay
    bus.rotation.y = Math.PI; bus.position.set(ENDE + 6, .045, BUS.lane); // front (+x) faces west
  }
  const conductor = W.speak(new THREE.Sprite(new THREE.SpriteMaterial({ map: tex('ဆူးလေ~ ဆူးလေ~'), depthWrite: false }))); conductor.scale.set(2.8, .88, 1); conductor.position.set(1.7, 2.7, .9); conductor.visible = false; bus.add(conductor);
  // waiting on the bench: walk up, sit down; when the bus stops, stand up and get on
  const BENCH_Y = .36, DOOR = () => V(bus.position.x - 1.7, LIFE.STOP.door), PZ = LIFE.STOP.z;
  async function waiter(c, seatX) {
    for (;;) {
      show(c, false); await wait(3 + rnd() * 14);
      const all = rnd() < .5 ? [[BOUNDS.x0 - .6, PZ], [LIFE.STOP.in[0], PZ]] : [[BOUNDS.x1 + .6, PZ], [LIFE.STOP.in[1], PZ]], from = comeIn(all, Math.max(6, asWas(all))); // in along the north pavement from either end of the street (T37: the stop is at the small ward's west end now: they still walk the last 6 m)
      c.g.position.copy(V(...from[0])); show(c, true);
      await walk(c, [...from.slice(1), [seatX, PZ], [seatX, LIFE.STOP.seat[1]]]); /* (straight in from the pavement, not along the shelter's end) */
      c.g.rotation.y = 0; c.anim.setLoop('sit'); c.anim.play('sitdown'); lift(c, BENCH_Y);
      await until(() => BUS.stopped && BUS.wait > 0);
      BUS.boarding++; c.anim.setLoop('idle'); c.anim.play('standup'); lift(c, .14, .55); await wait(.6);
      await walk(c, [[seatX, LIFE.STOP.board], DOOR()]); BUS.boarding = Math.max(0, BUS.boarding - 1);
    }
  }
  [[LIFE.STOP.seat[0], { age: 'elder' }]].forEach(([x, o]) => waiter(npc(o), x));
  const alighter = npc({ age: 'adult', hair: 'long', topStyle: 'shirt', bottom: 'htamein' }); alighter.ch.hang = shopBag(alighter); show(alighter, false);
  async function getOff() { const c = alighter; c.g.position.copy(DOOR()); show(c, true); await leave(c, [[LIFE.STOP.off, PZ], [BOUNDS.x0 - .6, PZ]], Math.max(4, LIFE.STOP.off - ENDW)); } // off along the pavement, out of the ward
  function stepBus(dt) {
    if (BUS.away > 0) { BUS.away -= dt; return; }
    if (BUS.wait > 0 || BUS.boarding > 0) { BUS.wait -= dt; conductor.visible = BUS.wait > .8; if (BUS.wait < -8) BUS.boarding = 0; return; }
    if (clear && W.time() < clear.until) { const fx = bus.position.x - BUS.len / 2, dn = Math.hypot(fx - clear.at.x, BUS.lane - clear.at.z); if (fx > clear.at.x && dn > 5 && dn < 16) return; } // a story scene: the bus waits upstream like the cars (stepDriver) — it rode through 1-8's shop shot
    const toStop = bus.position.x - STOPX, slow = BUS.stopped || toStop < 0 ? 1 : THREE.MathUtils.clamp(toStop / 2.5, .15, 1);
    if (!clearAhead(bus, -1, BUS.lane, BUS.len / 2 + .6)) return;
    bus.position.x -= BUS.speed * slow * dt;
    if (!BUS.stopped && toStop < .03) { BUS.stopped = true; BUS.wait = 5; if (rnd() < .6 && !alighter.g.visible) getOff(); }
    if (gone(bus.position, -1, 4 + BUS.len / 2, 3)) { bus.position.x = gate(1, BUS.lane, BUS.len, 3); BUS.stopped = false; BUS.away = 6 + rnd() * 10; }
  }

  // ---------- cars: now and then one goes by (westbound in the north lanes, eastbound in the south ones; mostly the inner lane) ----------
  const CARS = [];
  function car(kind) {
    const g = group(), o = { parent: g }, col = { taxi: '#f3f1ea', sedan: pick(['#c8553d', '#3f6fa8', '#9aa3ad', '#2b2730']), wagon: '#e9e1d2', pickup: '#4f8f5a' }[kind];
    box(1.9, .42, .95, col, 0, .16, 0, o); box(.3, .1, .9, '#2b2730', -.95, .2, 0, o);
    if (kind === 'pickup') { box(.8, .5, .9, col, .45, .58, 0, o); box(.06, .3, .86, PAL.window, .86, .66, 0, o); for (const z of [-.44, .44]) box(1.0, .2, .05, col, -.45, .58, z, o); }
    else { const L2 = kind === 'wagon' ? 1.45 : 1.05, cx = kind === 'wagon' ? -.15 : -.05; box(L2, .4, .88, PAL.window, cx, .58, 0, o); box(L2 + .04, .06, .9, col, cx, .98, 0, o); for (const x of [cx - L2 / 2 + .05, cx + .1]) box(.08, .4, .9, col, x, .58, 0, o); }
    if (kind === 'taxi') { box(.4, .14, .22, '#f2c230', -.05, 1.04, 0, o); }
    for (const [x, z] of [[.6, .47], [.6, -.47], [-.6, .47], [-.6, -.47]]) { const w = mesh(new THREE.CylinderGeometry(.19, .19, .12, 10), '#2b2730', x, .19, z, o); w.rotation.x = Math.PI / 2; }
    for (const z of [-.3, .3]) box(.04, .08, .16, '#fff6ea', .96, .34, z, o);
    const v = { g, kind, on: false, dir: 1, lane: ROAD.east[0], speed: 0, max: 3.2 + rnd() * .8, honkT: 0, who: { g } }; g.visible = false; CARS.push(v); return v;
  }
  ['taxi', 'sedan', 'wagon', 'pickup', 'taxi'].forEach(car);
  let carT = 4;
  function clearAhead(g, dir, lane, half) { // nothing in this lane just ahead: you, people, the bus, cars, bikes, the trishaw
    const self = g === bus ? BUS : CARS.find(o => o.g === g);
    self.why = blockedAhead(self, g.position.x + dir * (half - .4), lane, dir, 0, 1.9, self === BUS ? .45 : .25);
    if (!self.why) self.since = W.time();
    return !self.why || (self.why !== 'you' && W.time() - self.since > 12); // never through you; anything else, after a long wait, it squeezes past
  }
  function stepCars(dt) {
    if ((carT -= dt) < 0) {
      carT = 12 + rnd() * 14; const v = pick(CARS.filter(c => !c.on)); // a car now and then, not traffic
      if (v) { v.since = W.time(); v.on = true; v.dir = rnd() < .5 ? 1 : -1; v.lane = v.dir > 0 ? ROAD.east[rnd() < .7 ? 0 : 1] : ROAD.west[rnd() < .7 ? 1 : 0]; v.g.rotation.y = v.dir > 0 ? 0 : Math.PI; v.g.position.set(gate(-v.dir, v.lane, 3, 1.8), .045, v.lane); v.g.visible = true; v.speed = v.max; }
    }
    for (const v of CARS) {
      if (!v.on) continue;
      const free = clearAhead(v.g, v.dir, v.lane, 1);
      v.speed = free ? Math.min(v.max, v.speed + dt * 2.5) : Math.max(0, v.speed - dt * 9);
      if (!free && v.speed < .3 && (v.honkT -= dt) < 0) { v.honkT = 4; const pp = W.player.g.position; if (Math.abs(pp.z - v.lane) < .8) { say(v.who, 'ပီ ပီ!', 1.2, 1.9); W.onFx?.('horn', v.g.position); } }
      v.g.position.x += v.dir * v.speed * dt;
      if (gone(v.g.position, v.dir, 4, 1.8)) { v.on = false; v.g.visible = false; }
    }
  }
  // you can't walk through a bus or a car
  function shove(px, pz, cx, cz, hx, hz) {
    const p = W.player.g.position, dx = p.x - cx, dz = p.z - cz;
    if (Math.abs(dx) < hx + .3 && Math.abs(dz) < hz + .3) { p.z = cz + Math.sign(dz || -1) * (hz + .3); W.collide(p); p.y = ground(p.x, p.z); }
  }

  // ---------- bicycles and the trishaw ----------
  function bikeFrame(o, col) {
    for (const x of [-.45, .45]) { const w = mesh(new THREE.TorusGeometry(.28, .025, 6, 16), '#2b2730', x, .3, 0, o); w.userData.wheel = true; }
    const bar = (a, b) => { const m = mesh(new THREE.CylinderGeometry(.022, .022, a.distanceTo(b), 5), col, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, o); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); };
    const H = new THREE.Vector3(.35, .78, 0), S = new THREE.Vector3(-.12, .72, 0), B = new THREE.Vector3(0, .32, 0);
    bar(new THREE.Vector3(-.45, .3, 0), S); bar(S, H); bar(B, S); bar(B, H); bar(H, new THREE.Vector3(.45, .3, 0)); bar(new THREE.Vector3(-.45, .3, 0), B);
    box(.05, .05, .5, '#2b2730', .38, .9, 0, o); box(.22, .05, .12, '#3b3040', -.14, .74, 0, o);
  }
  const wheelsOf = g => { const w = []; g.traverse(m => m.userData.wheel && w.push(m)); return w; };
  function rideOn(g, c, x = -.12, seatY = .76) { // a rider pedalling, facing the bike's +x
    g.add(c.g); c.g.position.set(x - .05, seatY - (c.ch.hipH + .02) * c.g.scale.x, 0); c.g.rotation.y = Math.PI / 2; c.anim.setLoop('cycle'); c.rideG = g;
  }
  function bike(col, o) {
    const g = group(); bikeFrame({ parent: g }, col); const c = npc(o); rideOn(g, c); people.push(c);
    const v = { g, speed: 2.4, rider: c, wheels: wheelsOf(g), bell: 'ကလင် ကလင်!', roll(s) { for (const w of this.wheels) w.rotation.z -= s / .28; } };
    g.visible = false; return v;
  }
  const ROUTES = [ // (the way, which end it leaves by)
    () => [[[gate(-1, LIFE.KERBS.south, 2), LIFE.KERBS.south], [BOUNDS.x1 + 2, LIFE.KERBS.south]], 1], () => [[[gate(1, LIFE.KERBS.north, 2), LIFE.KERBS.north], [BOUNDS.x0 - 2, LIFE.KERBS.north]], -1], // along each kerb
    // (T12: the loop up the side lane, along the back lane and out by the east lane is gone — the home lane is a quiet zone)
    () => [[[LIFE.BIKES[0][0], BOUNDS.z1 + 1], ...LIFE.BIKES, [BOUNDS.x1 + 2, LIFE.KERBS.south]], 1],                                            // down the market street (the ice cart keeps to the other side)
  ];
  async function cyclist(v, first) {
    for (let k = first; ; k++) {
      v.g.visible = false; await wait(2 + rnd() * 10);
      const [r, s] = ROUTES[(k + (rnd() * 2 | 0)) % ROUTES.length](); v.out = p => gone(p, s, 2); v.g.position.set(r[0][0], .03, r[0][1]); v.g.rotation.y = Math.atan2(r[1][0] - r[0][0], r[1][1] - r[0][1]) - Math.PI / 2;
      v.g.visible = true; await drive(v, r.slice(1));
    }
  }
  const bikes = [bike('#3f6fa8', { age: 'adult', topStyle: 'shirt', bottom: 'longyi', hat: 'none' }), bike('#4f8f5a', { age: 'adult', hair: 'long', bottom: 'htamein', hat: 'none' })];
  bikes.forEach((v, i) => { v.giveUp = 12; cyclist(v, i * 2); });
  // the trishaw (ဆိုက်ကား): sidecar on the right, back-to-back seats; takes an auntie with a basket to market and comes back empty
  const trike = { g: group(), speed: 1.7, bell: 'ဆိုက်ကား~ ဆိုက်ကား~', side: .5, giveUp: 14 };
  {
    const g = trike.g, o = { parent: g }, tm = '#2f6f8f'; bikeFrame(o, tm);
    const w = mesh(new THREE.TorusGeometry(.24, .025, 6, 14), '#2b2730', -.1, .24, .78, o); w.userData.wheel = true;
    box(.95, .06, .1, tm, -.05, .5, .4, o); box(.75, .08, .55, tm, -.1, .42, .78, o); box(.08, .38, .55, tm, -.1, .5, .78, o); box(.66, .06, .48, '#c8553d', -.1, .5, .78, o);
    trike.wheels = wheelsOf(g); const glbW = glbTrishaw(g); trike.roll = s => { for (const m of glbW.length ? glbW : trike.wheels) m.rotation.z -= s / .27; };
    trike.rider = npc({ age: 'adult', topStyle: 'tank', shirt: '#fff6ea', bottom: 'longyi', hat: 'bucket' }); rideOn(g, trike.rider); people.push(trike.rider);
    g.position.set(LIFE.TRIKE[0], .03, LIFE.TRIKE[1]); g.rotation.y = -Math.PI / 2; // waits on the verge by the side lane (clear of the old car)
  }
  const fare = npc({ age: 'adult', hair: 'bun', topStyle: 'yinphone', bottom: 'htamein', flower: true }); fare.ch.hang = basket(fare); people.push(fare); show(fare, false);
  // out: across the westbound lanes through the gap in the median at the side lane, east in the kerb lane, down the market street;
  // back the same way round. Kept far enough off each kerb that the sidecar clears the kids, the walkers and the bus-stop bench
  const { TRIKE_OUT, TRIKE_BACK, FARE_OFF } = LIFE;
  async function trishawRun() {
    for (;;) {
      await wait(6 + rnd() * 8); await until(() => !isNight() && !clear); // parked for the night (or while a scene plays)
      const fetch = !fare.g.visible && (morning() || rnd() < .4);
      if (fetch) { // she walks out of the flats, climbs into the sidecar
        const all = [[BOUNDS.x0 - .6, PZ], ...LIFE.FARE_IN], w = comeIn(all, asWas(all)); fare.g.position.set(w[0][0], 0, w[0][1]); show(fare, true); await walk(fare, w.slice(1)); // in from the street, up the side lane
        trike.g.add(fare.g); fare.g.position.set(-.08, .58 - .24, .5); fare.g.rotation.y = Math.PI / 2; /* faces forward, back to the backrest, feet to the footboard */ fare.anim.setLoop('sit'); fare.anim.play('sitdown');
      }
      await drive(trike, TRIKE_OUT);
      if (fetch) { // off at the market lane; she goes shopping and walks home
        scene.add(fare.g); fare.g.position.set(FARE_OFF[0], ground(...FARE_OFF), FARE_OFF[1]); fare.anim.setLoop('idle'); fare.anim.play('standup'); await wait(.6);
        shopper(fare, 0);
      }
      await until(() => !clear); /* T23b: home is by the side lane, where scenes play: it waits at the market till the scene is over */
      await drive(trike, TRIKE_BACK);
    }
  }
  trishawRun();

  // ---------- the trishaw stand: the riders wait for a fare, perched on their trishaws and the bench, talking last night's match ----------
  const TALK = [[0, 'မနေ့ညက မန်ယူပွဲ ကြည့်လိုက်လား'], [1, 'ကြည့်တာပေါ့ကွ၊ ည ၂ နာရီထိ'], [0, 'ဒီဂီယာ မရှိရင် ပြီးပြီ'], [1, 'ရက်ရှ်ဖို့ဒ် ဂိုးက လှလိုက်တာ!'],
    [2, 'ငါကတော့ အိပ်ပျော်သွားတယ်… ဘယ်လောက်နဲ့ ပြီးလဲ'], [0, 'နှစ်ဂိုး တစ်ဂိုးနဲ့ နိုင်တယ်ကွ!'], [1, 'ဒီနှစ် ချန်ပီယံ ဖြစ်မယ်'], [2, 'မင်း နှစ်တိုင်း အဲ့လိုပဲ ပြောတာပဲ'],
    [0, 'ပေါ့ဂ်ဘာ ပြန်ကစားလာရင် ကြည့်'], [2, 'အေးပါ… ခရီးသည် လာပြီလား ကြည့်ဦး']];
  const RIDER = () => ({ age: 'adult', topStyle: pick(['tank', 'tee', 'shirt']), shirt: pick(['#fff6ea', '#4fb3d9', '#e0574f', '#c8a070']), bottom: 'longyi', hat: pick(['bucket', 'none']) });
  const [T1, T2] = L.STAND_TRIKES, at = (t, lx, lz) => [t.x + lx * Math.cos(t.ry) + lz * Math.sin(t.ry), t.z - lx * Math.sin(t.ry) + lz * Math.cos(t.ry)];
  const standers = [npc(RIDER()), npc(RIDER()), npc(RIDER())];
  { // one on his saddle, one lounging back in his sidecar, one on the bench
    const [a, b, c] = standers, [ax, az] = at(T1, -.17, 0), [bx, bz] = at(T2, -.08, .5);
    a.g.position.set(ax, T1.y + .76 - (a.ch.hipH + .02) * a.g.scale.x, az); a.g.rotation.y = T1.ry + Math.PI / 2; a.anim.setLoop('coast');
    b.g.position.set(bx, T2.y + .34, bz); b.g.rotation.y = T2.ry + Math.PI / 2; b.anim.setLoop('sit');
    c.g.position.set(L.STAND.x - .4, .3, L.STAND.z + .45); c.g.rotation.y = Math.atan2((ax + bx) / 2 - c.g.position.x, (az + bz) / 2 - c.g.position.z); c.anim.setLoop('sit');
  }
  knot(standers, true, TALK); people.push(...standers);

  // ---------- morning: shoppers with baskets, old people taking food to the monks ----------
  function basket(c) { // a woven basket hanging from the left hand
    const g = new THREE.Group(); c.g.add(g); const o = { parent: g };
    W.swap(() => { cyl(.15, .12, .18, '#b8925a', 0, -.28, 0, 10, o); mesh(new THREE.TorusGeometry(.13, .012, 4, 12, Math.PI), '#8a6a3a', 0, -.1, 0, o);
    for (let i = 0; i < 3; i++) mesh(new THREE.IcosahedronGeometry(.06, 0), pick([PAL.leaf, '#e0574f', '#f2c14e']), -.06 + i * .06, -.1, 0, o); }, () => hang(g, 'basket_plastic', 0, 0, 0, { s: .9, cast: false, tint: WEAVE[people.length % 3] })); // ပလတ်စတစ်ကြိုးခြင်း
    return g;
  }
  function shopBag(c) { const g = new THREE.Group(); c.g.add(g); box(.24, .26, .1, '#e9e1d2', 0, -.32, 0, { parent: g }); mesh(new THREE.TorusGeometry(.08, .01, 4, 10, Math.PI), '#e9e1d2', 0, -.16, 0, { parent: g }); return g; }
  function tray(c) { // a lacquer tray: rice bowl, curry pots, a bunch of flowers — food for the monks
    const g = new THREE.Group(); c.g.add(g); g.position.set(0, .7, .38); const o = { parent: g };
    W.swap(() => { cyl(.24, .2, .04, '#8a3a2a', 0, 0, 0, 14, o); cyl(.09, .07, .1, '#fff6ea', -.08, .04, 0, 10, o); mesh(new THREE.SphereGeometry(.075, 8, 6, 0, 6.3, 0, 1.5), '#fffaf0', -.08, .14, 0, o);
    cyl(.05, .05, .07, '#c99a4a', .1, .04, -.07, 8, o); cyl(.05, .05, .07, '#c99a4a', .1, .04, .08, 8, o);
    for (let i = 0; i < 4; i++) mesh(new THREE.IcosahedronGeometry(.04, 0), PAL.padauk, .02 + (i % 2) * .05, .1 + (i >> 1) * .04, .02, o); }, () => hang(g, 'offering', 0, 0, 0, { ry: Math.PI / 2, cast: false })); return g;
  }
  // people come into the ward along the main street from either end (off the map), and leave the same way
  const WEST = [[BOUNDS.x0 - .6, LIFE.EDGE_Z], ...LIFE.SIDEWALK], EAST = [[BOUNDS.x1 + .6, LIFE.EDGE_Z], ...LIFE.FROM_EAST]; // on the pavement's edge, clear of the bikes (z 11.7)
  const way = () => pick([WEST, EAST]), { MARKET_IN, MARKET_OUT, LANE_X, LANE_Z, LANE_END, STREET_X } = LIFE;
  async function shopper(c, laneI = rnd() < .5 ? 0 : 1) {
    const lz = LANE_Z[laneI];
    if (laneI) await walk(c, [[STREET_X, lz]]);
    for (const x of [...LANE_X].sort(() => rnd() - .5).slice(0, 2 + (rnd() * 2 | 0)).sort((a, b) => b - a)) {
      const side = rnd() < .5 ? -1 : 1; await walk(c, [[x, lz], [x, lz + side * .45]]); c.g.rotation.y = side < 0 ? Math.PI : 0;
      c.anim.setLoop('squat'); await wait(2 + rnd() * 3); c.anim.setLoop('idle'); if (rnd() < .4) c.anim.play('laugh');
      await wait(.6);
    }
    const out = way(); await walk(c, [[LANE_END, lz], [STREET_X, lz]]); await leave(c, [...MARKET_OUT, ...back(out)], asWas([...out, ...back(MARKET_OUT)], LIFE.FARTHER));
  }
  async function marketGoer(c, delay) {
    for (;;) {
      show(c, false); await wait(delay + rnd() * 12); await until(() => morning() || (!isNight() && rnd() < .002));
      const all = [...way(), ...MARKET_IN], w = comeIn(all, asWas(all, LIFE.FARTHER)); c.g.position.set(w[0][0], 0, w[0][1]); show(c, true);
      await walk(c, w.slice(1)); await shopper(c); delay = 6;
    }
  }
  [{ hair: 'bun', topStyle: 'yinphone', bottom: 'htamein' }, { age: 'elder', hair: 'bun', bottom: 'htamein' }, { hair: 'long', topStyle: 'tee', bottom: 'skirt' }]
    .forEach((o, i) => { const c = npc({ age: 'adult', ...o }); c.ch.hang = basket(c); people.push(c); marketGoer(c, i * 7); });
  // offerings to the kyaung: trays held out in front, in at the gate, three bows to the abbot, home again
  const { TO_KYAUNG, KADAW } = LIFE;
  async function pilgrim(c, i) {
    show(c, false); await wait(4 + i * 3); await until(morning);
    const all = [...way(), ...TO_KYAUNG, [KADAW[0] + i * .7, KADAW[1]]], w = comeIn(all, asWas(all, LIFE.FARTHER) + i * .8); c.g.position.set(w[0][0], 0, w[0][1]); show(c, true);
    await walk(c, w.slice(1), 'carry');
    c.g.rotation.y = Math.PI; for (let k = 0; k < 3; k++) { c.anim.play('kadaw'); await wait(2.7); }
    c.tray.visible = false; c.dry = false; c.anim.chat = 'listen'; await wait(8 + rnd() * 6); c.anim.chat = null;
    const out = [...way(), ...TO_KYAUNG]; await leave(c, back(out), asWas(out, LIFE.FARTHER));
  }
  [{ age: 'elder', hair: 'bun', topStyle: 'yinphone', bottom: 'htamein', flower: true }, { age: 'elder', topStyle: 'taikpon', bottom: 'longyi', hat: 'none' }]
    .forEach((o, i) => { const c = npc(o); c.tray = tray(c); c.dry = true; people.push(c); pilgrim(c, i); }); // nobody splashes someone carrying food for the monks

  // ---------- ② push cart on the market street: ice lollies, the little bell ----------
  const lolly = npc({ age: 'adult', topStyle: 'tank', bottom: 'longyi', hat: 'bucket', x: LIFE.LOLLY.x, z: LIFE.LOLLY.z0 }); people.push(lolly);
  const icecart = group(); {
    const o = { parent: icecart }; box(.9, .55, .6, '#f4e6c8', 0, .3, 0, o); box(.95, .06, .65, '#c8553d', 0, .86, 0, o); for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(.18, .03, 6, 12), '#2b2730', 0, .2, s * .32, o);
    mesh(new THREE.PlaneGeometry(.8, .3), new THREE.MeshLambertMaterial({ map: textTex('ရေခဲချောင်း', '#c8553d', '#fff6ea', 256, 96, 48) }), 0, .6, .31, { ...o, cast: false });
    cyl(.015, .015, 1.1, '#8f8794', -.35, .86, 0, 4, o); mesh(new THREE.CylinderGeometry(.02, .6, .25, 8, 1, true), new THREE.MeshLambertMaterial({ color: '#f48fb1', side: THREE.DoubleSide }), -.35, 2.0, 0, o);
  }
  async function lollyRun() {
    for (let up = true; ; up = !up) {
      const { x, z0: a, z1: b } = LIFE.LOLLY, z0 = up ? a : b, z1 = up ? b : a; // up the market street past the market to the tea shop and back
      for (let i = 1, n = Math.round(Math.abs(z1 - z0) / 3.7); i <= n; i++) { // (counted: adding 3.7 up rounded to one step too many, out into the main street)
        await walk(lolly, [[x, z0 + (z1 - z0) * i / n]], 'push'); if (rnd() < .6) { say(lolly, 'ဒင် ဒင်~ ရေခဲချောင်း~', 2.2); W.onFx?.('icebell', lolly.g.position); await wait(2.6); }
      }
    }
  }
  lollyRun();

  // ---------- ② kids with a drum of water by the road: they get whoever comes past ----------
  const DRUM = V(...LIFE.DRUM); cyl(.3, .3, .7, PAL.teal, DRUM.x, .14, DRUM.z, 12); mesh(new THREE.CircleGeometry(.27, 12), PAL.water, DRUM.x, .85, DRUM.z, { cast: false }).rotation.x = -Math.PI / 2;
  W.solid(DRUM.x, DRUM.z, .6, .6);
  const [K1, K2] = LIFE.KIDS, roadKids = [npc({ age: 'kid', tool: 'bucket', hat: 'none', x: K1[0], z: K1[1], ry: Math.PI }), npc({ age: 'kid', tool: 'gun', hat: 'goggles', x: K2[0], z: K2[1], ry: Math.PI })];
  roadKids.forEach(k => { k.home = k.g.position.clone(); k.coolT = 1 + rnd() * 2; k.dryT = 0; k.drum = LIFE.DRUM; k.star = true; /* T27 P1: they never sleep far off: their water rolls the town's dice (T27 D5: the kids at the stations, folk.js, do sleep: they splash only who is by them) */ });
  function stepRoadKids(dt) {
    for (const k of roadKids) {
      if (!k.g.visible || k.asleep || k.mine /* T31: play.js has them while you are at their station */ || away.has(k) || (k.coolT -= dt) > 0 || k.anim.one) continue;
      const range = k.ch.tool === 'gun' ? 4.5 : 1.9, kp = k.g.position;
      let best = null, bd = range;
      const consider = (g, pos) => { const d = Math.hypot(pos.x - kp.x, pos.z - kp.z); if (d < bd && d > .5) { bd = d; best = pos; } };
      consider(W.player.g, W.player.g.position);
      for (const c of people) if (c.g.visible && !c.dry && !roadKids.includes(c)) consider(c.g, c.g.getWorldPosition(v3).clone());
      if (best) { k.g.rotation.y = Math.atan2(best.x - kp.x, best.z - kp.z); k.anim.play('splash'); k.coolT = k.ch.tool === 'gun' ? 1.6 : 2.6; if (rnd() < .5) setTimeout(() => k.anim.emote('haha', 1.2), 700); }
      else if (k.ch.tool === 'bucket' && k.anim.loop !== 'squat' && rnd() < .3) { k.g.rotation.y = Math.atan2(k.drum[0] - kp.x, k.drum[1] - kp.z); k.anim.setLoop('squat'); k.coolT = 1.5; setTimeout(() => k.anim.setLoop('idle'), 1400); } // fill up again
      else k.coolT = .5;
    }
  }
  const v3 = new THREE.Vector3();

  // ---------- chinlone (ခြင်းလုံး) in the lot behind the shops: only once the day cools ----------
  const CL = L.FIELD, ring = [0, 1, 2, 3].map(i => { const a = i / 4 * Math.PI * 2 + .4; return npc({ age: i === 3 ? 'kid' : 'adult', bottom: i % 2 ? 'longyi' : 'shorts', topStyle: pick(['tank', 'tee']), hat: 'none', x: CL.x + Math.sin(a) * 1.35, z: CL.z + Math.cos(a) * 1.35 }); });
  ring.forEach(c => { c.anim.setLoop('ready'); c.home = c.g.position.clone(); });
  const ball = W.keep(mesh(new THREE.IcosahedronGeometry(.13, 1), new THREE.MeshLambertMaterial({ color: '#d9b06a', wireframe: false }), CL.x, 1, CL.z));
  const CB = { from: 0, to: 1, t: 0, dur: 1, kicked: false };
  const footOf = c => v3.copy(c.g.position).setY(.35);
  function stepChinlone(dt) {
    const on = evening() && !isNight(); ring.forEach(c => show(c, on)); ball.visible = on; if (!on) return;
    CB.t += dt / CB.dur;
    const a = footOf(ring[CB.from]).clone(), b = footOf(ring[CB.to]).clone(), k = Math.min(1, CB.t), h = CB.from === CB.to ? .9 : 1.9;
    ball.position.lerpVectors(a, b, k); ball.position.y = .35 + Math.sin(k * Math.PI) * h; ball.rotation.x += dt * 9; ball.rotation.z += dt * 5;
    const R = ring[CB.to]; if (!CB.kicked && (1 - k) * CB.dur < .27) { CB.kicked = true; R.anim.play('kick'); }
    if (k >= 1) { // the receiver plays it on: often to someone else, sometimes keeps it up himself
      CB.from = CB.to; CB.to = rnd() < .3 ? CB.from : (CB.from + 1 + (rnd() * 3 | 0)) % 4; CB.dur = CB.from === CB.to ? .7 : .95 + rnd() * .3; CB.t = 0; CB.kicked = false;
    }
    for (const c of ring) { let d = Math.atan2(ball.position.x - c.g.position.x, ball.position.z - c.g.position.z) - c.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); c.g.rotation.y += d * Math.min(1, dt * 4); }
  }

  // ---------- T12: clear the stage for a story scene ----------
  // clearFor(secs, at = where you are): every extra of ours within 10 m of `at` hurries (1.3× a run) to a spot 12.5 m out — on open ground,
  // by a line no wall or stall crosses (two legs if one won't do) — and is hidden there; whatever they were doing waits. Until
  // `secs` have passed nobody walks back in; then each one is put back as they were, once you're 10 m from that spot.
  // clearFor(secs, null) only resets how long the clear lasts (main.js: 8 s more once the scene is over).
  const CLEAR_IN = 10, CLEAR_OUT = 12.5, solidOn = (x, z) => W.solids.some(s => x > s.x0 - .25 && x < s.x1 + .25 && z > s.z0 - .25 && z < s.z1 + .25);
  const walkable = (x, z) => x > BOUNDS.x0 + .6 && x < BOUNDS.x1 - .6 && z > BOUNDS.z0 + .6 && z < BOUNDS.z1 - .6 && !solidOn(x, z);
  const openSpot = (x, z) => walkable(x, z) && !inQuiet(x, z); // where they end up: never in a quiet zone (on the way through is fine)
  const lineClear = (a, b, at) => { const n = Math.ceil(a.distanceTo(b) / .3); for (let i = 1; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n;
    if (solidOn(x, z) || x < BOUNDS.x0 + .4 || x > BOUNDS.x1 - .4 || z < BOUNDS.z0 + .4 || z > BOUNDS.z1 - .4 || Math.hypot(x - at.x, z - at.z) < .9) return false; } return true; }; // (not through you either)
  function routeOff(from, at) { // the shortest way to 12.5 m out
    const ring = []; for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, x = at.x + Math.sin(a) * CLEAR_OUT, z = at.z + Math.cos(a) * CLEAR_OUT; if (openSpot(x, z)) ring.push(V(x, z)); }
    let best = null, bl = 1e9;
    for (const t of ring) { const l = from.distanceTo(t); if (l < bl && lineClear(from, t, at)) { best = [t]; bl = l; } }
    if (best) return best;
    for (let r = 2; r <= 8; r += 2) for (let i = 0; i < 16; i++) { // one turn on the way
      const a = i / 16 * Math.PI * 2, m = V(from.x + Math.sin(a) * r, from.z + Math.cos(a) * r); if (!walkable(m.x, m.z) || !lineClear(from, m, at)) continue;
      for (const t of ring) { const l = r + m.distanceTo(t); if (l < bl && lineClear(m, t, at)) { best = [m, t]; bl = l; } }
    }
    return best;
  }
  const extras = () => W.chars.filter(c => c.extra && c.g.parent === scene && c.g.visible && !away.has(c));
  function clearFor(secs, at = W.player.g.position) {
    const now = W.time(); clear = { at: clear?.at ?? V(0, 0), until: now + secs, n: clear?.n ?? 0, popped: clear?.popped ?? 0 };
    if (!at) return;
    clear.at = V(at.x, at.z);
    for (const c of extras()) {
      const p = c.g.position; if (Math.hypot(p.x - at.x, p.z - at.z) >= CLEAR_IN) continue;
      const a = { pos: p.clone(), ry: c.g.rotation.y, loop: c.anim.loop, vis: true, own: walkers.has(c) ? { path: c.path, pi: c.pi, walkLoop: c.walkLoop, arrive: c.arrive } : null };
      away.set(c, a); clear.n++; c.ty = null;
      const way = routeOff(V(p.x, p.z), clear.at);
      if (!way) { c.g.visible = false; clear.popped++; continue; } // boxed in: just gone (counted — docs/ward/check.cjs prints it)
      c.off = true; c.path = way; c.pi = 0; c.walkLoop = 'run'; c.arrive = () => { c.g.visible = false; c.off = false; }; walkers.add(c);
      c.anim.chat = null; c.anim.setLoop('run');
    }
  }
  function stepClear() {
    if (!clear || W.time() < clear.until) return;
    const pp = W.player.g.position; let left = 0;
    for (const [c, a] of away) {
      if (Math.hypot(pp.x - a.pos.x, pp.z - a.pos.z) < CLEAR_IN) { left++; continue; } // not while you're right there
      away.delete(c); c.off = false; walkers.delete(c); c.arrive = null;
      c.g.position.copy(a.pos); c.g.rotation.y = a.ry; c.g.visible = a.vis; c.anim.setLoop(a.loop);
      if (a.own) { Object.assign(c, a.own); walkers.add(c); }
    }
    if (!left) clear = null;
  }

  const folk = startFolk(W, { npc, knot, walk, drive, show, bike, basket, isNight, ground, people, roadKids, bikes, dayOnly });
  let lastDay = true;
  // ---------- the frame ----------
  W.tick(dt => {
    for (let i = jobs.length - 1; i >= 0; i--) { const j = jobs[i]; if (j.f ? j.f() : (j.t -= dt) <= 0) { jobs.splice(i, 1); j.r(); } }
    for (const c of walkers) stepWalker(c, dt);
    for (const v of drivers) stepDriver(v, dt);
    for (const v of [trike, ...bikes]) { const want = v.moving ? 'cycle' : 'coast'; if (v.rider.anim.loop !== want) v.rider.anim.setLoop(want); } // feet still when stopped or parked
    for (const c of [...people, ...vendors, lolly, alighter]) {
      if (c.ty) { const t = c.ty; t.t += dt / t.k; c.g.position.y = t.from + (t.to - t.from) * Math.min(1, t.t * t.t * (3 - 2 * t.t)); if (t.t >= 1) c.ty = null; }
    }
    for (const c of [...people, ...vendors, lolly, ...CARS.map(v => v.who), trike.rider]) if (c.say?.visible && (c.sayT -= dt) < 0) c.say.visible = false;
    for (const v of [trike, ...CARS]) v.bellT = (v.bellT || 0) - dt;
    for (const k of knots) stepKnot(k, dt);
    for (const c of vendors) { // call out when someone's near
      if ((c.callT -= dt) > 0) continue; c.callT = 6 + rnd() * 9;
      const pp = W.player.g.position; if (Math.hypot(pp.x - c.g.position.x, pp.z - c.g.position.z) < 5 || rnd() < .3) { c.anim.play('call'); say(c, pick(CALLS), 2.2, 1.9); }
    }
    yardElders.ppl.forEach(c => show(c, morning() || phase() === 'day'));
    { const day = !isNight(); if (day !== lastDay) { lastDay = day; for (const c of [...vendors, ...dayOnly, ...marketKnot.ppl, ...roadKids, lolly]) show(c, day); icecart.visible = day; } }
    // the ice cart rides in front of its man
    { const p = lolly.g.position, ry = lolly.g.rotation.y; icecart.position.set(p.x + Math.sin(ry) * .8, ground(p.x, p.z) + .02, p.z + Math.cos(ry) * .8); icecart.rotation.y = ry - Math.PI / 2; }
    stepBus(dt); stepCars(dt); stepRoadKids(dt); stepChinlone(dt); stepClear();
    shove(0, 0, bus.position.x, bus.position.z, BUS.len / 2, .75);
    for (const v of CARS) if (v.on) shove(0, 0, v.g.position.x, v.g.position.z, 1, .5);
  });
  people.push(...ring, ...roadKids, alighter);
  { const q = new URLSearchParams(location.search), n = q.has('debug') ? +q.get('crowd') || 1 : 1; // T27 P1, ?debug&crowd=3 (docs/map/budget.cjs): each of the street's own people n times: a double 1.3 m beside them that does what they do
    for (const c of n > 1 ? W.chars.filter(c => c.extra && c.g.parent === scene) : []) for (let k = 1; k < n; k++) {
      const ch = makeChibi({ ...c.ch.opts }), a = k * 2.4, d = W.adopt({ g: ch.root, ch, anim: new ChibiAnimator(ch) }); ch.root.traverse(m => { if (m.isMesh) m.castShadow = false; }); d.dry = true; d.twin = true;
      W.tick(() => { d.g.visible = c.g.visible && c.g.parent === scene; if (!d.g.visible) return; d.g.position.copy(c.g.position); d.g.position.x += Math.sin(a) * 1.3; d.g.position.z += Math.cos(a) * 1.3; d.g.rotation.y = c.g.rotation.y; if (d.anim.loop !== c.anim.loop) d.anim.setLoop(c.anim.loop); d.anim.chat = c.anim.chat; });
    } }
  const vehicles = () => [...(BUS.away <= 0 ? [bus.position] : []), ...CARS.filter(v => v.on).map(v => v.g.position)]; // for the engine sound
  return { folk, sentOff: c => away.has(c), bus, BUS, knot, people, say, vehicles, walk, halt, wait, clearFor, inQuiet, cleared: () => clear && { ...clear, away: away.size } };
}
