// yangon/m2.js — M2, the cat Shwe Wa (scene 1-5 · docs/plans/T23b-m2.md · DAY1.md §၆, correction 13). U Ba Tin's ginger cat has been
// gone since the morning; wet paw prints lead from his door to the old car. She sits up high (the car's roof → a balcony rail of
// flats B → the water-pot stand's roof). A circle on the ground round her says where "slowly" begins: inside it the hero tiptoes by
// himself, and only running (or a splash) scares her. The circle goes green → amber → red and she stands up with a 「!」 a beat
// before she bolts. Tiptoe right up and she trots on to the next perch, looking back; scare her and she dashes there, leaving prints.
// At the stand she stays: dried fish from the vegetable seller, put it down, step out of the circle and keep still (❤️ × 5); she
// comes down, eats, shakes herself over Cho Cho and follows you to U Ba Tin. Then the amplifier, carried with Phoe Kyaw (pair.js).
// Nothing is saved mid-mission (a reload starts 1-5 again). createM2(deps) → { mission, cleanup, stage(home), shots, spot, debug }
import { CAT_COATS } from '../critters.js?v=20';
import { pair } from './pair.js?v=1';
import { hang } from '../props.js?v=1'; // the Blender props (docs/PROPS.md)

const GOAL = { find: 'ရွှေဝါကို ရှာ — ခြေရာ 🐾 လိုက်', slow: 'ဖြည်းဖြည်း — မပြေးနဲ့ 🐾', fish: 'ငါးခြောက် — ဈေးသည်ဆီ', put: 'ငါးခြောက် ချပြီး ငြိမ်ငြိမ် စောင့်',
  wait: 'စက်ဝိုင်း အပြင်မှာ ငြိမ်ငြိမ် ရပ်', home: 'ရွှေဝါကို ဦးဘတင်ဆီ ခေါ်သွား', amp: 'အသံချဲ့စက် — ဖိုးကျော်နဲ့ မ', carry: 'ကွက်လပ်ဆီ သယ်' };
const R = 3.4, RW = 2.6, NEAR = 1.4, SHOW = 9, FILL = .8, WARY = 5; // the circle round her · round the fish · tiptoed this close she trots on · drawn from · seconds of running that make her bolt
const COL = { ok: '#5fe08a', warn: '#f2c14e', bad: '#e0574f' };

