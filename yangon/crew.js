// yangon/crew.js — the four friends (T23a): they trail the hero between activities, gather in an arc round whoever the scene is
// about, and step out of sight while the hero is in a room. Scripted moves (cues, cutscenes) switch follow() off.
// members: persons ({ g, ch, anim }) · hero: the player · inRoom(): the hero is inside a shop / home · busy(): a scene or menu has the world
// Following (crew-trail): the hero leaves a trail of points; each friend walks it, a fixed distance back (LAG), so they only go where
// he went and never cut through a wall or a block (W.collide knows only boxes; the hero's own path is the safe one). A friend may cut
// a corner only when the straight line to a later trail point is clear. They keep GAP apart (from each other and the hero). When the
// hero stops they spread into their SLOT round him, if the slot is clear from both of them; otherwise they wait on the trail.
const SLOT = { ngazwe: [-1.2, -1.7], maythu: [1.2, -1.8], phoekyaw: [-2.0, -2.9], chocho: [.5, -2.6] }; // (right, back) of the hero's heading, metres
const LAG = { ngazwe: 1.4, maythu: 2.3, chocho: 3.2, phoekyaw: 4.1 }; // metres back along the trail, one behind the other
const STEP = .25, KEEP = 40, GAP = .62, STILL = .7; // trail spacing · trail kept (m) · personal space · seconds still before they spread

