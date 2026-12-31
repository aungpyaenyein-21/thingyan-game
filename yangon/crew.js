// yangon/crew.js — the four friends (T23a): they trail the hero between activities, gather in an arc round whoever the scene is
// about, and step out of sight while the hero is in a room. Scripted moves (cues, cutscenes) switch follow() off.
// members: persons ({ g, ch, anim }) · hero: the player · inRoom(): the hero is inside a shop / home · busy(): a scene or menu has the world
// Following (crew-trail): the hero leaves a trail of points; each friend walks it, a fixed distance back, so they only go where
// he went and never cut through a wall or a block (W.collide knows only boxes; the hero's own path is the safe one). A friend may cut
// a corner only when the straight line to a later trail point is clear. When the hero stops they spread into their SLOT round him,
// if the slot is clear from both of them; otherwise they wait on the trail.
// T36 (docs/plans/T36-moving.md) the same pace: a friend's loop is the hero's (walk / jog / run) and its ground speed is his, × (1 + .3 · how far it is behind its
// place, over 1.5 m), put on as anim.pace (chibi.js gaitOf: step rate and ground speed together, .75–1.3). Only when the pace has sat at a limit for .5 s does the
// loop go one gear up or down, and back to his with the same wait. Two abreast where there is room (PAIR), in single file where there is not (FILE).
// Through each other: nobody is pushed while anybody walks. Only two who both stand nearer than NEAR drift apart, slowly, onto free ground; the hero is never moved.
// Never on the spot: a friend that makes under 30 % of its way for .15 s stands, and tries again .6 s later. Put back on the trail only where nobody sees it.
// Where he hopped they hop: the trail may cross a solid that can be hopped (world.js { hop: true }: the blocks down the road) only where he went over it in the air.
// A friend whose way runs into it there plays the jump, and while that is in the air its collide is asked with `up`, like his; over the block it keeps its way.
const SLOT = { ngazwe: [-1.2, -1.7], maythu: [1.2, -1.8], phoekyaw: [-2.0, -2.9], chocho: [.5, -2.6] }; // (right, back) of the hero's heading, metres
const FILE = { chocho: 1.1, ngazwe: 1.8, maythu: 2.5, phoekyaw: 3.2 }; // single file: metres back along the trail, one behind the other
const PAIR = { chocho: [1.3, .45], ngazwe: [1.3, -.45], maythu: [2.3, .45], phoekyaw: [2.3, -.45] }; // two abreast: [metres back, metres to the side (SLOT's side)]; Cho Cho, the slowest, in the front pair
const QUEUE = { chocho: .8, ngazwe: 1.6, maythu: 2.4, phoekyaw: 3.2 }; // he stopped where the slots are not clear (a lane): they stand on the trail, this far behind him
const STEP = .25, KEEP = 40, NEAR = .45, DRIFT = .4, STILL = .3; // trail spacing · trail kept (m) · two who stand nearer than this drift apart, at this speed at most (m/s) · seconds still before they spread
const GEARS = ['walk', 'jog', 'run'], PACE = [.75, 1.3], SHIFT = .5; // T36: the loops a friend follows in · the pace factor's limits · seconds at a limit before the loop changes