// deps: W, hud, day, crew, PEOPLE, L (set.js), cart (the customers' side of the vegetable cart), put, face, wait, jet, holdable, take, letGo, stray (the ward's other cat), playing() (a story line is on), bubble(text, at, secs) (main.js cueBubble: a line that needs no tap)
export function createM2({ W, hud, day, crew, PEOPLE, L, cart, put, face, wait, jet, holdable, take, letGo, stray, playing, bubble = () => {} }) {
  const { THREE, scene, mesh, cyl, bubbleTex } = W, V = (x, z, y = 0) => new THREE.Vector3(x, y, z);
  const { hero, ubatin: uncle, phoekyaw, chocho } = PEOPLE;
  const flat = p => V(p.x, p.z), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const near = (p, h = hero.g.position) => Math.min(dist(h, p.base), dist(h, p.at)); // T26 A4a: how near you are to her — to the circle's centre or, on the ground, right under her: she hears you from any side you can reach
  // ---------- where she goes (today's map) ----------
  const B = L.flatsB.bal(1, 1), C0 = L.CAR;
  const PERCH = [
    { at: V(C0.x, C0.z - .2, 1.2), base: V(C0.x + 1.15, C0.z - .2), ry: .6 },
    { at: B.at(0, .47, .25), base: flat(B.at(0, 0, 1.2)), ry: Math.PI / 2 },
    { at: V(8.0, -.6, 1.62), base: V(6.95, .4), ry: -2.3, mid: V(7.55, -.05, .58) },
    // T26 A3, normal: scared, she runs off to one of these first (at most twice), then on to where she was going
    { at: V(L.STOP.x - .1, L.STOP.z - .1, 2.3), base: V(L.STOP.x - .1, L.STOP.z - 1.2), ry: Math.PI, detour: true }, // 3: the bus shelter's roof, over the lot
    { at: V(L.BENCH.at.x, L.BENCH.at.z + .25, .54), base: V(L.BENCH.at.x, L.BENCH.at.z + 1.2), ry: 0, detour: true }, // 4: the bench by the hero's door
  ];
  const b = i => PERCH[i].base, WAY = { // on the ground, ≥ .5 m from the cart, the bike, the poles (docs/t26 grid of W.collide)
    '0>1': [V(-3.9, 2.4)], '1>2': [V(-4.6, -.6), V(-4.2, -2.6), V(6.4, -2.6)], '0>3': [], '1>4': [V(-4.6, -.6), V(-4.2, -2.6), V(5.0, -3.0)], '1>3': [V(-3.9, 2.4)],
    '3>4': [V(3.0, -2.9)], '3>1': [V(-3.9, 2.4)], '3>2': [], '4>1': [V(5.0, -3.0), V(-4.2, -2.6), V(-4.6, -.6)], '4>2': [V(6.4, -2.6)], '4>3': [V(3.0, -2.9)] };
  const route = (i, j) => [b(i), ...WAY[`${i}>${j}`], b(j)];
  const TRAIL0 = [V(-5.6, -.6), V(-5.0, .8), V(-4.0, 2.5), PERCH[0].base]; // this morning: from U Ba Tin's door to the car
  const UNCLE = V(L.UNCLE.x + .95, L.UNCLE.z), AMP = V(L.AMP.at.x + .8, L.AMP.at.z), LOT = V(L.STAGE.x - .4, L.STAGE.z - 2.3), CUSHION = V(L.UNCLE.x - .3, L.UNCLE.z - .3); // press points on the ground · her cushion by his feet
  cyl(.22, .24, .07, '#c8553d', CUSHION.x, .02, CUSHION.z, 12); // 「အသံချဲ့စက် ဘေးမှာ ဗလာ ကြောင်ခုံ」

  // ---------- Shwe Wa, her meow, her hearts, the circle, the prints ----------
  const cat = W.addPet('cat', 'house', CUSHION.x, CUSHION.z, { coat: CAT_COATS[0], socks: true }); cat.held = 'm2'; cat.g.visible = false; // held: world.js leaves her to us
  const meow = W.speak(new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTex('ညောင်~'), depthWrite: false }))); meow.scale.set(1.3, .42, 1); meow.position.y = .7; meow.visible = false; cat.g.add(meow);
  const SIGN = { look: bubbleTex('❓'), up: bubbleTex('❗ လန့်နေပြီ') }; // over her: she heard you · she is about to bolt
  const sign = W.speak(new THREE.Sprite(new THREE.SpriteMaterial({ map: SIGN.up, depthWrite: false }))); sign.scale.set(1.5, .45, 1); sign.position.y = .75; sign.visible = false; cat.g.add(sign); sign.userData.talk = true;
  const HEARTS = Array.from({ length: 6 }, (_, n) => bubbleTex('❤️'.repeat(n) + '🤍'.repeat(5 - n)));
  const tag = W.speak(new THREE.Sprite(new THREE.SpriteMaterial({ map: HEARTS[0], depthWrite: false }))); tag.scale.set(1.7, .5, 1); tag.position.y = .95; tag.visible = false; cat.g.add(tag);
  const ringM = new THREE.MeshBasicMaterial({ color: COL.ok, transparent: true, opacity: .9, depthWrite: false }), discM = new THREE.MeshBasicMaterial({ color: COL.ok, transparent: true, opacity: .14, depthWrite: false });
  const ring = W.keep(new THREE.Group()); ring.visible = false; scene.add(ring);
  ring.add(new THREE.Mesh(new THREE.RingGeometry(R - .09, R + .09, 64).rotateX(-Math.PI / 2), ringM), new THREE.Mesh(new THREE.CircleGeometry(R, 64).rotateX(-Math.PI / 2), discM));
  const PAWS = new THREE.InstancedMesh(new THREE.CircleGeometry(.095, 10).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#2c3a4c', transparent: true, opacity: .85, depthWrite: false }), 200);
  PAWS.count = 0; PAWS.frustumCulled = false; scene.add(W.keep(PAWS));
  const pm = new THREE.Matrix4();
  function prints(pts) { // little dark ovals all along a ground path, left / right in turn; they stay until the mission ends
    let side = 1;
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], d = dist(a, b), nx = -(b.z - a.z) / d, nz = (b.x - a.x) / d;
      for (let t = 0; t < d && PAWS.count < 200; t += .3) { side = -side; const x = a.x + (b.x - a.x) * t / d + nx * .08 * side, z = a.z + (b.z - a.z) * t / d + nz * .08 * side;
        pm.makeScale(side > 0 ? 1 : .9, 1, 1.4).setPosition(x, W.ground(x, z) + .015, z); PAWS.setMatrixAt(PAWS.count++, pm); } }
    PAWS.instanceMatrix.needsUpdate = true;
  }
  const edge = document.createElement('div'); edge.textContent = '🐱 ညောင်~'; // her meow from off screen, at the screen's edge her way
  edge.style.cssText = 'position:fixed;z-index:3;display:none;padding:2px 10px;border:2px solid #5a3550;border-radius:12px;background:#fff6ea;color:#5a3550;font:14px/1.5 "Noto Sans Myanmar",sans-serif;pointer-events:none;transform:translate(-50%,-50%)';
  document.body.appendChild(edge);
  let fish = null; // the dried fish on the ground

  // ---------- state ----------
  const M = { on: false, phase: 'off', at: 0, easy: false, bolts: 0, detours: 0, scares: 0, full: false, alarm: 0, inC: false, out: null, moving: false, hint: false, hintT: 0, best: 99, hearts: 0, still: 0, last: V(0, 0), warnT: 0, meowT: 2, auto: false, waiters: [], seen: false, one: null, look: 0 };
  const K = { hop: null, steps: null, loop: 'sit', speed: 0, pause: 0 }; // her moves: hops are arcs, the rest a trot / a dash on the ground
  const until = f => new Promise(r => M.waiters.push({ f, r }));
  const live = () => !hud.busy() && !playing(); // the meters (alarm, hearts) and the hint clock stop while a line, the list, a menu or a cinematic is up (her scripted moves don't: see the tick)
  const perched = () => !M.moving && !K.hop;
  const P = () => PERCH[M.at];

  function move(next, how) { // off to the next perch: hop down, along her way, hop up
    const from = PERCH[M.at], to = PERCH[next], path = route(M.at, next);
    M.out = null; M.moving = true; M.alarm = 0; M.wary = how === 'bolt' ? WARY : 0; M.hint = false; M.hintT = 0; M.best = 99; ring.visible = false;
    if (M.auto) { cat.g.position.copy(to.at); M.at = next; M.moving = false; return; }
    if (how === 'bolt') { cat.anim.emote('bang'); prints(path); } else meow.visible = true;
    K.loop = how === 'bolt' ? 'run' : 'walk'; K.speed = how === 'bolt' ? 2.6 : 1.35; /* T26 A3: she trots on at your walking pace (was .95: following her slow walk ~20 m was the longest part of the careful play, and slower than scaring her) */ K.pause = how === 'bolt' ? 0 : .9; // (tiptoed up: a stretch and a meow first)
    K.steps = [{ hop: from.at, to: from.base }, ...path.slice(1).map(p => ({ run: p })), { hop: to.base, to: to.at, done: () => { M.at = next; M.moving = false; } }];
  }
  function hopTo(to, dur = .55) { return new Promise(r => { if (M.auto) { cat.g.position.copy(to); r(); return; } K.hop = { from: cat.g.position.clone(), to: to.clone(), t: 0, dur, done: r }; cat.anim.play('hop'); }); }
  function backOff(dir) { // he puts the fish down and steps back 1.7 m by himself (anim.back), to just outside its circle
    return new Promise(r => { if (M.auto) { hero.g.position.addScaledVector(dir, 1.7); r(); return; }
      hero.arrive = true; hero.anim.back = true; hero.anim.setLoop('sneak'); M.back = { left: 1.7, dir, r }; });
  }
  const colour = c => { ringM.color.set(c); discM.color.copy(ringM.color); };
  const goalHearts = () => day.goal(`${GOAL.wait} ${'❤️'.repeat(Math.floor(M.hearts * 5 + 1e-6))}${'🤍'.repeat(5 - Math.floor(M.hearts * 5 + 1e-6))}`);
  const say = (t, every = 2.5) => { if (M.warnT <= 0 || t !== M.said) { hud.toast(t); M.warnT = every; M.said = t; } }; // the circle's state in words too
  const ca = new THREE.Color(), cb = new THREE.Color();

  W.tick((dt, T) => {
    if (!M.on) { edge.style.display = 'none'; return; }
    const go = live(), hp = hero.g.position, cp = cat.g.position;
    for (let i = M.waiters.length - 1; i >= 0; i--) if (go && (M.auto || M.waiters[i].f())) { const w = M.waiters.splice(i, 1)[0]; w.r(); }
    // the hero stepping back from the fish
    if (M.back) { const b = M.back, s = Math.min(b.left, Math.max(.3, hero.anim.speed) * dt); hp.addScaledVector(b.dir, s); W.collide(hp); b.left -= s;
      if (b.left <= 1e-3) { M.back = null; hero.arrive = false; hero.anim.back = false; hero.anim.setLoop('squat'); b.r(); } }
    // her moves
    if (K.hop) { const h = K.hop; h.t += dt / h.dur; const k = Math.min(1, h.t); cp.lerpVectors(h.from, h.to, k); cp.y += Math.sin(k * Math.PI) * .5; cat.g.rotation.y = Math.atan2(h.to.x - h.from.x, h.to.z - h.from.z);
      if (k >= 1) { K.hop = null; h.done?.(); } }
    else if (K.steps && (K.pause -= dt) <= 0) {
      const st = K.steps[0];
      if (st.hop) { K.steps.shift(); if (!K.steps.length) K.steps = null; hopTo(st.to).then(() => st.done?.()); }
      else { const d = dist(st.run, cp); if (cat.anim.loop !== K.loop) cat.anim.setLoop(K.loop);
        if (d < .1) K.steps.shift(); else { cat.g.rotation.y = Math.atan2(st.run.x - cp.x, st.run.z - cp.z); const s = Math.min(d, K.speed * dt); cp.x += (st.run.x - cp.x) / d * s; cp.z += (st.run.z - cp.z) / d * s; cp.y = W.ground(cp.x, cp.z); } }
    }
    else if (K.steps) { cat.anim.setLoop('alert'); face(cat, hero); } // the stretch before she trots on
    if (!go) /* (her scripted moves and his step back go on through lines and cinematics; the meters don't) */ { edge.style.display = 'none'; return; }
    M.warnT -= dt;
    const splash = hero.anim.one === 'splash' && M.one !== 'splash'; M.one = hero.anim.one; // a bucket heave starting now
    const moved = dist(hp, M.last) > .02; M.last.copy(hp); M.still = moved ? 0 : M.still + dt;
    // up on a perch: the circle, the alarm, her look
    if (['search', 'stand'].includes(M.phase) && perched()) {
      const p = P(), d = near(p, hp), run = hero.anim.loop === 'run';
      M.inC = d < R;
      M.alarm = Math.min(1, Math.max(0, M.alarm + (M.inC && (run || (!M.easy && d < NEAR && M.alarm >= .4)) ? dt / (FILL * (M.easy ? 2 : 1)) : -dt * .8))); // (ran right up to her: stopping there doesn't calm her) · easy: half as fast
      // T26 A3: a scared cat needs a moment — after a bolt, or scared stiff, she stays wary until you have stood still WARY s outside her circle (inside it she keeps watching you: no tiptoe yet)
      if (M.wary > 0) { if (M.inC) { M.alarm = Math.max(M.alarm, .5); if (!run) say('ရွှေဝါ လန့်နေတုန်း — စက်ဝိုင်း အပြင်က ခဏ စောင့်', 3); } else if (!moved) M.wary -= dt; } // (outside it, standing still)
      if (splash && dist(hp, cp) < 5) M.alarm = 1;
      cp.copy(p.at); const up = M.alarm >= .4;
      if (up) { if (cat.anim.loop !== 'alert') { cat.anim.setLoop('alert'); cat.anim.emote('bang', 1.2); say('ဖြည်းဖြည်း — မပြေးနဲ့ 🐾', 1.5); } face(cat, hero); }
      else { if (cat.anim.loop !== 'sit') cat.anim.setLoop('sit'); cat.g.rotation.y = p.ry; }
      cat.anim.look = !up && M.alarm > .08 ? 1 : 0; // one step of running: she only looks up
      sign.visible = M.alarm > .08; sign.material.map = up ? SIGN.up : SIGN.look; if (sign.visible) meow.visible = false;
      colour((M.alarm < .4 ? ca.set(COL.ok).lerp(cb.set(COL.warn), M.alarm / .4) : ca.set(COL.warn).lerp(cb.set(COL.bad), (M.alarm - .4) / .6)).getHex()); // green → amber → red
      ring.visible = d < SHOW; ring.position.set(p.base.x, W.ground(p.base.x, p.base.z) + .03, p.base.z); ring.scale.setScalar(1);
      if (M.phase === 'search' && M.alarm >= .99 && !M.full) { M.full = true; M.scares++; M.wary = WARY; } else if (M.alarm < .4) M.full = false; // T26 A2: scared right up to the bolt (on easy, after her one bolt, she stays — it still counts)
      if (M.phase === 'search' && M.at !== 2) {
        if (M.alarm >= 1 && M.easy && M.bolts) M.alarm = .99; // easy: she bolts once at most
        else if (M.alarm >= 1) M.out = 'bolt';
        else if (d < NEAR && !run && M.alarm < .4) M.out = 'tiptoe';
      } else if (M.alarm >= 1) M.alarm = .99; // at the stand she never leaves
      if (d < M.best - .5) { M.best = d; M.hintT = 0; } else if ((M.hintT += dt) > 25) M.hint = true; // stuck for 25 s: the goal marker over her
    } else { M.inC = false; sign.visible = false; }
    // the wait: the fish down, the hero out of its circle and still
    if (M.phase === 'wait' && fish) {
      const d = dist(hp, fish.position), inside = d < RW, still = M.still > .3;
      M.hearts = Math.min(1, Math.max(0, M.hearts + (inside ? -dt * .15 : still ? dt / (M.easy ? 3 : 5) : -dt * .08))); // easy: 3 s of keeping still
      if (splash && dist(hp, cp) < 6) { M.hearts = 0; cat.anim.emote('bang'); }
      colour(inside ? COL.bad : still ? COL.ok : COL.warn);
      if (inside) say('နီးလွန်းတယ် — ဆုတ် 🐾'); else if (!still) say('ငြိမ်ငြိမ် ရပ် 🤫');
      ring.visible = true; ring.position.set(fish.position.x, W.ground(fish.position.x, fish.position.z) + .03, fish.position.z); ring.scale.setScalar(RW / R);
      tag.material.map = HEARTS[Math.floor(M.hearts * 5 + 1e-6)]; tag.visible = true;
      if (Math.floor(M.hearts * 5 + 1e-6) !== M.shown) { M.shown = Math.floor(M.hearts * 5 + 1e-6); goalHearts(); }
      if (M.hearts >= .5 && !M.mid) { M.mid = true; hopTo(PERCH[2].mid, .5); }
    } else tag.visible = false;
    // following him home
    if (M.phase === 'follow') {
      const want = V(hp.x - Math.sin(hero.g.rotation.y) * .8, hp.z - Math.cos(hero.g.rotation.y) * .8), d = dist(want, cp), loop = d > 2.2 ? 'run' : d > .35 ? 'walk' : 'sit';
      if (cat.anim.loop !== loop) cat.anim.setLoop(loop);
      if (loop !== 'sit') { cat.g.rotation.y = Math.atan2(want.x - cp.x, want.z - cp.z); const s = Math.min(d, (loop === 'run' ? 2.4 : 1.1) * dt); cp.x += (want.x - cp.x) / d * s; cp.z += (want.z - cp.z) / d * s; }
      if (d > 8) cp.set(want.x, 0, want.z); cp.y = W.ground(cp.x, cp.z); // never lost round a corner
    }
    // her meow: a bubble every few seconds while she is up there, at the screen's edge when she is out of view
    const calling = ['search', 'stand'].includes(M.phase) && perched();
    if (calling) { M.meowT -= dt; meow.visible = M.meowT < 1.6 && !sign.visible; if (M.meowT < 0) M.meowT = 4 + Math.random() * 2; } else if (!K.steps) meow.visible = false;
    let off = false; const e = cat.g.getWorldPosition(new THREE.Vector3()); e.y += .5; e.project(W.cam);
    if (calling && !W.frozen) off = Math.abs(e.x) > .95 || Math.abs(e.y) > .95 || e.z > 1;
    edge.style.display = off ? 'block' : 'none';
    if (off) { if (e.z > 1) { e.x = -e.x; e.y = -e.y; } const k = .86 / Math.max(Math.abs(e.x), Math.abs(e.y), 1e-3); edge.style.opacity = meow.visible ? 1 : .6;
      edge.style.left = THREE.MathUtils.clamp((e.x * k * .5 + .5) * innerWidth, 70, innerWidth - 70) + 'px'; edge.style.top = THREE.MathUtils.clamp((-e.y * k * .5 + .5) * innerHeight, 120, innerHeight - 200) + 'px'; }
    W.watch = calling && dist(cp, hp) < 12 ? cp : null; // buildings in front of her go see-through
  });

  // ---------- the scene ----------
  const roam = g => { W.orbit?.release(); crew.follow(true); hud.cinematic(false); day.goal(g); };
  let carry = null, held = false;
  function stage(home) { // before 1-5 she is nowhere (the cushion is empty); after it she sits on it by U Ba Tin
    cat.g.visible = home; if (home) { cat.g.position.set(CUSHION.x, .09, CUSHION.z); cat.anim.setLoop('sit'); cat.g.rotation.y = Math.PI / 2; }
  }
  function cleanup() { // every way out of the mission (acts.js): nothing of it is left behind
    const found = M.phase === 'done';
    M.on = false; M.phase = 'off'; M.waiters.length = 0; M.back = null; M.auto = false; K.hop = K.steps = null;
    ring.visible = tag.visible = meow.visible = sign.visible = false; PAWS.count = 0; edge.style.display = 'none';
    if (fish) { scene.remove(fish); fish = null; } if (held) { held = false; letGo(); }
    if (carry) { carry.end(); carry = null; L.AMP.g.position.copy(L.AMP.at).setY(.02); L.AMP.g.rotation.y = 0; Object.assign(L.AMP.solid, AMP_SOLID); }
    hero.arrive = false; hero.anim.back = false; W.gait = null; W.handsFull = false; W.watch = W.camFocus = null; W.orbit?.release();
    crew.ambient(true); stray.g.visible = true; stray.held = false; phoekyaw.anim.setLoop('idle');
    stage(found);
  }
  const AMP_SOLID = { ...L.AMP.solid };
  const debug = { skip: false, win() { if (!M.on || M.auto) return false; M.auto = true; return true; }, cat, ring, tag, sign, paws: PAWS, M, PERCH,
    state: () => ({ phase: M.phase, at: M.at, wary: +(M.wary ?? 0).toFixed(1), bolts: M.bolts, detours: M.detours, scares: M.scares, alarm: +M.alarm.toFixed(2), out: M.out, moving: M.moving, perched: perched(), inC: M.inC, hearts: +M.hearts.toFixed(2), hint: M.hint, ring: ring.visible, prints: PAWS.count,
      cat: cat.g.visible ? cat.g.position.toArray().map(v => +v.toFixed(2)) : null, loop: cat.anim.loop, look: cat.anim.look, gait: hero.anim.loop, carry: !!carry, fish: fish && [fish.position.x, fish.position.z] }) };

  async function mission(ctx) {
    Object.assign(M, { on: true, easy: !!ctx.easy, bolts: 0, detours: 0, scares: 0, full: false, wary: 0, phase: 'search', at: 0, alarm: 0, out: null, moving: false, hint: false, hintT: 0, best: 99, hearts: 0, shown: -1, mid: false, back: null });
    cat.g.visible = true; cat.g.position.copy(PERCH[0].at); cat.anim.setLoop('sit'); PAWS.count = 0; prints(TRAIL0);
    stray.g.visible = false; stray.held = true; crew.ambient(false);
    W.gait = l => (l === 'walk' || l === 'jog') && ['search', 'stand'].includes(M.phase) && perched() && near(P()) < R + .15 ? 'sneak' : l; // inside her circle he tiptoes by himself (keyboard and touch alike); running stays running · (+ .15: the loop is picked before this frame's step, the circle after it — without it the frame he steps in still walks)
    roam(GOAL.find);
    if (debug.skip) { M.at = 2; cat.g.position.copy(PERCH[2].at); put(hero, PERCH[2].base.x - 3, PERCH[2].base.z); } /* (checks: debug.skip = straight to the stand) */
    else {
      await until(() => perched() && near(PERCH[0]) < R); day.goal(GOAL.slow); await ctx.play('mid1');
      let told = false, prog = 0; // prog: the last of the three real perches she reached
      while (prog < 2) {
        const how = await until(() => M.out).then(() => M.out); let next = prog + 1;
        if (how === 'bolt') { M.bolts++; if (!M.easy && M.detours < 2) { M.detours++; next = M.at === 3 ? 4 : M.at === 4 ? 3 : prog === 0 ? 3 : 4; } } // T26 A3: normal, scared: off to a detour perch ~7-12 m away first
        move(next, how); if (next <= 2) prog = next;
        if (how === 'bolt') { if (!told) { told = true; await ctx.play('bolt'); } else hud.toast('ရွှေဝါ ထပ်ပြေးသွားပြီ — ခြေရာ 🐾 လိုက်'); }
        roam(GOAL.find);
      }
    }
    M.phase = 'stand'; await until(() => perched() && near(PERCH[2]) < R + 1); await ctx.play('perch'); roam(GOAL.fish);
    await ctx.press('ငါးခြောက် တောင်း', () => cart); await ctx.play('fish');
    held = true; take(holdable('basket', 'ငါးခြောက်', b => { if (hang(b, 'dried_fish', 0, .06, 0, { s: 1.15 })) return; const f = mesh(new THREE.ConeGeometry(.06, .26, 6), '#c9a46b', 0, .08, 0, { parent: b }); f.rotation.z = Math.PI / 2; }));
    hud.toast('+ ငါးခြောက်'); roam(GOAL.put);
    await ctx.press('ငါးခြောက် ချ', () => PERCH[2].base);
    hud.cinematic(true); M.phase = 'place'; const at = V(PERCH[2].base.x - .3, PERCH[2].base.z + .35), dir = V(hero.g.position.x - at.x, hero.g.position.z - at.z).normalize();
    put(hero, at.x + dir.x * 1.2, at.z + dir.z * 1.2); /* (1.2 + 1.7 back = 2.9: just outside the fish's circle) */ face(hero, at); hero.anim.play('pick'); await wait(.7);
    held = false; letGo(); fish = W.keep(mesh(new THREE.CylinderGeometry(.2, .16, .04, 14), '#f4efe6', at.x, .02, at.z)); if (!hang(fish, 'dried_fish', 0, .02, 0, { s: 1.15 })) mesh(new THREE.ConeGeometry(.07, .28, 6), '#c9a46b', 0, .07, 0, { parent: fish }).rotation.z = Math.PI / 2; // on a saucer: readable from the camera
    { const marks = [-1.1, -.45, .45, 1.1].map(a => { const r = Math.atan2(dir.x, dir.z) + a; return [at.x + Math.sin(r) * 3.5, at.z + Math.cos(r) * 3.5]; }); // the friends outside the circle, on his side
      crew.follow(false); [PEOPLE.ngazwe, PEOPLE.maythu, phoekyaw, chocho].forEach((m, i) => { crew.put(m, ...marks[i]); m.anim.setLoop('idle'); face(m, at); }); }
    W.camFocus = cat.g.position; await backOff(dir); M.phase = 'wait'; M.shown = -1; hud.cinematic(false);
    await until(() => M.hearts >= .4); // two of five: Phoe Kyaw munches, she looks round, May Thu hushes him
    { /* T26 A4b: row 8 as a bubble over May Thu (~2.5 s): no tap while the goal says keep still, and the hearts go on filling */
      const [, text] = ctx.SCENES['1-5'].beats.wait[0], mt = PEOPLE.maythu;
      phoekyaw.act('loop:munch'); cat.anim.emote('bang', 1.2); await wait(.6);
      bubble(text, () => V(mt.g.position.x, mt.g.position.z, 1.45), 2.6); face(mt, phoekyaw); mt.anim.play?.('whisper');
      await wait(2.6); phoekyaw.anim.setLoop('idle'); }
    await until(() => M.hearts >= 1);
    hud.cinematic(true); M.phase = 'eat'; tag.visible = false; ring.visible = false;
    if (!M.mid) await hopTo(PERCH[2].mid, .5); await hopTo(V(fish.position.x + .25, fish.position.z - .2), .5);
    cat.anim.setLoop('sit'); face(cat, { g: fish }); cat.anim.emote('heart', 2); await wait(2.2); scene.remove(fish); fish = null;
    cat.anim.play('shake'); face(chocho, cat); // 💦 the drops off her fur over Cho Cho; Cho Cho laughs
    jet(V(cat.g.position.x, cat.g.position.z, .3), V(chocho.g.position.x, chocho.g.position.z, .9), { n: 18, t: .4, spread: .3, own: cat.g }); await wait(.5); chocho.anim.play('laugh'); await wait(1.2);
    W.camFocus = null; M.phase = 'follow'; PAWS.count = 0; roam(GOAL.home);
    await ctx.press('ဦးဘတင်', () => UNCLE);
    hud.cinematic(true); M.phase = 'done'; face(uncle, hero); face(hero, uncle);
    const chest = uncle.ch.sockets?.chest; if (chest) { chest.add(cat.g); cat.g.position.set(0, -.25, .12); cat.g.rotation.set(0, Math.PI / 2, 0); cat.anim.setLoop('sit'); } // in his arms
    await ctx.play('done');
    scene.attach(cat.g); stage(true); cat.anim.emote('heart');
    W.gait = null; roam(GOAL.amp);
    await ctx.press('မ', () => AMP);
    hud.cinematic(true); L.AMP.solid.x0 = L.AMP.solid.x1 = 1e9; // lifted: no longer in the way
    const ax = L.AMP.at.x + 1; put(hero, ax, L.AMP.at.z - .45, Math.PI / 2); crew.put(phoekyaw, ax, L.AMP.at.z + .45, Math.PI / 2); W.snapCam(); // (pulled 1 m out from under his awning, where the camera can see them)
    carry = pair(W, hero, phoekyaw, L.AMP.g, { side: 'R', gap: .9, y: .3 }); roam(GOAL.carry); crew.follow(true);
    await ctx.press('ချ', () => LOT);
    hud.cinematic(true); carry.end(); carry = null; L.AMP.g.position.y = .02; // set down at the lot (the pile cue takes it from here)
    const n = M.scares; // T26 A2: no bolt / one / more (a scare she sat through on easy counts too)
    return { done: false, mark: n ? n > 1 ? 1 : 2 : 3, why: n ? `ရွှေဝါ လန့် ${'၀၁၂၃၄၅၆၇၈၉'[Math.min(n, 9)]} ခါ` : 'ရွှေဝါ တစ်ခါမှ မလန့်ဘူး' }; // rows 9-10 came before the carry; acts.js goes straight on to 'tick' (row 11)
  }
  const VD = PEOPLE.vendor.g.position, shots = { uncle: { target: V(L.UNCLE.x + .55, L.UNCLE.z + .1, 1.05), dist: 4.0, az: .55, elev: .2 },
    stall: { target: V(VD.x, VD.z, 1.05), dist: 2.6, az: -2.97, elev: .3 },
    slow: { get target() { const c = PEOPLE.chocho.g.position; return V(c.x, c.z, .75); }, dist: 3.0, az: 1.3, elev: .35 } }; // T23c: Cho Cho's 「ပြေးမလိုက်နဲ့နော်…」 at the car: from the lane's east side (free framing could end behind the bike rack); she follows, so the target is wherever she stands (a getter: talk.js copies the shot at the line) // T23c: row 8, the vendor's 「ဦးဘတင့် ရွှေဝါအတွက်လား…」: three-quarter on from the lane's south side (the free framing had her umbrella pole and the vegetables over her face) // rows 9-10, Shwe Wa in his arms: from the lane, under his awning (talk.js fixed framing)
  return { mission, cleanup, stage, shots, spot: { auto: true, at: () => cat.g.position, mark: () => V(cat.g.position.x, cat.g.position.z, cat.g.position.y - 1.35) /* T26 A4a: the marker just over her head (hud.js adds 2.2) */, r: 0, label: () => null, goal: () => M.on && M.hint, run() {} }, debug };
}
