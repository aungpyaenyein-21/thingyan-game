// yangon/pair.js — two kids carry one thing between them (T23b · docs/plans/T23b-m2.md §3): 1-5 the amplifier with Phoe Kyaw, 1-6 the
// ladder with Nga Zwe. Both on anim.share, the hero's tool put away, the partner glued beside him at `gap` m, the prop between their
// hands. Each frame the partner's new place is tried against the walls: one in the way pushes him along it (the gap may give ± .15 m),
// and if that won't do, this frame's turn or step (or both) is undone, so neither goes through a wall, not even swinging round.
// While it is on: the carry loop (W.gait), no jump, no splash, no running (W.handsFull). end() puts it all back.
// pair(W, hero, partner, prop, { side, gap, y }) → { end(), on }   side: 'R' = the partner on the hero's right · y: the prop's height
export function pair(W, hero, partner, prop, { side = 'R', gap = .9, y = .45 } = {}) {
  const { THREE } = W, s = side === 'R' ? 1 : -1, tool = hero.ch.tool, off = new THREE.Vector3(), q = new THREE.Vector3();
  hero.ch.tool = 'none'; hero.anim.share = side === 'R' ? 'L' : 'R'; partner.anim.share = side; partner.paired = true; // (share: the hand on the partner's side holds; crew.js leaves a paired friend alone)
  W.gait = l => l === 'idle' ? 'idle' : 'carry'; W.handsFull = true;
  const place = () => { const r = hero.g.rotation.y; off.set(-Math.cos(r) * s * gap, 0, Math.sin(r) * s * gap); return q.copy(hero.g.position).add(off); }; // the hero's right is (−cos, +sin) of his heading
  const P = { on: true }, last = partner.g.position.clone(), good = { p: hero.g.position.clone(), r: hero.g.rotation.y }, t = new THREE.Vector3(), c = new THREE.Vector3();
  const free = v => { t.set(v.x, 0, v.z); W.collide(t); return Math.abs(t.x - v.x) + Math.abs(t.z - v.z) < 1e-4; };
  const fits = () => { // where the partner goes this frame (c), pushed along a wall; false if that stretches the gap or his way there crosses one
    free(place()); c.copy(t); const g = Math.hypot(c.x - hero.g.position.x, c.z - hero.g.position.z); if (Math.abs(g - gap) > .15) return false;
    const n = Math.ceil(last.distanceTo(c) / .15); for (let i = 1; i < n; i++) if (!free(t.lerpVectors(last, c, i / n).clone())) return false; return true; };
  W.tick(() => {
    if (!P.on) return;
    const h = hero.g.position, r = hero.g.rotation.y;
    if (!fits()) { hero.g.rotation.y = good.r; // the step without the turn
      if (!fits()) { h.copy(good.p); hero.g.rotation.y = r; // the turn without the step
        if (!fits()) { hero.g.rotation.y = good.r; fits(); } } } // neither
    good.p.copy(h); good.r = hero.g.rotation.y;
    const p = partner.g.position; p.set(c.x, W.ground(c.x, c.z), c.z); last.copy(p); partner.g.rotation.y = hero.g.rotation.y;
    const loop = hero.anim.loop === 'carry' ? 'carry' : 'idle'; if (partner.anim.loop !== loop) partner.anim.setLoop(loop);
    prop.position.set((h.x + p.x) / 2, y, (h.z + p.z) / 2); prop.rotation.y = Math.atan2(p.x - h.x, p.z - h.z) + s * Math.PI / 2; // (along the bar between their hands)
  });
  P.end = () => { if (!P.on) return; P.on = false; hero.ch.tool = tool; hero.anim.share = partner.anim.share = null; partner.paired = false; W.gait = null; W.handsFull = false; partner.anim.setLoop('idle'); };
  return P;
}
