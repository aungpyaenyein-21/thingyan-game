// yangon/m3.js — M3, helping Ko Zaw (scene 1-7 · docs/plans/T23c-m3.md · DAY1.md §၈, corrections 19, 22). Two parts on the back lane:
// 1. three coils of lights from his stall, handed up to him on the ladder (Phoe Kyaw holds its foot); while you fetch the next one he climbs
//    down, moves the ladder one pole on and climbs up again, so you never wait. Each string hangs, unlit, once handed up.
// 2. 30 s by the plug box: a dashed red ring turns round it and kids with raised buckets (「!」) walk in from the left or the right; splash
//    them before they reach the ring. The lane is 2 m wide, so they can only come from those two ends. A splash counts by rule: E turns him
//    to the nearest one within 2.8 m and, at the throw, one within 2.6 m in front is hit (laughs, runs off). One that reaches the ring swings
//    its bucket (.7 s, still stoppable) and the plug is soaked: 「ဗျိ ဗျိ!」, Ko Zaw shakes, hair up, sooty face, a puff of smoke; ⚡ one less.
//    Three: May Thu's row 6 and the 30 s again, a little easier each time. Nga Zwe stops one that slips through, at most every 10 s, while you are splashing.
// Then the three strings light one after another (cue lightsOn). Nothing is saved mid-mission (a reload starts 1-7 again).
// createM3(deps) → { mission, cleanup, stage(after), cues, shots, debug }

import { M3 } from './layout.js?v=3'; // T27 P0: every place in the ward
const MY = n => String(n).replace(/\d/g, d => '၀၁၂၃၄၅၆၇၈၉'[d]);
const GOAL = { coil: n => `ကိုဇော် ကူ — မီးကြိုး ယူ ${MY(n)}/၃`, hand: n => `ကိုဇော် ကူ — မီးကြိုး ကမ်းပေး ${MY(n)}/၃`, guard: (s, z) => `ပလပ်ခုံ စောင့် — ${MY(s)} စက္ကန့် ${'⚡'.repeat(z)}` };
const { LADX, LAD_Z, STRING_Z } = M3, LEAN = .17, LEN = 2.3, TOP = .62; // where the ladder stands, one per string (west → east: either side of his stall, then one more) · its foot (north edge of the lane) · its lean · rails · how high he stands
const RING_R = 1.5, SPAWN = 6, WALK = .9, SWING = .7, AIM = 2.8, HIT = 2.6, ROUND = 30, NZ_EVERY = 10; // the ring · they step in this far from the plug · m/s · the bucket's swing · E turns him to one this near · the throw hits one this near in front · s · Nga Zwe's help

