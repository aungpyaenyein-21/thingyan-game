// yangon/padauk.js — 1-6, the padauk blossom (docs/plans/T23c-padauk.md · DAY1.md §၇, corrections 17, 28, 30). The one padauk in flower
// is in the school yard and too tall. Rows 1-3 at the tree; then you really run after Htoo Htoo (cue followHtoo: out of the gate, round
// the school, through the gap to his house; he waits at a corner when you fall > 7 m behind; after 40 s, or > 25 m off, a fade takes you
// there); rows 4-5 with his father. The mission: lift the ladder with Nga Zwe (pair.js), a fade to the school gate, carry it the last
// 5 m and stand it on the tree's north side (Phoe Kyaw holds its foot), climb, press in the golden band three times (a hit picks a
// sprig; a miss sways the branch, petals fall and Cho Cho runs under them, no line), climb down. The ladder stays at the tree.
// Nothing is saved mid-mission (a reload starts 1-6 again: the ladder back at the house). createPadauk(deps) → { mission, cleanup, stage(after), marks(), cues, shots, spot, debug }
import { pair } from './pair.js?v=1';

const GOAL = { follow: 'ထူးထူးနောက် လိုက် — လှေကား ငှား', lift: 'လှေကား — ငဇွဲနဲ့ မ', carry: 'ပိတောက်ပင်ဆီ သယ်', climb: 'လှေကား တက်', pick: n => `လှေကား တက်ပြီး ခူး ${'၀၁၂၃'[n]}/၃` };
const LEAN = .17, LEN = 2.3, TOP = .62, CLIMB_V = .45; // the ladder's lean off upright (rad) · its rails (m) · how high he stands on it (W.lift) · m/s up and down it

