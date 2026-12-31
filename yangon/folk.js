// yangon/folk.js — T27 D5: the people of the ward's new ground (life.js calls it once, behind its own): the football ground's kick-about, elders before the stupa, washing and
// the pump in the west, the halt, the shop corners east, the two pockets, the vegetable beds, people and two bicycles going round the new streets, and the kids at the three
// water stations. Nobody here says a word. Where they stand: layout.js LIFE.FOLK. Everybody by the 40 m rule: a knot is at least 30 m from the next, at most 8 bodies near any spot.
// They have dice of their own, so the people and the street that were there before go on as they did.
import { LIFE } from './layout.js?v=6';

export function startFolk(W, { npc: person, knot, walk, drive, show, bike, basket, isNight, ground, people, roadKids, bikes, dayOnly }) {
  const { THREE, mesh, scene } = W, F = LIFE.FOLK, was = W.seed(); W.seed(20270530);
  let s = 4711; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, pick = a => a[(rnd() * a.length) | 0];
  const npc = o => Object.assign(person(o), { crowd: true }); // crowd: only ever in the background, so far off they are drawn lean in a story shot too (world.js farOf)
  const LOOK = { // hat: none under a roof; the sun's hats are for the beds and the road
    boy: { age: 'kid', hair: 'short', bottom: 'shorts', topStyle: 'tee', hat: 'none' }, girl: { age: 'kid', hair: 'pigtails', bottom: 'skirt', topStyle: 'tee', hat: 'none' }, man: { age: 'adult', hair: 'short', bottom: 'longyi', hat: 'none' }, lad: { age: 'adult', hair: 'spiky', bottom: 'shorts', topStyle: 'tank', hat: 'none' },
    woman: { age: 'adult', hair: 'bun', topStyle: 'yinphone', bottom: 'htamein', hat: 'none' }, miss: { age: 'adult', hair: 'long', topStyle: 'tee', bottom: 'htamein', hat: 'none' }, grower: { age: 'adult', hair: 'bun', topStyle: 'tee', bottom: 'htamein', hat: 'bucket' }, worker: { age: 'adult', hair: 'short', topStyle: 'tank', bottom: 'longyi', hat: 'bucket' },
    grandpa: { age: 'elder', hair: 'short', topStyle: 'taikpon', bottom: 'longyi', hat: 'none' }, grandma: { age: 'elder', hair: 'bun', topStyle: 'yinphone', bottom: 'htamein', hat: 'none' } };
  // ---------- the ones who stay where they are: [look, x, z, the way they look, loop, y (a seat; none: the ground), what they do now and then] ----------
  const doers = [], still = {};
  for (const [name, { l, night, dry }] of Object.entries(F.STILL)) still[name] = l.map(([look, x, z, ry, loop = 'idle', y, acts]) => { const c = npc({ ...LOOK[look], x, z, ry }); if (loop !== 'idle') c.anim.setLoop(loop); if (y !== undefined && y !== null) c.g.position.y = y; if (dry) c.dry = true;
    if (acts) doers.push({ c, acts, t: 2 + rnd() * 8 }); if (!night) dayOnly.push(c); people.push(c); return c; });
  for (const k of F.TALK) knot(still[k[0]].slice(...k.slice(1)), true);

  // ---------- the kids with water at the three stations (life.js steps them like the ones by the main road) ----------
  const stations = F.STATIONS.map(({ kids, drum }) => kids.map(([x, z, ry], i) => { const k = npc({ ...LOOK[i ? 'girl' : 'boy'], tool: i ? 'gun' : 'bucket', hat: i ? 'goggles' : 'none', x, z, ry }); k.home = k.g.position.clone(); k.coolT = 1 + rnd() * 2; k.dryT = 0; k.drum = drum; roadKids.push(k); return k; }));

  // ---------- round the streets, for ever ----------
  const LAPS = 40, from = (l, i) => Array.from({ length: LAPS * l.length }, (_, k) => l[(i + k) % l.length]);
  F.ROUNDS.forEach(({ look, way, at, night, bag }) => { const [x, z] = way[at], c = npc({ ...LOOK[look], x, z }); if (bag) c.ch.hang = basket(c); people.push(c); if (!night) dayOnly.push(c); (async () => { for (;;) await walk(c, from(way, at + 1)); })(); });
  F.RIDES.forEach(({ look, way, at, colour }) => { const [x, z] = way[at], v = bike(colour, LOOK[look]), b = way[(at + 1) % way.length]; v.giveUp = 12; v.rider.crowd = true; v.g.position.set(x, .03, z); v.g.rotation.y = Math.atan2(b[0] - x, b[1] - z) - Math.PI / 2; v.g.visible = true; bikes.push(v); (async () => { for (;;) await drive(v, from(way, at + 1)); })(); });

  // ---------- the kick-about: a loose ring, the ball low across it; who has played it on now and then jogs to another place of his ----------
  const [KX, KZ] = F.KICK.at, side = F.KICK.looks.map((look, i, l) => { const a = i / l.length * Math.PI * 2 + .3, c = npc({ ...LOOK[look], x: KX + Math.sin(a) * F.KICK.r, z: KZ + Math.cos(a) * F.KICK.r, ry: a + Math.PI }); c.anim.setLoop('ready'); c.spot = [c.g.position.x, c.g.position.z]; people.push(c); dayOnly.push(c); return c; });
  const ball = W.keep(mesh(new THREE.IcosahedronGeometry(.13, 1), new THREE.MeshLambertMaterial({ color: '#f3f1ea' }), KX, .15, KZ)), B = { from: 0, to: 3, t: 0, dur: 1.2, hop: .3, kicked: false }, a = new THREE.Vector3(), b = new THREE.Vector3();
  const foot = (c, v) => v.copy(c.g.position).setY(c.g.position.y + .14).addScaledVector(b.set(KX - c.g.position.x, 0, KZ - c.g.position.z).normalize(), .3), end = new THREE.Vector3();
  const kick = { side, ball, B, a, on: false }; // T31: on: you are in the ring, play.js has the ball
  function stepKick(dt) {
    if (kick.on) return;
    ball.visible = side[0].g.visible; if (!ball.visible || side[0].asleep) return;
    B.t += dt / B.dur; const k = Math.min(1, B.t); if (k <= dt / B.dur) foot(side[B.from], a); foot(side[B.to], end);
    ball.position.lerpVectors(a, end, k); ball.position.y += Math.sin(k * Math.PI) * B.hop; ball.rotation.x += dt * 8; ball.rotation.z += dt * 6;
    const R = side[B.to]; if (!B.kicked && (1 - k) * B.dur < .27) { B.kicked = true; R.anim.play('kick'); }
    if (k >= 1) { const old = side[B.from]; if (!old.arrive && !old.mine && rnd() < .5) { const r = rnd() * 1.5, q = rnd() * 6.28; walk(old, [[old.spot[0] + Math.sin(q) * r, old.spot[1] + Math.cos(q) * r]], 'jog').then(() => old.anim.setLoop('ready')); }
      B.from = B.to; const free = side.map((c, i) => i).filter(i => i !== B.from && !side[i].arrive && !side[i].mine); B.to = pick(free.length ? free : side.map((c, i) => i).filter(i => i !== B.from)); B.dur = 1 + rnd() * .5; B.hop = rnd() < .3 ? 1.1 : .25; B.t = 0; B.kicked = false; }
    for (const c of side) { if (c.arrive || c.mine) continue; let d = Math.atan2(ball.position.x - c.g.position.x, ball.position.z - c.g.position.z) - c.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); c.g.rotation.y += d * Math.min(1, dt * 5); }
  }
  W.seed(was);
  W.tick(dt => { stepKick(dt); for (const d of doers) if ((d.t -= dt) < 0) { d.t = 5 + rnd() * 9; if (d.c.g.visible && !d.c.asleep && !d.c.off && !d.c.anim.one) d.c.anim.play(pick(d.acts)); } });
  return { still, stations, kick }; // T31: play.js takes some of them by the hand
}
