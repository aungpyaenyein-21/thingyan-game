// yangon/play.js — T31: things to do on your way (docs/plans/T31-play.md). The ward's things answer you: a water fight at the kids' stations, a spray pipe, a crate of water
// balloons, the hand pumps, the water-pot stands, the thanaka stone, puddles to stomp in. main.js calls createPlay() once, when the ward and its people are there.
// The rules: nothing here is a goal or part of the story · all of it is off while a scene, a mission or the night is on (ok()) and lets go of you at once then · moving the stick
// always leaves · nobody says a word: a body move, a bubble, a sound · dice of its own, never the town's W.rnd() · where things are: layout.js PLAY.
import { PAL } from '../world.js?v=46';
import { makeBike } from '../bike.js?v=12';
import { has, hang, place } from '../props.js?v=8';
import { ChibiAnimator, LOOPS, ONESHOT } from '../chibi.js?v=53';
import { createBirds } from './birds.js?v=2'; // T33
import { PLAY as AT, PUDDLES} from './layout.js?v=5';

// ---------- poses of this file, put onto the shared animator the way cast.js does it ----------
const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2, c01 = t => Math.min(1, Math.max(0, t));
const MORE = {
  // both hands on the pump's handle, the whole body goes down with it (anim.pumpK 0..1: how far down the handle is)
  pump(p) { const k = this.pumpK ?? 0; return Object.assign(p, { spineRx: .12 + .5 * k, headRx: -.1 - .15 * k, armLx: -1.75 + .75 * k, armRx: -1.75 + .75 * k, armLz: -.12, armRz: .12, elbowL: -.35, elbowR: -.35, legLx: -.45 * k, legRx: -.45 * k, kneeL: .85 * k, kneeR: .85 * k, footL: -.4 * k, footR: -.4 * k, y: -.05 * k, expr: 'normal', mouth: k > .6 ? 'open' : 'smile' }); },
};
const SEAT = {
  // on a swing: the hands up on the ropes; forwards the legs reach out and the body leans back, backwards they fold under (anim.swingK −1..1)
  swing(p) { const k = this.swingK ?? 0, f = Math.max(0, k), b = Math.max(0, -k); return Object.assign(p, { kneeL: 1.35 - 1.05 * f + .35 * b, kneeR: 1.35 - 1.05 * f + .35 * b, legLx: -1.45 - .1 * f, legRx: -1.45 - .1 * f, spineRx: -.22 * f + .14 * b, headRx: .12 * f - .05 * b, armLx: -1.5 + .1 * f, armRx: -1.5 + .1 * f, armLz: .12, armRz: -.12, elbowL: -1.0 + .35 * f, elbowR: -1.0 + .35 * f, expr: f > .5 ? 'happy' : 'normal', mouth: f > .4 ? 'open' : 'smile' }); },
};
for (const k in SEAT) LOOPS[k] ??= { f: 0, A: 0, speed: 0 };
for (const k in MORE) LOOPS[k] ??= { f: 0, A: 0, speed: 0 };
const loopPose = ChibiAnimator.prototype._loopPose;
ChibiAnimator.prototype._loopPose = function (name) { return SEAT[name] ? SEAT[name].call(this, loopPose.call(this, 'sit')) : MORE[name] ? MORE[name].call(this, loopPose.call(this, 'idle')) : loopPose.call(this, name); };
ONESHOT.sip = 2.1; // a cup in the left hand: up to the mouth, the head back, down again (you can walk with it)
ChibiAnimator.prototype._sip = function (p, t) { const k = ease(c01(t / .35)) * (1 - ease(c01((t - 1.7) / .35))), tip = ease(c01((t - .5) / .4)) * (1 - ease(c01((t - 1.4) / .3))); return Object.assign(p, { armLx: -1.85 * k - .25 * tip, elbowL: -2.35 * k, armLz: .2 * k, headRx: -.3 * tip, spineRx: -.06 * tip, expr: tip > .5 ? 'happy' : 'normal', mouth: k > .8 && tip < .9 ? 'open' : 'smile' }); };
ONESHOT.rice = 1.35; // a handful of rice: down to the bowl, then out over the ground with an open hand (the right one; T33)
ChibiAnimator.prototype._rice = function (p, t) { const dip = Math.sin(Math.PI * c01(t / .55)), back = ease(c01((t - .4) / .22)) * (1 - ease(c01((t - .62) / .16))), out = ease(c01((t - .62) / .2)) * (1 - ease(c01((t - 1.0) / .33))); return Object.assign(p, { spineRx: .42 * dip - .1 * back + .16 * out, headRx: .15 * dip - .1 * out, armRx: -.95 * dip + .55 * back - 1.75 * out, armRz: -.25 * out, elbowR: -.35 * dip - .2 * back, armLx: .15 * out, legLx: -.22 * out, legRx: .18 * out, expr: out > .4 ? 'happy' : 'normal', mouth: out > .4 ? 'open' : 'smile' }); };
ONESHOT.shove = .7; // both hands on somebody's back: a step in, a push, back
ChibiAnimator.prototype._shove = function (p, t) { const k = Math.sin(Math.PI * c01(t / .7)); return Object.assign(p, { armLx: -1.45 * k, armRx: -1.45 * k, elbowL: -.9 * (1 - k) * k * 3, elbowR: -.9 * (1 - k) * k * 3, spineRx: .3 * k, legLx: -.45 * k, kneeL: .35 * k, legRx: .3 * k, expr: 'happy', mouth: k > .5 ? 'open' : 'smile' }); };