// deps: W, hud, day, crew, PEOPLE, L (set.js), put, face, wait, walk (main.js: walk(c, pts, loop, max)), cut (main.js: a fade, fn, the camera snapped, a fade back)
export function createPadauk({ W, hud, day, crew, PEOPLE, L, put, face, wait, walk, cut, fast = () => false, step = () => '' }) {
  const { THREE, scene, cyl, box } = W, V = (x, z, y = 0) => new THREE.Vector3(x, y, z);
  const { hero, ngazwe, phoekyaw, chocho, maythu, htoohtoo: htoo, umyint } = PEOPLE;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), T = L.SCHOOL_TREE;
  // ---------- places ----------
  const HOME_WAY = [[15.3, 34.6], [14.1, 34.6], [14.1, 29.25], [26.5, 29.25], [26.5, 35.0], [L.DAD.x + .8, L.DAD.z + .4]]; // out of the west gate, round the school's south wall, up the 1.2 m gap between the yard and the house (half a metre off every wall)
  const FOOT = V(T.x, T.z - 1.35), STAND = V(T.x - .9, T.z - 1.9), GATE = V(15.9, 34.6), LIFT = V(L.LADDER_WALL.position.x + .2, L.LADDER_WALL.position.z + 1.1); // the ladder's foot (on the tree's north side, he faces south up it) · where you say 「ထောင်」 · inside the gate · by the ladder at the house
  // ---------- the ladder: carried flat between the two (rails along the way they walk), and standing against the tree ----------
  const rungs = g => { for (const x of [-.22, .22]) cyl(.035, .035, LEN, '#c9a55a', x, 0, 0, 5, { parent: g }); for (let y = .32; y < LEN - .1; y += .32) box(.5, .04, .05, '#c9a55a', 0, y, 0, { parent: g }); return g; };
  const carried = W.keep(new THREE.Group()), flat = rungs(new THREE.Group()); carried.add(flat); scene.add(carried); carried.visible = false;
  flat.rotation.set(Math.PI / 2, 0, 0); flat.position.z = -LEN / 2; // rails (+y) along +z, the rungs across (x): pair.js turns +z along their way
  const atTree = W.keep(rungs(new THREE.Group())); atTree.position.copy(FOOT).setY(.02); atTree.rotation.set(LEAN, 0, 0); scene.add(atTree); atTree.visible = false; // its top leans into the canopy (+z, the tree)
  const M = { on: false, phase: 'off', follow: null, hits: 0, misses: 0 };
  let carry = null;

  // ---------- 1-6 row 3 → 4: after Htoo Htoo, on foot (a FREE cue: the player has the controls until it resolves) ----------
  async function followHtoo() {
    hud.cinematic(false); W.orbit?.release(); crew.follow(true); day.goal(GOAL.follow); M.follow = 'htoo';
    const t0 = W.time(); let lost = false;
    const run = (async () => {
      for (const p of HOME_WAY) {
        while (dist(hero.g.position, htoo.g.position) > 7 && !lost) { htoo.anim.setLoop('idle'); face(htoo, hero); await wait(.3); } // waits at the corner for you
        if (lost) return; await walk(htoo, [p], 'run', 9);
      }
      htoo.anim.setLoop('idle'); face(htoo, umyint); M.follow = 'house';
    })();
    await new Promise(res => { const id = setInterval(() => {
      const far = dist(hero.g.position, htoo.g.position) > 25, late = W.time() - t0 > 40, there = M.follow === 'house' && dist(hero.g.position, L.DAD) < 3.2;
      if (there || far || late) { clearInterval(id); lost = !there; res(); } }, 100); });
    M.follow = null; M.faded = lost; await (lost ? cut(house) : (hud.cinematic(true), house(), wait(.1))); await run.catch(() => {});
  }
  function house() { // rows 4-5 on their marks: his father on the porch step, Htoo Htoo at his east side, the five in an arc to the north-west; the camera comes from the north-east (the map ends 2.4 m north of them), so his face is three-quarter on when he talks to the hero
    const D = L.DAD; htoo.walkGen = (htoo.walkGen ?? 0) + 1; put(htoo, D.x + 1.0, D.z + .1, 0); htoo.anim.setLoop('idle');
    umyint.anim.setLoop('sit'); umyint.g.rotation.y = 0; put(hero, D.x - .4, D.z + 1.9, Math.PI); crew.follow(false);
    [[ngazwe, D.x - 1.3, D.z + 1.6], [chocho, D.x - 2.0, D.z + 1.0], [maythu, D.x - 2.3, D.z + .2], [phoekyaw, D.x + .4, D.z + 2.3]].forEach(([m, x, z]) => { crew.put(m, x, z); m.anim.setLoop('idle'); face(m, umyint); });
    face(htoo, umyint); face(hero, umyint); W.snapCam?.();
  }

  // ---------- a miss: the branch sways, petals fall, Cho Cho runs under them with open hands (no line, no losing) ----------
  const PET = Array.from({ length: 16 }, () => { const m = W.mesh(new THREE.PlaneGeometry(.11, .07), new THREE.MeshLambertMaterial({ color: '#f2b62e', side: THREE.DoubleSide }), 0, -9, 0); m.visible = false; return { m, v: V(0, 0), t: 9 }; });
  const petals = (at, n) => { for (const p of PET.filter(p => p.t > 3).slice(0, n)) { p.m.position.copy(at).add(V(Math.random() - .5, Math.random() - .5, Math.random() * .4)); p.v.set((Math.random() - .5) * .5, -.5, (Math.random() - .5) * .5); p.t = 0; p.m.visible = true; } };
  W.tick(dt => { for (const p of PET) if (p.m.visible) { p.t += dt; p.m.position.addScaledVector(p.v, dt); p.m.position.x += Math.sin(p.t * 5) * dt * .3; p.m.rotation.set(p.t * 3, p.t * 2, 0); if (p.m.position.y < .06) { p.m.position.y = .06; p.m.rotation.set(-Math.PI / 2, p.t, 0); p.v.set(0, 0, 0); } if (p.t > 6) p.m.visible = false; } });
  async function sway() {
    petals(V(FOOT.x + .3, FOOT.z + .9, 2.0), 10); /* (not 'shake': that is a kid shaking off water, with drops) */
    walk(chocho, [[FOOT.x + .7, FOOT.z + .2]], 'run', 3).then(() => { face(chocho, V(FOOT.x + .3, FOOT.z + .9)); chocho.anim.play('catch'); });
  }

  // ---------- the mission ----------
  const roam = g => { W.orbit?.release(); crew.follow(true); hud.cinematic(false); day.goal(g); };
  const until = f => new Promise(r => { const id = setInterval(() => { if (!M.on || f()) { clearInterval(id); r(); } }, 50); });
  const lift = (to, loop) => new Promise(r => { hero.anim.back = to < W.lift; hero.anim.setLoop(loop); M.climb = { to, r }; });
  const youRing = () => hero.g.children.find(o => o.geometry?.type === 'RingGeometry'); /* world.js's "find yourself" ring: at his feet it would float round Phoe Kyaw's head on the ladder */
  W.tick(dt => {
    const yr = youRing(); if (yr) yr.visible = W.lift < .01;
    const c = M.climb; if (!c) return;
    const v = Math.abs(hero.anim.climbV || CLIMB_V) * dt, d = c.to - W.lift; W.lift += Math.sign(d) * Math.min(Math.abs(d), v);
    hero.g.position.set(FOOT.x, hero.g.position.y, FOOT.z - .16 + W.lift * Math.tan(LEAN)); // his feet on the rungs, his body in front of the rails
    if (Math.abs(c.to - W.lift) < 1e-3) { M.climb = null; c.r(); }
  });
  function marks() { // row 1 on its marks (ACTS stage): Htoo Htoo on the swing, the five between it and the tree, Nga Zwe under the branch
    put(htoo, L.SWING.position.x, L.SWING.position.z, Math.PI, .22); htoo.anim.setLoop('sit'); crew.follow(false);
    put(hero, T.x - 2.3, T.z - 1.0); face(hero, T);
    [[ngazwe, T.x - 1.3, T.z - .2], [chocho, T.x - 2.9, T.z - 1.9], [maythu, T.x - 1.9, T.z - 2.1], [phoekyaw, T.x - 1.1, T.z - 1.8]].forEach(([m, x, z]) => { crew.put(m, x, z); m.anim.setLoop('idle'); face(m, T); });
    W.snapCam?.();
  }
  function stage(after) { // before 1-6's mission the ladder leans on the house; after it, on the tree
    atTree.visible = after; L.LADDER_WALL.visible = !after; carried.visible = false;
  }
  let nearWas = null; // T23c fix a: on the ladder the padauk is drawn solid (the near-lens fade would dither away the blossoms he is picking); always put back
  const solidTree = on => { const N = W.near; if (!N) return; if (on && !nearWas) { nearWas = [N.uNearIn.value, N.uNearOut.value]; N.uNearIn.value = .2; N.uNearOut.value = .4; } else if (!on && nearWas) { [N.uNearIn.value, N.uNearOut.value] = nearWas; nearWas = null; } };
  let swingOff = null; // T23c fix b: in the yard the swing is not solid while the two carry the ladder (against it, every turn towards the tree swung Nga Zwe through it and pair.js held them for good); always put back
  const swingSolid = on => { const S = W.solids, sw = L.SWING.position; if (!on && !swingOff) { const i = S.findIndex(b => Math.abs((b.x0 + b.x1) / 2 - sw.x) < .05 && Math.abs((b.z0 + b.z1) / 2 - sw.z) < .05); if (i >= 0) swingOff = S.splice(i, 1)[0]; } else if (on && swingOff) { S.push(swingOff); swingOff = null; } };
  let kidWas = null; // life.js's girl on the swing sits on Htoo Htoo's seat (their bodies overlap, row 3's face behind hers): off it, and the swing still, from the time 1-6 is the step until its mission is over; then as she was
  W.tick(() => { const k = W.chars.find(c => c.g.parent === L.SWING); if (!k) return; const hold = M.on || step() === '1-6';
    if (hold && k.g.visible) { kidWas ??= true; k.g.visible = false; } else if (!hold && kidWas !== null) { k.g.visible = kidWas; kidWas = null; } });
  function cleanup() { // every way out (acts.js): nothing of it left behind but the ladder at the tree once it is done
    solidTree(false); swingSolid(true);
    const done = M.phase === 'done'; M.on = false; M.phase = 'off'; M.climb = null; M.follow = null;
    if (carry) { carry.end(); carry = null; } W.lift = 0; W.gait = null; W.handsFull = false; hero.anim.back = false; W.orbit?.release();
    if (hero.anim.loop === 'climb' || hero.anim.loop === 'onladder') { hero.anim.setLoop('idle'); put(hero, STAND.x, STAND.z); }
    phoekyaw.anim.setLoop('idle'); stage(done);
  }
  async function mission(ctx) {
    Object.assign(M, { on: true, phase: 'lift', hits: 0, misses: 0, resets: 0 }); stage(false);
    roam(GOAL.lift); await ctx.press('မ', () => LIFT);
    hud.cinematic(true); M.phase = 'carry'; L.LADDER_WALL.visible = false; carried.visible = true;
    put(hero, LIFT.x - .35, LIFT.z, Math.PI); crew.put(ngazwe, LIFT.x + .35, LIFT.z); face(ngazwe, V(LIFT.x + .35, LIFT.z - 1)); W.snapCam();
    const lift2 = () => pair(W, hero, ngazwe, carried, { side: 'R', gap: .7, y: .45 }); carry = lift2(); await wait(1.2);
    carry.end(); /* (pair.js would undo a jump through walls) */ await cut(() => { put(hero, GATE.x + .1, GATE.z - .65, Math.PI / 2); crew.put(ngazwe, GATE.x + .1, GATE.z + .05); /* (north of the gate's middle: from .3 m further south, turning towards the tree swung Nga Zwe into the swing and pair.js kept them stuck) */ ngazwe.g.rotation.y = Math.PI / 2; carry = lift2(); swingSolid(false);
      [[chocho, 16.4, 33.3], [maythu, 17.0, 33.1], [phoekyaw, 16.2, 36.0], [htoo, 18.6, 33.6]].forEach(([m, x, z]) => { put(m, x, z); m.anim.setLoop('idle'); face(m, T); }); });
    roam(GOAL.carry); await ctx.press('ထောင်', () => STAND);
    hud.cinematic(true); M.phase = 'stand'; carry.end(); carry = null; swingSolid(true); carried.visible = false; atTree.visible = true; crew.follow(false);
    put(hero, FOOT.x, FOOT.z - .9, 0); put(ngazwe, FOOT.x + 1.1, FOOT.z - .8); face(ngazwe, T); put(phoekyaw, FOOT.x + .5, FOOT.z - .4); face(phoekyaw, FOOT); phoekyaw.anim.setLoop('squat'); // he holds its foot
    put(chocho, FOOT.x + 1.7, FOOT.z + .35); face(chocho, T); put(maythu, FOOT.x + 2.0, FOOT.z - .45); face(maythu, T); put(htoo, FOOT.x + 2.4, FOOT.z + .65); face(htoo, T); // the rest on the east side: the camera looks from the west
    W.snapCam(); hud.cinematic(false); day.goal(GOAL.climb); await ctx.press('တက်', () => V(FOOT.x, FOOT.z - .9));
    hud.cinematic(true); M.phase = 'climb'; solidTree(true); put(hero, FOOT.x, FOOT.z - .16, 0); W.gait = () => M.climb ? 'climb' : 'onladder'; // on the ladder: nothing but the ladder's loops
    W.orbit?.focus(V(FOOT.x, FOOT.z + .2, 1.75), { dist: 4.0, az: -1.45, elev: .2, t: .8 }); // from the yard's west side, side on (south of the swing): him and, the tree drawn solid now, the blossoms above him
    await lift(TOP, 'climb'); hero.anim.setLoop('onladder');
    M.phase = 'pick'; day.goal(GOAL.pick(0));
    const LEVEL = ctx.easy ? { band: .40, tighten: .85, faster: 1.1, widen: 1.15, hold: 1.2 } : { band: .26, tighten: .8, faster: 1.2, widen: 1, within: 6, hold: 1.2 }; // (hold: a miss sways the branch 1.2 s, the cursor stops; the count starts again twice at most) // T26 A3: easy keeps T23c's help (wider: a miss widens it) · normal: a hit narrows and quickens it, a miss doesn't widen it, 3 hits inside 6 presses or the count starts again
    if (fast()) { M.hits = 3; day.goal(GOAL.pick(3)); } /* (zone.fast, the day-flow checks: no game to play) */ else await new Promise(res => hud.timing({ title: 'ရွှေရောင်ထဲ ရောက်တုန်း နှိပ်', need: 3, ...LEVEL,
      onReset: () => { M.hits = 0; M.resets = (M.resets ?? 0) + 1; day.goal(GOAL.pick(0)); hud.toast('အစက ပြန်ရေမယ် — ၆ ခါထဲမှာ ၃ ခါ'); },
      onHit: () => { M.hits++; hero.anim.play('pluck'); day.goal(GOAL.pick(M.hits)); petals(V(FOOT.x + .35, FOOT.z + .55, 1.95), 5);
        const n = M.hits; setTimeout(() => { if (M.phase !== 'pick' || M.hits !== n) return; hero.anim.glanceDir = -1; hero.anim.play('glance'); hero.anim.face('joy', 1.6); }, 1400); }, /* a happy look round over his right shoulder, to the camera and the friends (real time: the world stands still while the game is open) */
      onMiss: () => { M.misses++; sway(); }, onDone: res }));
    await wait(1.0); await lift(0, 'climb'); solidTree(false); hero.anim.back = false; hero.anim.setLoop('idle'); W.lift = 0; put(hero, FOOT.x, FOOT.z - .9, Math.PI);
    if (hero.ch.blossom) hero.ch.blossom.visible = true; M.phase = 'done'; W.gait = null; W.orbit?.release();
    const n = M.misses; // T26 A2: no miss / one or two / more
    return { done: 'done', mark: n ? n > 2 ? 1 : 2 : 3, why: n ? `လွဲ ${'၀၁၂၃၄၅၆၇၈၉'[Math.min(n, 9)]}${n > 9 ? '+' : ''} ခါ` : 'တစ်ခါမှ မလွဲဘူး' };
  }
  const cues = {
    followHtoo,
    sway,
    cutTree: () => cut(() => { put(htoo, FOOT.x + 1.0, FOOT.z - .75); put(hero, FOOT.x + 1.8, FOOT.z - .05); /* (east of the ladder, the school 1.2 m north) */ htoo.anim.setLoop('idle'); face(htoo, hero); face(hero, htoo); htoo.g.rotation.y -= .6; hero.g.rotation.y += .6; /* each turned a little to the `picked` shot (from the east-south-east): both faces in, the ladder behind it */
      for (const [m, dx, dz] of [[maythu, .7, 1.05], [chocho, 1.3, 1.2], [ngazwe, 1.9, 1.05], [phoekyaw, 2.5, 1.45]]) { crew.put(m, FOOT.x + dx, FOOT.z + dz); m.anim.setLoop('idle'); face(m, htoo); } /* the four in a row to the south, out of the shot's line */ }),
  };
  const shots = { // talk.js fixed framing: row 1 at the tree (the follow camera would be held 5 m off by camBounds), row 3 on the swing, rows 4-5 at the porch
    swing: { target: V(L.SWING.position.x, L.SWING.position.z, .85), dist: 2.6, az: -2.53, elev: .3 }, // from inside the yard's north-west corner: his face (he sits facing north) clear of the notice board on the wall, Cho Cho off to the side (the free framing glided round through the school building and lost him behind the board)
    tree: { target: V(T.x - 1.6, T.z - .6, 1.0), dist: 5.0, az: -1.2, elev: .22 },
    picked: { target: V(FOOT.x + 1.4, FOOT.z - .4, .75), dist: 2.6, az: .98, elev: .65 }, // after the picking (cutTree: the two east of the ladder): from the east-south-east, both faces in, the ladder behind the camera's left
    house: { target: V(L.DAD.x, L.DAD.z + .8, .9), dist: 3.4, az: .55, elev: .45 }, // from the north-east, over the arc: his face three-quarter on
  };
  const spot = { auto: true, at: () => M.follow === 'htoo' ? htoo.g.position : L.DAD, r: 0, label: () => null, goal: () => !!M.follow, run() {} };
  const debug = { M, DAD: L.DAD, carried, atTree, FOOT, STAND, GATE, LIFT, HOME_WAY, state: () => ({ phase: M.phase, follow: M.follow, hits: M.hits, misses: M.misses, resets: M.resets, lift: +W.lift.toFixed(2), loop: hero.anim.loop, carry: !!carry, atTree: atTree.visible, wall: L.LADDER_WALL.visible }) };
  return { mission, cleanup, stage, marks, cues, shots, spot, debug };
}