export function createCrew(W, { members, hero, ground, inRoom = () => false, busy = () => false }) {
  const { THREE } = W;
  let seed = 36036; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; // T36: dice of its own for what is new here (never the town's W.rnd())
  const on = { follow: false, ambient: true }, st = new Map(members.map(m => [m, { s: 0, g: 0, stuck: 0, ambT: 2 + Math.random() * 5, k: 0, gear: 1, hg: 1, lim: 0, wait: 0, rest: 9, slow: 0, again: 0, home: false, drive: false, go: false, amb: false, jump: false, hop: null, over: false }])); // k: 0 single file … 1 abreast · gear, hg: its loop and the hero's (GEARS) · lim: seconds the pace has sat at a limit · wait: how much later than the others it stops · rest: seconds it has stood · slow, again: making no way, and the wait before the next try · home: it stands where it was going, until he moves · drive: the crew set its loop
  let hidden = false, head = 0, trail = [], still = 0, vTop = 0, wasBusy = false, taken = null, cut = false;
  const v = new THREE.Vector3(), w = new THREE.Vector3(), u = new THREE.Vector3(), last = new THREE.Vector3(), c01 = x => Math.min(1, Math.max(0, x));
  const hp = () => hero.g.position;
  const slotAt = (m, out, h = head) => { const s = SLOT[m.id] ?? [0, -2], c = Math.cos(h), sn = Math.sin(h); return out.set(hp().x + s[0] * c + s[1] * sn, 0, hp().z - s[0] * sn + s[1] * c); };
  const face = (m, x, z, k = 1) => { const a = Math.atan2(x - m.g.position.x, z - m.g.position.z); let d = a - m.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); m.g.rotation.y += d * k; };
  const free = (x, z) => { v.set(x, 0, z); W.collide(v); return Math.hypot(v.x - x, v.z - z) < .05; };
  const clear = (ax, az, bx, bz) => { const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / .3)); for (let i = 1; i <= n; i++) if (!free(ax + (bx - ax) * i / n, az + (bz - az) * i / n)) return false; return true; };
  // the trail: { x, z, s } oldest first, s = metres the hero had walked when he stood there
  const sHead = () => trail.length ? trail[trail.length - 1].s : 0;
  function at(s, out) { // the trail point at arc length s (clamped to the trail)
    if (!trail.length) return out.set(hp().x, 0, hp().z);
    if (s <= trail[0].s) return out.set(trail[0].x, 0, trail[0].z);
    for (let i = trail.length - 1; i > 0; i--) { const a = trail[i - 1], b = trail[i]; if (s >= a.s) { const t = (s - a.s) / Math.max(1e-6, b.s - a.s); return out.set(a.x + (b.x - a.x) * t, 0, a.z + (b.z - a.z) * t); } }
    return out.set(trail[0].x, 0, trail[0].z);
  }
  function side(s, out) { at(s - .3, out); const ax = out.x, az = out.z; at(s + .3, out); const dx = out.x - ax, dz = out.z - az, l = Math.hypot(dx, dz); return l > .05 ? out.set(dz / l, 0, -dx / l) : out.set(Math.cos(head), 0, -Math.sin(head)); } // the trail's side there, a unit vector: SLOT's "right" of the way he walked
  const lagOf = (m, k) => { const f = FILE[m.id] ?? 2, P = PAIR[m.id]; return P ? f + (P[0] - f) * k : f; };
  function place(m, k, out) { const g = Math.max(trail[0]?.s ?? 0, sHead() - lagOf(m, k)), P = PAIR[m.id]; at(g, out); if (P && k > 0) { side(g, u); out.x += u.x * P[1] * k; out.z += u.z * P[1] * k; } return g; } // its place in the line, k: 0 single file … 1 abreast; returns the arc
  function reset() { trail = [{ x: hp().x, z: hp().z, s: 0 }]; last.copy(hp()); hopped.clear(); for (const m of members) st.get(m).s = 0; }
  function record() {
    const p = hp(), t = trail[trail.length - 1];
    if (!t || Math.hypot(p.x - last.x, p.z - last.z) > 3) { reset(); cut = true; return; } // a teleport (a cut, a room door): start a new trail
    const d = Math.hypot(p.x - t.x, p.z - t.z), over = hero.anim.air ? W.hopAt(p.x, p.z) : null; if (over) hopped.set(over, t.s + d); if (d >= STEP) trail.push({ x: p.x, z: p.z, s: t.s + d });
    while (trail.length > 2 && trail[1].s < sHead() - KEEP) trail.shift();
  }
  function put(m, x, z, ry) { m.g.position.set(x, ground(x, z), z); W.collide(m.g.position); m.g.position.y = ground(m.g.position.x, m.g.position.z); if (ry !== undefined) m.g.rotation.y = ry; m.g.visible = true; }
  function goalOf(m, s, out, dt, stopped) { // where this friend should go now; also moves s on along the trail
    const p = m.g.position; let g;
    if (stopped) { slotAt(m, out); if (free(out.x, out.z) && clear(hp().x, hp().z, out.x, out.z) && clear(p.x, p.z, out.x, out.z)) return 'slot';
      const Q = QUEUE[m.id] ?? 2; g = Math.max(trail[0]?.s ?? 0, sHead() - Q); /* stopped where the slots are not clear (a lane): they close up on the trail, .8 m apart */
      for (const a0 of hopped.values()) if (a0 > g - .3 && a0 <= sHead()) { let q = a0; for (at(q, out); nearHop(out.x, out.z) && q < sHead(); ) at(q = Math.min(sHead(), q + .1), out); g = Math.max(g, q + Math.max(0, sHead() - .4 - q) * (1 - Q / 3.2)); } /* T36: he stopped just over a block he hopped: nobody waits on the far side of it or on it; they stand between it and him */
      at(g, out); }
    else { // T36: two abreast where the place beside the trail is free, and the way to it from the trail
      const g1 = place(m, 1, out), ox = out.x, oz = out.z, P = PAIR[m.id]; at(g1, u); let room = free(ox, oz) && clear(u.x, u.z, ox, oz);
      for (let q = g1 + .5; room && P && q < Math.min(sHead(), g1 + 1.6); q += .5) { at(q, out); side(q, u); room = free(out.x + u.x * P[1], out.z + u.z * P[1]); } /* and for the next metre and a half of the trail: it is back in single file before the way narrows */
      s.k = c01(s.k + (room ? 1 : -1.6) * dt * 2.5);
      g = place(m, s.k, out); if (s.k > 0 && !W.hopAt(out.x, out.z)) { const ox = out.x, oz = out.z; v.set(ox, 0, oz); W.collide(v); if (Math.hypot(v.x - ox, v.z - oz) > .5) at(g, out); else { const cx = v.x, cz = v.z; if (free(cx, cz)) { out.x = cx; out.z = cz; } else at(g, out); } } /* half way out beside a wall: as far as the wall lets it (between two walls: the trail itself) */
      if (nearHop(out.x, out.z)) for (let q = g + .1; q <= sHead(); q += .1) { at(q, out); if (!nearHop(out.x, out.z)) { g = q; break; } } } /* T36: its place is on a block he hopped just now: it goes on to where the trail leaves it, and waits there */
    s.g = g; if (s.s > g) s.s = g; // he came back towards them
    if (Math.hypot(out.x - p.x, out.z - p.z) < 4 && clear(p.x, p.z, out.x, out.z)) { s.s = g; return 'goal'; } // its place itself, straight
    for (let k = g; k > s.s; k -= .5) { at(k, out); if (Math.hypot(out.x - p.x, out.z - p.z) < 4 && clear(p.x, p.z, out.x, out.z)) { s.s = k; return k === g ? 'goal' : 'trail'; } } // the furthest clear point on the way: cut the corner
    at(s.s, out); if (Math.hypot(out.x - p.x, out.z - p.z) < .35) { s.s = Math.min(g, s.s + .5); at(s.s, out); } // else step along the trail itself
    return s.s >= g ? 'goal' : 'trail';
  }
  const seen = (p, pad = 0) => { v.set(p.x, (p.y || 0) + .7, p.z).project(W.cam); return Math.abs(v.x) < 1 + pad && Math.abs(v.y) < 1 + pad && v.z < 1; }; // in the camera's picture
  const rests = m => { const a = m.anim; return !m.paired && !m.playing && !a.one && !a.hold && st.get(m).rest > .3; }; /* (paired: carrying with the hero, pair.js · playing: at play, play.js) */
  function drift(dt) { // T36: standing only. Two friends who both stand nearer than NEAR drift apart, and one who stands on the standing hero steps off him; nobody who walks is ever pushed
    const all = members.filter(m => m.g.visible && rests(m)), max = DRIFT * dt, move = (m, dx, dz, by) => { const p = m.g.position, x = p.x + dx * by, z = p.z + dz * by; v.set(x, 0, z); W.collide(v); if (Math.abs(v.x - x) + Math.abs(v.z - z) > 1e-4) return; /* (not a hair into anything) */ p.x = x; p.z = z; p.y = ground(x, z); };
    const pair = (a, b) => { const pa = a.g.position, pb = b.g.position; let dx = pb.x - pa.x, dz = pb.z - pa.z, d = Math.hypot(dx, dz); if (d >= NEAR) return; if (d < 1e-3) { const q = rnd() * 6.283; dx = Math.sin(q); dz = Math.cos(q); d = 1; } dx /= d; dz /= d;
      if (b === hero) move(a, -dx, -dz, Math.min(max, NEAR - d)); else { const by = Math.min(max, (NEAR - d) / 2); move(a, -dx, -dz, by); move(b, dx, dz, by); } };
    for (let i = 0; i < all.length; i++) { for (let j = i + 1; j < all.length; j++) pair(all[i], all[j]); if (still > .3) pair(all[i], hero); }
  }
  const nearHop = (x, z) => W.hopAt(x, z) || W.hopAt(x + .12, z) || W.hopAt(x - .12, z) || W.hopAt(x, z + .12) || W.hopAt(x, z - .12);
  const blocked = [], hopped = new Map(); // (for the checks: where a friend made no way) · T36: the hoppable solids he went over in the air → the trail's arc there
  const nat = (a, i) => a.speedOf(GEARS[i]) / (a.pace ?? 1); // the loop's own ground speed for this body (pace 1)
  function gearFor(a, s, sp, err, hg, dt) { // T36: the loop and the pace for the ground speed it makes now: the hero's loop, one gear off only after .5 s at a limit
    if (hg >= 0 && hg !== s.hg) { s.hg = s.gear = hg; s.lim = 0; } // he changes, they change
    const r = sp / nat(a, s.gear), up = r >= PACE[1] - .005 && err > 1.5 && s.gear < 2, down = r < PACE[0] && s.gear > 0; /* a gear up: at the limit and more than 1.5 m behind its place */
    if (up || down) { if ((s.lim += dt) > SHIFT) { s.gear += up ? 1 : -1; s.lim = 0; } }
    else if (s.gear !== s.hg) { const q = sp / nat(a, s.hg); if (err < .5 && q > PACE[0] && q < PACE[1]) { if ((s.lim += dt) > SHIFT) { s.gear = s.hg; s.lim = 0; } } else s.lim = 0; } // back to his loop within .5 m of its place, with the same wait
    else s.lim = 0;
    if (a.loop !== GEARS[s.gear] && !a.one) a.setLoop(GEARS[s.gear]); /* (not in the middle of its hop: setLoop ends a one-shot) */ a.pace = Math.min(PACE[1], Math.max(PACE[0], sp / nat(a, s.gear)));
  }
  W.tick(dt => {
    if (!on.follow) return;
    if (inRoom()) { if (!hidden) { hidden = true; for (const m of members) { m.g.visible = false; m.anim.pace = 1; } } return; }
    if (hidden) { hidden = false; snap(); }
    if (busy()) { if (!wasBusy) for (const m of members) { const s = st.get(m), a = m.anim; a.pace = 1; if (s.drive && GEARS.includes(a.loop) && !a.one && !m.paired) a.setLoop('idle'); s.drive = false; } wasBusy = true; return; } /* (a talk, a menu: nobody is left running on the spot) */
    wasBusy = false;
    const moved = Math.hypot(hp().x - last.x, hp().z - last.z), hv = moved > 1 ? 0 : moved / Math.max(dt, 1e-4), hg = GEARS.indexOf(hero.anim.loop);
    record(); last.copy(hp());
    if (moved > .3 * dt) { if (still > 0) for (const m of members) { const s = st.get(m); s.wait = rnd() * .15; s.home = false; } still = 0; head = hero.g.rotation.y; } else still += dt; // slots follow where the hero is heading, not where he glances · (wait: they stop a little apart in time)
    if (cut) { cut = false; for (const m of members) st.get(m).cut = true; } /* T36: he was cut to another place (below: a friend far off, or with something between it and him, is put round him at once) */
    vTop = Math.max(hv, vTop - dt * 8); const vRef = still > 0 ? vTop : hv; // his ground speed; for a moment after he stops they still close up at the speed he had
    for (const m of members) {
      const s = st.get(m), a = m.anim; if (!m.g.visible) m.g.visible = true;
      if (a.one && s.amb && still === 0 && !a.hold && !m.paired) a.setLoop(a.loop); /* T36: its own idle splash or hop is dropped the moment he moves (setLoop ends a one-shot): they start with him */ if (!a.one) s.amb = false;
      if (!a.one) s.jump = s.over = false; const hopping = s.jump && a.one === 'jump'; /* its hop over a block is the crew's own */
      if ((a.one && !hopping) || a.hold || m.paired || m.playing) { a.pace = 1; s.drive = false; s.rest = 0; s.hop = null; if (m.playing) s.home = false; continue; } /* (playing: gone to play by itself, play.js; when that lets go of it, it comes back to its slot at a jog) */ // (the pace is the crew's only while the crew drives the friend)
      const p = m.g.position, far = Math.hypot(p.x - hp().x, p.z - hp().z); s.rest += dt;
      if (s.cut) { s.cut = false; if (far > 16 || !clear(p.x, p.z, hp().x, hp().z)) { home(m); s.s = sHead(); continue; } } /* after a cut (as soon as it is the crew's again): round him at once, as after a reload. Main put it on the trail after 3 s of making no way, in view; now nothing but a cut moves a friend in view */
      if (far > 16 || (s.stuck > 3 && !seen(p, .08))) { // lost (more than 16 m off: he was cut away, or it fell behind), or stuck where nobody sees it: back on the trail behind him, at the first place the picture does not show
        let k = sHead() - lagOf(m, s.k); for (; k > trail[0].s; k -= 1) { at(k, w); if (!seen(w, .08)) break; }
        at(Math.max(trail[0].s, k), w); if (!seen(w, .08)) { put(m, w.x, w.z); s.s = Math.max(trail[0].s, k); s.stuck = s.slow = s.again = 0; a.pace = 1; continue; }
        if (far > 16) { home(m); s.s = sHead(); continue; } } /* nothing of the trail is out of the picture (a cut: the trail begins where he stands): round him at once, as after a reload. One that is only stuck is never moved in view: it keeps trying */
      if (s.hop) { const sp = a.air ? Math.max(s.hop.v, 2.2) : 3; p.x += s.hop.x * sp * dt; p.z += s.hop.z * sp * dt; W.collide(p, true); p.y = ground(p.x, p.z); s.rest = 0; // over the block: straight on, as he does (world.js)
        if (!W.hopAt(p.x, p.z)) { s.hop = null; s.over = true; /* one hop, one block: what is left of its time in the air takes it over nothing more */ for (let q = s.s; q <= sHead(); q += .1) { at(q, w); if (!nearHop(w.x, w.z) && clear(p.x, p.z, w.x, w.z)) { s.s = q; break; } } } /* over: on along the trail from this side of it (never back to a point it has skipped) */
        else if (!a.air && (s.hop.t += dt) > .6) { s.hop = null; W.collide(p); } continue; }
      const stand = () => { if (a.loop !== 'idle' && !['munch', 'listen'].includes(a.loop) && !hopping) a.setLoop('idle'); /* (its hop is played to the end) */ a.pace = 1; s.lim = 0; s.drive = false; };
      if (s.again > 0) { s.again -= dt; s.stuck += dt; stand(); continue; } // it made no way: it stands for a moment, then tries again
      const stopped = still > STILL + s.wait;
      if (s.home && stopped) { stand(); face(m, (m.look ?? hp()).x, (m.look ?? hp()).z, Math.min(1, dt * 5)); s.stuck = 0; /* (look: play.js has it watch the two who play) */ // where it was going: it stays there until he moves
        if (on.ambient && still > .7 && (s.ambT -= dt) < 0) { s.ambT = 5 + Math.random() * 6; const o = members.filter(x => x !== m && x.g.visible)[(Math.random() * 3) | 0]; if (o) { face(m, o.g.position.x, o.g.position.z); a.play(Math.random() < .75 ? 'splash' : 'jump'); s.amb = true; } }
        continue; }
      const kind = goalOf(m, s, w, dt, stopped); if (!W.hopAt(w.x, w.z)) { v.set(w.x, 0, w.z); W.collide(v); w.x = v.x; w.z = v.z; } /* (a scene may have stood him nearer to a wall than anybody can walk: then as near as the wall lets it) */
      const d = Math.hypot(w.x - p.x, w.z - p.z);
      if (kind === 'trail' || d > .05 || (!stopped && vRef > .2)) {
        const err = d + (kind === 'trail' ? Math.max(0, s.g - s.s) : 0), base = stopped ? nat(a, 1) : vRef; /* to its slot at a jog */
        if (stopped && s.hg !== 1) { s.hg = s.gear = 1; s.lim = 0; }
        let sp = Math.min(d / Math.max(dt, 1e-4), base * (1 + .3 * Math.min(1, err / 1.5)) * (far > 8 ? 1.3 : 1), nat(a, s.gear) * PACE[1]); const slowest = nat(a, 0) * PACE[0]; /* (no faster than its loop's steps can go: the gear changes first) */
        if (sp < slowest) { if (d < .03 || (!s.go && d < .3)) { s.go = false; stand(); continue; } sp = Math.min(d / Math.max(dt, 1e-4), slowest); } else s.go = true; /* slower than the slowest walk (he creeps, sneaks): a few steps, then it waits until it is .3 m behind: never a running loop that makes no way */
        const step = Math.min(d, sp * dt), px = p.x, pz = p.z;
        if (!a.one && d > .05 && !W.hopAt(p.x, p.z)) { const lead = sp * .15 + .08, S = W.hopAt(p.x + (w.x - p.x) / d * lead, p.z + (w.z - p.z) / d * lead); if (S && (hopped.get(S) ?? -99) > s.s - 1.5) { a.play('jump'); s.jump = true; } } /* its way runs into a block he hopped: it hops (the push-off takes .14 s: it starts that far before) */
        const up = s.jump && a.air && !s.over; if (d > 1e-4) { p.x += (w.x - p.x) / d * step; p.z += (w.z - p.z) / d * step; W.collide(p, up); p.y = ground(p.x, p.z); if (up && W.hopAt(p.x, p.z)) { s.hop = { x: (w.x - p.x) / d, z: (w.z - p.z) / d, v: sp, t: 0 }; if (Math.hypot(s.hop.x, s.hop.z) < .5) s.hop = { x: (p.x - px) / (Math.hypot(p.x - px, p.z - pz) || 1), z: (p.z - pz) / (Math.hypot(p.x - px, p.z - pz) || 1), v: sp, t: 0 }; } }
        const made = Math.hypot(p.x - px, p.z - pz); if (made > .2 * dt) s.rest = 0;
        if (step > .3 * dt && made < step * .3 && a.one !== 'jump') { s.stuck += dt; s.slowN = (s.slowN ?? 0) + 1; if ((s.slow += dt) > .15 && s.slowN >= 3) { s.slow = s.slowN = 0; if (s.k > 0 && !stopped) { s.k = 0; continue; } /* beside the trail and against something: first back onto the trail, where he went */ if (stopped) { s.home = true; stand(); continue; } /* he stands and something is between it and its place: it stays where it is until he moves */ s.again = .6; /* (three frames at least: one long frame against a corner is not standing still) */ stand(); blocked.push([m.id, +p.x.toFixed(2), +p.z.toFixed(2), +w.x.toFixed(2), +w.z.toFixed(2), kind, +s.k.toFixed(2)]); if (blocked.length > 40) blocked.shift(); continue; } } else { s.slow = s.slowN = 0; if (made > step * .6) s.stuck = 0; } // under 30 % of its way for .15 s: it stands, never runs on the spot
        gearFor(a, s, step / Math.max(dt, 1e-4), err, stopped ? -1 : hg, dt); s.drive = true;
        if (d > .3) face(m, w.x, w.z, Math.min(1, dt * 10)); else if (!stopped) { side(s.g, u); face(m, p.x - u.z, p.z + u.x, Math.min(1, dt * 8)); } /* in its place: it looks the way the trail goes */
      } else { stand(); if (stopped) s.home = true; face(m, hp().x, hp().z, Math.min(1, dt * 5)); s.stuck = 0; }
    }
    drift(dt);
  });
  function snap() { // put them round the hero at once (a reload, out of a room): their slot, turned until it is clear of walls (the home's door faces the street: behind him is the house)
    head = hero.g.rotation.y; reset(); still = STILL + 1;
    for (const m of members) home(m);
  }
  function home(m) { // one friend in its slot round him, now
    let ok = false; m.anim.pace = 1;
    for (const turn of [0, Math.PI, Math.PI / 2, -Math.PI / 2]) { slotAt(m, w, head + turn); if (free(w.x, w.z) && clear(hp().x, hp().z, w.x, w.z)) { ok = true; break; } }
    if (!ok) { const lone = (x, z) => members.every(o => o === m || !o.g.visible || Math.hypot(o.g.position.x - x, o.g.position.z - z) > .5), k0 = members.indexOf(m); /* T36: no slot is clear (a small yard): any free spot near him that nobody else stands on, so that the five are not on one spot (nothing pushes them apart at once any more) */
      for (const r of [.8, 1.2, 1.7]) { for (let i = 0; i < 8 && !ok; i++) { const q = head + Math.PI + (k0 * 2 + i * 3) * Math.PI / 4, x = hp().x + Math.sin(q) * r, z = hp().z + Math.cos(q) * r; if (free(x, z) && clear(hp().x, hp().z, x, z) && lone(x, z)) { w.set(x, 0, z); ok = true; } } if (ok) break; } }
    if (!ok) w.set(hp().x, 0, hp().z);
    put(m, w.x, w.z); m.anim.setLoop('idle'); face(m, hp().x, hp().z); Object.assign(st.get(m), { home: true, rest: 9, slow: 0, again: 0, stuck: 0, hop: null, cut: false });
  }
  return {
    follow(f) { if (!f) taken?.(); if (f && !on.follow) { reset(); still = STILL + 1; } on.follow = f; for (const m of members) m.anim.pace = 1; /* T36: whoever moves them next finds their own pace */ if (f) { for (const m of members) if (m.g.visible && m.anim.loop === 'huddle') m.anim.setLoop('idle'); } },
    get following() { return on.follow; }, ambient(b) { on.ambient = b; }, get ambientOn() { return on.ambient; }, snap,
    onTake(f) { taken = f; }, /* T36: play.js is told the moment a scene takes the crew (follow(false), ring, put): whoever is at play is let go before he is placed */
    idle(m, one) { m.anim.play(one); st.get(m).amb = true; }, /* a one-shot of its own while it stands (a cheer for the two who play): dropped when he moves */
    // an arc of the four round `centre` (x, z), on the side the hero is on, facing it: the hero keeps his own place
    ring(centre, { r = 2.3, spread = 62 } = {}) { taken?.();
      const base = Math.atan2(hp().x - centre.x, hp().z - centre.z), n = members.length;
      members.forEach((m, i) => { const a = base + (i - (n - 1) / 2) * (spread * 2 / (n - 1)) * Math.PI / 180; put(m, centre.x + Math.sin(a) * r, centre.z + Math.cos(a) * r); m.anim.setLoop('idle'); face(m, centre.x, centre.z); });
    },
    put(m, x, z, ry) { taken?.(m); put(m, x, z, ry); },
    debug: { st, blocked, get trail() { return trail; }, get still() { return still; }, placeOf(m, out = new THREE.Vector3()) { place(m, st.get(m).k, out); return out; }, slotOf: (m, out = new THREE.Vector3()) => slotAt(m, out), lagOf: m => lagOf(m, st.get(m).k) }, // (what docs/moving/check.cjs reads)
  };
}