// deps: W, hud, day, crew, life, PEOPLE, L, kids (main.js passers.kids), put, face, wait, walk, jet, holdable, take, letGo, look (a coil's look), playing() (a line is on), fast()
export function createM3({ W, hud, day, crew, life, PEOPLE, L, kids, put, face, wait, walk, jet, holdable, take, letGo, look, playing = () => false, fast = () => false }) {
  const { THREE, scene, mesh, box, cyl, bubbleTex } = W, V = (x, z, y = 0) => new THREE.Vector3(x, y, z);
  const { hero, kozaw, ngazwe, maythu, phoekyaw, chocho } = PEOPLE;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const PLUG = V(...M3.PLUG), STALL = V(...M3.STALL), LANE = V(...M3.LANE), HOME = V(L.LIGHTS.x + .9, L.LIGHTS.z + .4); // the plug box · where you take a coil · the lane's middle · where Ko Zaw stands the rest of the day

  // ---------- props: the ladder, the plug box and its ring, the three strings ----------
  const ladder = W.keep(new THREE.Group()); scene.add(ladder); ladder.visible = false;
  for (const x of [-.22, .22]) cyl(.035, .035, LEN, '#c9a55a', x, 0, 0, 5, { parent: ladder }); for (let y = .32; y < LEN - .1; y += .32) box(.5, .04, .05, '#c9a55a', 0, y, 0, { parent: ladder });
  const plug = W.keep(new THREE.Group()); plug.position.copy(PLUG).setY(W.ground(PLUG.x, PLUG.z)); scene.add(plug); // a little grey box on a post with a red switch (it stays: the lane's own)
  box(.08, .55, .08, '#6b6470', 0, 0, 0, { parent: plug }); box(.3, .22, .16, '#9aa3ad', 0, .55, 0, { parent: plug }); box(.07, .07, .04, '#c8553d', .06, .62, -.09, { parent: plug });
  const ringM = new THREE.MeshBasicMaterial({ color: '#e0574f', transparent: true, opacity: .9, depthWrite: false });
  const ring = W.keep(new THREE.Group()); ring.visible = false; ring.position.copy(PLUG).setY(W.ground(PLUG.x, PLUG.z) + .03); scene.add(ring); // dashed, and it turns: readable without the colour
  for (let i = 0; i < 16; i++) { const d = new THREE.Mesh(new THREE.RingGeometry(RING_R - .07, RING_R + .07, 6, 1, i / 16 * Math.PI * 2, Math.PI / 16).rotateX(-Math.PI / 2), ringM); ring.add(d); }
  ring.add(new THREE.Mesh(new THREE.CircleGeometry(RING_R, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#e0574f', transparent: true, opacity: .1, depthWrite: false })));
  const DIM = new THREE.Color(.55, .52, .46), GLOW = [new THREE.Color(3.0, 1.9, .45), new THREE.Color(3.0, .75, .85), new THREE.Color(.65, 1.9, 3.0)]; // (above 1: it is 2 in the afternoon; saturated, or the tone mapping turns them white)
  const strings = LADX.map(cx => { const g = W.keep(new THREE.Group()); g.visible = false; scene.add(g); g.userData.bulbs = [];
    const x0 = cx - 1.35, x1 = cx + 1.35, sag = x => 2.15 - Math.sin((x - x0) / (x1 - x0) * Math.PI) * .25;
    for (let i = 0; i <= 12; i++) { const x = x0 + (x1 - x0) * i / 12, b = mesh(new THREE.SphereGeometry(.05, 6, 4), new THREE.MeshBasicMaterial({ color: DIM }), x, sag(x) - .05, STRING_Z, { parent: g, cast: false }); b.userData.glow = GLOW[i % 3]; g.userData.bulbs.push(b); }
    for (let i = 0; i < 12; i++) { const xa = x0 + (x1 - x0) * i / 12, xb = x0 + (x1 - x0) * (i + 1) / 12, w = mesh(new THREE.CylinderGeometry(.008, .008, Math.hypot(xb - xa, sag(xb) - sag(xa)), 3), '#3a3540', (xa + xb) / 2, 0, STRING_Z, { parent: g, cast: false });
      w.position.y = (sag(xa) + sag(xb)) / 2; w.rotation.z = Math.PI / 2 - Math.atan2(sag(xb) - sag(xa), xb - xa); }
    return g; });
  const lit = (g, on) => { for (const b of g.userData.bulbs) b.material.color.copy(on ? b.userData.glow : DIM); };

  // ---------- signs: 「!」 over a kid, 「ဗျိ ဗျိ!」 over the plug, the puff of smoke, the soot; the edge arrows on a narrow screen ----------
  const BANG = bubbleTex('❗'), TEACH = bubbleTex('💦 ပက်လိုက်!'); // T26 A4c: over the first kid, who waits to be splashed
  const bang = kids.map(k => { const s = W.speak(new THREE.Sprite(new THREE.SpriteMaterial({ map: BANG, depthWrite: false }))); s.scale.set(.6, .42, 1); s.position.y = 1.55; s.visible = false; k.g.add(s); return s; });
  const sign = (i, teach) => { const b = bang[i]; b.material.map = teach ? TEACH : BANG; b.scale.set(teach ? 1.5 : .6, .42, 1); };
  const zap = W.speak(new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTex('ဗျိ ဗျိ!'), depthWrite: false }))); zap.scale.set(1.5, .47, 1); zap.position.set(PLUG.x, 1.25, PLUG.z); zap.visible = false; scene.add(W.keep(zap));
  const soot = mesh(new THREE.SphereGeometry(.33, 14, 10), new THREE.MeshBasicMaterial({ color: '#2b2730', transparent: true, opacity: .6, depthWrite: false }), 0, -.26, .02, { parent: kozaw.ch.head, cast: false }); soot.visible = false;
  const smokeM = new THREE.MeshBasicMaterial({ color: '#8f8794', transparent: true, opacity: .7, depthWrite: false });
  const smoke = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), smokeM); m.visible = false; scene.add(W.keep(m)); return m; });
  const edges = kids.map(() => { const d = document.createElement('div'); d.textContent = '❗'; d.style.cssText = 'position:fixed;z-index:3;display:none;padding:0 8px;border:2px solid #5a3550;border-radius:12px;background:#fff6ea;color:#c8553d;font:18px/1.4 sans-serif;pointer-events:none;transform:translate(-50%,-50%)'; document.body.appendChild(d); return d; });

  // ---------- state ----------
  const M = { on: false, phase: 'off', at: 0, up: false, hung: 0, lift: 0, clock: ROUND, zaps: 3, restarts: 0, ev: null, shocks: 0, told: false, hits: 0, spawned: 0, nextT: 2, elapsed: 0, side: 1, nzT: 0, shocking: false, lockUntil: 0, one: null, throwT: -1, carryLad: false, waiters: [] };
  const K = kids.map(k => ({ k, st: null, t: 0, side: 1 })); // each kid: null (away) · in · swing · hit · off
  const until = f => new Promise(r => M.waiters.push({ f, r }));
  const live = () => !hud.busy() && !playing() && !M.shocking; // the clock and the kids stand still during a line, a menu or a shock
  let lifting = null; // Ko Zaw up / down the ladder: { to, r }

  // T26 A3: easy = 20 s, 6 s apart, all from the east; normal = 30 s and one kid who feints (stops at the ring's edge, then comes) · after 2 restarts Nga Zwe splashes every second kid by herself, so nobody is stuck here
  const helps = () => M.restarts >= 2;
  function startRound() { Object.assign(M, { clock: M.easy ? 20 : ROUND, zaps: 3, spawned: 0, nextT: 2, elapsed: 0, nzT: 0, heaveAt: -99 }); for (const s of K) away(s); showGoal(true); }
  let shown = '';
  const showGoal = (force) => { const g = GOAL.guard(Math.ceil(M.clock), M.zaps); if (force || g !== shown) { shown = g; day.goal(g); } };
  function away(s) { s.st = null; s.k.g.visible = false; bang[K.indexOf(s)].visible = false; s.k.anim.setLoop('idle'); }
  function spawn(s) { // in from one end of the lane, 6 m from the plug, bucket up and a 「!」 from the first step
    s.side = M.side; if (!M.easy) M.side = -M.side; s.st = 'in'; s.t = 0; s.k.cool = 0; s.k.dry = false;
    s.feint = !M.easy && M.spawned === 2 ? 1.3 : 0; s.nz = helps() && M.spawned % 2 === 1; // (M.spawned before ++: the 3rd of the round feints · the 2nd, 4th… Nga Zwe takes)
    s.teach = !M.taught; M.taught = true; s.wait = 0; sign(K.indexOf(s), s.teach); // T26 A4c: the mission's first kid teaches: half speed, stops 1 m outside the ring under 「💦 ပက်လိုက်!」 until splashed (≤ 6 s)
    put(s.k, PLUG.x + s.side * SPAWN, LANE.z + .05, s.side > 0 ? -Math.PI / 2 : Math.PI / 2); s.k.anim.setLoop('walk'); bang[K.indexOf(s)].visible = true; M.spawned++;
  }
  function hit(s) { if (s.st !== 'in' && s.st !== 'swing') return; s.st = 'hit'; s.t = 0; M.hits++; bang[K.indexOf(s)].visible = false; s.k.anim.soak?.(); s.k.anim.play('laugh'); }
  const gapNow = () => (M.easy ? 6 : M.elapsed < 12 ? 4.5 : 3.5) + M.restarts; // one fewer and 1 s more between them after each restart
  const maxKids = () => Math.max(4, 7 - 2 * M.restarts); // 7 · 5 · 4

  W.tick((dt, T) => {
    for (let i = M.waiters.length - 1; i >= 0; i--) if (M.waiters[i].f()) { const w = M.waiters.splice(i, 1)[0]; w.r(); }
    if (!M.on) { for (const e of edges) e.style.display = 'none'; return; }
    // Ko Zaw on the ladder: his height, and the ladder with him while he moves it
    if (lifting) { const d = lifting.to - M.lift, s = Math.sign(d) * Math.min(Math.abs(d), .45 * dt); M.lift += s; if (Math.abs(lifting.to - M.lift) < 1e-3) { M.lift = lifting.to; const r = lifting.r; lifting = null; r(); } }
    if (M.carryLad) { ladder.position.x = kozaw.g.position.x; } else if (M.phase === 'p1' || M.phase === 'move') kozaw.g.position.y = M.lift;
    ring.rotation.y = T * .5;
    if (M.shocking) smoke.forEach(m => { m.position.y += m.userData.v * dt; m.scale.multiplyScalar(1 + dt * .6); }), smokeM.opacity = Math.max(0, smokeM.opacity - dt * .3);
    if (M.phase !== 'guard') { for (const e of edges) e.style.display = 'none'; return; }
    const go = live(), hp = hero.g.position;
    // his splash: E turns him to the nearest kid; at the throw (.45 s in) one within 2.6 m in front is hit
    const heave = hero.anim.one === 'splash' && M.one !== 'splash'; M.one = hero.anim.one;
    if (heave && go) { let best = null, bd = AIM; for (const s of K) if ((s.st === 'in' || s.st === 'swing') && dist(s.k.g.position, hp) < bd) { bd = dist(s.k.g.position, hp); best = s; }
      if (best) face(hero, best.k); M.throwT = .45; M.heaveAt = M.elapsed; }
    if (M.throwT >= 0 && (M.throwT -= dt) < 0) { const fx = Math.sin(hero.g.rotation.y), fz = Math.cos(hero.g.rotation.y);
      for (const s of K) { if (s.st !== 'in' && s.st !== 'swing') continue; const dx = s.k.g.position.x - hp.x, dz = s.k.g.position.z - hp.z, d = Math.hypot(dx, dz); if (d < HIT && (dx * fx + dz * fz) / Math.max(d, 1e-3) > .3) hit(s); } }
    // the kids
    for (const s of K) {
      const p = s.k.g.position;
      if (s.st === 'hit') { if ((s.t += dt) > .7) { s.st = 'off'; s.k.anim.setLoop('run'); s.k.g.rotation.y = s.side > 0 ? Math.PI / 2 : -Math.PI / 2; } continue; }
      if (s.st === 'off') { p.x += s.side * 2.6 * dt; if (Math.abs(p.x - PLUG.x) > SPAWN + .5) away(s); continue; }
      if (!go) continue;
      if (s.st === 'in') { const d = dist(p, PLUG), stop = s.teach && s.wait < 6 ? RING_R + 1 : s.feint > 0 ? RING_R + .35 : RING_R;
        if (stop > RING_R && d <= stop + .02) { if (s.teach) { s.wait += dt; if (s.wait >= 6) sign(K.indexOf(s), false); } else s.feint -= dt; if (s.k.anim.loop !== 'idle') s.k.anim.setLoop('idle'); face(s.k, PLUG); continue; }
        if (s.k.anim.loop !== 'walk') s.k.anim.setLoop('walk');
        if (d <= RING_R + .05) { s.st = 'swing'; s.t = 0; s.k.anim.play('splash'); face(s.k, PLUG); continue; }
        const st = Math.min(d - stop, WALK * (s.teach ? .5 : 1) * dt); p.x += (PLUG.x - p.x) / d * st; p.z += (PLUG.z - p.z) / d * st; face(s.k, PLUG); }
      else if (s.st === 'swing' && (s.t += dt) > SWING) { jet(V(p.x, p.z, 1.0), V(PLUG.x, PLUG.z, .6), { n: 18, t: .4, own: s.k.g }); s.st = 'off'; s.k.anim.setLoop('run'); s.k.g.rotation.y = s.side > 0 ? Math.PI / 2 : -Math.PI / 2; M.ev = M.ev ?? 'shock'; }
    }
    if (!go) return;
    // Nga Zwe: one that is nearly at the ring, at most every 10 s, and only while you are at it (splashed in the last 4 s): she backs you up, she does not play for you
    M.nzT -= dt;
    for (const s of K) if (s.nz && s.st === 'in' && dist(s.k.g.position, PLUG) < RING_R + .8) { s.nz = false; face(ngazwe, s.k); ngazwe.anim.play('handsplash'); const k = s; setTimeout(() => hit(k), 350); jet(V(ngazwe.g.position.x, ngazwe.g.position.z, 1.0), V(s.k.g.position.x, s.k.g.position.z, 1.0), { n: 10, t: .35, own: ngazwe.g }); }
    if (M.nzT <= 0 && M.elapsed - M.heaveAt < 4) for (const s of K) if (s.st === 'in' && dist(s.k.g.position, PLUG) < RING_R + .7 && dist(s.k.g.position, ngazwe.g.position) < 3.5) {
      M.nzT = NZ_EVERY; face(ngazwe, s.k); ngazwe.anim.play('handsplash'); const k = s; setTimeout(() => hit(k), 350); jet(V(ngazwe.g.position.x, ngazwe.g.position.z, 1.0), V(s.k.g.position.x, s.k.g.position.z, 1.0), { n: 10, t: .35, own: ngazwe.g }); break; }
    // the clock and who comes next: first alone after 2 s, then every 4.5 s, from 12 s on every 3.5 s, sides in turn, never more than 2, none in the last 4 s
    if (!K.some(s => s.teach && s.st === 'in')) { M.clock = Math.max(0, M.clock - dt); M.elapsed += dt; } showGoal(); // T26: the clock waits while the first kid teaches (his lesson must not eat the round)
    if (M.clock > 4 && M.spawned < maxKids() && !K.some(s => s.teach && s.st === 'in') && (M.nextT -= dt) <= 0) { /* (nobody new while the first one waits to be splashed) */ const s = K.find(s => !s.st); if (s) { spawn(s); M.nextT = gapNow(); } }
    if (M.clock <= 0 && !M.ev) M.ev = 'win';
    // the edge arrows: a kid off screen (an upright phone sees less of the lane)
    K.forEach((s, i) => { const e = edges[i]; if (s.st !== 'in' && s.st !== 'swing') { e.style.display = 'none'; return; }
      const v = s.k.g.position.clone(); v.y += 1.2; v.project(W.cam); const off = Math.abs(v.x) > .92 || Math.abs(v.y) > .92 || v.z > 1;
      e.style.display = off ? 'block' : 'none'; if (!off) return; if (v.z > 1) { v.x = -v.x; v.y = -v.y; } const k = .88 / Math.max(Math.abs(v.x), Math.abs(v.y), 1e-3);
      e.style.left = THREE.MathUtils.clamp((v.x * k * .5 + .5) * innerWidth, 30, innerWidth - 30) + 'px'; e.style.top = THREE.MathUtils.clamp((-v.y * k * .5 + .5) * innerHeight, 90, innerHeight - 160) + 'px'; });
  });

  // ---------- Ko Zaw ----------
  const lift = to => new Promise(r => { if (fast()) { M.lift = to; r(); return; } lifting = { to, r }; });
  function standLadder(i) { ladder.visible = true; ladder.position.set(LADX[i], .02, LAD_Z); ladder.rotation.set(LEAN, Math.PI, 0, 'YXZ'); } // its top leans north, against the pole
  async function climb(i) { M.at = i; M.up = false; standLadder(i); put(kozaw, LADX[i], LAD_Z + .16, Math.PI, M.lift); kozaw.anim.back = false; kozaw.anim.setLoop('climb'); await lift(TOP); kozaw.anim.setLoop('onladder'); M.up = true; }
  function holdFoot(i) { put(phoekyaw, LADX[i] + .55, LAD_Z + .3, -Math.PI / 2); phoekyaw.anim.setLoop('squat'); } // he holds its foot (crew.js leaves him: paired)
  async function moveOn(i) { // down, the ladder one pole east (or west), up again: while you fetch the next coil
    M.phase = 'move'; M.up = false; kozaw.anim.back = true; kozaw.anim.setLoop('climb'); await lift(0); kozaw.anim.back = false; if (!M.on) return;
    phoekyaw.anim.setLoop('idle'); M.carryLad = true; kozaw.g.position.y = 0;
    await Promise.all([walk(kozaw, [[LADX[i], LAD_Z + .16]], 'walk', 6), walk(phoekyaw, [[LADX[i] + .55, LAD_Z + .3]], 'walk', 6)]); M.carryLad = false; if (!M.on) return;
    holdFoot(i); M.phase = 'p1'; await climb(i);
  }
  async function shockFx() { // 「ဗျိ ဗျိ!」 · he shakes, hair up, a sooty face, a puff of smoke · 2 s, then himself again (no flashing)
    M.shocking = true; zap.visible = true; soot.visible = true; const hv = kozaw.ch.hairVol?.[0]; if (hv) { hv.userData.sy0 ??= hv.userData.sy; hv.userData.sy = hv.userData.sy0 * 1.6; hv.scale.y = hv.userData.sy; }
    kozaw.anim.face?.('shock', 2.2); kozaw.anim.play('shake');
    const h = kozaw.g.position; smoke.forEach((m, i) => { m.visible = true; m.scale.setScalar(1); m.position.set(h.x + (i - 2) * .08, 1.45 + i * .05, h.z); m.userData.v = .5 + i * .12; });
    await wait(2); unshock();
  }
  function unshock() { M.shocking = false; zap.visible = soot.visible = false; for (const m of smoke) m.visible = false; smokeM.opacity = .7; const hv = kozaw.ch.hairVol?.[0]; if (hv && hv.userData.sy0) { hv.userData.sy = hv.userData.sy0; hv.scale.y = hv.userData.sy; } }

  // ---------- the scene ----------
  const roam = g => { W.orbit?.release(); crew.follow(true); hud.cinematic(false); day.goal(g); };
  let held = false, onAction0 = null, dried = null;
  function marks() { // rows 1-3 on their marks (ACTS stage): the ladder up against the first pole, Ko Zaw beside it, the five round him
    standLadder(0); M.lift = 0; put(kozaw, LADX[0] + .65, LAD_Z + .5, Math.PI / 2); kozaw.anim.setLoop('idle'); put(hero, LADX[0] + 1.95, LAD_Z + .65); face(hero, kozaw); crew.ring(V(kozaw.g.position.x, kozaw.g.position.z), { r: 2.2 }); // you east of him (he turns to you: the `zaw` / `zawHero` shots), the four round you
  }
  function stage(after) { // the lane: the strings stay up and lit once 1-7 is done; Ko Zaw by his stall
    strings.forEach(g => { g.visible = after; lit(g, after); }); ladder.visible = false;
    put(kozaw, HOME.x, HOME.z, -1.25); kozaw.anim.setLoop('idle'); // facing down the lane to the west, where the five stand
  }
  function cleanup() { // every way out (acts.js): nothing of it is left behind (the strings, lit, if it was won)
    const won = M.phase === 'lit';
    M.on = false; M.phase = 'off'; M.waiters.length = 0; M.ev = null; M.carryLad = false; lifting = null; M.lift = 0; M.throwT = -1;
    unshock(); ring.visible = false; for (const s of K) away(s); for (const e of edges) e.style.display = 'none';
    if (held) { held = false; letGo(); }
    if (onAction0) { W.onAction = onAction0; onAction0 = null; }
    if (dried) { for (const [c, d] of dried) c.dry = d; dried = null; }
    phoekyaw.paired = false; phoekyaw.anim.setLoop('idle'); kozaw.anim.back = false; kozaw.g.position.y = 0;
    W.gait = null; W.orbit?.release(); life.clearFor(8, null);
    stage(won);
  }

  async function mission(ctx) {
    Object.assign(M, { on: true, easy: !!ctx.easy, phase: 'p1', hung: 0, lift: 0, restarts: 0, told: false, shocks: 0, hits: 0, ev: null, side: 1, taught: false });
    strings.forEach(g => { g.visible = false; lit(g, false); });
    life.clearFor(600, LANE); // the knot of people and the squatting shoppers off the lane for the whole mission (main.js's story.play would let them back 8 s after each line)
    const keep = setInterval(() => { if (M.on) life.clearFor(600, LANE); else clearInterval(keep); }, 3000);
    onAction0 = W.onAction; const own = onAction0; W.onAction = () => performance.now() < M.lockUntil ? true : own(); // rows 5 and 6: E is also the splash button, so their first .6 s ignore it
    phoekyaw.paired = true; holdFoot(0); await climb(0);
    if (debug.skip) { strings.forEach(g => { g.visible = true; }); M.hung = 3; } else /* (checks: debug.skip = straight to the plug box) */
    for (let i = 0; i < 3; i++) {
      roam(GOAL.coil(i + 1)); await ctx.press('မီးကြိုးခွေ ယူ', () => STALL);
      held = true; take(holdable('basket', 'မီးကြိုးခွေ', look)); hud.toast('+ မီးကြိုးခွေ');
      day.goal(GOAL.hand(i + 1)); await until(() => M.up && M.at === i);
      await ctx.press('ကမ်းပေး', () => V(LADX[i], LAD_Z + .75));
      hud.cinematic(true); put(hero, LADX[i], LAD_Z + .7, Math.PI); hero.anim.play('handup'); await wait(.9); held = false; letGo();
      strings[i].visible = true; M.hung = i + 1; kozaw.anim.play('pluck'); hud.cinematic(false);
      if (i < 2) moveOn(i + 1);
    }
    // part 2: by the plug box
    hud.cinematic(true); M.up = false; kozaw.anim.back = true; kozaw.anim.setLoop('climb'); await lift(0); kozaw.anim.back = false; M.phase = 'set';
    crew.follow(false); phoekyaw.paired = false;
    put(kozaw, PLUG.x + .55, PLUG.z - .15, -Math.PI / 2); kozaw.anim.setLoop('idle'); face(kozaw, PLUG); // by the plug box, his hand on the switch
    for (const [m, x, z] of [[maythu, -.8, M3.FRIENDS_Z], [chocho, 0, M3.FRIENDS_Z], [phoekyaw, .8, M3.FRIENDS_Z]]) { crew.put(m, PLUG.x + x, z); m.anim.setLoop('idle'); face(m, PLUG); } // off the line, in front of the stall
    crew.put(ngazwe, PLUG.x + 1.3, PLUG.z - .35); ngazwe.anim.setLoop('idle'); face(ngazwe, LANE); put(hero, PLUG.x - .3, M3.HERO_Z); face(hero, kozaw); /* south of the plug shot's line, not a big head in front of Ko Zaw */
    dried = [...[maythu, chocho, phoekyaw, ngazwe, kozaw], ...W.chars.filter(c => c.anim?.loop === 'vend' && dist(c.g.position, PLUG) < 9)].map(c => [c, c.dry]); for (const [c] of dried) c.dry = true; // water stops at the first body it meets: theirs don't count
    W.snapCam();
    await ctx.play('p2'); // row 4 · the ring (cue plugRing)
    const portrait = innerHeight > innerWidth;
W.orbit?.focus(V(PLUG.x, LANE.z, .4), portrait ? { dist: 16, az: -Math.PI / 2, elev: .75, t: .8 } : { dist: 12.5, az: 0, elev: 1.2, t: .8 }); // from the south and steep (over the south row's awnings, which fade when lower), both ends in frame; an upright phone looks along the lane from its west end instead (the edge arrows for whatever is still out)
    M.phase = 'guard'; ring.visible = true; startRound(); hud.cinematic(false);
    if (fast()) M.ev = 'win'; // (zone.fast, the day-flow checks: no game to play)
    for (;;) {
      const ev = await until(() => M.ev).then(() => M.ev); M.ev = null;
      if (ev === 'win') break;
      M.zaps--; M.shocks++; for (const s of K) if (s.st === 'in' || s.st === 'swing') { s.st = 'off'; s.k.anim.setLoop('run'); s.k.g.rotation.y = s.side > 0 ? Math.PI / 2 : -Math.PI / 2; bang[K.indexOf(s)].visible = false; } // the others run off
      if (!M.told) { M.told = true; M.lockUntil = performance.now() + 2600; await ctx.play('shock'); } // row 5, the first time only
      else await shockFx();
      if (M.zaps <= 0) { M.lockUntil = performance.now() + 600; await ctx.play('reset'); M.restarts++; startRound(); }
      else showGoal(true);
      hud.cinematic(false);
    }
    hud.cinematic(true); M.phase = 'won'; ring.visible = false; for (const s of K) if (s.st) { s.st = 'off'; s.k.anim.setLoop('run'); bang[K.indexOf(s)].visible = false; }
    await wait(.6); for (const s of K) away(s); W.orbit?.release();
    await walk(hero, [[PLUG.x - 1.7, M3.END_Z]], 'walk', 4); face(hero, maythu); // off the plug, to the friends' west end: May Thu's ✓ is said to you (the `tick` shot; where the game left you could stand in its line)
    M.phase = 'lit';
    const MYn = n => MY(Math.min(n, 9)); // T26 A2: no shock / one or two / a restart
    return { done: 'done', mark: M.restarts ? 1 : M.shocks ? 2 : 3, why: M.restarts ? `အစက ပြန်စ ${MYn(M.restarts)} ခါ` : M.shocks ? `⚡ ${MYn(M.shocks)} ခါ` : 'ပလပ်ခုံ တစ်ခါမှ မစိုဘူး' }; // acts.js plays the [ပြီးရင်] lines: the strings light (cue lightsOn), row 7, then May Thu's ✓
  }

  const cues = {
    plugRing: () => { if (M.on) ring.visible = true; }, // (a check that plays the beat by itself gets the line only)
    plugShock: () => shockFx(),
    lightsOn: async () => { // one string after another along the lane, the stall-keepers near cheer
      for (const g of strings) { g.visible = true; lit(g, true); await wait(.45); }
      for (const c of W.chars) if (c.anim?.loop === 'vend' && dist(c.g.position, PLUG) < 9) c.anim.play('cheer');
      kozaw.anim.play('cheer'); await wait(.8);
    },
  };
  const shots = { zaw: { target: V(LADX[0] + 1.3, LAD_Z + .58, .96), dist: 2.6, az: .98, elev: .65 }, zawHero: { target: V(LADX[0] + 1.3, LAD_Z + .58, .96), dist: 3.2, az: -1.18, elev: .65 }, /* rows 0-2, the two face to face across the lane's north side: his lines from the lane's south-east, yours from its south-west, each face three-quarter (free framing on a phone went 8 m out, a stall's post down the middle) */ tick: { get target() { const p = maythu.g.position; return V(p.x - .4, p.z + .25, .8); }, dist: 3.2, az: -1.571, elev: .65 }, /* May Thu's ✓, to you at the west end: from the lane's west, like `thanks`, not over the counter */ plug: { target: V(PLUG.x + .4, PLUG.z - .2, 1.0), dist: 3.2, az: -1.72, elev: .3 }, thanks: { get target() { const p = kozaw.g.position; return V(p.x, p.z, 1.0); }, dist: 2.8, az: -1.25, elev: .25 } }; // row 4: Ko Zaw by the plug box, from the lane's west (the free framing, from above, had a shed's edge over his face on a phone) · row 7: by his stall, from the lane's west (the south shed's edge hid him from the free framing)
  const debug = { skip: false, M, K, ring, strings, ladder, LADX, PLUG, STALL, win() { if (M.phase !== 'guard') return false; M.clock = 0; return true; }, shock() { if (M.phase !== 'guard') return false; M.ev = M.ev ?? 'shock'; return true; },
    state: () => ({ easy: M.easy, phase: M.phase, at: M.at, up: M.up, hung: M.hung, lift: +M.lift.toFixed(2), clock: +M.clock.toFixed(1), zaps: M.zaps, restarts: M.restarts, shocks: M.shocks, hits: M.hits, spawned: M.spawned, ring: ring.visible,
      kids: K.map(s => s.st && { st: s.st, x: +s.k.g.position.x.toFixed(2), z: +s.k.g.position.z.toFixed(2), d: +dist(s.k.g.position, PLUG).toFixed(2) }), lit: strings.map(g => g.visible && g.userData.bulbs[0].material.color.r > 1), shocking: M.shocking, ladder: ladder.visible }) };
  return { mission, cleanup, stage, marks, cues, shots, debug };
}