export function createCrew(W, { members, hero, ground, inRoom = () => false, busy = () => false }) {
  const { THREE } = W;
  const on = { follow: false, ambient: true }, st = new Map(members.map(m => [m, { s: 0, stuck: 0, ambT: 2 + Math.random() * 5 }]));
  let hidden = false, head = 0, trail = [], still = 0, back = 0; // back (T34): this much farther behind him, all four (somebody small walks at his heel: m2.js)
  const v = new THREE.Vector3(), w = new THREE.Vector3(), last = new THREE.Vector3();
  const hp = () => hero.g.position;
  const slotAt = (m, out, h = head) => { const s = SLOT[m.id] ?? [0, -2], c = Math.cos(h), sn = Math.sin(h), b = s[1] - back; return out.set(hp().x + s[0] * c + b * sn, 0, hp().z - s[0] * sn + b * c); };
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
  function reset() { trail = [{ x: hp().x, z: hp().z, s: 0 }]; last.copy(hp()); for (const m of members) st.get(m).s = 0; }
  function record() {
    const p = hp(), t = trail[trail.length - 1];
    if (!t || Math.hypot(p.x - last.x, p.z - last.z) > 3) { reset(); return; } // a teleport (a cut, a room door): start a new trail
    const d = Math.hypot(p.x - t.x, p.z - t.z); if (d >= STEP) trail.push({ x: p.x, z: p.z, s: t.s + d });
    while (trail.length > 2 && trail[1].s < sHead() - KEEP) trail.shift();
  }
  function put(m, x, z, ry) { m.g.position.set(x, ground(x, z), z); W.collide(m.g.position); m.g.position.y = ground(m.g.position.x, m.g.position.z); if (ry !== undefined) m.g.rotation.y = ry; m.g.visible = true; }
  function goalOf(m, s, out) { // where this friend should go now; also moves s on along the trail
    const p = m.g.position, g = Math.max(trail[0]?.s ?? 0, sHead() - back - (LAG[m.id] ?? 2) * (still > STILL ? .7 : 1)); /* stopped where the slots are not clear (a lane): they close up on the trail */
    if (still > STILL) { slotAt(m, out); if (free(out.x, out.z) && clear(hp().x, hp().z, out.x, out.z) && clear(p.x, p.z, out.x, out.z)) return 'slot'; }
    if (s.s > g) s.s = g; // he came back towards them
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
  W.tick(dt => {
    if (!on.follow) return;
    if (inRoom()) { if (!hidden) { hidden = true; for (const m of members) m.g.visible = false; } return; }
    if (hidden) { hidden = false; snap(); }
    if (busy()) return;
    const moved = Math.hypot(hp().x - last.x, hp().z - last.z);
    record(); last.copy(hp());
    if (moved > .3 * dt) { still = 0; head = hero.g.rotation.y; } else still += dt; // slots follow where the hero is heading, not where he glances
    for (const m of members) {
      const s = st.get(m), a = m.anim; if (!m.g.visible) m.g.visible = true;
      if (a.one || a.hold || m.paired) continue;
      const kind = goalOf(m, s, w), p = m.g.position, d = Math.hypot(w.x - p.x, w.z - p.z), behind = sHead() - back - (LAG[m.id] ?? 2) - s.s;
      if (Math.hypot(p.x - hp().x, p.z - hp().z) > 16 || s.stuck > 3) { at(Math.max(trail[0].s, sHead() - back - (LAG[m.id] ?? 2)), w); put(m, w.x, w.z); s.s = sHead() - back - (LAG[m.id] ?? 2); s.stuck = 0; continue; } // lost: back on the trail behind him
      if (d > .35) {
        const want = d > 3 || behind > 2.5 ? 'run' : 'walk'; if (a.loop !== want) a.setLoop(want);
        const far = Math.hypot(p.x - hp().x, p.z - hp().z), hurry = 1 + .35 * Math.min(1, Math.max(0, (far - 8) / 4)); /* T27 R: the small ones run slower than he does; on a long street they would drop back until they were lost */
        const sp = Math.min(d / dt, Math.max(.2, a.speed || 1.2) * hurry), px = p.x, pz = p.z;
        p.x += (w.x - p.x) / d * sp * dt; p.z += (w.z - p.z) / d * sp * dt; W.collide(p); p.y = ground(p.x, p.z);
        s.stuck = Math.hypot(p.x - px, p.z - pz) < sp * dt * .2 ? s.stuck + dt : 0;
        face(m, w.x, w.z, Math.min(1, dt * 10));
      } else if (kind === 'trail') { s.s = Math.min(sHead(), s.s + .5); s.stuck = 0; } // on a trail point: on to the next
      else {
        if (a.loop !== 'idle' && !['munch', 'listen'].includes(a.loop)) a.setLoop('idle');
        face(m, hp().x, hp().z, Math.min(1, dt * 5)); s.stuck = 0;
        if (on.ambient && still > STILL && (s.ambT -= dt) < 0) { s.ambT = 5 + Math.random() * 6; const o = members.filter(x => x !== m && x.g.visible)[(Math.random() * 3) | 0]; if (o) { face(m, o.g.position.x, o.g.position.z); a.play(Math.random() < .75 ? 'splash' : 'jump'); } }
      }
    }
    apart();
  });
  function snap() { // put them round the hero at once (a reload, out of a room): their slot, turned until it is clear of walls (the home's door faces the street: behind him is the house)
    head = hero.g.rotation.y; reset(); still = STILL + 1;
    for (const m of members) {
      let ok = false;
      for (const turn of [0, Math.PI, Math.PI / 2, -Math.PI / 2]) { slotAt(m, w, head + turn); if (free(w.x, w.z) && clear(hp().x, hp().z, w.x, w.z)) { ok = true; break; } }
      if (!ok) w.set(hp().x, 0, hp().z);
      put(m, w.x, w.z); m.anim.setLoop('idle'); face(m, hp().x, hp().z);
    }
    apart();
  }
  return {
    follow(f) { if (f && !on.follow) { reset(); still = STILL + 1; } on.follow = f; if (f) { for (const m of members) if (m.g.visible && m.anim.loop === 'huddle') m.anim.setLoop('idle'); } },
    get following() { return on.follow; }, ambient(b) { on.ambient = b; }, back(n) { back = n; }, snap,
    // an arc of the four round `centre` (x, z), on the side the hero is on, facing it: the hero keeps his own place
    ring(centre, { r = 2.3, spread = 62 } = {}) {
      const base = Math.atan2(hp().x - centre.x, hp().z - centre.z), n = members.length;
      members.forEach((m, i) => { const a = base + (i - (n - 1) / 2) * (spread * 2 / (n - 1)) * Math.PI / 180; put(m, centre.x + Math.sin(a) * r, centre.z + Math.cos(a) * r); m.anim.setLoop('idle'); face(m, centre.x, centre.z); });
    },
    put,
  };
}
