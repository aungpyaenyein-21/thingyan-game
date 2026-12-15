// yangon/crew.js — the four friends (T23a): they trail the hero loosely between activities, gather in an arc round whoever the
// scene is about, and step out of sight while the hero is in a room. Scripted moves (cues, cutscenes) switch follow() off.
// members: persons ({ g, ch, anim }) · hero: the player · inRoom(): the hero is inside a shop / home · busy(): a scene or menu has the world
const SLOT = { ngazwe: [-1.2, -1.7], maythu: [1.2, -1.8], phoekyaw: [-2.0, -2.9], chocho: [.5, -2.6] }; // (right, back) of the hero's heading, metres

export function createCrew(W, { members, hero, ground, inRoom = () => false, busy = () => false }) {
  const { THREE } = W;
  const on = { follow: false, ambient: true }, st = new Map(members.map(m => [m, { stuck: 0, ambT: 2 + Math.random() * 5 }]));
  let hidden = false, head = 0;
  const v = new THREE.Vector3(), w = new THREE.Vector3(), slotAt = (m, out) => { const s = SLOT[m.id] ?? [0, -2], c = Math.cos(head), sn = Math.sin(head); return out.set(hero.g.position.x + s[0] * c + s[1] * sn, 0, hero.g.position.z - s[0] * sn + s[1] * c); };
  const face = (m, x, z, k = 1) => { const a = Math.atan2(x - m.g.position.x, z - m.g.position.z); let d = a - m.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); m.g.rotation.y += d * k; };
  function put(m, x, z, ry) { m.g.position.set(x, ground(x, z), z); W.collide(m.g.position); m.g.position.y = ground(m.g.position.x, m.g.position.z); if (ry !== undefined) m.g.rotation.y = ry; m.g.visible = true; }
  W.tick(dt => {
    if (!on.follow) return;
    if (inRoom()) { if (!hidden) { hidden = true; for (const m of members) m.g.visible = false; } return; }
    if (hidden) { hidden = false; snap(); }
    if (busy()) return;
    const hp = hero.g.position, hv = hero.anim.speed || 0;
    if (hv > .3) head = hero.g.rotation.y; // slots follow where the hero is heading, not where he glances
    for (const m of members) {
      const s = st.get(m), a = m.anim; if (!m.g.visible) m.g.visible = true;
      if (a.one || a.hold) continue;
      slotAt(m, w); const p = m.g.position, d = Math.hypot(w.x - p.x, w.z - p.z);
      if (d > 16 || s.stuck > 3) { put(m, w.x, w.z); s.stuck = 0; continue; }
      if (d > 1.1) {
        const want = d > 4 ? 'run' : 'walk'; if (a.loop !== want) a.setLoop(want);
        const sp = Math.min(d / dt, Math.max(.2, a.speed || 1.2)), px = p.x, pz = p.z;
        p.x += (w.x - p.x) / d * sp * dt; p.z += (w.z - p.z) / d * sp * dt; W.collide(p); p.y = ground(p.x, p.z);
        s.stuck = Math.hypot(p.x - px, p.z - pz) < sp * dt * .2 ? s.stuck + dt : 0;
        face(m, w.x, w.z, Math.min(1, dt * 10));
      } else {
        if (a.loop !== 'idle' && !['munch', 'listen'].includes(a.loop)) a.setLoop('idle');
        face(m, hp.x, hp.z, Math.min(1, dt * 5)); s.stuck = 0;
        if (on.ambient && (s.ambT -= dt) < 0) { s.ambT = 5 + Math.random() * 6; const o = members.filter(x => x !== m && x.g.visible)[(Math.random() * 3) | 0]; if (o) { face(m, o.g.position.x, o.g.position.z); a.play(Math.random() < .75 ? 'splash' : 'jump'); } }
      }
    }
  });
  function snap() { for (const m of members) { slotAt(m, w); put(m, w.x, w.z); m.anim.setLoop('idle'); } }
  return {
    follow(f) { on.follow = f; if (f) { for (const m of members) if (m.g.visible && m.anim.loop === 'huddle') m.anim.setLoop('idle'); } },
    get following() { return on.follow; }, ambient(b) { on.ambient = b; }, snap,
    // an arc of the four round `centre` (x, z), on the side the hero is on, facing it: the hero keeps his own place
    ring(centre, { r = 2.3, spread = 62 } = {}) {
      const hp = hero.g.position, base = Math.atan2(hp.x - centre.x, hp.z - centre.z), n = members.length;
      members.forEach((m, i) => { const a = base + (i - (n - 1) / 2) * (spread * 2 / (n - 1)) * Math.PI / 180; put(m, centre.x + Math.sin(a) * r, centre.z + Math.cos(a) * r); m.anim.setLoop('idle'); face(m, centre.x, centre.z); });
    },
    put,
  };
}