export function createPlay({ W, S, save, hud, sound, life, crew, hero, GANG, SPOTS, lobBalloon, handsFull, ok }) {
  const { THREE, scene, mesh, box, cyl, solid } = W, V = (x, z, y = 0) => new THREE.Vector3(x, y, z), folk = life.folk;
  let seed = 90210; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, pick = a => a[rnd() * a.length | 0], rr = (a, b) => a + rnd() * (b - a);
  const h = hero.g.position, ha = hero.anim, D2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), free = () => ok() && !W.frozen && !hud.busy();
  const turnTo = (c, p, k = 1) => { let d = Math.atan2(p.x - c.g.position.x, p.z - c.g.position.z) - c.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); c.g.rotation.y += d * k; };
  const here = c => c.g.visible && !c.asleep && !c.off && !life.sentOff(c);
  const debug = {}; // what the checks read (zone.things)

  // ---------- small tools ----------
  const queue = []; const later = (s, f) => queue.push({ t: s, f }); // game time: it stands still with the game
  const moves = new Map(); // somebody walking a few steps for us: straight on, round what is in the way
  const go = (c, x, z, loop = 'jog', max = 5) => new Promise(done => { moves.get(c)?.done(false); moves.set(c, { x, z, loop, t: max, done }); });
  const stay = c => { const m = moves.get(c); if (m) { moves.delete(c); c.anim.setLoop('idle'); m.done(false); } };
  const probe = new THREE.Vector3(), clearAt = (x, z) => { probe.set(x, 0, z); W.collide(probe); return Math.hypot(probe.x - x, probe.z - z) < .05; };
  function stepMoves(dt) { for (const [c, m] of moves) { const p = c.g.position, way = m.by?.length && (m.byT -= dt) > 0 ? m.by[0] : (m.by = null, m), dx = way.x - p.x, dz = way.z - p.z, d = Math.hypot(dx, dz);
    if (way === m && d < .1 || (m.t -= dt) < 0) { moves.delete(c); c.anim.setLoop('idle'); m.done(d < .4); continue; } if (way !== m && d < .15) { m.by.shift(); continue; }
    if (c.anim.loop !== m.loop) c.anim.setLoop(m.loop); const st = Math.min(d, (c.anim.speed || 0) * dt), x = p.x, z = p.z; p.x += dx / d * st; p.z += dz / d * st; W.collide(p); p.y = W.ground(p.x, p.z); turnTo(c, V(way.x, way.z), Math.min(1, dt * 10));
    m.stuck = Math.hypot(p.x - x, p.z - z) < st * .4 && d > .25 ? (m.stuck ?? 0) + dt : 0; if (m.stuck > .12) { m.stuck = 0; m.side = m.side ? -m.side : clearAt(p.x - dz / d * .8, p.z + dx / d * .8) ? 1 : -1; const a = p.x - dz / d * m.side * .95, b = p.z + dx / d * m.side * .95; m.by = [{ x: a, z: b }, { x: a + dx / d * 1.3, z: b + dz / d * 1.3 }]; m.byT = 1.6; } } } // against something: a metre to one side and past it; next time the other side
  const friends = () => crew.following ? GANG.filter(m => m.g.visible) : [], nearFriend = (p, r = 8) => friends().filter(m => !held.has(m) && D2(m.g.position, p) < r) /* (T36: never one who is seated or at play already) */.sort((a, b) => D2(a.g.position, p) - D2(b.g.position, p))[0] ?? null;
  const joy = (n = 4) => friends().slice(0, n).forEach((m, i) => later(i * .15, () => { if (!m.anim.one) { turnTo(m, h); m.anim.play('cheer'); } }));
  const drop = (p, v, o) => W.spawn(p, v, o); // (drops know only people; what is not a person is hit by the throw itself: onThrow)
  const jet = (from, to, n, t = .5, spread = .3, own = null) => { const v = V((to.x - from.x) / t, (to.z - from.z) / t, (to.y - from.y) / t + 5.5 * t); for (let i = 0; i < n; i++) drop(from.clone().add(V(rr(-.08, .08), rr(-.08, .08), rr(0, .1))), v.clone().add(V(rr(-1, 1) * spread, rr(-1, 1) * spread, rr(-1, 1) * spread * .6)), { own, s: rr(.7, 1.1) }); };
  const squirtAt = (c, to) => { W.onFx?.('squirt', c.g.position); for (let i = 0; i < 9; i++) later(i * .055, () => { const n = c.ch.gun?.visible ? c.ch.gun : c.ch.arms[1].hand; jet(n.getWorldPosition(new THREE.Vector3()), V(to.x, to.z, .8), 2, .4, .12, c.g); }); };
  const ringOf = (p, n = 26, v = 2.1, up = 1.7, own = null, spray = false) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd() * .2, k = v * rr(.75, 1.15); drop(V(p.x + Math.sin(a) * .15, p.z + Math.cos(a) * .15, (p.y || 0) + .12), V(Math.sin(a) * k, Math.cos(a) * k, up * rr(.7, 1.2)), { own, s: rr(.7, 1.1), spray, life: spray ? .8 : 2 }); } };
  const soak = (c, then = 'laugh', first = 'startle') => { if (c.dry || c.cool > 0) return false; c.cool = 2.5; c.anim.soak(.6); if (!c.anim.one || c.anim.one === 'jump') { c.anim.play(first); c.anim.emote(first === 'shake' ? 'drop' : 'bang', 1.1); } W.onFx?.('hit', c.g.position); later(ONESHOT[first] + .1, () => { if (!c.anim.one && here(c)) { c.anim.play(then); c.anim.emote('haha', 1.3); } }); return true; };
  const throws = []; let thrown = false; // onThrow(f): f(inReach) when the water leaves your hands; inReach(x, z, far): is that in front of you, near enough
  const onThrow = f => throws.push(f);
  const inReach = (x, z, far = 2.7) => { const dx = x - h.x, dz = z - h.z, d = Math.hypot(dx, dz), r = hero.g.rotation.y; return d < far && (d < .6 || (dx * Math.sin(r) + dz * Math.cos(r)) / d > .72); };
  const spot = o => { const r = o.r ?? .9; SPOTS.push({ goal: () => false, ...o, r, label: () => D2(o.at(), h) < r && free() && !handsFull() ? o.label() : null }); return o; }; // (near first: the rest costs more)
  let toolWas = null; const emptyHand = on => { if (on && toolWas === null) { toolWas = hero.ch.tool; hero.ch.tool = 'none'; } else if (!on && toolWas !== null) { if (hero.ch.tool === 'none') hero.ch.tool = toolWas; toolWas = null; } }; // the bucket is put down while both hands are wanted
  let doing = null; // the one thing you are at: { loop, step(dt), end(why) }: W.gait keeps the pose; the stick (or a scene) ends it
  const gait = () => doing?.loop ?? undefined;
  function start(d) { stop('new'); endPlay('start'); doing = d; d.crowd = []; W.gait = gait; d.loop && ha.setLoop(d.loop); }
  function stop(why) { const d = doing; if (!d) return; doing = null; if (W.gait === gait) W.gait = null; ha.setLoop('idle'); d.end?.(why); for (const m of d.crowd) release(m); }

  // 18. what you have found to do, for the day's end card; the first time the gang is as pleased as you are
  const FINDS = ['station', 'pipe', 'balloon', 'pump', 'drink', 'thanaka', 'puddle', 'tyre', 'swing', 'seesaw', 'bench', 'train', 'wave', 'goal', 'pigeons', 'round', 'dog', 'cat', 'washing', 'slab', 'bike', 'kadaw', 'ice', 'drain', 'rice'];
  const found = id => { if (!FINDS.includes(id)) throw Error('play.js: no such find ' + id); if ((S.finds ??= []).includes(id)) return false; S.finds.push(id); save(); joy(3); return true; };

  // ---------- 1. the water fight at a station: a tell before every throw, three throws, then they fill up and it is your turn ----------
  // life.js steps these kids like the ones by the main road; within 8 m of you they are ours (k.mine)
  const TELL = .55, BUCKET = 2.15, GUN = 4.4, FULL = 3, FILL = 8, MAD = 8;
  const fights = folk.stations.map((kids, i) => ({ i, kids, on: false, n: FULL, fill: 0, mad: 0, gap: 0, first: true, hits: 0 }));
  const isKid = root => fights.find(f => f.on && f.kids.some(k => k.g === root));
  function mine(f, on) {
    if (f.on === on) return; f.on = on; Object.assign(f, { n: FULL, fill: 0, mad: 0, gap: .8 });
    for (const k of f.kids) { k.mine = on; k.tell = 0; k.next = 0; if (on) k.hit = d => kidHit(f, k, d); else { k.hit = null; stay(k); k.anim.setLoop('idle'); k.coolT = 1 + rnd(); if (!k.off) { k.g.position.copy(k.home); } } }
  }
  function kidHit(f, k, d) { // wet: a flinch; from you it is war
    const you = d.own === hero.g; /* (a friend's own idle splashing starts nothing) */ k.anim.soak(.6); k.tell = 0; stay(k); k.anim.setLoop('idle'); k.anim.play(you ? 'startle' : 'shake'); k.anim.emote(you ? 'bang' : 'drop', 1.2); if (!you) return;
    f.hits++; k.next = 1.3; if (f.mad <= 0) { f.mad = MAD; f.fill = 0; f.gap = 1.2; f.gang = 1.0; for (const o of f.kids) if (o !== k) { o.anim.setLoop('idle'); o.anim.emote('bang', 1); o.next = .9; } }
  }
  onThrow(reach => { for (const f of fights) if (f.on) for (const k of f.kids) if (reach(k.g.position.x, k.g.position.z)) later(.4, () => { if (f.on && k.cool <= 0) { k.cool = 2.5; W.onFx?.('hit', k.g.position); kidHit(f, k, { own: hero.g }); } }); }); // (a throw straight at him is never a miss)
  function gangFights(f) { // the friends join in: whoever has something to throw, at the nearest kid
    const m = pick(friends().filter(m => !m.anim.one && D2(m.g.position, f.kids[0].g.position) < 6.5)), k = m && f.kids.reduce((a, b) => D2(a.g.position, m.g.position) < D2(b.g.position, m.g.position) ? a : b); if (!m) return;
    turnTo(m, k.g.position); if (m.id === 'maythu') m.act('lob'); else if (m.id === 'chocho') { m.act('squirt'); squirtAt(m, k.g.position); } else m.anim.play('splash');
  }
  function stepFight(f, dt, on) {
    const k0 = f.kids[0], d0 = D2(k0.home, h); if (!f.on) { if (on && d0 < 8 && f.kids.every(here)) mine(f, true); return; } if (!on || d0 > 9.5 || !f.kids.every(k => k.g.visible && !k.off)) { mine(f, false); return; }
    f.gap -= dt; if (f.mad > 0) { if ((f.mad -= dt) <= 0) { f.n = 0; f.fill = FILL * .6; f.kids.forEach((k, i) => later(.2 + i * .3, () => { if (f.on) { stay(k); k.anim.play('laugh'); k.anim.emote('haha', 1.5); } })); joyLaugh(); } else if ((f.gang -= dt) <= 0) { f.gang = rr(1.1, 1.7); gangFights(f); } }
    else if (f.n <= 0 && f.fill <= 0) f.fill = FILL;
    if (f.fill > 0 && f.mad <= 0) { f.fill -= dt; // at the drum, backs half turned: your turn
      f.kids.forEach((k, i) => { if (k.anim.one || moves.has(k) || k.tell > 0) return; const x = k.drum[0] + (k.home.x - k.drum[0]) * .55 + (i ? .3 : -.3) * Math.abs(Math.cos(k.homeRy)), z = k.drum[1] + (k.home.z - k.drum[1]) * .55 + (i ? .3 : -.3) * Math.abs(Math.sin(k.homeRy)); if (f.fill > .9) { if (D2(k.g.position, { x, z }) > .25) go(k, x, z, 'walk', 2); else if (k.anim.loop !== 'squat') { turnTo(k, V(...k.drum)); k.anim.setLoop('squat'); } } else go(k, k.home.x, k.home.z, 'jog', 2); });
      if (f.fill <= 0) { f.n = FULL; f.gap = .4; for (const k of f.kids) k.next = 0; } return; }
    for (const k of f.kids) { const d = D2(k.g.position, h), gun = k.ch.tool === 'gun', far = gun ? GUN : BUCKET, home = D2(k.g.position, k.home); k.next -= dt;
      if (k.tell > 0) { turnTo(k, h, Math.min(1, dt * 14)); if ((k.tell -= dt) <= 0) { k.anim.play('splash'); k.next = 4.2; f.n--; debug.thrown = (debug.thrown ?? 0) + 1; } continue; }
      if (k.anim.one || moves.has(k)) continue;
      if (d < far + 1.2 && k.next <= 0 && f.gap <= 0 && !handsFull()) { // (never at somebody who carries)
        if (d > far - .15) { if (home < 1.3) { const s = Math.min(1.1, d - far + .4) / d; go(k, k.g.position.x + (h.x - k.g.position.x) * s, k.g.position.z + (h.z - k.g.position.z) * s, 'jog', .8); } continue; } // a step nearer
        if (d < .5) continue; k.tell = TELL; f.gap = f.mad > 0 ? 2.55 : 3; k.anim.emote('bang', TELL + .2); continue; } // the tell
      if (home > .25 && f.mad <= 0 && d > far) go(k, k.home.x, k.home.z, 'walk', 2); else turnTo(k, d < 6 ? h : k.home.clone().add(V(Math.sin(k.homeRy), Math.cos(k.homeRy))), Math.min(1, dt * 4));
    }
  }
  for (const f of fights) for (const k of f.kids) k.homeRy = k.g.rotation.y;
  const joyLaugh = () => friends().forEach((m, i) => later(.3 + i * .2, () => { if (!m.anim.one) m.anim.play('laugh'); }));
  const splashed = hero.onSplash; hero.onSplash = d => { splashed?.(d); const f = isKid(d.own); if (!f) return; const k = f.kids.find(k => k.g === d.own); debug.hitBy = (debug.hitBy ?? 0) + 1; found('station'); later(.45, () => { if (f.on && !k.anim.one) { k.anim.play('laugh'); k.anim.emote('haha', 1.4); } }); if (f.first) { f.first = false; joyLaugh(); } };

  // the spray pipe over E-street: a bamboo pole, an arm with holes in it, a hose from the drums; it runs while you are near and rains on you under it
  const PIPE = (() => { const { pole: [x, z], reach, y, drums: [a, b] } = AT.PIPE, bam = W.nearM(PAL.bamboo), hose = W.nearM('#3f7a5a');
    cyl(.05, .06, y + .12, bam, x, .01, z, 6); solid(x, z, .16, .16); const arm = cyl(.035, .04, reach + .3, bam, x - reach / 2 + .15, y - (reach + .3) / 2, z, 6); arm.rotation.z = Math.PI / 2; const st = cyl(.018, .018, 1.05, bam, x - .42, y - .85, z, 5); st.rotation.z = .72;
    const run = (l, r) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l.map(p => new THREE.Vector3(...p))), 18, r, 5), hose, 0, 0, 0, { cast: false }); run([[a - .3, .75, b + .5], [a - .55, .06, b + 1.2], [x + .15, .05, z - 1.2], [x + .07, .3, z - .1], [x + .06, 1.4, z + .02], [x + .04, y - .05, z + .05], [x - .3, y + .06, z]], .026); run([[x - .3, y + .06, z], [x - reach * .6, y + .055, z], [x - reach, y + .05, z]], .022);
    return { x0: x - reach - .15, x1: x - .35, z, y, t: 0, wetT: 0 }; })();
  function stepPipe(dt, on) {
    const near = on && Math.abs(h.x - (PIPE.x0 + PIPE.x1) / 2) + Math.abs(h.z - PIPE.z) < 9; if (!near) return;
    for (PIPE.t += dt * 46; PIPE.t > 1; PIPE.t--) drop(V(PIPE.x0 + rnd() * (PIPE.x1 - PIPE.x0), PIPE.z + rr(-.04, .04), PIPE.y - .02), V(rr(-.25, .25), rr(-.7, .7), rr(-.2, .5)), { s: .55, spray: true });
    const under = c => c.x > PIPE.x0 - .25 && c.x < PIPE.x1 + .25 && Math.abs(c.z - PIPE.z) < .6; PIPE.wetT -= dt;
    if (PIPE.wetT <= 0) for (const c of [hero, ...friends()]) if (under(c.g.position)) { PIPE.wetT = .4; c.anim.soak(.12); debug.showered = true; if (c === hero && (PIPE.hush = (PIPE.hush ?? 0) - .4) <= 0) { PIPE.hush = 5; found('pipe'); W.onFx?.('splash', h); ha.face?.('joy', 1.5); ha.emote('note', 1.4); } }
  }

  // a crate of water balloons by the N-street station: walk into it and one is in your hand; the next press lobs it
  const BLUES = ['#4fb3d9', '#e0574f', '#ffc83d', '#8a4f9a'];
  { const [x, z] = AT.BALLOONS; for (const s of [-1, 1]) { box(.62, .24, .04, '#a8744a', x, .02, z + s * .21); box(.04, .24, .42, '#8a5a3a', x + s * .3, .02, z); } box(.6, .03, .42, '#8a5a3a', x, .02, z, { cast: false }); for (let i = 0; i < 9; i++) { const m = mesh(new THREE.SphereGeometry(.088, 8, 6), W.M(BLUES[i % 4], { flatShading: false }), x - .19 + (i % 3) * .19, .17 + (i > 5 ? .1 : 0), z - .12 + (i / 3 | 0) % 2 * .22 + (i > 5 ? -.1 : 0)); m.scale.y = .88; } solid(x, z, .62, .44, { hop: true }); } /* T36: .36 m with the balloons: hopped */
  const ball = W.keep(new THREE.Mesh(new THREE.SphereGeometry(.1, 10, 8), new THREE.MeshLambertMaterial({ color: BLUES[0] }))); ball.visible = false; let holding = false, refill = 0;
  const grab = () => { holding = true; ball.material.color.set(pick(BLUES)); const a = hero.ch.arms[1]; a.hand.add(ball); ball.position.set(0, -.08, .05); ball.visible = true; ha.play('pick'); ha.emote('note', 1); debug.balloon = true; found('balloon'); };
  const letGo = () => { holding = false; ball.visible = false; ball.removeFromParent(); };
  function stepBalloon(dt, on) { refill -= dt; if (holding) { if (!on || handsFull()) letGo(); return; } if (on && refill <= 0 && !handsFull() && !doing && !ha.one && D2(h, { x: AT.BALLOONS[0], z: AT.BALLOONS[1] }) < .95) grab(); }
  const PROMPT = document.getElementById('prompt'), act0 = W.onAction; W.onAction = () => { // your E: a thing you are riding, a balloon in your hand, then all that was there before
    endPlay('action'); /* T36: whatever you do, the friends leave their own play at once */
    if (doing?.press && !W.frozen && !hud.busy()) { doing.press(); return true; }
    if (holding && free() && PROMPT.hidden) { /* (a prompt on the screen goes first: talking to somebody is never a balloon in the face) */ if (!ha.one || ha.one === 'jump') { ha.play('bigthrow'); refill = 1.6; later(.46, () => { if (holding) letGo(); }); } return true; } // (main.js onThrowFx lobs it when it leaves his hand)
    return act0(); };

  // ---------- 2. the hand pumps: three strokes, the water gushes, whoever stands at the spout gets it ----------
  const turned = ([x, z], ry, dx, dz) => V(x + dx * Math.cos(ry) + dz * Math.sin(ry), z - dx * Math.sin(ry) + dz * Math.cos(ry));
  for (const { at, ry } of AT.PUMPS) {
    const back = turned(at, ry, 0, -1.0), spout = turned(at, ry, 0, .3).setY(.52), foot = turned(at, ry, 0, 1.05);
    spot({ at: () => back, r: .85, label: () => doing ? null : 'ရေတုံကင် နှိပ်', run() {
      hero.g.position.set(back.x, W.ground(back.x, back.z), back.z); hero.g.rotation.y = ry; emptyHand(true);
      const who = nearFriend(foot, 9) ?? [...folk.still.pump].filter(here).sort((a, b) => D2(a.g.position, foot) - D2(b.g.position, foot)).find(c => D2(c.g.position, foot) < 4 && c.anim.loop !== 'squat') ?? null, was = who && { p: who.g.position.clone(), ry: who.g.rotation.y }, friend = GANG.includes(who); let t = 0, n = 0, wet = false, hit = false;
      if (who) { if (friend) who.paired = true; go(who, foot.x, foot.z, 'run', 3).then(() => turnTo(who, spout)); }
      start({ loop: 'pump', step(dt) {
        t += dt; const k = t / .8; ha.pumpK = Math.max(0, Math.sin(Math.min(k, 3) * Math.PI * 2 - 1.2) * .5 + .5) * (k < 3 ? 1 : 0); if (k > n + .55 && n < 3) { n++; W.onFx?.('clink', spout); }
        if (n && t < 4.2) { const f = Math.sin(ry), g = Math.cos(ry), hard = n === 3 ? 1.9 : .8; for (let i = 0; i < (n === 3 ? 4 : 1); i++) drop(spout.clone().add(V(rr(-.04, .04), rr(-.04, .04))), V(f * hard * rr(.7, 1.3) + rr(-.3, .3), g * hard * rr(.7, 1.3) + rr(-.3, .3), n === 3 ? rr(.4, 1.6) : 0), { s: .8, spray: true, life: 1 }); }
        if (n === 3 && !wet) { wet = true; found('pump'); W.onFx?.('splash', spout); ha.emote('haha', 1.2); }
        if (n === 3 && who && !hit && t < 4.3 && D2(who.g.position, foot) < .75) { hit = true; who.cool = 0; debug.pumped = soak(who, 'laugh', 'shake'); }
        if (t > (hit ? 3.7 : 4.5)) stop('done'); },
      end() { emptyHand(false); if (who) later(1.8, () => { if (friend) who.paired = false; else if (here(who)) go(who, was.p.x, was.p.z, 'walk', 6).then(() => { who.g.rotation.y = was.ry; }); }); } });
    } });
  }

  // ---------- 3. a drink at the water-pot stands (ရေချမ်းစင်) ----------
  const cup = W.keep(new THREE.Mesh(new THREE.CylinderGeometry(.055, .042, .085, 9), new THREE.MeshLambertMaterial({ color: '#c9d2dc' }))); let sips = 0;
  for (const { at, look } of AT.DRINK) spot({ at: () => V(...at), r: .9, label: () => doing || ha.one ? null : 'ရေ သောက်', run() {
    turnTo(hero, V(...look)); emptyHand(true); hero.ch.arms[0].hand.add(cup); cup.position.set(0, -.07, .05); cup.rotation.x = .3; cup.visible = true; W.onFx?.('clink', h); ha.play('sip'); debug.sip = ++sips; found('drink');
    later(1.9, () => { ha.face?.('joy', 1.4); ha.emote('heart', 1.2); }); later(2.1, () => { cup.removeFromParent(); emptyHand(false); }); } });

  // ---------- 4. May Thu's thanaka stone: a soaking washes it off your cheeks (T20b, now for the procedural kid too), here it goes on again ----------
  if (!hero.ch.setThanaka) { const paste = hero.ch.opts.thanaka; hero.ch.thanakaOn = !!paste; hero.ch.setThanaka = on => { if (!paste || hero.ch.thanakaOn === !!on) return; hero.ch.thanakaOn = !!on; hero.ch.opts.thanaka = on ? paste : false; hero.ch.faceKey = ''; }; }
  { const [x, z] = AT.STONE, WD = '#8a5a3a'; for (const [dx, dz] of [[-.2, -.12], [.2, -.12], [0, .18]]) cyl(.045, .055, .34, WD, x + dx, .01, z + dz, 6); cyl(.29, .27, .05, '#a8744a', x, .34, z, 12); cyl(.24, .25, .06, '#d8d0c4', x, .39, z, 14); cyl(.17, .17, .012, '#f2e3b8', x + .03, .45, z, 12, { cast: false }); const log = cyl(.055, .06, .24, '#c9a878', x - .16, .36, z + .02, 8); log.rotation.z = 1.35; cyl(.075, .05, .07, '#dfe5ea', x + .3, .34, z + .14, 9); solid(x, z, .5, .4); // the slab on its log stand, wet paste on it, the bark, a cup of water
    const at = V(x, z + .62); spot({ at: () => at, r: .95, label: () => doing || hero.ch.thanakaOn ? null : 'သနပ်ခါး လိမ်း', run() { const p = V(h.x, h.z); let t = 0; turnTo(hero, V(x, z)); emptyHand(true);
      start({ loop: 'squat', step(dt) { t += dt; if (t > 1.5) stop('done'); }, end(why) { emptyHand(false); if (why !== 'done') return; hero.ch.setThanaka(true); hero.ch.wet = Math.min(hero.ch.wet, .4); ha.face?.('joy', 1.8); ha.emote('heart', 1.5); W.onFx?.('clink', p); const m = nearFriend(h, 5); if (m && !m.anim.one) { turnTo(m, h); m.anim.play('wave'); } debug.thanaka = true; found('thanaka'); } }); } }); }

  // ---------- 5. puddles: run through and it spatters; jump and land in one and whoever stands by gets it ----------
  const POOL = new THREE.MeshLambertMaterial({ color: '#8fc9d3', transparent: true, opacity: .75, depthWrite: false }), POOLS = [...PUDDLES.map(([x, z, r]) => ({ x, z, r })), ...AT.PUDDLES.map(([x, z, r]) => ({ x, z, r, ours: true }))]; let jumpT = 0, spat = 0, inDrain = false, runs = 0;
  for (const p of POOLS) if (p.ours) { const g = new THREE.CircleGeometry(p.r, 22).rotateX(-Math.PI / 2), n = g.attributes.position; for (let i = 1; i < n.count; i++) { const a = i / 21 * 6.283, k = 1 + .13 * Math.sin(a * 3 + p.x) + .07 * Math.sin(a * 5 + p.z); n.setX(i, n.getX(i) * k * 1.15); n.setZ(i, n.getZ(i) * k * .9); } const m = W.keep(new THREE.Mesh(g, POOL)); m.position.set(p.x, W.ground(p.x, p.z) + .012, p.z); m.receiveShadow = true; scene.add(m); }
  function stepPuddles(dt, on) {
    const j = ha.one === 'jump' ? ha.oneT : 0, landed = jumpT > 0 && jumpT < .7 && (j >= .7 || !j && jumpT > .55); jumpT = j; spat -= dt; if (!on) return; const drain = W.drains?.at(h.x, h.z), first = drain && !inDrain && !j; if (!j) inDrain = !!drain;
    if ((runs -= dt) < 0) { runs = rr(.7, 1.5); const w = W.drains?.near(h, 3); if (w) W.onFx?.('run', V(w.x, w.z)); } // T32: a drain runs quietly beside you
    const p = drain ?? POOLS.find(p => Math.hypot(p.x - h.x, p.z - h.z) < p.r + (landed ? .22 : 0)); if (!p) return;
    if (first && !landed) { spat = .3; ringOf(V(h.x, h.z, h.y + .04), 9, .8, 1, hero.g, true); W.onFx?.('hit', h); debug.stepped = (debug.stepped ?? 0) + 1; found('drain'); return; } // one foot in the drain
    if (landed) { ringOf(V(h.x, h.z, h.y), 34, 2.2, 1.9, hero.g); W.onFx?.('splash', h); debug.stomps = (debug.stomps ?? 0) + 1; found(drain ? 'drain' : 'puddle'); let n = 0;
      for (const c of W.chars) if (c !== hero && c.g.parent === scene && here(c) && D2(c.g.position, h) < 1.35 && soak(c)) n++; debug.stomped = n; if (n) later(.3, () => { ha.emote('haha', 1.4); if (!ha.one) ha.play('laugh'); }); else ha.emote('note', 1); }
    else if (spat <= 0 && !j && (ha.loop === 'run' || ha.loop === 'jog') && W.steer) { spat = .3; ringOf(V(h.x, h.z, h.y), 6, 1, .9, hero.g, true); } }

  // T32: a paper boat on a slab over the drain: you put it in, it sails to the pond, under the slabs and the streets; run along
  AT.BOATS.forEach(([x, z], i) => { const at = V(x, z); spot({ at: () => at, r: 1.05, label: () => doing || ha.one || !W.drains || W.drains.boats[i].sail || W.drains.boats[i].there < 1 ? null : 'စက္ကူလှေ မျှော', run() { turnTo(hero, at); ha.play('pick'); later(.45, () => { const b = W.drains.launch(i); if (!b) return; W.onFx?.('hit', b.p); ha.emote('note', 1.2); debug.boat = b; found('drain');
    b.done = () => { debug.boats = (debug.boats ?? 0) + 1; if (D2(b.p, h) < 9 && ok()) { W.onFx?.('handbell', b.p); ha.emote('heart', 1.5); joy(4); if (!ha.one) ha.play('cheer'); } }; }); } }); });

  // ---------- 6–9. riding: you (or a friend, or a playground kid) on something that moves. The seat drives you each tick; the stick or the jump gets you off ----------
  const sat = new Map(); // who is on a seat of ours → what to put back
  const DOWN = .235; // a seated kid's root is this far under the seat
  function put(c, p, ry, rx = 0) { const g = c.g; if (!sat.has(c)) { sat.set(c, { order: g.rotation.order }); g.rotation.order = 'YXZ'; } g.position.copy(p); g.rotation.set(rx, ry, 0); if (c === hero) W.lift = p.y - W.ground(p.x, p.z); }
  function off(c, x, z, ry) { const w = sat.get(c); if (!w) return; sat.delete(c); const g = c.g; g.rotation.order = w.order; g.rotation.set(0, ry, 0); g.position.set(x, 0, z); W.collide(g.position); g.position.y = W.ground(g.position.x, g.position.z); if (c === hero) W.lift = 0; c.anim.setLoop('idle'); }
  // a partner: a friend if they follow you, else one of the kids who play there, else nobody. Comes running, goes back when you are done
  const KIDS = [...(folk.still.swings ?? []).slice(1), ...(folk.still.bench ?? []).slice(0, 1), ...(folk.still.west ?? []).slice(1), ...(folk.still.south ?? []).slice(2, 3)], held = new Set();
  function partner(p, r = 12) { const f = nearFriend(p, r); if (f) return f; return KIDS.filter(c => here(c) && !held.has(c) && D2(c.g.position, p) < r + 6).sort((a, b) => D2(a.g.position, p) - D2(b.g.position, p))[0] ?? null; }
  function take(c, play = false) { held.add(c); const friend = GANG.includes(c); c.was = friend ? null : { p: c.g.position.clone(), ry: c.g.rotation.y, loop: c.anim.loop }; if (friend && play) c.playing = true; /* T36: at play by itself: a flag of its own (paired has three owners already: pair.js, m3.js and this file) */ else if (friend) c.paired = c.parked = c.ours = true; else c.g.position.y = W.ground(c.g.position.x, c.g.position.z); }
  function release(c) { if (!held.has(c)) return; held.delete(c); stay(c); if (GANG.includes(c)) { if (c.playing) c.playing = false; else if (c.ours) c.paired = c.parked = c.ours = false; /* (never a `paired` somebody else set) */ c.anim.setLoop('idle'); return; } const w = c.was; if (!w) return; const home = () => { if (held.has(c)) return; c.g.position.copy(w.p); c.g.rotation.y = w.ry; c.anim.setLoop(w.loop); }; if (!here(c)) home(); else go(c, w.p.x, w.p.z, 'walk', 14).then(home); }
  
  const landing = (x, z, list) => list.find(([a, b]) => clearAt(x + a, z + b)) ?? list[0];
  spot({ at: () => V(h.x, h.z), r: 2, label: () => doing?.label ?? null, run() { doing?.press?.(); } }); // while you ride, the button is the ride's (👋)

  // a pendulum along the way it faces: phi runs, amp is how high; θ > 0 forwards
  const swingers = [];
  function pendulum(g, L, ry, amp0) { const s = { g, L, ry, amp: amp0, phi: rnd() * 6, w: Math.sqrt(9.8 / L) * .92, th: 0, fwd: 0, step(dt) { s.phi += s.w * dt; s.th = s.amp * Math.sin(s.phi); s.fwd = Math.cos(s.phi); g.rotation.x = -s.th; },
    seat(out, drop) { const y = g.position.y - Math.cos(s.th) * drop, d = Math.sin(s.th) * drop; return out.set(g.position.x + Math.sin(ry) * d, y, g.position.z + Math.cos(ry) * d); } }; swingers.push(s); return s; }
  const RAD = Math.PI / 180, TOP = 38 * RAD, p1 = new THREE.Vector3();
  const sitOn = (c, s, drop) => { put(c, s.seat(p1, drop), s.ry, -s.th); c.anim.swingK = s.fwd * Math.min(1, s.amp / .3); };
  function ride(s, drop, slots, id) { // slots: [[dx, dz] ahead…] to get off on
    if (doing) return; let pusher = null, was = s.th, n = 0; const back = V(s.g.position.x - Math.sin(s.ry) * 1.75, s.g.position.z - Math.cos(s.ry) * 1.75);
    emptyHand(true); s.amp = Math.max(s.amp, 9 * RAD); if (Math.abs(s.th) > .05) s.phi = Math.asin(Math.min(1, Math.max(-1, s.th / s.amp)));
    const f = nearFriend(h, 9); if (f && clearAt(back.x, back.z)) { pusher = f; take(f); go(f, back.x, back.z, 'run', 4).then(() => { if (held.has(f)) turnTo(f, s.g.position); }); }
    start({ loop: 'swing', label: 'လွှဲ', swing: s, press() { if (s.fwd > -.1 && s.gave !== n) { s.gave = n; s.amp = Math.min(TOP, s.amp + 7.5 * RAD); W.onFx?.('tick', h); ha.emote('note', .6); debug.pumps = (debug.pumps ?? 0) + 1; } }, // once a swing, while you go forwards
      step(dt) { s.amp = Math.max(4 * RAD, s.amp - 1.1 * RAD * dt); sitOn(hero, s, drop); if (was > 0 !== s.th > 0) { if (s.th <= 0) n++; was = s.th; }
        if (pusher && s.fwd > 0 && s.th < 0 && s.push !== n) { s.push = n; if (!moves.has(pusher) && !pusher.anim.one && D2(pusher.g.position, back) < .6) { turnTo(pusher, s.g.position); if (n % 3 === 2 && s.amp > 20 * RAD) pusher.anim.play('cheer'); else { pusher.anim.play('shove'); s.amp = Math.min(24 * RAD, Math.max(s.amp, s.amp + 2 * RAD)); } } }
        if (s.amp > 30 * RAD && !s.high) { s.high = true; found(id); ha.emote('haha', 1.5); joy(3); } debug.amp = s.amp / RAD; },
      end(why) { const high = s.amp > 22 * RAD, [a, b] = landing(s.g.position.x, s.g.position.z, slots(high ? 1.5 : .85)); off(hero, s.g.position.x + a, s.g.position.z + b, s.ry); emptyHand(false); if (high && why !== 'scene') { ha.play('jump'); } if (pusher) release(pusher); s.gave = s.push = null; } }); watch(s.g.position, [[1.7, .9], [1.7, -.6], [-1.7, 1.2], [2.4, .2], [-2.4, .6], [1.2, 2.6], [-1.2, 2.6]], pusher); }
  // the rest of the gang stand aside and watch (not under the swing): [dx, dz] from the middle of it, whichever are clear
  function watch(c, list, except) { const l = friends().filter(m => m !== except && !held.has(m)); for (const [dx, dz] of list) { if (!l.length) break; const x = c.x + dx, z = c.z + dz; if (!clearAt(x, z)) continue; const m = l.sort((a, b) => Math.hypot(a.g.position.x - x, a.g.position.z - z) - Math.hypot(b.g.position.x - x, b.g.position.z - z)).shift(); take(m); go(m, x, z, 'jog', 4).then(() => { if (held.has(m)) turnTo(m, c); }); doing.crowd.push(m); } }
  const ahead = ry => d => [[Math.sin(ry) * d, Math.cos(ry) * d], [-Math.sin(ry) * d, -Math.cos(ry) * d], [Math.cos(ry) * d, -Math.sin(ry) * d], [-Math.cos(ry) * d, Math.sin(ry) * d]];

  // 6. the tyre swings
  debug.tyres = []; for (const [x, z] of AT.TYRES) { const g = W.keep(new THREE.Group()); g.position.set(x, W.ground(x, z) + 2.3, z); scene.add(g); if (!hang(g, 'tyre_swing')) continue; const s = pendulum(g, 1.75, 0, 2.5 * RAD), at = V(x, z); s.idle = 2.5 * RAD; debug.tyres.push(s); spot({ at: () => at, r: 1, label: () => doing ? null : 'ဒန်း စီး', run: () => ride(s, 2.02, ahead(0), 'tyre') }); }
  // 7. the swing set: one free seat; on the other the girl, and the boy pushes her
  { const [x, z] = AT.SWINGSET, [girl, boy] = folk.still.swings ?? [], mk = dx => { const g = W.keep(new THREE.Group()); g.position.set(x + dx, 2.05 + W.ground(x, z), z); scene.add(g); return hang(g, 'swing_seat', 0, 0, 0) ? pendulum(g, 1.58, 0, 2 * RAD) : null; }, a = mk(-.55), b = mk(.55);
    if (b) { const at = V(x + .55, z + .3); b.idle = 2 * RAD; debug.seat = b; spot({ at: () => at, r: .95, label: () => doing ? null : 'ဒန်း စီး', run: () => ride(b, 1.79, d => ahead(0)(Math.max(.95, d)), 'swing') }); }
    if (a && girl && boy) { a.amp = 20 * RAD; a.idle = null; boy.anim.setLoop('idle'); boy.g.position.set(x - .55, W.ground(x, z - 1.75), z - 1.75); boy.g.rotation.y = 0; let n = 0; debug.girl = a; const step0 = a.step; a.step = dt => { if (!girl.g.visible) { a.amp = Math.max(2 * RAD, a.amp - dt * .05); return step0(dt); } if (girl.asleep) return; const was = a.th; step0(dt); a.amp = Math.max(8 * RAD, a.amp - .8 * RAD * dt); if (girl.anim.loop !== 'swing') girl.anim.setLoop('swing'); sitOn(girl, a, 1.79); if (a.fwd > 0 && was < -.1 && a.th > was && n++ > 60 && !boy.anim.one && !held.has(boy) && !moves.has(boy)) { n = 0; boy.anim.play('shove'); a.amp = Math.min(24 * RAD, a.amp + 4 * RAD); } }; } }

  // 8. the seesaws: somebody comes to the other end; you go up and down in turn
  const TILT = 14 * RAD, END = 1.3; debug.saws = [];
  for (const [x, z, ry = 0] of AT.SEESAWS) { if (!has('seesaw_plank')) break; const y = W.ground(x, z), g = W.keep(new THREE.Group()), pl = new THREE.Group(); place(W, 'seesaw_base', x, y + .005, z, { ry, near: true }); g.position.set(x, y + .56, z); g.rotation.y = ry; scene.add(g); g.add(pl); hang(pl, 'seesaw_plank'); solid(x, z, ry ? .4 : 2.7, ry ? 2.7 : .4);
    const end = (s, d = END) => V(x + Math.cos(ry) * s * d, z - Math.sin(ry) * s * d), face = s => ry - s * Math.PI / 2, saw = { pl, tilt: -TILT, phase: 0, on: [null, null] }; debug.saws.push(saw); pl.rotation.z = -TILT;
    Object.assign(saw, { x, z, end, face, sitHere: (c, s) => sitHere(c, s) }); /* T36: opened for the friends' own play */
    const sitHere = (c, s) => { const t = saw.tilt, u = END * Math.cos(t) - (.06 - DOWN) * Math.sin(t) * s; p1.copy(end(s, u)); p1.y = y + .56 + s * END * Math.sin(t) + (.06 - DOWN) * Math.cos(t); put(c, p1, face(s), s * t); }; // the high end looks down, the low one up
    for (const s of [-1, 1]) { const at = end(s); spot({ at: () => at, r: .95, label: () => doing ? null : 'ဆီးဆော စီး', run() { emptyHand(true); let m = partner(at), on = false, t = 0, tops = 0, up = false, dots = 1.2;
      if (m) { take(m); const e = end(-s, END + .55); go(m, e.x, e.z, 'run', 8).then(ok => { if (held.has(m)) { if (D2(m.g.position, e) < 1.6) { on = true; t = 0; m.anim.setLoop('sit'); } else { release(m); m = null; } } }); }
      start({ loop: 'sit', label: null, saw, step(dt) { // low while alone; level when the other gets on; then up and down, 1.6 s
          t += dt; const goal = !on ? s * -TILT : TILT * -s * Math.cos(Math.max(0, t - .5) / 1.6 * Math.PI * 2) * (t < .5 ? 1 : 1); saw.tilt += (goal - saw.tilt) * Math.min(1, dt * (on ? 14 : 6)); sitHere(hero, s); if (on) sitHere(m, -s);
          if (!on && !m && (dots -= dt) < 0) { dots = 4; ha.emote('dots', 1.6); } debug.sawOn = on;
          const high = s * saw.tilt > TILT * .8; if (on && high && !up) { tops++; ha.emote(tops === 1 ? 'note' : 'haha', .9); if (tops % 3 === 1 && !ha.one) ha.play('laugh'); W.onFx?.('tick', h); if (tops === 1) found('seesaw'); } if (on && !high && up && s * saw.tilt < -TILT * .5) { m.anim.emote('haha', .8); W.onFx?.('tick', m.g.position); } if (high) up = true; else if (s * saw.tilt < -TILT * .5) up = false; },
        end() { const e = landing(x, z, [[end(s, 2.0).x - x, end(s, 2.0).z - z], [end(s).x - x + Math.sin(ry) * .8, end(s).z - z + Math.cos(ry) * .8], [end(s).x - x - Math.sin(ry) * .8, end(s).z - z - Math.cos(ry) * .8]]); off(hero, x + e[0], z + e[1], face(s) + Math.PI); emptyHand(false); debug.sawOn = false; if (m) { if (on) { const q = end(-s, 2.0); off(m, q.x, q.z, face(-s)); } release(m); } } }); watch(g.position, [[-.6, 1.3], [.6, 1.3], [1.6, 1.5], [-1.6, 1.5], [.4, -1.4], [-.8, -1.4]], m); } }); } }

  // 9. the benches: you sit; whoever follows you sits beside you where there is room
  debug.sat = []; for (const [n, l] of Object.entries(AT.SEATS)) l.forEach(([x, z, ry, y], i) => { const at = V(x + Math.sin(ry) * .35, z + Math.cos(ry) * .35), taken = (j, l2 = l) => { const [a, b] = l2[j]; return W.chars.some(c => c !== hero && c.g.visible && !c.off && c.g.parent === scene && Math.hypot(c.g.position.x - a, c.g.position.z - b) < .35); };
    spot({ at: () => at, r: .75, label: () => doing || taken(i) ? null : 'ထိုင်', run() { const beside = []; 
      for (const j of l.map((_, j) => j).filter(j => j !== i && !taken(j)).sort((a, b) => Math.abs(a - i) - Math.abs(b - i)).slice(0, 2)) { const m = friends().filter(m => !held.has(m) && D2(m.g.position, at) < 9)[0]; if (!m) break; const [a, b, r, yy] = l[j]; take(m); beside.push(m); go(m, a + Math.sin(r) * .95, b + Math.cos(r) * .95, 'jog', 4).then(() => { if (held.has(m)) { m.anim.setLoop('sit'); put(m, p1.set(a, W.ground(a, b) + yy, b), r); later(.5, () => { if (held.has(m) && !m.anim.one) m.anim.emote('note', 1.2); }); } }); }
      const p = V(x, z, W.ground(x, z) + y); debug.bench = n; found('bench'); debug.beside = beside; start({ loop: 'sit', label: null, step() { put(hero, p, ry); }, end() { off(hero, x + Math.sin(ry) * .62, z + Math.cos(ry) * .62, ry); for (const m of beside) { const q = m.g.position; if (sat.has(m)) off(m, q.x + Math.sin(m.g.rotation.y) * .62, q.z + Math.cos(m.g.rotation.y) * .62, m.g.rotation.y); release(m); } } }); } }); });
  const stepRides = dt => { for (const s of swingers) { if (s.idle && doing?.swing !== s && !s.rider) s.amp += (s.idle - s.amp) * Math.min(1, dt * .7); if (D2(s.g.position, h) < 45) s.step(dt); } for (const w of debug.saws) w.pl.rotation.z = w.tilt; /* (T36: the plank goes with its riders) */ };

  // ---------- 10. the circular train: every two minutes or so, and soon after you first come to the halt. Nobody boards; it can be splashed, and splashes back ----------
  const TR = (() => { if (!has('train_loco')) return null; const { rail, stop, east, west, bell } = AT.TRAIN, K = 1.2, g = W.keep(new THREE.Group()); g.position.set(east, .31, rail); g.rotation.y = Math.PI; g.visible = false; scene.add(g);
    const cars = [['train_loco', 0], ['train_coach', -7.3], ['train_coach', -15.3]]; for (const [n, x] of cars) hang(g, n, x, 0, 0, { s: K }); // (its front is +x of the group; the platform is on −z of it)
    const was = W.seed(); W.seed(31031); const LOOK = [{ age: 'adult', hair: 'short', topStyle: 'tank', bottom: 'longyi', tool: 'bucket' }, { age: 'kid', hair: 'pigtails', bottom: 'skirt', topStyle: 'tee' }, { age: 'adult', hair: 'bun', topStyle: 'yinphone', bottom: 'htamein' }, { age: 'kid', hair: 'short', bottom: 'shorts', topStyle: 'tee' }];
    const riders = [[-12.45, -.72, Math.PI, 'idle'], [-6.6, -.82, Math.PI, 'sit'], [-8.6, -.82, Math.PI, 'sit'], [-15.0, -.82, Math.PI, 'sit']].map(([x, z, ry, loop], i) => { const c = W.bean({ prop: 'none', print: '', hat: 'none', ...LOOK[i] }); c.crowd = c.extra = true; c.dry = true; g.add(c.g); c.g.position.set(x, .86 + (loop === 'sit' ? .29 : 0), z); c.g.rotation.y = ry; c.anim.setLoop(loop); c.off = false; return c; }); W.seed(was);
    return { g, riders, man: riders[0], rail, stop, east, west, bell, v: 0, on: false, phase: 'away', t: 0, next: rr(100, 160), wait: [], len: [stop - 3.3, stop + 19.4] }; })();
  if (TR) { const engines = life.vehicles; life.vehicles = () => TR.on ? [...engines(), TR.g.position] : engines(); debug.train = TR; }
  const near = () => { const x = TR.g.position.x, px = Math.min(Math.max(h.x, x - 3), x + 19); return Math.hypot(px - h.x, TR.rail + 1.25 - h.z); }; // from you to its side
  function callTrain() { Object.assign(TR, { phase: 'bell', t: 0, rings: 0, first: true, stood: false }); }
  function stepTrain(dt, on) { if (!TR) return; const halt = Math.hypot(h.x - TR.stop - 9, h.z - TR.rail - 3) < 13;
    if (TR.phase === 'away') { if (!on) return; if (!TR.first && halt && (TR.seen = (TR.seen ?? 0) + dt) > 6) return callTrain(); if ((TR.next -= dt) < 0) callTrain(); return; }
    TR.t += dt;
    if (TR.phase === 'bell') { if (TR.rings < 8 && TR.t > TR.rings * .75) { TR.rings++; if (on) W.onFx?.('handbell', V(...TR.bell, 1)); } if (TR.t > 3) { TR.phase = 'in'; TR.on = TR.g.visible = true; TR.g.position.x = TR.east; TR.v = 7.5; } return; }
    const x = TR.g.position.x; if (TR.rings < 8 && (TR.ringT = (TR.ringT ?? 0) - dt) < 0) { TR.ringT = .75; TR.rings++; if (on) W.onFx?.('handbell', V(...TR.bell, 1)); }
    if (TR.phase === 'in') { TR.v = Math.min(7.5, Math.sqrt(2 * 1.1 * Math.max(0, x - TR.stop)) + .12); if (!TR.horned && x < TR.stop + 34) { TR.horned = true; if (on) W.onFx?.('horn', TR.g.position); waiters(true); } if (x - TR.stop < .06) { TR.phase = 'stand'; TR.t = 0; TR.v = 0; } }
    else if (TR.phase === 'stand') { if (TR.t > 9 || !on && TR.t > 2) { TR.phase = 'out'; if (on) W.onFx?.('horn', TR.g.position); waiters(false); } }
    else { TR.v = Math.min(7.5, TR.v + .9 * dt); if (x < TR.west) { TR.phase = 'away'; TR.on = TR.g.visible = false; TR.horned = false; TR.v = 0; TR.next = rr(100, 160); debug.passes = (debug.passes ?? 0) + 1; return; } }
    TR.g.position.x -= TR.v * dt; TR.answerT = (TR.answerT ?? 0) - dt; if (TR.v > .5) TR.g.position.y = .31 + Math.sin(TR.t * 9) * .006;
    if (on && TR.v < 3 && !TR.joy && halt) { TR.joy = true; joy(4); } for (const c of TR.riders) { if (!c.anim.one && near() < 9 && rnd() < dt * .12) c.anim.play('wave'); if (c.anim.loop === 'idle' && c !== TR.man) c.anim.setLoop('sit'); }
  }
  function waiters(up) { if (up) { TR.wait = (folk.still.halt ?? []).filter(c => here(c) && !held.has(c)); TR.wait.forEach((c, i) => { take(c); go(c, AT.TRAIN.line[i % AT.TRAIN.line.length], TR.rail + 1.95, 'walk', 9).then(() => { if (held.has(c)) turnTo(c, V(c.g.position.x, TR.rail)); }); }); } else for (const c of TR.wait.splice(0)) release(c); }
  onThrow(reach => { if (!TR?.on || TR.g.position.x > TR.stop + 30) return; const x = TR.g.position.x, a = Math.max(x - 3, h.x - 1.6), b = Math.min(x + 19, h.x + 1.6); let hit = null; for (let q = a; q <= b; q += .4) if (reach(q, TR.rail + 1.25, 3.1)) hit ??= q; if (hit === null) return; // your bucket on a coach: a squeal inside, and one back at you
    later(.3, () => { W.onFx?.('hit', V(hit, TR.rail + 1.2)); ringOf(V(hit, TR.rail + 1.35, 1.0), 14, 1.1, 1.2, null, true); debug.trainHit = (debug.trainHit ?? 0) + 1; found('train'); for (const c of TR.riders) { c.anim.emote(pick(['bang', 'haha']), 1.4); if (c !== TR.man && !c.anim.one) c.anim.play('laugh'); } });
    if (TR.answerT > 0) return; TR.answerT = 3.6; later(1.0, () => { if (!TR.on) return; const m = TR.man, p = m.g.getWorldPosition(new THREE.Vector3()); m.g.rotation.y = Math.PI + Math.atan2(h.x - p.x, h.z - p.z); m.anim.play('pick'); m.anim.emote('haha', 1.2);
      later(.5, () => { if (!TR.on) return; const q = m.g.getWorldPosition(new THREE.Vector3()).add(V(0, .5, .8)), d = D2(q, h), k = Math.min(1, 7 / d); W.onFx?.('splash', q); hero.cool = Math.min(hero.cool, .3); jet(q, V(q.x + (h.x - q.x) * k, q.z + (h.z - q.z) * k, h.y + .7), 34, .55, .55, m.g); debug.trainBack = (debug.trainBack ?? 0) + 1; }); }); });
  if (TR) spot({ at: () => V(h.x, h.z), r: 1, label: () => !doing && TR.on && (TR.phase === 'in' || TR.phase === 'out') && TR.v > .4 && !ha.one && !(TR.waved > 0) && near() < 9 ? 'လက်ပြ' : null, run() { TR.waved = 6; turnTo(hero, V(Math.min(Math.max(h.x, TR.g.position.x - 3), TR.g.position.x + 19), TR.rail)); ha.play('wave'); joyWave(); debug.waved = true; found('wave'); for (const s of [.7, 1.25]) later(s, () => W.onFx?.('horn', TR.g.position)); TR.riders.forEach((c, i) => later(.4 + i * .15, () => c.anim.play('wave'))); } });
  const joyWave = () => friends().forEach((m, i) => later(.2 + i * .12, () => { if (!m.anim.one) { turnTo(m, V(m.g.position.x, TR.rail)); m.anim.play('wave'); } }));

  // ---------- 11. football: walk into the kick-about's ring and you are one of them ----------
  const FB = folk.kick, G = AT.GOALS, bp = FB.ball.position, foot = new THREE.Vector3(), BR = .14; let ft = null; // ft: { mode, t … } while you are in it
  const inPitch = p => p.x > G.x[0] - 1.5 && p.x < G.x[1] + 1.5 && Math.abs(p.z - G.z) < 9.5, kids = () => FB.side.filter(c => !c.arrive && !c.mine && !held.has(c));
  const footOf = (c, o = foot) => { const r = c.g.rotation.y; return o.set(c.g.position.x + Math.sin(r) * .34, W.ground(c.g.position.x, c.g.position.z) + BR, c.g.position.z + Math.cos(r) * .34); };
  function pass(to, dur = 1, hop = .3) { Object.assign(ft, { mode: 'pass', to, dur, hop, t: 0, a: bp.clone(), kicked: false }); }
  const run = (c, x, z, loop = 'jog', max = 5) => { c.mine = true; return go(c, x, z, loop, max).then(ok => { c.mine = false; if (c.g.visible) c.anim.setLoop('ready'); return ok; }); };
  function leaveBall() { const at = ft; ft = null; if (!at) return; FB.on = false; const c = FB.side.reduce((a, b) => D2(a.g.position, bp) < D2(b.g.position, bp) ? a : b), i = FB.side.indexOf(c); Object.assign(FB.B, { from: i, to: (i + 1 + (rnd() * (FB.side.length - 1) | 0)) % FB.side.length, dur: 1.4, hop: .3, t: .03, kicked: false }); FB.a.copy(bp); for (const c of FB.side) if (!c.arrive && Math.hypot(c.g.position.x - c.spot[0], c.g.position.z - c.spot[1]) > 1.6) run(c, ...c.spot, 'jog', 8); }
  const shoot = () => { const gx = Math.abs(h.x - G.x[0]) < Math.abs(h.x - G.x[1]) ? G.x[0] : G.x[1], r = hero.g.rotation.y, fx = Math.sin(r), fz = Math.cos(r), d = Math.abs(gx - h.x), facing = fx * Math.sign(gx - h.x);
    let z = facing > .25 ? G.z + (h.z + fz / Math.abs(fx) * d - G.z) * .45 : G.z + rr(-2.6, 2.6); z += rr(-.5, .5) * Math.max(0, d - 7) * .22; // he turns to the nearer goal; the way you face decides most of it, the distance the rest
    z = Math.max(G.z - 5, Math.min(G.z + 5, z)); turnTo(hero, V(gx, z)); ha.play('kick'); W.onFx?.('hit', bp); const end = V(gx + Math.sign(gx - h.x) * .55, z, BR), l = Math.hypot(end.x - bp.x, end.z - bp.z); Object.assign(ft, { mode: 'shot', a: bp.clone(), end, t: 0, dur: Math.max(.35, l / 12), hop: .25 + l * .05, good: Math.abs(z - G.z) < G.half }); debug.shots = (debug.shots ?? 0) + 1; };
  function scored(good) { ft.mode = 'after'; ft.t = 0; debug.goal = good; debug.goals = (debug.goals ?? 0) + (good ? 1 : 0); const all = [...FB.side, ...friends()];
    if (good) { found('goal'); W.onFx?.('handbell', bp); all.forEach((c, i) => later(rr(0, .3), () => { if (!c.anim.one) { c.anim.play('cheer'); } if (i % 2) c.anim.emote('note', 1.4); })); ha.play('cheer'); ha.emote('heart', 1.6); } else { all.forEach((c, i) => { if (i % 2 === 0) c.anim.emote('haha', 1.4); }); }
    const c = kids().sort((a, b) => D2(a.g.position, bp) - D2(b.g.position, bp))[0]; if (!c) return later(1.5, () => ft && pass(hero, 1.6, 1.4)); const side = good ? -Math.sign(ft.end.x - G.mid) * 1.2 : 0; later(good ? 1.3 : .3, () => { if (ft) run(c, bp.x + side, bp.z, 'run', 7).then(() => { if (!ft || ft.mode !== 'after') return; turnTo(c, h); c.anim.play('kick'); pass(hero, 1.5, 1.6); }); }); }
  function stepBall(dt, on) { const side = FB.side[0];
    if (!ft) { if (on && !doing && !handsFull() && side.g.visible && !side.asleep && Math.hypot(h.x - G.mid, h.z - G.z) < 3.3) { ft = { mode: 'pass' }; FB.on = true; pass(hero, 1.1, .3); debug.joined = true; } return; }
    if (!on || !inPitch(h) || !side.g.visible || handsFull()) return leaveBall();
    ft.t += dt; const p0 = bp.clone();
    if (ft.mode === 'pass' || ft.mode === 'shot') { const k = Math.min(1, ft.t / ft.dur), e = ft.mode === 'pass' ? footOf(ft.to) : ft.end; bp.lerpVectors(ft.a, e, k); bp.y += Math.sin(k * Math.PI) * ft.hop;
      if (ft.mode === 'pass' && ft.to !== hero && !ft.kicked && (1 - k) * ft.dur < .27) { ft.kicked = true; ft.to.anim.play('kick'); }
      if (k >= 1) { if (ft.mode === 'shot') scored(ft.good); else if (ft.to === hero) { ft.mode = 'mine'; ft.t = 0; ft.still = 0; } else { const l = kids().filter(c => c !== ft.to); pass(rnd() < .6 || !l.length ? hero : pick(l), rr(1, 1.5), rnd() < .3 ? 1.1 : .25); } } }
    else if (ft.mode === 'mine') { const e = footOf(hero); bp.x += (e.x - bp.x) * Math.min(1, dt * 16); bp.z += (e.z - bp.z) * Math.min(1, dt * 16); bp.y = e.y + (W.steer ? Math.abs(Math.sin(ft.t * 7)) * .03 : 0); ft.still = W.steer ? 0 : ft.still + dt; debug.mine = true;
      if (ft.still > 2.2 && !ha.one) { const l = kids(); if (l.length) { const c = pick(l); turnTo(hero, c.g.position); ha.play('kick'); pass(c, 1.2, .3); } } } // stood there with it: he plays it on by himself
    const mv = Math.hypot(bp.x - p0.x, bp.z - p0.z); if (mv) { FB.ball.rotation.x += (bp.z - p0.z) / BR; FB.ball.rotation.z -= (bp.x - p0.x) / BR; }
    if ((ft.follow = (ft.follow ?? 0) - dt) < 0) { ft.follow = .9; FB.side.slice(0, 3).forEach((c, i) => { if (c.arrive || c.mine || held.has(c) || ft.mode !== 'mine' || D2(c.g.position, h) < 3.6) return; const a = i * 2.1 + 1; run(c, Math.max(G.x[0] + 1.5, Math.min(G.x[1] - 1.5, h.x + Math.sin(a) * 2.6)), h.z + Math.cos(a) * 2.6, 'jog', 1.6); }); } // two or three keep up with you
    for (const c of FB.side) if (!c.arrive && !c.mine) turnTo(c, bp, Math.min(1, dt * 5));
  }
  spot({ at: () => V(h.x, h.z), r: 1, label: () => !doing && ft?.mode === 'mine' ? 'ဂိုး သွင်း' : null, run: () => { if (ft?.mode === 'mine') shoot(); } });
  Object.defineProperty(debug, 'ball', { get: () => ft }); debug.pos = bp;

  // ---------- 12. the birds are in birds.js (T33). Here: once round the stupa clockwise: three strokes of the bell, and the pigeons circle it ----------
  const paint = (g, c) => { const n = g.attributes.position.count, k = new THREE.Color(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
  const birds = createBirds(W, { hero, debug, later, onThrow, found, spot, emptyHand, turnTo, busy: () => doing }), { flocks, scare } = birds;
  const RD = AT.ROUND; let turnA = null, turned360 = 0;
  function stepRound(on) { const dx = h.x - RD.at[0], dz = h.z - RD.at[1], d = Math.hypot(dx, dz); if (!on || d < RD.r0 || d > RD.r1) { turnA = null; turned360 = 0; return; } const a = Math.atan2(dz, dx); if (turnA !== null) { let q = a - turnA; q = Math.atan2(Math.sin(q), Math.cos(q)); turned360 = Math.max(0, turned360 + q); } turnA = a; // (seen from above: the stupa stays on your right hand)
    if (turned360 > 6.2) { turned360 = 0; debug.round = (debug.round ?? 0) + 1; found('round'); for (const t of [0, 1.1, 2.2]) later(t, () => W.onFx?.('bell', V(RD.at[0], RD.at[1], 3))); ha.emote('heart', 1.6); scare(flocks[0], V(RD.at[0], RD.at[1], RD.hti)); } }

  // ---------- 13. a dog comes along for a while; the cat on the wall would rather not ----------
  const dogs = W.pets.filter(c => c.ch.dog), wallCat = W.pets.find(c => c.held === true && !c.ch.dog); let pal = null;
  const petStep = (c, x, z, loop, dt, stop = .1) => { const p = c.g.position, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < stop) return true; if (c.anim.loop !== loop) c.anim.setLoop(loop); let q = Math.atan2(dx, dz) - c.g.rotation.y; q = Math.atan2(Math.sin(q), Math.cos(q)); c.g.rotation.y += q * Math.min(1, dt * 8); const st = Math.min(d, (c.anim.speed || 1) * dt * (d > 2.2 ? 1.7 : 1)); p.x += dx / d * st; p.z += dz / d * st; W.collide(p); p.y = W.ground(p.x, p.z); return false; };
  const letDog = () => { if (!pal) return; const c = pal.c; pal = null; c.held = false; c.target = c.home.clone(); c.anim.setLoop('walk'); };
  for (const c of dogs) { spot({ at: () => V(c.g.position.x, c.g.position.z), r: .85, label: () => doing || c.held || !c.g.visible || ha.one ? null : 'ခွေးလေး ခေါ်', run() { letDog(); pal = { c, t: 25 }; c.held = 'play'; c.target = null; turnTo(hero, c.g.position); ha.play('wave'); c.anim.happy = 1; c.anim.play('hop'); c.anim.emote('heart', 1.4); found('dog'); debug.dog = c; } });
    const hit = c.hit; c.hit = d => { hit(d); if (d.own !== hero.g || !ok() || c.held && c.held !== 'play') return; ringOf(c.g.position, 12, 1.4, 1.5, null, true); if (pal?.c !== c) { letDog(); pal = { c, t: 6 }; c.held = 'play'; } pal.lap = 1.1; pal.mid = c.g.position.clone(); }; }
  function stepDog(dt, on) { if (!pal) return; const c = pal.c, p = c.g.position; if (!on || (pal.t -= dt) < 0 || c.asleep) return letDog(); c.anim.happy = 1; c.cool -= dt; if (pal.lap !== undefined) { if ((pal.lap -= dt) > 0) return; const a = -pal.lap * 1.9; if (a > 6.283) { pal.lap = undefined; return; } petStep(c, pal.mid.x + Math.sin(a) * .85, pal.mid.z + Math.cos(a) * .85, 'run', dt, 0); return; } // wet: a shake (his own), then once round, fast
    if (c.anim.one) return; const d = D2(p, h), r = hero.g.rotation.y; if (d > 1.5 || (pal.go && d > 1.0)) { pal.go = true; petStep(c, h.x - Math.sin(r) * .8 + Math.cos(r) * .5, h.z - Math.cos(r) * .8 - Math.sin(r) * .5, d > 1.9 ? 'run' : 'walk', dt, .15); } else { pal.go = false; if (c.anim.loop !== 'sit' && c.anim.loop !== 'idle') c.anim.setLoop(rnd() < .5 ? 'sit' : 'idle'); } }
  const CAT = wallCat && { p: wallCat.g.position.clone(), ry: wallCat.g.rotation.y, st: 'up', t: 0 };
  function stepCat(dt, on) { if (!CAT) return; const c = wallCat, p = c.g.position; CAT.t += dt;
    if (CAT.st === 'up') { if (on && c.g.visible && Math.hypot(h.x - p.x, h.z - p.z) < 1.5) { CAT.st = 'wake'; CAT.t = 0; c.anim.setLoop('alert'); c.anim.emote('bang', 1); found('cat'); } }
    else if (CAT.st === 'wake') { if (CAT.t > .8) { CAT.st = 'down'; CAT.t = 0; CAT.s = h.z < p.z ? 1 : -1; c.anim.play('hop'); } }
    else if (CAT.st === 'down') { const k = c01(CAT.t / .45), x = CAT.p.x + .55; p.x = CAT.p.x + .55 * k; p.y = CAT.p.y + (W.ground(x, p.z) - CAT.p.y) * k * k + Math.sin(k * Math.PI) * .25; if (k >= 1) CAT.st = 'trot'; }
    else if (CAT.st === 'trot') { if (petStep(c, CAT.p.x + .55, CAT.p.z + CAT.s * 6, 'run', dt) || CAT.t > 9) { CAT.st = 'off'; CAT.t = 0; c.anim.setLoop('sit'); debug.cat = Math.abs(p.z - CAT.p.z); } }
    else if (CAT.st === 'off') { if (CAT.t > 9 && D2(h, CAT.p) > 7) { CAT.st = 'back'; CAT.t = 0; } } else if (CAT.st === 'back') { if (petStep(c, CAT.p.x + .55, CAT.p.z, 'walk', dt) || CAT.t > 15) { p.copy(CAT.p); c.g.rotation.y = CAT.ry; c.anim.setLoop('sit'); CAT.st = 'up'; } } }

  // ---------- 14. washing that flaps, a slab that rocks ----------
  const lines = (W.lines ?? []).map(l => ({ ...l, a: 0, t: 9 })), rock = AT.SLABS.map(([x, z]) => { const g = W.keep(new THREE.Mesh(new THREE.BoxGeometry(1.0, .07, .72), new THREE.MeshLambertMaterial({ color: '#c4bcb4' }))); g.position.set(x, W.ground(x, z) + .045, z); g.receiveShadow = g.castShadow = true; scene.add(g); return { g, x, z, t: 9, on: false, s: 1 }; });
  const flapLine = (l, k = 1) => { l.t = 0; l.a = .55 * k; debug.flapped = (debug.flapped ?? 0) + 1; found('washing'); for (let i = 0; i < 4; i++) later(i * .11, () => W.onFx?.('tick', V(l.x, l.z, 1.4))); };
  function stepLines(dt, on) { for (const l of lines) { if (D2(h, l) > 40) continue; const dx = h.x - l.x, dz = h.z - l.z, along = dx * Math.cos(l.ry) - dz * Math.sin(l.ry), off = dx * Math.sin(l.ry) + dz * Math.cos(l.ry), s = Math.sign(off); if (on && l.side && s !== l.side && Math.abs(along) < 1.25 && Math.abs(off) < .5 && l.t > .5) flapLine(l, ha.loop === 'run' ? 1.4 : 1), l.dir = -l.side; l.side = s; l.t += dt; l.g.rotation.x = l.t < 1.9 ? -(l.dir ?? 1) * l.a * Math.sin(l.t * 7.5) * Math.exp(-l.t * 1.7) : 0; { const a = W.wind.at(l.x, l.z), push = Math.max(-1, Math.min(1, (Math.sin(l.ry) * W.wind.dir.x + Math.cos(l.ry) * W.wind.dir.y) * 1.4)); l.w = (l.w ?? l.x) + dt * (1.2 + 3.6 * a); l.g.rotation.x += -push * .61 * a + Math.sin(l.w) * .1 * Math.sqrt(a); } } // T33: it hangs in the wind (the shimmer: as it always wobbled)
    for (const r of rock) { const on2 = Math.abs(h.x - r.x) < .55 && Math.abs(h.z - r.z) < .42 && ha.one !== 'jump'; if (on && on2 && !r.on) { r.t = 0; r.s = h.x < r.x ? 1 : -1; W.onFx?.('clink', r.g.position); W.onFx?.('tick', r.g.position); debug.slab = (debug.slab ?? 0) + 1; found('slab'); } r.on = on2; r.t += dt; r.g.rotation.z = r.t < 1 ? r.s * .11 * Math.cos(r.t * 13) * Math.exp(-r.t * 4) : 0; } }
  onThrow(reach => { for (const l of lines) if (reach(l.x, l.z, 2.8)) later(.4, () => { flapLine(l, 1.2); for (let i = 0; i < 10; i++) drop(V(l.x + rr(-1, 1) * Math.cos(l.ry), l.z - rr(-1, 1) * Math.sin(l.ry), 1.1), V(0, 0, 0), { spray: true, s: .6, life: 1.2 }); }); });

  // ---------- 15. a bicycle's bell ----------
  for (const { at: [x, z], ry = 0, colour, stall } of AT.BIKES) { let g = null, t = 9; if (!stall) { const b = makeBike({ color: colour }); g = W.keep(b.g ?? b.root ?? b); g.position.set(x, W.ground(x, z) + .02, z); g.rotation.set(0, ry, 0, 'YXZ'); scene.add(g); solid(x, z, 1.3, .3); W.tick(dt => { if ((t += dt) < 1.2) g.rotation.x = Math.sin(t * 22) * .06 * Math.exp(-t * 3.5); }); }
    const p = V(x, z + (stall ? .55 : .3)); spot({ at: () => p, r: stall ? .9 : .85, label: () => doing || ha.one ? null : 'ခေါင်းလောင်း တီး', run() { t = 0; W.onFx?.('bike', p); turnTo(hero, V(x, z)); ha.play('pick'); ha.emote('note', 1.1); debug.rang = (debug.rang ?? 0) + 1; found('bike'); } }); }

  // ---------- 16. respects at the stupa · 17. the ice cart ----------
  { const [x, z] = AT.KADAW, at = V(x, z), old = folk.still.stupa ?? []; spot({ at: () => at, r: .9, label: () => doing || ha.one ? null : 'ကန်တော့', run() { hero.g.rotation.y = Math.PI / 2; emptyHand(true); ha.play('kadaw'); debug.kadaw = true; found('kadaw'); later(2.7, () => emptyHand(false)); friends().slice(0, 2).forEach((m, i) => later(.3 + i * .2, () => { if (!m.anim.one) { m.g.rotation.y = Math.PI / 2; m.anim.play('kadaw'); } })); const o = old.filter(here).sort((a, b) => D2(a.g.position, at) - D2(b.g.position, at))[0]; if (o) later(2.2, () => { o.anim.play('wave'); o.anim.emote('heart', 1.4); }); } }); }
  const ice = W.keep(new THREE.Mesh(paint(new THREE.ConeGeometry(.055, .15, 8).rotateX(Math.PI), '#fbf4e6'), new THREE.MeshLambertMaterial({ vertexColors: true }))), top = new THREE.Mesh(new THREE.SphereGeometry(.062, 8, 6), new THREE.MeshLambertMaterial({ color: '#e0574f' })); top.position.y = .09; ice.add(top);
  for (const { at: [x, z], seller, who } of AT.ICE) { let m = who !== undefined ? folk.still.east?.[who] : null; if (seller) { const was = W.seed(); W.seed(31047); m = W.bean({ prop: 'none', print: '', age: 'adult', hair: 'short', topStyle: 'tee', bottom: 'longyi', hat: 'bucket', x: seller[0], z: seller[1], ry: seller[2] }); m.crowd = m.extra = true; W.seed(was); W.tick(() => { m.g.visible = W.night() < .3; }); }
    const at = V(x, z); spot({ at: () => at, r: .9, label: () => doing || ha.one || !m || !here(m) ? null : 'ရေခဲခြစ်', run() { turnTo(m, h); turnTo(hero, m.g.position); W.onFx?.('icebell', m.g.position); m.anim.play('handover'); debug.ice = true; found('ice'); emptyHand(true); later(.8, () => { hero.ch.arms[0].hand.add(ice); ice.position.set(0, -.07, .05); ice.rotation.x = .3; ha.play('sip'); }); later(2.5, () => { ha.emote('heart', 1.3); ha.face?.('joy', 1.4); }); later(3.0, () => { ice.removeFromParent(); emptyHand(false); }); } }); }

  // ---------- 19. T36: left to themselves the friends go and play (docs/plans/T36-moving.md 5b) ----------
  // You have stood for half a minute where there is something to play with: the two friends nearest to it go and play there, the others watch and cheer. Each takes the
  // nearest thing within 12 m that its own straight line reaches, 8–15 s, then the next one not yet used in this stop, or it comes back. It ends at once when you move or do
  // anything, when a scene starts or anything takes the crew: off the seat, let go, back to you at a jog (crew.js). Nothing here is a find of yours; nobody cheers a find. Dice of its own.
  let seed3 = 36536; const rnd3 = () => (seed3 = seed3 * 16807 % 2147483647) / 2147483647, r3 = (a, b) => a + rnd3() * (b - a);
  const lineClear = (a, b) => { const n = Math.max(1, Math.ceil(D2(a, b) / .3)); for (let i = 1; i < n; i++) if (!clearAt(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) return false; return true; };
  const TOYS = [], toy = o => TOYS.push({ n: 1, free: () => true, ...o }); // { id, at: where it is, n: how many it takes, spots(ms): where each stands first, free(), on(ms), step(ms, dt, t), off(ms) }
  const swingToy = (id, s, drop) => { const c = s.g.position; toy({ id, at: V(c.x, c.z), spots: () => [V(c.x, c.z + .8)], free: () => doing?.swing !== s && !s.rider, on([m]) { s.rider = m; m.anim.setLoop('swing'); s.amp = Math.max(s.amp, 8 * RAD); },
    step([m], dt) { s.amp = Math.min(21 * RAD, s.amp + 2.4 * RAD * dt); sitOn(m, s, drop); }, off([m]) { s.rider = null; const [a, b] = landing(c.x, c.z, ahead(s.ry)(.95)); if (sat.has(m)) off(m, c.x + a, c.z + b, s.ry); } }); };
  debug.tyres.forEach((s, i) => swingToy('tyre' + i, s, 2.02)); if (debug.seat) swingToy('swing', debug.seat, 1.79);
  debug.saws.forEach((saw, i) => toy({ id: 'seesaw' + i, at: V(saw.x, saw.z), n: 2, spots: () => [saw.end(-1, END + .55), saw.end(1, END + .55)], free: () => doing?.saw !== saw && !saw.riders, on(ms) { saw.riders = ms; for (const m of ms) m.anim.setLoop('sit'); },
    step(ms, dt, t) { const goal = TILT * Math.cos(Math.max(0, t - .5) / 1.6 * Math.PI * 2); saw.tilt += (goal - saw.tilt) * Math.min(1, dt * 14); saw.sitHere(ms[0], -1); saw.sitHere(ms[1], 1); },
    off(ms) { saw.riders = null; ms.forEach((m, k) => { const s = k ? 1 : -1, q = saw.end(s, 2.0); if (sat.has(m)) off(m, q.x, q.z, saw.face(s)); }); } }));
  for (const [n, l] of Object.entries(AT.SEATS)) l.forEach(([x, z, ry, y], i) => { const front = V(x + Math.sin(ry) * .95, z + Math.cos(ry) * .95), used = () => W.chars.some(c => c.g.visible && !c.off && c.g.parent === scene && Math.hypot(c.g.position.x - x, c.g.position.z - z) < .35);
    toy({ id: 'bench.' + n + i, at: V(x, z), spots: () => [front], free: () => !used(), on([m]) { m.anim.setLoop('sit'); put(m, p1.set(x, W.ground(x, z) + y, z), ry); }, off([m]) { if (sat.has(m)) off(m, x + Math.sin(ry) * .62, z + Math.cos(ry) * .62, ry); } }); });
  AT.PUMPS.forEach(({ at, ry }, i) => { const back = turned(at, ry, 0, -1.0), spout = turned(at, ry, 0, .3).setY(.52), foot = turned(at, ry, 0, 1.05); let wet = -1;
    toy({ id: 'pump' + i, at: V(...at), n: 2, spots: () => [back, foot], free: () => doing?.loop !== 'pump' || D2(h, back) > 2, on([a, b]) { a.g.position.set(back.x, W.ground(back.x, back.z), back.z); a.g.rotation.y = ry; a.anim.setLoop('pump'); turnTo(b, spout); wet = -1; },
      step([a, b], dt, t) { const u = t % 5.4, k = u / .8, n = Math.min(3, Math.floor(k + .45)), f = Math.sin(ry), g = Math.cos(ry); a.anim.pumpK = Math.max(0, Math.sin(Math.min(k, 3) * Math.PI * 2 - 1.2) * .5 + .5) * (k < 3 ? 1 : 0);
        if (n && u < 4.2 && rnd3() < dt * (n === 3 ? 160 : 40)) drop(spout.clone().add(V(r3(-.04, .04), r3(-.04, .04))), V(f * (n === 3 ? 1.9 : .8) * r3(.7, 1.3) + r3(-.3, .3), g * (n === 3 ? 1.9 : .8) * r3(.7, 1.3) + r3(-.3, .3), n === 3 ? r3(.4, 1.6) : 0), { s: .8, spray: true, life: 1 });
        if (n === 3 && wet !== Math.floor(t / 5.4)) { wet = Math.floor(t / 5.4); W.onFx?.('splash', spout); if (D2(b.g.position, foot) < .75 && !b.anim.one) { b.anim.soak(.6); b.anim.play('shake'); b.anim.emote('drop', 1.1); W.onFx?.('hit', b.g.position); } } }, /* (not soak(): its laugh comes a second later, when you may have walked on) */
      off([a]) { a.anim.pumpK = 0; } }); });
  fights.forEach((f, i) => { const k0 = f.kids[0]; let next = 0; // the friends throw and its kids flinch; nothing more (their own war is with you)
    toy({ id: 'station' + i, at: V(k0.home.x, k0.home.z), spots: ([m]) => { const p = m.g.position, d = Math.max(.1, D2(p, k0.home)); return [V(k0.home.x + (p.x - k0.home.x) / d * 2.7, k0.home.z + (p.z - k0.home.z) / d * 2.7)]; }, free: () => f.kids.every(here), on() { next = .5; },
      step([m], dt, t) { if (t < next || m.anim.one) return; next = t + r3(2.1, 2.9); const k = f.kids.reduce((a, b) => D2(a.g.position, m.g.position) < D2(b.g.position, m.g.position) ? a : b); turnTo(m, k.g.position);
        if (m.id === 'maythu') m.act('lob'); else if (m.id === 'chocho') { m.act('squirt'); squirtAt(m, k.g.position); } else m.anim.play('splash'); later(.5, () => { if (held.has(m) && here(k) && k.cool <= 0) { k.cool = 2.5; kidHit(f, k, { own: m.g }); } }); } }); });
  POOLS.forEach((p, i) => { let next = 0, land = -1; toy({ id: 'puddle' + i, at: V(p.x, p.z), spots: () => [V(p.x, p.z)], on() { next = .3; land = -1; },
    step([m], dt, t) { if (land > 0 && t >= land) { land = -1; const q = m.g.position; ringOf(V(q.x, q.z, q.y), 24, 1.9, 1.7, m.g, true); W.onFx?.('splash', q); } if (t < next || m.anim.one) return; next = t + r3(1.7, 2.6); m.anim.play('jump'); land = t + .76; } }); });
  { let next = 0; toy({ id: 'football', at: V(G.mid, G.z), spots: ([m]) => { const p = m.g.position, d = Math.max(.1, Math.hypot(p.x - G.mid, p.z - G.z)); return [V(G.mid + (p.x - G.mid) / d * 2.5, G.z + (p.z - G.z) / d * 2.5)]; }, free: () => here(FB.side[0]), on([m]) { m.anim.setLoop('ready'); next = 1; },
    step([m], dt, t) { turnTo(m, bp, Math.min(1, dt * 5)); if (t < next || m.anim.one) return; next = t + r3(2.2, 3.4); m.anim.play('kick'); } }); }
  flocks.forEach((f, i) => { if (f.row) return; let done = false; toy({ id: 'pigeons' + i, at: V(f.x, f.z), run: true, spots: () => [V(f.x, f.z)], free: () => f.phase === 'floor', len: 3, on() { done = false; }, step([m]) { if (!done) { done = true; scare(f); m.anim.play('cheer'); } } }); }); // (run at them: up they go)
  AT.DRINK.forEach(({ at, look }, i) => { let did = false; toy({ id: 'drink' + i, at: V(...at), spots: () => [V(...at)], on([m]) { did = false; turnTo(m, V(...look)); }, step([m], dt, t) { if (!did && t > .3) { did = true; W.onFx?.('clink', m.g.position); m.anim.play('sip'); } }, len: 4 }); });
  const GP = { idle: 0, T: new Map(GANG.map(m => [m, 30])), used: new Set(), games: [], watchT: 3, toys: TOYS }; debug.gangPlay = GP; // idle: seconds you have stood · T: each friend's own patience, 25–35 s · used: what was played in this stop · games: { toy, ms, st: 'go' | 'on', t, len }
  const patience = () => { for (const m of GANG) GP.T.set(m, r3(25, 35)); GP.used.clear(); };
  function endGame(g) { const i = GP.games.indexOf(g); if (i < 0) return; GP.games.splice(i, 1); if (g.st === 'on') g.toy.off?.(g.ms); for (const m of g.ms) { if (sat.has(m)) off(m, m.g.position.x, m.g.position.z, m.g.rotation.y); release(m); } }
  function endPlay(why) { if (GP.games.length) debug.playEnded = why; for (const g of [...GP.games]) endGame(g); for (const m of GANG) m.look = null; }
  function seek(m) { // the nearest thing its own straight line reaches; one that takes two takes the nearest friend who is free as well
    const p = m.g.position, busy = GP.games.flatMap(g => g.ms), spare = friends().filter(o => o !== m && !held.has(o) && !o.anim.one && !busy.includes(o));
    for (const t of TOYS.filter(t => !GP.used.has(t.id) && D2(t.at, p) < 12 && D2(t.at, h) < 14 && t.free() && !GP.games.some(g => g.toy === t)).sort((a, b) => D2(a.at, p) - D2(b.at, p))) {
      if (t.n === 2 && (GP.games.length || !spare.length)) continue; const ms = t.n === 2 ? [m, spare.sort((a, b) => D2(a.g.position, t.at) - D2(b.g.position, t.at))[0]] : [m], spots = t.spots(ms);
      if (!ms.every((o, k) => clearAt(spots[k].x, spots[k].z) && lineClear(o.g.position, spots[k]))) continue;
      const g = { toy: t, ms, st: 'go', t: 0, len: t.len ?? r3(8, 15), there: 0 }; GP.games.push(g); GP.used.add(t.id);
      ms.forEach((o, k) => { take(o, true); go(o, spots[k].x, spots[k].z, t.run ? 'run' : 'jog', 7).then(ok => { if (!GP.games.includes(g)) return; if (!ok && D2(o.g.position, spots[k]) > .6) return endGame(g); if (++g.there === ms.length) { g.st = 'on'; g.t = 0; t.on?.(ms); } }); }); return true; }
    return false; }
  function stepGang(dt, on) {
    const quiet = on && crew.following && crew.ambientOn && !handsFull() && !doing && !W.steer && (!ha.one || ha.one === 'shake') && !W.frozen && !hud.busy(); /* (shake: wet from somebody's water, often the friends' own idle splashing; that is not something you did) */
    if (!quiet) { if (GP.idle > 0 || GP.games.length) { endPlay(W.steer ? 'stick' : 'busy'); patience(); } GP.idle = 0; return; }
    GP.idle += dt; for (const g of [...GP.games]) { if (!g.ms.every(m => here(m) && held.has(m) && m.playing)) { endGame(g); continue; } if (g.st !== 'on') continue; g.t += dt; const keep = seed; g.toy.step?.(g.ms, dt, g.t); seed = keep; /* (your own play's dice are not rolled by theirs) */ if (g.t > g.len) { const ms = g.ms; endGame(g); for (const m of ms) GP.T.set(m, GP.idle + r3(.6, 1.6)); } } // done: soon the next thing, or back to its slot
    const at = GP.games[0]?.toy.at ?? null, playing = GP.games.flatMap(g => g.ms); if (playing.length < 2) for (const m of friends()) { if (playing.length >= 2) break; if (held.has(m) || m.paired || m.anim.one || GP.idle < GP.T.get(m)) continue; if (seek(m)) playing.push(...GP.games.at(-1).ms); else GP.T.set(m, GP.idle + 3); }
    for (const m of GANG) m.look = at && !playing.includes(m) ? at : null; // the others watch, and cheer now and then
    if (at && (GP.watchT -= dt) < 0) { GP.watchT = r3(4, 7); const w = friends().filter(m => !playing.includes(m) && !held.has(m) && !m.anim.one && D2(m.g.position, at) < 12); if (w.length) crew.idle(w[rnd3() * w.length | 0], 'cheer'); }
  }
  crew.onTake(() => endPlay('crew')); patience();

  // ---------- the frame ----------
  W.tick(dt => {
    const on = ok(); if (!on) { endPlay('scene'); if (doing) stop('scene'); for (const c of [...moves.keys()]) stay(c); for (const c of [...held]) { if (sat.has(c)) off(c, c.g.position.x, c.g.position.z, c.g.rotation.y); release(c); } }
    for (let i = queue.length - 1; i >= 0; i--) { const q = queue[i]; if ((q.t -= dt) <= 0) { queue.splice(i, 1); q.f(); } }
    const th = !!ha.thrown && ['splash', 'squirt', 'bowl'].includes(ha.one); if (th && !thrown && on) for (const f of throws) f(inReach); thrown = th;
    if (doing) { if (W.steer && !W.frozen) stop('stick'); else if (doing.swing && ha.one === 'jump' || doing.saw && ha.one === 'jump') stop('jump'); else doing.step?.(dt); }
    stepMoves(dt); for (const f of fights) stepFight(f, dt, on); stepPipe(dt, on); stepBalloon(dt, on); stepPuddles(dt, on); stepRides(dt); stepTrain(dt, on); if (TR) TR.waved = (TR.waved ?? 0) - dt; stepBall(dt, on);
    birds.step(dt, on); stepRound(on); stepDog(dt, on); stepCat(dt, on); stepLines(dt, on); stepGang(dt, on);
  });
  return Object.assign(Object.defineProperty(debug, 'doing', { get: () => doing }), { at: AT, GANG, friends, fights, free, POOLS, flocks, birds, lines, total: FINDS.length });
}
