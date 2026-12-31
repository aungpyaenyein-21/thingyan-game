// camera.js — Go-Go Town! ပုံစံ ကင်မရာ · ဒီဇိုင်း = docs/CAMERA.md (ကွဲလွဲရင် CAMERA.md ကို ယူ)
// follow (lag) + look-ahead · လွတ်လွတ် လှည့်ကြည့် (ကစားသူ: ဆွဲ / လက်နှစ်ချောင်း / Z C) · zoom = အခြေအနေ (context) × ကစားသူ offset · ဇာတ်လမ်း scene API
// T35: ရွေ့တဲ့ ဦးတည်ချက်က world.js ရဲ့ `W.moveAz` — ကစားသူ ကိုယ်တိုင် လှည့်တာပဲ လိုက် (`took()`), ဂိမ်းက လှည့်တာ (swing, shot ပြန်လာ) မလိုက်
//
// API (CAMERA.md §၆):  update(dt, focus, motion?) · snap(focus?) · rotate(±1) (the next 45° that way) · drag(px, py) / dragEnd() (it stays where the finger left it) · look(daz, del) · behind(yaw) · took() · zoom(k) (ကစားသူ offset)
//   context(name, on, data?)  run | ride | war | talk (data = NPC position) | room (data = { az, floor: { x0, x1, z0, z1 }, at: Vector3 }, cut; T35: its distance and height are fitted to the floor, ROOM)
//   focus(obj | Vector3, { dist, az, elev, t }) · lock(az) · shake(amp, sec) · release()   ← ဇာတ်လမ်း scene
//   T26 B1: whatever a staged shot, a talk or a room does with the angle, the side the player had is kept (`mine`) and comes back when they have the view again · swing(k) k × 45° by itself, slowly · eye(az) where the camera would stand
//   forward() / right() · tune (lil-gui ?tune — CAMERA.md §၈)
//   talkShot(speaker, listener, kind, { group, room, side, face, others, t, dry }) · releaseTalk() ← T10 talk director (CAMERA.md §၆-ခ, yangon/talk.js)
import * as THREE from 'three';

const clamp = THREE.MathUtils.clamp;
export const STEP = Math.PI / 4;
// CAMERA.md §၈ — the numbers lil-gui (?tune) edits; copy the JSON back into the doc when they feel right
export const TUNE = { followK: 3.2, azK: 9, distOutK: 2, distInK: 4, base: 11, run: 3, ride: 5, war: 2, talk: -4, room: 6,
  lookWalk: 1.2, lookJog: 1.6, lookRun: 2, lookRide: 2.5, lookK: .5, elevMin: .22, elevMax: .85, fade: .25, autoRotate: false,
  turnPx: .006, tiltPx: .004, tiltMin: .30, tiltMax: 1.2, behind: .3 }; // T35: a drag turns / tilts this many rad a px · the player's tilt keeps the height within tiltMin … tiltMax · a double tap is behind him in `behind` s
export const elevDefault = (d, t = TUNE) => t.elevMin + (t.elevMax - t.elevMin) * Math.pow(clamp((d - 5) / 19, 0, 1), .8); // close in = low and level (sky shows), far out = looking down
// T10 talk shots (CAMERA.md §၆-ခ) — ?tune 「စကားပြော」. ots: behind the listener's shoulder (back m behind them, the side offset solved
// per FOV so the speaker sits on the ⅓ line (third) and the listener's head towards the frame's edge (edge)); over otsMax m apart a
// close single instead, and a two when they stand too close for it (the listener would get under otsMin of the way out) · two: side-on
// to the pair (twoYaw towards the speaker's face) · close: the speaker's face · wide: the group, fitted + widePad m (wideYaw towards
// the speaker's face); a wide that would need more than wideMax isn't one: an ots on the speaker instead. pullMax: a camCollide
// pull-in past this share of the distance = "in a wall" — and anyone's head within peopleR m of the camera → target line, in its
// first peopleK or anywhere in front of the people talking, blocks it outright — → the other shoulder → two → wide → close; thirdPortrait / edgePortrait: the ots on a phone held
// upright; cheat / face: the director turns the speaker up to `cheat` rad towards the camera when it sees them more than `face` rad
// off their front (yangon/talk.js); roomSpan: in a cut-away room the camera stays within ± this of the open side; boxLift: the faces raised by this
// share of the half-frame (the dialogue box covers the bottom); glide: seconds per cut; headDrop: the target under the head (m)
export const TALK = { glide: .35, back: 1.0, third: 1 / 3, edge: .85, thirdPortrait: .36, edgePortrait: .8, otsFrac: .16, otsFar: 5, otsElev: .26, otsMax: 4.5, otsMin: .7, headDrop: .08,
  twoMin: 3.2, twoK: 1.9, twoPad: 1.4, twoElev: .25, twoYaw: .35, closeDist: 2.0, closeElev: .08, closeYaw: .45, wideElev: .55, wideYaw: .8, wideSpeaker: .5, widePad: 1, wideMin: 4.5, wideMax: 10,
  pullMax: .3, peopleR: .7, peopleK: .4, roomSpan: 60, boxLift: .22, cheat: 1.3, face: .9 };
