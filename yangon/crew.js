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
const SLOT = { ngazwe: [-1.2, -1.7], maythu: [1.2, -1.8], phoekyaw: [-2.0, -2.9], chocho: [.5, -2.6] }; // (right, back) of the hero's heading, metres
const FILE = { chocho: 1.1, ngazwe: 1.8, maythu: 2.5, phoekyaw: 3.2 }; // single file: metres back along the trail, one behind the other
const PAIR = { chocho: [1.3, .45], ngazwe: [1.3, -.45], maythu: [2.3, .45], phoekyaw: [2.3, -.45] }; // two abreast: [metres back, metres to the side (SLOT's side)]; Cho Cho, the slowest, in the front pair
const STEP = .25, KEEP = 40, GAP = .62, STILL = .3; // trail spacing · trail kept (m) · personal space · seconds still before they spread
const GEARS = ['walk', 'jog', 'run'], PACE = [.75, 1.3], SHIFT = .5; // T36: the loops a friend follows in · the pace factor's limits · seconds at a limit before the loop changes

export function createCrew(W, { members, hero, ground, inRoom = () => false, busy = () => false }) {
  const { THREE } = W;
  let seed = 36036; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; // T36: dice of its own for what is new here (never the town's W.rnd())
  const on = { follow: false, ambient: true }, st = new Map(members.map(m => [m, { s: 0, g: 0, stuck: 0, ambT: 2 + Math.random() * 5, k: 0, gear: 1, hg: 1, lim: 0, wait: 0 }])); // k: 0 single file … 1 abreast · gear, hg: its loop and the hero's (GEARS) · lim: seconds the pace has sat at a limit · wait: how much later than the others it stops
  let hidden = false, head = 0, trail = [], still = 0, vTop = 0;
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
  function reset() { trail = [{ x: hp().x, z: hp().z, s: 0 }]; last.copy(hp()); for (const m of members) st.get(m).s = 0; }
  function record() {
    const p = hp(), t = trail[trail.length - 1];
    if (!t || Math.hypot(p.x - last.x, p.z - last.z) > 3) { reset(); return; } // a teleport (a cut, a room door): start a new trail
    const d = Math.hypot(p.x - t.x, p.z - t.z); if (d >= STEP) trail.push({ x: p.x, z: p.z, s: t.s + d });
    while (trail.length > 2 && trail[1].s < sHead() - KEEP) trail.shift();
  }
  function put(m, x, z, ry) { m.g.position.set(x, ground(x, z), z); W.collide(m.g.position); m.g.position.y = ground(m.g.position.x, m.g.position.z); if (ry !== undefined) m.g.rotation.y = ry; m.g.visible = true; }
  function goalOf(m, s, out, dt, stopped) { // where this friend should go now; also moves s on along the trail
    const p = m.g.position; let g;
    if (stopped) { slotAt(m, out); if (free(out.x, out.z) && clear(hp().x, hp().z, out.x, out.z) && clear(p.x, p.z, out.x, out.z)) return 'slot';
      g = Math.max(trail[0]?.s ?? 0, sHead() - (FILE[m.id] ?? 2) * .7); at(g, out); } /* stopped where the slots are not clear (a lane): they close up on the trail */
    else { // T36: two abreast where the place beside the trail is free, and the way to it from the trail
      const g1 = place(m, 1, out), ox = out.x, oz = out.z; at(g1, u); const room = free(ox, oz) && clear(u.x, u.z, ox, oz); s.k = c01(s.k + (room ? 1 : -1) * dt * 2.5);
      g = place(m, s.k, out); if (s.k > 0) { const ox = out.x, oz = out.z; v.set(ox, 0, oz); W.collide(v); if (Math.hypot(v.x - ox, v.z - oz) > .5) at(g, out); else { out.x = v.x; out.z = v.z; } } } /* half way out beside a wall: as far as the wall lets it */
    s.g = g; if (s.s > g) s.s = g; // he came back towards them
    if (Math.hypot(out.x - p.x, out.z - p.z) < 4 && clear(p.x, p.z, out.x, out.z)) { s.s = g; return 'goal'; } // its place itself, straight
    for (let k = g; k > s.s; k -= .5) { at(k, out); if (Math.hypot(out.x - p.x, out.z - p.z) < 4 && clear(p.x, p.z, out.x, out.z)) { s.s = k; return k === g ? 'goal' : 'trail'; } } // the furthest clear point on the way: cut the corner
    at(s.s, out); if (Math.hypot(out.x - p.x, out.z - p.z) < .35) { s.s = Math.min(g, s.s + .5); at(s.s, out); } // else step along the trail itself
    return s.s >= g ? 'goal' : 'trail';
  }
  function apart() { // personal space: friends push each other (and step away from the hero), never into a wall
    const all = [...members.filter(m => m.g.visible), hero];
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], b = all[j], pa = a.g.position, pb = b.g.position; let dx = pb.x - pa.x, dz = pb.z - pa.z, d = Math.hypot(dx, dz);
      if (d >= GAP) continue; if (d < 1e-3) { dx = Math.random() - .5; dz = Math.random() - .5; d = Math.hypot(dx, dz); }
      const push = (GAP - d) / d, fix = m => m === hero || m.paired, ka = fix(b) ? 1 : fix(a) ? 0 : .5, kb = 1 - ka; /* (paired: carrying with the hero, pair.js) */
      if (!fix(a) && !a.anim.one && !a.anim.hold) { pa.x -= dx * push * ka; pa.z -= dz * push * ka; W.collide(pa); pa.y = ground(pa.x, pa.z); }
      if (!fix(b) && !b.anim.one && !b.anim.hold) { pb.x += dx * push * kb; pb.z += dz * push * kb; W.collide(pb); pb.y = ground(pb.x, pb.z); }
    }
  }
  const nat = (a, i) => a.speedOf(GEARS[i]) / (a.pace ?? 1); // the loop's own ground speed for this body (pace 1)
  function gearFor(a, s, sp, hg, dt) { // T36: the loop and the pace for the ground speed it makes now: the hero's loop, one gear off only after .5 s at a limit
    if (hg >= 0 && hg !== s.hg) { s.hg = s.gear = hg; s.lim = 0; } // he changes, they change
    const r = sp / nat(a, s.gear), up = r > PACE[1] && s.gear < 2, down = r < PACE[0] && s.gear > 0;
    if (up || down) { if ((s.lim += dt) > SHIFT) { s.gear += up ? 1 : -1; s.lim = 0; } }
    else if (s.gear !== s.hg) { const q = sp / nat(a, s.hg); if (q > PACE[0] && q < PACE[1]) { if ((s.lim += dt) > SHIFT) { s.gear = s.hg; s.lim = 0; } } else s.lim = 0; } // back to his loop with the same wait
    else s.lim = 0;
    if (a.loop !== GEARS[s.gear]) a.setLoop(GEARS[s.gear]); a.pace = Math.min(PACE[1], Math.max(PACE[0], sp / nat(a, s.gear)));
  }
  W.tick(dt => {
    if (!on.follow) return;
    if (inRoom()) { if (!hidden) { hidden = true; for (const m of members) { m.g.visible = false; m.anim.pace = 1; } } return; }
    if (hidden) { hidden = false; snap(); }
    if (busy()) { for (const m of members) m.anim.pace = 1; return; }
    const moved = Math.hypot(hp().x - last.x, hp().z - last.z), hv = moved > 1 ? 0 : moved / Math.max(dt, 1e-4), hg = GEARS.indexOf(hero.anim.loop);
    record(); last.copy(hp());
    if (moved > .3 * dt) { if (still > 0) for (const m of members) st.get(m).wait = rnd() * .15; still = 0; head = hero.g.rotation.y; } else still += dt; // slots follow where the hero is heading, not where he glances · (wait: they stop a little apart in time)
    vTop = Math.max(hv, vTop - dt * 8); const vRef = still > 0 ? vTop : hv; // his ground speed; for a moment after he stops they still close up at the speed he had
    for (const m of members) {
      const s = st.get(m), a = m.anim; if (!m.g.visible) m.g.visible = true;
      if (a.one || a.hold || m.paired) { a.pace = 1; continue; } // (the pace is the crew's only while the crew drives the friend)
      const stopped = still > STILL + s.wait, kind = goalOf(m, s, w, dt, stopped), p = m.g.position, d = Math.hypot(w.x - p.x, w.z - p.z), lag = lagOf(m, s.k);
      if (Math.hypot(p.x - hp().x, p.z - hp().z) > 16 || s.stuck > 3) { at(Math.max(trail[0].s, sHead() - lag), w); put(m, w.x, w.z); s.s = sHead() - lag; s.stuck = 0; a.pace = 1; continue; } // lost: back on the trail behind him
      if (kind === 'trail' || d > .05 || (!stopped && vRef > .2)) {
        const err = d + (kind === 'trail' ? Math.max(0, s.g - s.s) : 0), base = stopped ? nat(a, 1) : vRef; /* to its slot at a jog */
        const sp = Math.min(base * (1 + .3 * Math.min(1, err / 1.5)), nat(a, 2) * PACE[1]), step = Math.min(d, sp * dt), px = p.x, pz = p.z;
        if (d > 1e-4) { p.x += (w.x - p.x) / d * step; p.z += (w.z - p.z) / d * step; W.collide(p); p.y = ground(p.x, p.z); }
        s.stuck = sp > .3 && Math.hypot(p.x - px, p.z - pz) < sp * dt * .2 && d > .3 ? s.stuck + dt : 0;
        gearFor(a, s, step / Math.max(dt, 1e-4), stopped ? 1 : hg, dt);
        if (d > .3) face(m, w.x, w.z, Math.min(1, dt * 10)); else if (!stopped) { side(s.g, u); face(m, p.x - u.z, p.z + u.x, Math.min(1, dt * 8)); } /* in its place: it looks the way the trail goes */
      } else {
        if (a.loop !== 'idle' && !['munch', 'listen'].includes(a.loop)) a.setLoop('idle'); a.pace = 1; s.lim = 0;
        face(m, hp().x, hp().z, Math.min(1, dt * 5)); s.stuck = 0;
        if (on.ambient && still > .7 && (s.ambT -= dt) < 0) { s.ambT = 5 + Math.random() * 6; const o = members.filter(x => x !== m && x.g.visible)[(Math.random() * 3) | 0]; if (o) { face(m, o.g.position.x, o.g.position.z); a.play(Math.random() < .75 ? 'splash' : 'jump'); } }
      }
    }
    apart();
  });
  function snap() { // put them round the hero at once (a reload, out of a room): their slot, turned until it is clear of walls (the home's door faces the street: behind him is the house)
    head = hero.g.rotation.y; reset(); still = STILL + 1;
    for (const m of members) {
      let ok = false; m.anim.pace = 1;
      for (const turn of [0, Math.PI, Math.PI / 2, -Math.PI / 2]) { slotAt(m, w, head + turn); if (free(w.x, w.z) && clear(hp().x, hp().z, w.x, w.z)) { ok = true; break; } }
      if (!ok) w.set(hp().x, 0, hp().z);
      put(m, w.x, w.z); m.anim.setLoop('idle'); face(m, hp().x, hp().z);
    }
    apart();
  }
  return {
    follow(f) { if (f && !on.follow) { reset(); still = STILL + 1; } on.follow = f; for (const m of members) m.anim.pace = 1; /* T36: whoever moves them next finds their own pace */ if (f) { for (const m of members) if (m.g.visible && m.anim.loop === 'huddle') m.anim.setLoop('idle'); } },
    get following() { return on.follow; }, ambient(b) { on.ambient = b; }, snap,
    // an arc of the four round `centre` (x, z), on the side the hero is on, facing it: the hero keeps his own place
    ring(centre, { r = 2.3, spread = 62 } = {}) {
      const base = Math.atan2(hp().x - centre.x, hp().z - centre.z), n = members.length;
      members.forEach((m, i) => { const a = base + (i - (n - 1) / 2) * (spread * 2 / (n - 1)) * Math.PI / 180; put(m, centre.x + Math.sin(a) * r, centre.z + Math.cos(a) * r); m.anim.setLoop('idle'); face(m, centre.x, centre.z); });
    },
    put,
    debug: { st, get trail() { return trail; }, get still() { return still; }, placeOf(m, out = new THREE.Vector3()) { place(m, st.get(m).k, out); return out; }, slotOf: (m, out = new THREE.Vector3()) => slotAt(m, out), lagOf: m => lagOf(m, st.get(m).k) }, // (what docs/moving/check.cjs reads)
  };
}
