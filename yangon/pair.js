// yangon/pair.js — two kids carry one thing between them (T23b · docs/plans/T23b-m2.md §3): 1-5 the amplifier with Phoe Kyaw, 1-6 the
// ladder with Nga Zwe. Both on anim.share, the hero's tool put away, the partner glued beside him at `gap` m, the prop between their
// hands. Each frame the partner's new place is tried against the walls: one in the way pushes him along it (the gap may give ± .15 m).
// While it is on: the carry loop (W.gait), no jump, no splash, no running (W.handsFull). end() puts it all back.
// pair(W, hero, partner, prop, { side, gap, y }) → { end(), on }   side: 'R' = the partner on the hero's right · y: the prop's height
// T28: where two abreast don't fit (between the cart and the sign), or a wall is on the partner's side, he drops in behind on the hero's own trail, and comes
// back beside him once there has been room for ROOM s. The two used to be held in place there for good.
const ROOM = .4, CATCH = 3.5; // s · m/s, how fast he changes place
export function pair(W, hero, partner, prop, { side = 'R', gap = .9, y = .45 } = {}) {
  const { THREE } = W, s = side === 'R' ? 1 : -1, tool = hero.ch.tool, off = new THREE.Vector3(), q = new THREE.Vector3();
  hero.ch.tool = 'none'; hero.anim.share = side === 'R' ? 'L' : 'R'; partner.anim.share = side; partner.paired = true; // (share: the hand on the partner's side holds; crew.js leaves a paired friend alone)
  W.gait = l => l === 'idle' ? 'idle' : 'carry'; W.handsFull = true;
  const place = () => { const r = hero.g.rotation.y; off.set(-Math.cos(r) * s * gap, 0, Math.sin(r) * s * gap); return q.copy(hero.g.position).add(off); }; // the hero's right is (−cos, +sin) of his heading
  const P = { on: true, file: false }, last = partner.g.position.clone(), t = new THREE.Vector3(), c = new THREE.Vector3(), trail = [hero.g.position.clone()]; let room = 0, moving = false;
  const free = v => { t.set(v.x, 0, v.z); W.collide(t); return Math.abs(t.x - v.x) + Math.abs(t.z - v.z) < 1e-4; };
  const fits = () => { // where the partner goes beside the hero (c), pushed along a wall; false if that stretches the gap or his way there crosses one
    free(place()); c.copy(t); const g = Math.hypot(c.x - hero.g.position.x, c.z - hero.g.position.z); if (Math.abs(g - gap) > .15) return false;
    const n = Math.ceil(last.distanceTo(c) / .15); for (let i = 1; i < n; i++) if (!free(t.lerpVectors(last, c, i / n).clone())) return false; return true; };
  const behind = () => { let left = gap, a = hero.g.position; for (let i = trail.length - 1; i >= 0; i--) { const b = trail[i], d = Math.hypot(b.x - a.x, b.z - a.z); if (d >= left) return c.copy(a).lerp(b, left / d); left -= d; a = b; } return c.copy(a); };
  W.tick(dt => {
    if (!P.on) return;
    const h = hero.g.position, p = partner.g.position, e = trail[trail.length - 1]; if (Math.hypot(h.x - e.x, h.z - e.z) > .1) { trail.push(h.clone()); if (trail.length > 30) trail.shift(); }
    if (Math.hypot(h.x - last.x, h.z - last.z) > 1.6) { last.copy(place()); W.collide(last); trail.length = 0; trail.push(h.clone()); P.file = moving = false; } // put somewhere else (a cut): beside him at once
    const ok = fits(); room = ok ? room + dt : 0; if (!P.file && !ok) P.file = moving = true; else if (P.file && room > ROOM) { P.file = false; moving = true; }
    if (P.file) behind();
    if (moving || P.file) { // changing places: at a walk, round whatever is there, never through the hero
      const d = Math.hypot(c.x - last.x, c.z - last.z), m = Math.min(d, CATCH * dt); if (d > 1e-4) last.set(last.x + (c.x - last.x) * m / d, 0, last.z + (c.z - last.z) * m / d);
      const dx = last.x - h.x, dz = last.z - h.z, g = Math.hypot(dx, dz) || 1; if (g < .6) { last.x += dx / g * (.6 - g); last.z += dz / g * (.6 - g); }
      W.collide(last); if (!P.file && d < .05) moving = false;
    } else last.copy(c);
    p.set(last.x, W.ground(last.x, last.z), last.z); partner.g.rotation.y = hero.g.rotation.y;
    const loop = hero.anim.loop === 'carry' ? 'carry' : 'idle'; if (partner.anim.loop !== loop) partner.anim.setLoop(loop);
    prop.position.set((h.x + p.x) / 2, y, (h.z + p.z) / 2); prop.rotation.y = Math.atan2(p.x - h.x, p.z - h.z) + s * Math.PI / 2; // (along the bar between their hands)
  });
  P.end = () => { if (!P.on) return; P.on = false; hero.ch.tool = tool; hero.anim.share = partner.anim.share = null; partner.paired = false; W.gait = null; W.handsFull = false; partner.anim.setLoop('idle'); };
  return P;
}