// T35 C3 (issue #104): a room's view is fitted, not tabled. The distance is the smallest from which the room's floor, at the ground and at head height (head m), is inside the
// picture with `margin` of it to spare on every side, at the window's shape now; the height goes from elevSmall (a floor `small` m corner to corner) to elevBig (`big` m: the tea shop)
export const ROOM = { margin: .06, head: 1.4, small: 8, big: 17.2, elevSmall: .4, elevBig: .72, max: 40 };
const PRI = { run: 1, ride: 2, war: 3, talk: 4, room: 5 }; // scene (6) sits above them all (CAMERA.md §၂)
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// opts: base (dist at rest) · min/max (dist) · userMin/userMax (the player's zoom offset) · storageKey (remember the offset)
//       collide(target, camPos) → distance at which the camera would be inside a wall, or null (CAMERA.md §၅)
export function createOrbit(cam, { base, min = 5, max = 24, az = 0, userMin = .6, userMax = 1.6, storageKey = null, collide = null, tune = {} } = {}) {
  const t = { ...TUNE, ...tune }; if (base !== undefined) t.base = base;
  let user = 1, userEl = 0; try { if (storageKey) { user = clamp(+localStorage.getItem(storageKey) || 1, userMin, userMax); userEl = clamp(+localStorage.getItem(storageKey + '.tilt') || 0, -1, 1); } } catch {} // userEl (T35 C4): the player's tilt, an offset on the height the distance gives, kept like the zoom
  const ctx = new Set(), data = {}, look = new THREE.Vector3(), aim = new THREE.Vector3(), tmp = new THREE.Vector3(), shakeOff = new THREE.Vector3();
  let uel = userEl, dragEl = null, pGoal = 0, pAz = 0, pTurn = 0, spinT = 0; // uel: the tilt shown (it eases to userEl like the angle; to 0 in a scene's shot) · dragEl: the tilt a drag began from · T35 C2: pGoal: every change the player made to the goal angle, summed; pAz: the same, eased as the shown angle is; pTurn: what of it took() has not handed out yet
  let runT = 0, stillT = 0, refit = false, scene = null, sh = { amp: 0, t: 0, d: 1 }, clock = 0, azTalk = 0, relT = 0, talkFrom = null, mine = null; // mine: the player's own angle while something else has the view (null = they have it)
  const s = { az, azGoal: az, drag: 0, dist: t.base, el: null, target: new THREE.Vector3(), locked: false, min, max, ctx, get user() { return user; } };
  const delta = () => { // the context zoom: the highest priority wins; run + war add up (the only pair that does)
    let top = null; for (const c of ctx) if (!top || PRI[c] > PRI[top]) top = c;
    if (!top) return 0; if (top === 'war' && ctx.has('run')) return t.war + t.run; return t[top];
  };
  const roomView = () => { // T35 C3: { dist, elev } of the room we are in, worked out again when the window's shape changes (then it is a cut: refit)
    const d = data.room, f = d?.floor; if (!f || !d.at) return { dist: d?.dist ?? t.room, elev: d?.elev ?? .35 };
    const { v, h } = halfTan(), key = v + '|' + h; if (d.fit?.key === key) return d.fit;
    const el = d.elev ?? ROOM.elevSmall + (ROOM.elevBig - ROOM.elevSmall) * clamp((Math.hypot(f.x1 - f.x0, f.z1 - f.z0) - ROOM.small) / (ROOM.big - ROOM.small), 0, 1), a = d.az ?? 0, m = 1 - ROOM.margin;
    const dir = new THREE.Vector3(Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el)), rt = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)), up = new THREE.Vector3().crossVectors(dir, rt), q = new THREE.Vector3();
    let need = 0; for (const x of [f.x0, f.x1]) for (const z of [f.z0, f.z1]) for (const y of [0, ROOM.head]) { q.set(x, y, z).sub(d.at); need = Math.max(need, q.dot(dir) + Math.max(Math.abs(q.dot(rt)) / (m * h), Math.abs(q.dot(up)) / (m * v))); } /* (a point is in the picture when it is no farther off the axis than the half-picture at its depth) */
    refit = !!d.fit; return d.fit = { key, dist: d.dist ?? clamp(need, 2.5, ROOM.max), elev: el };
  };
  const goal = () => {
    if (scene?.dist) return clamp(scene.dist, 2, max);
    if (ctx.has('room')) return roomView().dist; // a designed view: the player's zoom doesn't apply
    return clamp((t.base + delta()) * user, min, max);
  };
  Object.defineProperty(s, 'distGoal', { get: goal, set(d) { user = clamp(d / Math.max(1, t.base + delta()), userMin, userMax); save(); }, enumerable: true }); // old callers (camlab) set a distance
  const save = () => { try { if (storageKey) { localStorage.setItem(storageKey, user.toFixed(3)); localStorage.setItem(storageKey + '.tilt', userEl.toFixed(3)); } } catch {} };
  const elev = () => {
    if (scene?.elev !== undefined) return scene.elev;
    if (ctx.has('room')) return roomView().elev;
    let e = elevDefault(s.dist, t); if (ctx.has('ride')) e += .1; if (ctx.has('talk')) e = Math.max(.3, e);
    return tilted(e, uel);
  };
  const tilted = (e, u) => u ? clamp(e + u, Math.min(t.tiltMin, e), Math.max(t.tiltMax, e)) : e; // T35 C4: the free view only (not a room, not a scene); lower than tiltMin shows the whole ward and puts the camera into walls
  const tiltTo = u => { let e = elevDefault(goal(), t); if (ctx.has('ride')) e += .1; userEl = clamp(u, Math.min(t.tiltMin, e) - e, Math.max(t.tiltMax, e) - e); }; // (the offset stops where the height does, so the way back starts at once)
  const uelGoal = () => scene || ctx.has('room') ? 0 : userEl; // (a story's shot and a room are seen as they were designed: the tilt eases out, and back in after)
  const dropDrag = () => { pGoal -= s.drag; s.drag = 0; dragEl = null; }; // the game takes the view in the middle of a drag: what the finger had turned goes
  const place = () => {
    const el = s.el ?? elev(); let d = s.dist;
    tmp.copy(s.target).add(shakeOff);
    const dir = new THREE.Vector3(Math.sin(s.az) * Math.cos(el), Math.sin(el), Math.cos(s.az) * Math.cos(el));
    if (collide) { const hit = collide(tmp, tmp.clone().addScaledVector(dir, d)); if (hit !== null && hit < d) d = Math.max(2.5, hit - .3); } // never inside a wall
    cam.position.copy(tmp).addScaledVector(dir, d); cam.lookAt(tmp);
  };
  const keep = () => { if (mine === null) mine = s.azGoal; }; // T26 B1: a shot with an angle of its own takes the view: remember the player's side …
  const back = cut => { if (mine === null) return; s.azGoal = s.az + wrap(mine - s.az); if (cut) s.az = s.azGoal; mine = null; }; // … and it comes back with the control (the short way round)
  const curEl = () => { const d = cam.position.distanceTo(s.target); return d > 1e-3 ? Math.asin(clamp((cam.position.y - s.target.y) / d, -1, 1)) : elev(); };
  // ---------- T10 talk shots ----------
  const halfTan = () => { const v = Math.tan(THREE.MathUtils.degToRad(cam.fov ?? 40) / 2); return { v, h: v * (cam.aspect || 1) }; };
  const flat = v => new THREE.Vector3(v.x, 0, v.z);
  const shotOf = (kind, S, L, n, group, face = null) => { // → { target, az, dist, elev } for one side n; face = the speaker's yaw (a wide / two swings towards it)
    const toward = (a, max) => face === null ? a : a + clamp(wrap(face - a), -max, max);
    const { h: th, v: tv } = halfTan(), u = flat(S).sub(flat(L)), SL = Math.max(.3, u.length()); u.divideScalar(SL);
    if (kind === 'ots' && SL > TALK.otsMax) kind = 'close'; // too far apart for one frame: a single on the speaker
    if (kind === 'ots') {
      const up = cam.aspect < 1, third = up ? TALK.thirdPortrait : TALK.third, edge = up ? TALK.edgePortrait : TALK.edge;
      // T16: the camera backs off (b grows) until the listener's head is at most otsFrac of the frame wide (a head ≈ .55 m) or otsFar m away — as far as the two can still be framed
      const want = Math.atan(th * third) + Math.atan(th * edge), dMin = Math.min(TALK.otsFar, .55 / (2 * th * TALK.otsFrac)); let b = TALK.back, hi = 0, ok = null;
      for (;;) {
        const sep = x => Math.atan(x / b) - Math.atan(x / (b + SL)); let h = Math.sqrt(b * (b + SL)), lo = 0; if (sep(h) > want) for (let i = 0; i < 24; i++) { const m = (lo + h) / 2; if (sep(m) < want) lo = m; else h = m; }
        if (sep(h) < want * TALK.otsMin) break; // (too close for one over the other's shoulder: the big heads would cover each other)
        ok = b; hi = h; if (Math.hypot(h, b) >= dMin || (b += .25) > 8) break;
      }
      if (ok === null) return shotOf('two', S, L, n, group, face);
      b = ok;
      const C = flat(L).addScaledVector(u, -b).addScaledVector(n, hi), dS = flat(S).sub(C), D = dS.length(); dS.divideScalar(D);
      const np = n.clone().addScaledVector(dS, -n.dot(dS)).normalize(), a = Math.atan(th * third);
      const axis = dS.clone().multiplyScalar(Math.cos(a)).addScaledVector(np, -Math.sin(a)); // the speaker on the ⅓ line, the listener's shoulder at the other edge
      const target = C.clone().addScaledVector(axis, D).setY(S.y - TALK.headDrop);
      return { kind, target, az: Math.atan2(-axis.x, -axis.z), dist: D / Math.cos(TALK.otsElev), elev: TALK.otsElev };
    }
    if (kind === 'close') {
      const f = u.clone().negate(), dir = f.multiplyScalar(Math.cos(TALK.closeYaw)).addScaledVector(n, Math.sin(TALK.closeYaw)).normalize();
      return { kind, target: S.clone().setY(S.y - TALK.headDrop * .5), az: Math.atan2(dir.x, dir.z), dist: TALK.closeDist, elev: TALK.closeElev };
    }
    if (kind === 'wide') {
      const all = [S, L, ...group], c = new THREE.Vector3(); let y = 0; for (const p of all) { c.add(flat(p)); y += p.y; } c.divideScalar(all.length).lerp(flat(S), TALK.wideSpeaker); y /= all.length; // centred a little towards the speaker
      let R = 0; for (const p of all) R = Math.max(R, flat(p).distanceTo(c)); R += TALK.widePad;
      const d = Math.max(TALK.wideMin, R / th, R * .8 / tv) * 1.05;
      if (d > TALK.wideMax) return shotOf('ots', S, L, n, group, face); // too spread out for one frame: not a wide, an ots on the speaker
      return { kind, target: c.setY(y - .35), az: toward(Math.atan2(n.x, n.z), TALK.wideYaw), dist: d, elev: TALK.wideElev };
    }
    // two: side-on to the pair, both in frame
    const d = Math.max(TALK.twoMin, SL * TALK.twoK, (SL + TALK.twoPad) / (2 * th));
    return { kind: 'two', target: flat(S).add(flat(L)).multiplyScalar(.5).setY((S.y + L.y) / 2 - .3), az: toward(Math.atan2(n.x, n.z), TALK.twoYaw), dist: d, elev: TALK.twoElev };
  };
  const raise = sh => { // tilt down a little (the camera stays put): the faces sit above the dialogue box, which covers the bottom of the frame
    const { target: T, az: a, dist: d, elev: e } = sh, C = T.clone().add(new THREE.Vector3(Math.sin(a) * Math.cos(e) * d, Math.sin(e) * d, Math.cos(a) * Math.cos(e) * d));
    T.y -= d * halfTan().v * TALK.boxLift; sh.dist = C.distanceTo(T); sh.elev = Math.asin(clamp((C.y - T.y) / sh.dist, -1, 1)); return sh;
  };
  const seg = new THREE.Line3(), near = new THREE.Vector3();
  const pullOf = (sh, room, heads = [], subjects = []) => { // the share of the distance a wall would take off (0 = clear, 1 = not allowed); why: wall | room | people
    const { target: T, az: a, dist: d, elev: e } = sh, dir = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
    let p = 0; sh.why = null;
    const C = T.clone().addScaledVector(dir, d); seg.set(C, T); // someone's head near the line of view, in its near part (peopleK) or in front of the people talking, hides the shot
    let front = d; for (const q of subjects) front = Math.min(front, -q.clone().sub(C).dot(dir)); // how far the nearest of them is, along the view
    sh.clear = Infinity; // (blocked by people everywhere: the try whose blocker stands furthest off the line wins)
    for (const h of heads) { const t = seg.closestPointToPointParameter(h, true), r = seg.at(t, near).distanceTo(h); if (r < TALK.peopleR && (t < TALK.peopleK || t * d < front - .4)) { sh.why = 'people'; sh.clear = Math.min(sh.clear, r); } }
    if (sh.why === 'people') return 1;
    if (collide) { const hit = collide(T, C); if (hit !== null && hit < d) { p = Math.max(p, 1 - Math.max(0, hit - .3) / d); sh.why = 'wall'; } }
    if (room) { // a cut-away room (rooms.js): walls at x0 and z0 only; the camera stays in front of them and on the open half
      if (Math.abs(wrap(a - room.open)) > THREE.MathUtils.degToRad(TALK.roomSpan) + 1e-6) { sh.why = 'room'; return 1; }
      for (const [k, w] of [['x', room.x0], ['z', room.z0]]) if (dir[k] < 0) { const reach = (T[k] - w - .25) / -dir[k]; if (reach < d) { const q = 1 - Math.max(0, reach) / d; if (q > p) { p = q; sh.why = 'room'; } } }
    }
    return p;
  };
  const fit = (sh, room) => { // a room: two / close / wide swing round into the open half (an ots has to be where it is: it falls back instead)
    if (room && sh.kind !== 'ots') { const off = wrap(sh.az - room.open), span = THREE.MathUtils.degToRad(TALK.roomSpan); if (Math.abs(off) > span) sh.az = room.open + Math.sign(off) * span; }
    return sh;
  };
  const sideOf = (S, L) => { const u = flat(S).sub(flat(L)).normalize(); return new THREE.Vector3(-u.z, 0, u.x); };
  function talkPlan(S, L, kind, group, room, side, face, others) {
    const n0 = sideOf(S, L); let n = n0;
    const heads = sh => sh.kind === 'ots' ? others : [...others, L]; // (an ots has the listener's shoulder in front on purpose)
    const pull = sh => pullOf(sh, room, heads(sh), sh.kind === 'ots' ? [S] : [S, L]);
    if (side) { if (n.dot(side) < 0) n = n0.clone().negate(); }
    else { // a new scene: the clearer side; equally clear → the one that sees the speaker's face, then the one nearer the open side (a room) / where the camera is now
      const a = raise(fit(shotOf(kind, S, L, n0, group, face), room)), b = raise(fit(shotOf(kind, S, L, n0.clone().negate(), group, face), room)), pa = pull(a), pb = pull(b);
      const sees = sh => face === null ? 0 : Math.abs(wrap(face - sh.az)), near = sh => Math.abs(wrap(sh.az - (room ? room.open : s.az)));
      const pickA = Math.abs(pa - pb) > .05 ? pa < pb : Math.abs(sees(a) - sees(b)) > .1 ? sees(a) < sees(b) : near(a) <= near(b);
      n = pickA ? n0 : n0.clone().negate();
    }
    const other = n.clone().negate(), tries = kind === 'wide' ? [['wide', n], ['wide', other], ['two', n], ['two', other], ['close', n]]
      : kind === 'two' ? [['two', n], ['two', other], ['wide', n], ['close', n], ['close', other]]
      : [[kind, n], [kind, other], ['two', n], ['two', other], ['wide', n], ['close', n], ['close', other]]; // the other shoulder, then side-on, then the group, last a single (short: rarely blocked)
    let best = null, pull0 = null, why0 = null;
    for (let i = 0; i < tries.length; i++) {
      const sh = shotOf(tries[i][0], S, L, tries[i][1], group, face);
      raise(fit(sh, room)); const p = pull(sh); if (pull0 === null) { pull0 = p; why0 = sh.why; }
      if (!best || p < best.pull - 1e-3 || p - best.pull < 1e-3 && sh.clear > best.clear) best = { ...sh, pull: p, fallback: i, flip: tries[i][1] !== n };
      if (p <= TALK.pullMax) { best = { ...sh, pull: p, fallback: i, flip: tries[i][1] !== n }; break; }
    }
    return { ...best, side: n, pull0, why0 };
  }
  const o = {
    state: s, tune: t,
    get az() { return s.az; },
    rotate(dir) { if (s.locked) return; const a = (s.azGoal + s.drag) / STEP, to = (dir > 0 ? Math.floor(a + 1e-4) + 1 : Math.ceil(a - 1e-4) - 1) * STEP - s.drag; pGoal += to - s.azGoal; s.azGoal = to; mine = null; }, // T35 C5: Z / C, to the next multiple of 45° that way (the view may stand at any angle now)
    drag(px, py = 0) { if (s.locked) return; const d = -px * t.turnPx; pGoal += d - s.drag; s.drag = d; dragEl ??= userEl; tiltTo(dragEl - py * t.tiltPx); }, // the view follows the finger: sideways turns it, up and down tilts it (finger up = more from above) …
    dragEnd() { s.azGoal += s.drag; s.drag = 0; if (dragEl !== null) { dragEl = null; save(); } if (!s.locked) mine = null; }, // … and stays where the finger left it (T35: no snap)
    look(daz, del = 0) { if (s.locked) return; s.azGoal += daz; pGoal += daz; mine = null; tiltTo(userEl + del); save(); }, // two fingers on a trackpad
    behind(yaw) { if (!o.free) return; const d = wrap(yaw + Math.PI - s.azGoal); s.azGoal += d; pGoal += d; mine = null; spinT = t.behind; }, // T35 C7: round behind his back (yaw = the way he faces), because the player asked
    took() { const d = pTurn; pTurn = 0; return d; }, // how far the shown angle has turned by the player's own hand since the last call (world.js: W.moveAz goes with it, C2)
    get tilt() { return userEl; },
    zoom(k) { user = clamp(user * k, userMin, userMax); save(); },                    // the player's offset, kept through every context
    context(name, on, d) {
      const had = ctx.has(name);
      if (on) { ctx.add(name); if (d !== undefined) data[name] = d; } else { ctx.delete(name); delete data[name]; }
      if (name === 'room' && on !== had) { // in / out of a shop is a cut, not a glide
        if (on) { keep(); o.lock(d?.az ?? 0); s.dist = roomView().dist; } else { s.locked = !!scene?.lock; if (!scene) back(true); s.dist = goal(); }
        place();
      }
    },
    lock(a = null) { s.locked = a !== null; if (s.locked) { dropDrag(); s.az = s.azGoal = a; pAz = pGoal; } },
    focus(obj, { dist, az: fa, elev: fe, t: ft = .6 } = {}) {
      if (scene?.talk) { const f = talkFrom; talkFrom = null; scene = null; s.locked = !!f?.locked; if (f) s.azGoal = s.az + wrap(f.az - s.az); } // T26 B1: a story shot straight after a line: the talk's own angle and lock go first (they used to stay for good)
      if (fa !== undefined) keep();
      scene = { obj, dist, elev: fe, k: 3 / Math.max(.05, ft), lock: fa !== undefined }; if (fa === undefined) return;
      if (ft <= .05) { o.lock(fa); return; }
      /* T26 B3: the angle glides with the rest (it was cut while the target was still on its way); from 9 m and more it is a jump, out of black */
      const T = obj.isObject3D ? obj.getWorldPosition(new THREE.Vector3()) : obj, e = elev(), d = goal(), C = new THREE.Vector3(Math.sin(fa) * Math.cos(e), Math.sin(e), Math.cos(fa) * Math.cos(e)).multiplyScalar(d).add(T);
      s.locked = true; dropDrag(); s.azGoal = s.az + wrap(fa - s.az); if (C.distanceTo(cam.position) > 9) o.jump(); else { if (s.el === null) s.el = curEl(); scene.glide = true; } },
    shake(amp = .12, sec = .15) { sh = { amp, t: sec, d: sec }; },
    release() { // the player has it back, on the side they had (B1), in ~.5 s; the previous context comes back by itself
      const wasLocked = scene?.lock; if (scene) { relT = .5; if (s.el === null) s.el = curEl(); } scene = null; if (wasLocked && !ctx.has('room')) s.locked = false; if (!ctx.has('room')) back(); },
    swing(k) { if (!s.locked) { s.azGoal += k * STEP; relT = .7; if (s.el === null) s.el = curEl(); } },
    face(a) { mine = null; s.azGoal = s.az + wrap(a - s.az); relT = .7; if (s.el === null) s.el = curEl(); }, // the player's side from now on: a (1-10's chase: along the lane)
    eye(a, out = new THREE.Vector3()) { const d = goal(), e = tilted(elevDefault(d, t) + (ctx.has('ride') ? .1 : 0), userEl); /* (C4: with the player's tilt, or it probes a camera that is not there) */ out.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); tmp.copy(s.target); const hit = collide ? collide(tmp, tmp.clone().addScaledVector(out, d)) : null; return out.multiplyScalar(hit !== null && hit < d ? Math.max(2.5, hit - .3) : d).add(s.target); },
    get free() { return !scene && !s.locked && !ctx.has('room') && !s.drag; },
    snap(focus) { if (focus) s.target.copy(focus); s.az = s.azGoal + s.drag; pTurn += pGoal - pAz; pAz = pGoal; uel = uelGoal(); s.dist = goal(); s.el = null; relT = 0; place(); },
    // T10: a talk director's shot. speaker / listener = head positions (Vector3); group = more heads (wide); room = { open, x0, z0 }
    // (a cut-away room: walls only at x0 and z0, the camera stays on the open side); side = the scene's side of the line of action
    // (a ground Vector3, kept for the whole scene — the 180° rule), null = pick the clearer one. t = glide seconds (0 = a cut).
    // Returns { kind, side, pull0 (the first choice's pull-in), pull, fallback, az, dist, elev, target }; dry = only measure.
    talkShot(S, L, kind = 'ots', { group = [], room = null, side = null, face = null, others = [], t: gt = TALK.glide, dry = false, free = null } = {}) {
      const r = talkPlan(S, L, kind, group, room, side, face, others);
      if (free) Object.assign(r, free, { pull: 0, kind: free.kind ?? r.kind }); // T23a: the director's own framing search (talk.js refine): az / dist / elev it found, nothing pulled in
      if (dry) return r;
      if (!scene?.talk) { keep(); talkFrom = { az: s.azGoal, scene, locked: s.locked }; } // what the camera was doing (a story focus() too): back to it after the talk
      const goalAz = s.az + wrap(r.az - s.az);
      scene = { obj: r.target, dist: r.dist, elev: r.elev, k: 3 / Math.max(.05, gt), lock: true, talk: true, glide: gt > 0 };
      s.locked = true; dropDrag(); s.azGoal = goalAz;
      if (gt <= 0) { s.az = goalAz; s.dist = r.dist; s.el = null; s.target.copy(r.target); place(); } // a cut (zone.fast)
      else if (s.el === null) s.el = curEl();
      return r;
    },
    releaseTalk({ t: rt = .5 } = {}) { // the director is done: back to the follow camera (or the room's view) in ~rt s
      if (!scene?.talk) return;
      scene = null; relT = rt;
      const f = talkFrom; talkFrom = null;
      if (f?.scene) { scene = f.scene; s.locked = f.locked; s.azGoal = s.az + wrap(f.az - s.az); } // a story shot was on when the talk began: it comes back
      else if (ctx.has('room')) { const a = data.room?.az ?? 0; s.locked = true; s.azGoal = s.az + wrap(a - s.az); }
      else { s.locked = false; back(); }
    },
    get talking() { return !!scene?.talk; },
    get shot() { return !!scene; }, // a story shot or a line's (T27 P1: everybody in it is drawn in full)
    jump() { if (!scene) return; s.target.copy(scene.obj.isObject3D ? scene.obj.getWorldPosition(tmp) : scene.obj); s.az = s.azGoal; s.dist = goal(); s.el = null; uel = uelGoal(); place(); o.onJump?.(); }, // to where the shot is, at once (T26 B3; main.js: out of black)
    // motion: { dir (ground, normalised, or null), kind: 'walk' | 'jog' | 'run' | 'ride' }
    update(dt, focus, motion = null) {
      clock += dt;
      // run: on after .3 s of running, off after 1 s of not (CAMERA.md §၂)
      if (motion?.kind === 'run' && motion.dir) { runT += dt; stillT = 0; if (runT > .3) ctx.add('run'); }
      else { runT = 0; stillT += dt; if (stillT > 1) ctx.delete('run'); }
      // look-ahead: a little of the way you're heading, slowly (≈ 2 s)
      const L = !motion?.dir ? 0 : motion.kind === 'ride' ? t.lookRide : motion.kind === 'run' ? t.lookRun : motion.kind === 'jog' ? t.lookJog : t.lookWalk;
      aim.set(0, 0, 0); if (L) aim.copy(motion.dir).multiplyScalar(L);
      look.lerp(aim, 1 - Math.exp(-dt * t.lookK));
      // where to look: a scene's subject, the two of you in a talk, else you (+ look-ahead)
      const glide = scene?.glide || relT > 0, gk = scene?.glide ? scene.k : 6; if (relT > 0) relT -= dt; // T10: a talk cut glides target, angle, distance and height together
      if (scene) { const p = scene.obj.isObject3D ? scene.obj.getWorldPosition(tmp) : tmp.copy(scene.obj); s.target.lerp(p, 1 - Math.exp(-dt * scene.k)); }
      else {
        aim.copy(focus); if (!ctx.has('room')) aim.add(look); /* T35: a room's view is fitted to its floor: it does not lean after him */
        if (ctx.has('talk') && data.talk) aim.copy(focus).add(data.talk).multiplyScalar(.5).setY(focus.y);
        s.target.lerp(aim, 1 - Math.exp(-dt * (glide ? Math.max(gk, t.followK) : t.followK)));
      }
      // talk: swing up to ±20° so the two faces are side by side (back to 0 after)
      let want = 0;
      if (ctx.has('talk') && data.talk && !s.locked) {
        const a = Math.atan2(data.talk.x - focus.x, data.talk.z - focus.z); // the line you → them
        const p1 = wrap(a + Math.PI / 2 - s.azGoal), p2 = wrap(a - Math.PI / 2 - s.azGoal);
        want = clamp(Math.abs(p1) < Math.abs(p2) ? p1 : p2, -.35, .35);
      }
      azTalk += (want - azTalk) * (1 - Math.exp(-dt * 3));
      const ak = 1 - Math.exp(-dt * (glide ? Math.max(gk, t.azK) : spinT > 0 ? Math.max(t.azK, 4.6 / t.behind) : t.azK)); if (spinT > 0) spinT -= dt; // (a double tap: there within t.behind s)
      s.az += (s.azGoal + s.drag + azTalk - s.az) * ak;
      { const d = (pGoal - pAz) * ak; pAz += d; pTurn += d; } uel += (uelGoal() - uel) * ak; // T35 C2: the part of this step that was the player's own turn; the tilt eases with it
      const g = goal(); if (refit) { refit = false; if (!scene && relT <= 0) s.dist = g; } /* T35: a room whose window changed shape */ s.dist += (g - s.dist) * (1 - Math.exp(-dt * (glide ? gk : g > s.dist ? t.distOutK : t.distInK))); // out quick (see ahead when you run), in slow
      if (glide) { const e = elev(); s.el = (s.el ?? e) + (e - (s.el ?? e)) * (1 - Math.exp(-dt * gk)); } else s.el = null; // the height eases only in a talk glide (other scenes cut it, as before)
      if (sh.t > 0) { sh.t -= dt; const k = sh.amp * Math.max(0, sh.t / sh.d); shakeOff.set(Math.sin(clock * 47) * k, Math.sin(clock * 53) * k * .5, Math.cos(clock * 41) * k); } else shakeOff.set(0, 0, 0);
      place();
    },
    // ground-plane directions from the angle on screen right now (input y = away from the camera)
    forward(v = new THREE.Vector3()) { return v.set(-Math.sin(s.az), 0, -Math.cos(s.az)); },
    right(v = new THREE.Vector3()) { return v.set(Math.cos(s.az), 0, -Math.sin(s.az)); },
  };
  return o;
}
