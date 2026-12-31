// yangon/m2.js — M2, the cat Shwe Wa (scene 1-5 · docs/plans/T34-m2-search.md · DAY1.md §၆). U Ba Tin's ginger cat has been gone since the
// morning. She sits high on the banyan in the west square from the first second and is not seen from the game's high camera. You find the part of the ward
// by calling her (she answers within 14 m: a chip at the screen's edge), by asking the kids at play (a bubble: a cat chip and an arrow, or ✗) and by reading
// what she left (wet prints from three puddles, thanaka prints from May Thu's stone). Nothing is locked to an order; no goal marker during the search.
// Under the tree you look up (one made shot); Cho Cho knows she likes dried fish; the vegetable seller gives one; she comes down, eats, shakes herself over
// Cho Cho and follows you. The walk home is the game: five hearts over her, she heels at a walk and sits down if you run; things on the way take her eye
// (a zone, a faint ring) and a piece of fish wins her back. Then U Ba Tin, and the amplifier carried with Phoe Kyaw (pair.js).
// A checkpoint is kept once she is found (S.m2). createM2(deps) → { mission, cleanup, stage(home), shots, spots, debug }
import { CAT_COATS } from '../critters.js?v=27';
import { pair } from './pair.js?v=1';
import { hang } from '../props.js?v=8'; // the Blender props (docs/PROPS.md)
import { M2 as AT } from './layout.js?v=6'; // T27 P0: every place in the ward
import { ChibiAnimator, ONESHOT } from '../chibi.js?v=51';
import { makeBike, seatOn } from '../bike.js?v=10';

// ---------- poses of this file, put onto the shared animator the way play.js does it: nobody here says a word ----------
const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2, c01 = t => Math.min(1, Math.max(0, t)), env = (t, T, a = .3, b = .4) => ease(c01(t / a)) * (1 - ease(c01((t - (T - b)) / b)));
ONESHOT.pointway = 3.0; // a held point: he has turned the way he means, the right arm out level along it (anim.wayDir: how far round from straight ahead, rad, + = his left: the glb's arm goes there by IK)
ChibiAnimator.prototype._pointway = function (p, t) { const k = env(t, ONESHOT.pointway), a = this.wayDir || 0, j = k > .9 ? .04 * Math.sin(t * 16) : 0;
  if (this.ch.glb && this._ikHand) { this._ikHand(a > .25 ? 'L' : 'R', Math.sin(a) * .95, -.06 + j * .3, Math.cos(a) * .95, k); return Object.assign(p, { spineRy: (p.spineRy ?? 0) + a * .35 * k, headRy: (p.headRy ?? 0) + a * .5 * k }); }
  return Object.assign(p, { armRx: p.armRx + (-1.5 + j - p.armRx) * k, armRz: (p.armRz ?? 0) * (1 - k) - .1 * k, elbowR: (p.elbowR ?? 0) * (1 - k) - .06 * k, handRz: 0, spineRx: (p.spineRx ?? 0) + .07 * k, headRx: (p.headRx ?? 0) - .05 * k, expr: 'normal', mouth: k > .5 ? 'open' : 'smile' }); };
ONESHOT.nohead = 1.5; // 「မဟုတ်ဘူး」/「မတွေ့ဘူး」: the head from side to side, three times
ChibiAnimator.prototype._nohead = function (p, t) { const k = env(t, ONESHOT.nohead, .15, .3); return Object.assign(p, { headRy: (p.headRy ?? 0) + .55 * k * Math.sin(t * 12.6), headRx: (p.headRx ?? 0) + .06 * k, expr: 'normal', mouth: 'smile' }); };
ONESHOT.peer = 2.6; // a hand over the eyes, looking far the way she has turned (Cho Cho, when nobody has found anything for a while)
ChibiAnimator.prototype._peer = function (p, t) { const k = env(t, ONESHOT.peer);
  if (this.ch.glb && this._ikHand) { this._ikHand('R', -.06, .34, .2, k); return Object.assign(p, { spineRx: (p.spineRx ?? 0) + .14 * k, headRx: (p.headRx ?? 0) - .06 * k }); }
  return Object.assign(p, { armRx: p.armRx + (-2.25 - p.armRx) * k, armRz: (p.armRz ?? 0) * (1 - k) + .32 * k, elbowR: (p.elbowR ?? 0) * (1 - k) - 1.75 * k, handRz: 0, spineRx: (p.spineRx ?? 0) + .14 * k, headRx: (p.headRx ?? 0) - .06 * k, expr: 'normal', mouth: 'smile' }); };
ONESHOT.lookup = 2.4; // the head back: up into the tree
ChibiAnimator.prototype._lookup = function (p, t) { const k = env(t, ONESHOT.lookup, .35, .45); return Object.assign(p, { headRx: (p.headRx ?? 0) - .62 * k, spineRx: (p.spineRx ?? 0) - .1 * k, mouth: k > .6 ? 'o' : 'smile' }); };

const GOAL = { find: 'ရွှေဝါကို ရှာ — ခေါ်၊ မေး၊ ခြေရာ ကြည့်', fish: 'ငါးခြောက် — ဈေးသည်ဆီ', put: 'ငါးခြောက် ချ — ညောင်ပင်အောက်', home: 'ရွှေဝါကို ဦးဘတင့်ဆီ ခေါ်သွား', amp: 'အသံချဲ့စက် — ဖိုးကျော်နဲ့ မ', carry: 'ကွက်လပ်ဆီ သယ်' };
const LABEL = { call: 'ရွှေဝါ!', ask: 'မေးမယ်', up: 'အပေါ် ကြည့်', beg: 'ငါးခြောက် တောင်း', put: 'ငါးခြောက် ချ', show: 'ငါးခြောက် ပြ', uncle: 'ဦးဘတင်', lift: 'မ', down: 'ချ' };
const COAT = { ginger: CAT_COATS[0].main, grey: CAT_COATS[1].main }, INK = '#5a3550', NO = '#c8553d';
const CALL_EVERY = 2.5, CHIP = [30, 42, 56]; // seconds between two calls · her answer's chip: 14 m, 10 m, 5 m
const HEEL = 1.0, SIDE = .6, BACK = 1.0, DRAIN = 3, FILL = 6, NEAR = 2.3, RISE = 4, SQUAT = 5, CAP = { normal: [3, 3], easy: [2, 5] }; // the walk home: she walks this far behind you, the friends this much farther · a zone empties the hearts in … s, they come back in … · this near her you can show the fish · she gets up again when you are back within … m · out of fish: squat by her … s · [zones on a way home, pieces] per level
const HINT = [45, 90, 150], PRINT = .3, READ = 2, WET = '#2c3a4c', THANAKA = '#e9c64a'; // seconds without a new clue: Cho Cho looks, the map flashes, the marker stands (the easy level: half) · a print every … m · a trace is read this near its start

// the pictures of this mission: a cat's head in her coat's colour (with her bell or without), an arrow (it points +x: turned by css), a cross
const catSvg = (c, bell) => `<svg viewBox="-12 -13 24 26"><path d="M-8-3L-9-11L-3-7Q0-8 3-7L9-11L8-3Q10 1 8 5Q4 9 0 9Q-4 9-8 5Q-10 1-8-3Z" fill="${c}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="-3.4" cy="0" r="1.2" fill="#3a2a2e"/><circle cx="3.4" cy="0" r="1.2" fill="#3a2a2e"/><path d="M-1.2 3L1.2 3L0 4.4Z" fill="#e8848a"/>${bell ? `<circle cx="0" cy="9.6" r="2.4" fill="#f2c14e" stroke="${INK}" stroke-width="1.2"/>` : ''}</svg>`;
const ARROW = `<svg viewBox="-12 -12 24 24"><path d="M11 0L-2-8L-2-3L-10-3L-10 3L-2 3L-2 8Z" fill="${INK}"/></svg>`;
const CROSS = `<svg viewBox="-12 -12 24 24"><path d="M-7-7L7 7M7-7L-7 7" stroke="${NO}" stroke-width="4.4" stroke-linecap="round"/></svg>`;

// deps: W, hud, day, crew, life, PEOPLE, L (set.js), cart (the customers' side of the vegetable cart), put, face, wait, jet, holdable, take, letGo, stray (the grey cat of the lane), pets (W.pets), playing() (a story line is on),
// bubble(text, at, secs) (main.js cueBubble: a line that needs no tap), save() (the checkpoint), swing() (play.js's pendulum under the girl on the swing set), list (list.js: her picture is the first card on May Thu's paper while she is looked for)
export function createM2({ W, hud, day, crew, life, PEOPLE, L, cart, put, face, wait, jet, holdable, take, letGo, stray, playing, bubble = () => {}, save = () => {}, swing = () => null, list = null }) {
  const { THREE, scene, mesh, cyl, bubbleTex } = W, V = (x, z, y = 0) => new THREE.Vector3(x, y, z);
  const { hero, ubatin: uncle, phoekyaw, chocho, ngazwe, maythu } = PEOPLE, FOUR = [ngazwe, maythu, phoekyaw, chocho];
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), hp = hero.g.position;
  let seed = 340534; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; // dice of its own
  // ---------- where things are ----------
  const TREE = V(...AT.tree), PERCH = [{ at: V(...AT.perch), base: V(AT.tree[0], AT.tree[1]), ry: AT.perchRy }]; // (a list: the checks walk it)
  const UNCLE = V(L.UNCLE.x + .95, L.UNCLE.z), AMP = V(L.AMP.at.x + .8, L.AMP.at.z), LOT = V(L.STAGE.x - .4, L.STAGE.z - 2.3), CUSHION = V(L.UNCLE.x - .3, L.UNCLE.z - .3); // press points on the ground · her cushion by his feet
  cyl(.22, .24, .07, '#c8553d', CUSHION.x, .02, CUSHION.z, 12); // 「အသံချဲ့စက် ဘေးမှာ ဗလာ ကြောင်ခုံ」

  // ---------- Shwe Wa: ginger, white socks, a bell on a red collar ----------
  const cat = W.addPet('cat', 'house', CUSHION.x, CUSHION.z, { coat: CAT_COATS[0], socks: true }); cat.held = 'm2'; cat.g.visible = false; // held: world.js leaves her to us
  { const n = cat.ch.neck, o = { parent: n, cast: false }; mesh(new THREE.TorusGeometry(.052, .012, 6, 14), '#c8553d', 0, .012, .012, o).rotation.x = Math.PI / 2 - .5; mesh(new THREE.SphereGeometry(.02, 8, 6), '#f2c14e', 0, -.03, .055, o); }
  const others = () => W.pets.filter(c => c !== cat && !c.ch.dog && c.g.visible); // the ward's other cats: they answer a call too
  const meow = W.speak(new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTex('ညောင်~'), depthWrite: false }))); meow.scale.set(1.3, .42, 1); meow.position.y = .7; meow.visible = false; stray.g.add(meow); // script row ၃'s meow is the stray's

  // ---------- this mission's own bubbles and chips (HTML over the picture, like main.js's cue bubbles: they show in a made shot too) ----------
  const css = document.createElement('style'); css.textContent = `.m2b{position:fixed;z-index:6;left:0;top:0;display:none;align-items:center;gap:3px;padding:3px 9px;border:2px solid ${INK};border-radius:14px;background:#fff6ea;color:${INK};font:16px/1.4 "Noto Sans Myanmar",sans-serif;white-space:nowrap;pointer-events:none;transform:translate(-50%,-100%)}
    .m2b.s{font-size:12px;padding:1px 7px;border-width:1.5px}.m2b svg{width:26px;height:26px;flex:none}.m2b b{font-size:20px}
    .m2c{position:fixed;z-index:3;left:0;top:0;display:none;align-items:center;justify-content:center;border:2px solid ${INK};border-radius:50%;background:#fff6ea;pointer-events:none;transform:translate(-50%,-50%);box-shadow:0 2px 0 rgba(90,53,80,.18)}
    .m2c svg{width:74%;height:74%}.m2c i{position:absolute;left:50%;top:50%;width:46%;height:46%;margin:-23% 0 0 -23%}.m2c i svg{width:100%;height:100%}`;
  document.head.appendChild(css);
  // her picture, so that everybody knows whom to look for: ginger, white socks, a bell. The first card on May Thu's list (the open paper and the pin) while the mission runs
  const CARD = `<svg viewBox="0 0 64 64"><rect x="1" y="1" width="62" height="62" rx="6" fill="#fff6ea" stroke="${INK}" stroke-width="2"/><path d="M40 50Q56 50 53 34" fill="none" stroke="${COAT.ginger}" stroke-width="5" stroke-linecap="round"/><path d="M19 54Q14 36 24 30L40 30Q50 36 45 54Z" fill="${COAT.ginger}" stroke="${INK}" stroke-width="1.6"/><path d="M21 19L19 7L28 13Q32 12 36 13L45 7L43 19Q46 25 43 30Q38 35 32 35Q26 35 21 30Q18 25 21 19Z" fill="${COAT.ginger}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="27" cy="23" r="1.8" fill="#3a2a2e"/><circle cx="37" cy="23" r="1.8" fill="#3a2a2e"/><path d="M30.4 27L33.6 27L32 29Z" fill="#e8848a"/><path d="M24 33Q32 38 40 33" fill="none" stroke="#c8553d" stroke-width="2.6"/><circle cx="32" cy="38" r="3" fill="#f2c14e" stroke="${INK}" stroke-width="1.2"/><ellipse cx="25" cy="54" rx="5" ry="3.2" fill="#fff" stroke="${INK}" stroke-width="1.4"/><ellipse cx="39" cy="54" rx="5" ry="3.2" fill="#fff" stroke="${INK}" stroke-width="1.4"/></svg>`;
  const cards = list?.el ? [[list.el.paper.querySelector('.sheet') ?? list.el.paper, 'width:76px;height:76px;float:right;margin:2px 4px 6px 10px;transform:rotate(4deg)'], [list.el.pin, 'position:absolute;right:-14px;bottom:-16px;width:34px;height:34px;transform:rotate(6deg)']].map(([at, style]) => { const e = document.createElement('i'); e.className = 'm2card'; e.setAttribute('aria-hidden', 'true'); e.style.cssText = 'display:block;' + style; e.innerHTML = CARD; e.hidden = true; at.insertBefore(e, at.firstChild); return e; }) : [];
  const card = on => { for (const e of cards) e.hidden = !on; };
  const bubs = [], chips = [], q3 = new THREE.Vector3(), q4 = new THREE.Vector3(), er = new THREE.Vector3(), ef = new THREE.Vector3();
  // a bubble over a point of the world for `secs` of game time; html: what is in it; way: [dx, dz] turns its arrow that way on the screen
  function bub(html, at, secs = 2.4, { small = false, way = null } = {}) { const el = document.createElement('div'); el.className = 'm2b' + (small ? ' s' : ''); el.innerHTML = html; document.body.appendChild(el); const b = { el, at, end: W.time() + secs, way, arrow: el.querySelector('u') }; bubs.push(b); return b; }
  // a chip at the screen's edge on the side a sound came from: n 0..2 its size; right over you (her, under 5 m) it stands at the top and points up
  function chip(from, n, colour, bell) { const el = document.createElement('div'); el.className = 'm2c'; el.dataset.cat = bell ? 'her' : 'other'; el.dataset.n = n; el.style.width = el.style.height = CHIP[n] + 'px'; el.innerHTML = catSvg(colour, bell) + `<i>${ARROW}</i>`; document.body.appendChild(el); chips.push({ el, from: from.clone(), end: W.time() + 2.4, up: bell && n === 2, i: el.querySelector('i') }); }
  function drawOver() {
    const T = W.time(), w = innerWidth, h = innerHeight;
    for (let i = bubs.length - 1; i >= 0; i--) { const b = bubs[i]; if (T > b.end) { b.el.remove(); bubs.splice(i, 1); continue; }
      const p = q3.copy(typeof b.at === 'function' ? b.at() : b.at); q4.copy(p).project(W.cam); const on = q4.z < 1 && Math.abs(q4.x) < 1.05 && Math.abs(q4.y) < 1.05; b.el.style.display = on ? 'flex' : 'none'; if (!on) continue;
      const x = (q4.x * .5 + .5) * w, y = (-q4.y * .5 + .5) * h; b.el.style.left = x.toFixed(0) + 'px'; b.el.style.top = (y - 8).toFixed(0) + 'px';
      if (b.arrow && b.way) { q4.set(p.x + b.way[0] * 2, p.y, p.z + b.way[1] * 2).project(W.cam); b.arrow.style.transform = `rotate(${Math.atan2((-q4.y * .5 + .5) * h - y, (q4.x * .5 + .5) * w - x).toFixed(3)}rad)`; } }
    for (let i = chips.length - 1; i >= 0; i--) { const c = chips[i]; if (T > c.end) { c.el.remove(); chips.splice(i, 1); continue; }
      let ux = 0, uy = -1; if (!c.up && W.orbit) { W.orbit.right(er); W.orbit.forward(ef); const dx = c.from.x - hp.x, dz = c.from.z - hp.z, sx = dx * er.x + dz * er.z, sy = -(dx * ef.x + dz * ef.z), l = Math.hypot(sx, sy) || 1; ux = sx / l; uy = sy / l; }
      const r = Math.min((w / 2 - 50) / (Math.abs(ux) || 1e-6), (h / 2 - 64) / (Math.abs(uy) || 1e-6)); c.el.style.display = 'flex'; c.el.style.left = (w / 2 + ux * r).toFixed(0) + 'px'; c.el.style.top = (h / 2 + uy * r).toFixed(0) + 'px';
      c.i.style.transform = `translate(${(ux * 105).toFixed(0)}%,${(uy * 105).toFixed(0)}%) rotate(${Math.atan2(uy, ux).toFixed(3)}rad)`; c.el.style.opacity = Math.min(1, (c.end - T) / .4); }
  }
  const wipe = () => { for (const b of bubs.splice(0)) b.el.remove(); for (const c of chips.splice(0)) c.el.remove(); };

  // ---------- state ----------
  const M = { on: false, phase: 'off', easy: false, auto: false, found: false, moving: false, out: null, callT: 0, calls: 0, heard: 0, hint: false, waiters: [], meowT: 2, asked: [], wrong: [], read: [], hintT: 0, stage: 0, led: false, mark: null, prints: 0 };
  const until = f => new Promise(r => M.waiters.push({ f, r }));
  const live = () => !hud.busy() && !playing(); // the clocks stop while a line, the list, a menu or a cinematic is up
  const queue = []; const later = (s, f) => queue.push({ t: s, f }); // game time: it stands still with the game
  const friends = () => crew.following ? FOUR.filter(m => m.g.visible && !m.paired) : [];
  const head = c => V(c.g.position.x, c.g.position.z, c.g.position.y + 1.5 * c.g.scale.y);

  // ---------- 3.1 calling: he cups a hand and calls; the friends near him echo it; she answers within 14 m, another cat within 10 ----------
  function call() {
    if (M.callT > 0 || hero.anim.one && hero.anim.one !== 'jump') return; M.callT = CALL_EVERY; M.calls++;
    hero.anim.play('call'); bub(LABEL.call, () => head(hero), 1.3);
    friends().filter(m => dist(m.g.position, hp) < 6 && !m.anim.one).forEach((m, i) => later(.35 + i * .22, () => { if (!M.on || m.anim.one) return; m.anim.play('call'); bub(LABEL.call, () => head(m), 1.0, { small: true }); }));
    later(.9, answer);
  }
  function answer() {
    if (!M.on) return; const d = dist(hp, cat.g.position);
    if (M.phase === 'search' && d <= AT.hear) { chip(cat.g.position, d < 5 ? 2 : d < 10 ? 1 : 0, COAT.ginger, true); W.onFx?.('icebell', cat.g.position); cat.anim.emote?.('note', 1.2); M.heard++; clue('heard'); } // a meow and her bell
    for (const c of others()) { const e = dist(hp, c.g.position); if (e > AT.other) continue; chip(c.g.position, e < 5 ? 2 : 1, c.ch.opts.coat.main, false); c.anim.emote?.('note', 1); if (c === stray) { meow.visible = true; M.meowT = 1.4; } } // a plain meow, no bell
  }

  // ---------- 3.3 traces: prints only where she crossed water, and from May Thu's thanaka stone. They fade along their way, so their direction reads ----------
  // (four sheets of prints, one per strength: the pool is 4 × 50)
  const BANDS = [.88, .64, .42, .24].map(o => { const m = new THREE.InstancedMesh(new THREE.CircleGeometry(.1, 10).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: o, depthWrite: false }), 50); m.count = 0; m.frustumCulled = false; scene.add(W.keep(m)); return m; });
  const pm = new THREE.Matrix4(), pq = new THREE.Quaternion(), ps = new THREE.Vector3(), pp = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), pc = new THREE.Color();
  function prints(pts, colour) { // ovals left / right in turn along a path of [x, z, (y: on a stone, on a wall's top)]; → how many
    const len = pts.slice(1).reduce((s, b, i) => s + Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1]), 0); let side = 1, done = 0, n = 0; pc.set(colour);
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / d, uz = (b[1] - a[1]) / d; pq.setFromAxisAngle(UP, Math.atan2(ux, uz));
      for (let t = (PRINT - done % PRINT) % PRINT; t < d; t += PRINT) { const k = (done + t) / len, m = BANDS[Math.min(3, Math.floor(k * 4))]; if (m.count >= 50) continue; side = -side;
        const x = a[0] + ux * t - uz * .07 * side, z = a[1] + uz * t + ux * .07 * side, y = a[2] !== undefined && b[2] !== undefined ? a[2] + (b[2] - a[2]) * t / d : W.ground(x, z);
        pm.compose(pp.set(x, y + .016, z), pq, ps.set(1 - .25 * k, 1, 1.35 - .3 * k)); m.setMatrixAt(m.count, pm); m.setColorAt(m.count++, pc); n++; }
      done += d; }
    for (const m of BANDS) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } return n;
  }
  const TRACES = Object.entries(AT.traces).map(([id, t]) => ({ id: 't:' + id, t, read: false, at: V(t.way[0][0], t.way[0][1]), near: V(t.way[1][0], t.way[1][1]) }));
  function layTraces() { for (const m of BANDS) m.count = 0; let n = 0; for (const tr of TRACES) n += prints([...tr.t.way, ...(M.easy ? tr.t.long : [])], tr.t.thanaka ? THANAKA : WET); M.prints = n; }
  function readTraces() { for (const tr of TRACES) { if (tr.read || Math.min(dist(hp, tr.at), dist(hp, tr.near)) > READ) continue; tr.read = true; hud.stamp({ x: tr.at.x, z: tr.at.z, kind: 'paw', c: tr.t.thanaka ? THANAKA : WET, dir: tr.t.dir }); hero.anim.emote('bang', 1);
    const m = friends().find(m => m === (tr.t.thanaka ? maythu : chocho) && !m.anim.one && dist(m.g.position, hp) < 7); if (m) { turn(m, tr.t.dir); m.anim.face?.(tr.t.thanaka ? 'shock' : 'joy', 2); m.anim.wayDir = 0; m.anim.play('pointway'); } // May Thu's face says whose thanaka that is: a pose, no line
    clue(tr.id); } }

  // ---------- 4. neither a marker to follow nor lost: a clock since the last new clue ----------
  // 45 s: Cho Cho turns to the nearest clue nobody has read and looks · 90 s: that place flashes on the map · 150 s: the hint's marker stands on the next clue of her trail, and from then on it leads
  // from clue to clue to the tree
  const TRAIL = ['t:door', 'ball', 'sw', 't:sw', 'tyre', 't:stone', 't:roots', 'tree'], OFF = ['nst', 'swings', 'east', 'grandpa'], JUMP = { heard: 5, nst: 4, 'cat:wall': 5, grandpa: 6 }; // (JUMP: what tells you that you are past this much of her trail)
  const placeOf = id => id === 'tree' ? PERCH[0].base : id.startsWith('t:') ? TRACES.find(t => t.id === id).at : WIT.find(w => w.id === id).at();
  const far = () => Math.max(-1, ...M.read.map(id => TRAIL.indexOf(id)), ...M.read.map(id => JUMP[id] ?? -1));
  const nearestOf = l => l.length ? l.reduce((a, b) => dist(placeOf(a), hp) < dist(placeOf(b), hp) ? a : b) : null;
  const nextClue = (all) => nearestOf([...TRAIL.filter((id, i) => i > far()), ...(all ? OFF.filter(id => !M.read.includes(id)) : [])]);
  function clue(id) { if (M.read.includes(id)) return; M.read.push(id); M.hintT = 0; if (!M.led) M.stage = 0; M.mark = M.led ? nextClue(false) : null; } // (once the marker has had to come it stays for this search and moves on with every clue)
  function hints(dt) {
    const k = M.easy ? .5 : 1; M.hintT += dt;
    if (M.stage === 0 && M.hintT > HINT[0] * k) { M.stage = 1; M.lookT = 0; }
    if (M.stage >= 1 && (M.lookT -= dt) <= 0) { M.lookT = 14; const id = nextClue(true), p = id && placeOf(id); if (p && chocho.g.visible && !chocho.paired && !chocho.anim.one && dist(chocho.g.position, hp) < 9) { turn(chocho, [p.x - chocho.g.position.x, p.z - chocho.g.position.z]); chocho.anim.play('peer'); M.looked = id; } }
    if (M.stage === 1 && M.hintT > HINT[1] * k) { M.stage = 2; const id = nextClue(true); if (id) { hud.flash(placeOf(id), 3); M.flashed = id; } }
    if (M.stage === 2 && M.hintT > HINT[2] * k) { M.stage = 3; M.led = true; M.mark = nextClue(false); }
    M.hint = M.led && !!M.mark;
  }

  // ---------- 3.2 asking: the kids at play saw her, or did not. The answer is mime: a bubble with a cat in the colour they saw and an arrow, the kid turning and pointing; or ✗ ----------
  // (they are the ward's own people: life.js folk. While the mission runs they are not extras, so a line of the story does not send them off, and whoever is being asked is `mine`: his game leaves him be)
  const F = life.folk, pause = s => M.auto ? Promise.resolve() : new Promise(r => later(s, r)), turn = (c, d) => { c.g.rotation.y = Math.atan2(d[0], d[1]); };
  const WIT = Object.entries({ ball: F.kick.side, sw: F.stations[1], tyre: [F.still.west[1]], nst: F.stations[0], swings: [F.still.swings[1], F.still.swings[0]], east: F.stations[2], grandpa: [F.still.west[0]] })
    .map(([id, kids]) => { const cfg = AT.ask[id], fixed = cfg.at && V(...cfg.at); return { id, cfg, kids, asked: false, busy: false, at: () => fixed ?? nearest(kids).g.position }; });
  const nearest = l => l.reduce((a, b) => dist(a.g.position, hp) < dist(b.g.position, hp) ? a : b), up = c => c.g.visible && !c.asleep && !c.off && !life.sentOff(c);
  const KEEP = [...new Set([...WIT.flatMap(w => w.kids), ...F.still.pump])]; // (the people at the pump too: they stand under the tree when row ၆ is said)
  async function ask(w) {
    if (w.busy || w.asked) return; w.busy = true; const { cfg } = w, k = nearest(w.kids), rest = w.kids.filter(c => c !== k).slice(0, 1), was = [k, ...rest].map(c => [c, c.g.rotation.y, c.mine]);
    for (const [c] of was) c.mine = true; face(hero, k); if (!cfg.shake && cfg.beat !== 'push') face(k, hero);
    hero.anim.play('call'); bub(`${catSvg(COAT.ginger, true)}<b>?</b>`, () => head(hero), 1.7); await pause(1.0);
    if (cfg.beat === 'splash') { // one beat of their game: they splash you, you splash back
      k.anim.emote('bang', .7); await pause(.55); face(k, hero); k.anim.play('splash'); jet(V(k.g.position.x, k.g.position.z, 1.0), V(hp.x, hp.z, .9), { n: 22, t: .4, spread: .3, own: k.g }); await pause(.45);
      hero.anim.soak(.6); hero.anim.skip?.(9); hero.anim.play('startle'); for (const [c] of was) c.anim.emote('haha', 1.2); await pause(1.0);
      face(hero, k); hero.anim.play('splash'); await pause(.5); k.anim.soak(.6); k.anim.play('startle'); W.onFx?.('hit', k.g.position); await pause(1.0); for (const [c] of was) if (!c.anim.one) c.anim.play('laugh'); await pause(.8);
    } else if (cfg.beat === 'push') { // the girl on the swing: one push from you
      const girl = rest[0] ?? k, s = swing(); face(hero, girl); hero.anim.play('shove'); await pause(.4); if (s) s.amp = Math.min(.42, s.amp + .14); girl.anim.emote('haha', 1.4); W.onFx?.('tick', girl.g.position); await pause(1.1); if (!k.anim.one) k.anim.play('cheer'); await pause(1.3);
    }
    const way = cfg.dir, stampAt = { x: k.g.position.x, z: k.g.position.z };
    if (cfg.cat) { turn(k, way); k.anim.skip?.(9); k.anim.play('pointway'); for (const c of rest) turn(c, way); bub(`${catSvg(COAT[cfg.cat], cfg.cat === 'ginger')}<u>${ARROW}</u>`, () => head(k), 3.4, { way }); hud.stamp({ ...stampAt, kind: 'cat', c: COAT[cfg.cat], dir: way }); }
    else if (cfg.shake) { k.anim.play('nohead'); bub(CROSS, () => head(k), 2.6); hud.stamp({ ...stampAt, kind: 'no' }); later(3.6, () => { if (M.on && !k.anim.one) k.anim.play('lookup'); }); } // grandpa: not seen. A moment later he glances up
    else { k.anim.play('nohead'); bub(CROSS, () => head(k), 1.5); await pause(1.4); turn(k, way); k.anim.play('pointway'); bub(`${CROSS}<u>${ARROW}</u>`, () => head(k), 3.0, { way }); hud.stamp({ ...stampAt, kind: 'no', dir: way }); if (cfg.part) hud.stamp({ part: cfg.part }); } // not here: and they point where to look
    w.asked = true; M.asked.push(w.id); clue(w.id); await pause(3.2); w.busy = false; for (const [c, ry, mine] of was) { c.mine = mine; if (!cfg.shake) c.g.rotation.y = ry; }
  }
  // a wrong cat: when the five reach it Cho Cho shakes her head at once (a pose, no line)
  const WRONG = [{ id: 'stray', c: stray, seen: false }, { id: 'wall', c: W.pets.find(c => !c.ch.dog && c !== cat && dist(c.g.position, { x: AT.wall[0], z: AT.wall[1] }) < 1), seen: false }].filter(o => o.c);
  function wrongCats() { for (const o of WRONG) { if (o.seen || dist(hp, o.c.g.position) > AT.cats || !chocho.g.visible || dist(chocho.g.position, hp) > 7 || chocho.anim.one) continue; o.seen = true; face(chocho, o.c); chocho.anim.play('nohead'); o.c.anim.emote?.('dots', 1.4);
    hud.stamp({ x: o.c.g.position.x, z: o.c.g.position.z, kind: 'cat', c: o.c.ch.opts.coat.main, no: true }); M.wrong.push(o.id); clue('cat:' + o.id); } }

  W.tick(dt => {
    if (!M.on) return;
    const go = live();
    for (let i = M.waiters.length - 1; i >= 0; i--) if ((go || M.finding && M.found) /* (the look-up shot is the mission's own cinematic) */ && (M.auto || M.waiters[i].f())) { const w = M.waiters.splice(i, 1)[0]; w.r(); }
    for (let i = queue.length - 1; i >= 0; i--) { const q = queue[i]; if ((q.t -= dt) <= 0) { queue.splice(i, 1); q.f(); } }
    drawOver(); hops(dt);
    if (M.out && M.phase === 'search') { M.out = null; M.found = true; } // (checks: zone.m2.M.out = … moves the search on)
    if (['search', 'found', 'trip', 'back'].includes(M.phase)) { cat.g.position.copy(PERCH[0].at); if (M.turned) { let a = PERCH[0].ry + Math.PI - cat.g.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); cat.g.rotation.y += a * Math.min(1, dt * 5); } else if (!M.finding) cat.g.rotation.y = PERCH[0].ry; }
    if (M.phase === 'home') { const n = Math.floor(H.hearts * 5 + 1e-6); if (tag.material.map !== HEARTS[n]) tag.material.map = HEARTS[n]; tag.visible = true; } else tag.visible = false;
    if (!go) return;
    M.callT -= dt; if (M.phase === 'trip' || M.phase === 'back') waiting(dt); if (M.phase === 'home') home(dt);
    if (M.phase === 'search' && !M.finding) { wrongCats(); readTraces(); hints(dt); signs(dt); M.meowT -= dt; if (M.meowT < 0) { meow.visible = !meow.visible; M.meowT = meow.visible ? 1.6 : 3.5 + rnd() * 2; } } else meow.visible = false; // the stray on the old car: 「ညောင်သံတော့ ကြားနေရတယ်」
  });

  // ---------- 5. finding her: under the leaves she is not seen from the game's camera. What finds her is looking up ----------
  // a leaf drifts down from her bough now and then; grandpa glances up; within 4 m of the trunk the button says အပေါ် ကြည့်: one made shot from low, the tree solid, her on her bough
  const LEAF = W.keep(mesh(new THREE.PlaneGeometry(.16, .09), new THREE.MeshBasicMaterial({ color: '#5f8f3a', side: THREE.DoubleSide }), 0, -9, 0, { cast: false })); LEAF.visible = false; let leaf = null;
  function signs(dt) {
    if (leaf) { leaf.t += dt; const k = leaf.t / 3.4; LEAF.position.set(leaf.x + Math.sin(leaf.t * 2.3) * .35, PERCH[0].at.y * (1 - k) + .03, leaf.z + Math.cos(leaf.t * 1.7) * .25); LEAF.rotation.set(leaf.t * 2.1, leaf.t * 1.3, Math.sin(leaf.t * 3) * .8); if (k >= 1) { leaf = null; LEAF.visible = false; } }
    else if (dist(hp, TREE) < 13 && (M.leafT -= dt) < 0) { M.leafT = 5 + rnd() * 4; leaf = { t: 0, x: PERCH[0].at.x + (rnd() - .5) * .5, z: PERCH[0].at.z + (rnd() - .5) * .5 }; LEAF.visible = true; M.leaves++; }
    const g = F.still.west[0]; if (up(g) && dist(hp, g.g.position) < 7 && (M.glanceT -= dt) < 0) { M.glanceT = 8 + rnd() * 4; if (!g.anim.one) g.anim.play('lookup'); }
  }
  const fiveAt = () => { for (const [k, [x, z]] of Object.entries(AT.look.five)) { const c = PEOPLE[k]; if (c === hero) put(hero, x, z); else { crew.put(c, x, z); c.anim.setLoop('idle'); } face(c, PERCH[0].at); } };
  async function find() {
    if (M.phase !== 'search' || M.finding) return; M.finding = true; hud.cinematic(true); crew.follow(false); day.goal(''); W.watch = null;
    fiveAt(); W.snapCam(); W.orbit?.focus(V(PERCH[0].at.x, PERCH[0].at.z, PERCH[0].at.y - .25), { dist: AT.look.dist, az: AT.look.az, elev: AT.look.elev, t: .8 });
    for (const c of [hero, ...FOUR]) c.anim.play('lookup'); await pause(1.3);
    cat.anim.setLoop('alert'); face(cat, hero); FOUR.forEach((m, i) => later(i * .28, () => { m.anim.skip?.(9); m.anim.play('call'); bub(LABEL.call, () => head(m), 1.2, { small: i > 0 }); })); await pause(1.9); // the four call…
    M.turned = true; cat.anim.setLoop('sit'); cat.anim.emote?.('dots', 1.6); for (const c of [hero, ...FOUR]) { c.anim.skip?.(9); c.anim.play('lookup'); } await pause(1.9); // …she turns her back
    M.shot = { az: W.orbit?.state.az, cam: W.cam.position.toArray() }; M.found = true;
  }

  // ---------- 6.1 the fish: three wait under the tree, Cho Cho comes with you; back there you put it down and she comes down by the hanging roots ----------
  const STAY = [ngazwe, maythu, phoekyaw], K = { hop: null };
  const park = on => { for (const m of STAY) { m.paired = on; if (on) { const [x, z] = AT.look.five[m.id]; crew.put(m, x, z); m.anim.setLoop('idle'); face(m, PERCH[0].at); } } };
  function waiting(dt) { if ((M.stayT -= dt) > 0) return; M.stayT = 3.5 + rnd() * 3; const m = STAY[Math.floor(rnd() * 3)]; if (m.anim.one || dist(m.g.position, hp) > 18) return; face(m, PERCH[0].at); m.anim.play(rnd() < .6 ? 'lookup' : 'call'); } // they look up, they call
  const hopTo = (to, dur = .5) => new Promise(r => { if (M.auto) { cat.g.position.copy(to); r(); return; } K.hop = { from: cat.g.position.clone(), to: to.clone(), t: 0, dur, done: r }; cat.anim.play('hop'); });
  function hops(dt) { const h = K.hop, cp = cat.g.position; if (!h) return; h.t += dt / h.dur; const k = Math.min(1, h.t); cp.lerpVectors(h.from, h.to, k); cp.y += Math.sin(k * Math.PI) * .45; cat.g.rotation.y = Math.atan2(h.to.x - h.from.x, h.to.z - h.from.z); if (k >= 1) { K.hop = null; h.done?.(); } }
  async function comeDown(text8) {
    hud.cinematic(true); crew.follow(false); M.phase = 'down'; for (const m of BANDS) m.count = 0;
    const at = V(...AT.fish), g = W.ground(at.x, at.z); fiveAt(); face(hero, at); W.snapCam(); day.goal(''); W.orbit?.focus(V(...AT.eat.at, 1.3), { dist: AT.eat.dist, az: AT.eat.az, elev: AT.eat.elev, t: .7 });
    hero.anim.play('pick'); await pause(.7); held = false; letGo();
    fish = W.keep(mesh(new THREE.CylinderGeometry(.2, .16, .04, 14), '#f4efe6', at.x, g + .02, at.z)); if (!hang(fish, 'dried_fish', 0, .02, 0, { s: 1.15 })) mesh(new THREE.ConeGeometry(.07, .28, 6), '#c9a46b', 0, .07, 0, { parent: fish }).rotation.z = Math.PI / 2; // on a saucer: readable from the camera
    for (const c of [hero, ...FOUR]) face(c, PERCH[0].at); cat.anim.setLoop('alert'); face(cat, { g: fish }); await pause(.8);
    phoekyaw.act('loop:munch'); cat.anim.emote('bang', 1.2); await pause(.6); // everybody keeps quiet, but for Phoe Kyaw: row 8 is a bubble over May Thu (no tap)
    bubble(text8, () => V(maythu.g.position.x, maythu.g.position.z, 1.45), 2.6); face(maythu, phoekyaw); maythu.anim.play?.('whisper'); await pause(2.6); phoekyaw.anim.setLoop('idle'); face(maythu, PERCH[0].at);
    for (const [x, z, y] of AT.down) await hopTo(V(x, z, y || W.ground(x, z)), .5); await hopTo(V(at.x + .22, at.z - .2, g), .4); // three hops down, and to the saucer
    M.turned = false; cat.anim.setLoop('sit'); face(cat, { g: fish }); cat.anim.emote('heart', 2); await pause(2.2); scene.remove(fish); fish = null;
    cat.anim.play('shake'); face(chocho, cat); // 💦 she is still wet from the station: the drops off her fur over Cho Cho; Cho Cho laughs
    jet(V(cat.g.position.x, cat.g.position.z, .3), V(chocho.g.position.x, chocho.g.position.z, .9), { n: 18, t: .4, spread: .3, own: cat.g }); await pause(.5); chocho.anim.soak?.(.4); chocho.anim.play('laugh'); await pause(1.2);
  }

  // ---------- 6.2 the walk home is the game ----------
  // five hearts over her are her interest. She heels at a walk or a jog, on your trail (never straight through things); run and she sits down. A zone (a faint ring, seen from 8 m) drains the
  // hearts in 3 s; empty, she goes to the thing and stays there. A piece of fish shown by her brings her back; a piece shown before a zone carries her through it. Walking round costs nothing.
  const HEARTS = Array.from({ length: 6 }, (_, n) => bubbleTex('❤️'.repeat(n) + '🤍'.repeat(5 - n)));
  const tag = W.speak(new THREE.Sprite(new THREE.SpriteMaterial({ map: HEARTS[5], depthWrite: false }))); tag.scale.set(1.7, .5, 1); tag.position.y = .95; tag.visible = false; tag.userData.talk = true; cat.g.add(tag);
  cat.hit = () => { cat.anim.soak(); }; // (a splash does not send her off: she is wet already)
  const H = { hearts: 1, pieces: 0, cap: 3, met: 0, left: 0, charm: null, taken: null, sat: false, runT: 0, squat: 0, ev: null, told4: false, told5: false, s: 0, stuck: 0, shown: 0 };
  const TR = []; // the hero's trail: { x, z, s }, oldest first
  const trailNew = () => { TR.length = 0; TR.push({ x: hp.x, z: hp.z, s: 0 }); H.s = 0; };
  const trailAt = (s, o) => { if (s <= TR[0].s) return o.set(TR[0].x, 0, TR[0].z); for (let i = TR.length - 1; i > 0; i--) { const a = TR[i - 1], b = TR[i]; if (s >= a.s) { const t = Math.min(1, (s - a.s) / Math.max(1e-6, b.s - a.s)); return o.set(a.x + (b.x - a.x) * t, 0, a.z + (b.z - a.z) * t); } } return o.set(TR[0].x, 0, TR[0].z); };
  const probe = new THREE.Vector3(), free = (x, z) => { probe.set(x, 0, z); W.collide(probe); return Math.hypot(probe.x - x, probe.z - z) < .05; };
  const clear = (a, b) => { const n = Math.max(1, Math.ceil(dist(a, b) / .3)); for (let i = 1; i <= n; i++) if (!free(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) return false; return true; };
  const tq = new THREE.Vector3(), tr2 = new THREE.Vector3(), seen = p => { q4.set(p.x, (p.y || 0) + .2, p.z).project(W.cam); return q4.z < 1 && Math.abs(q4.x) < 1 && Math.abs(q4.y) < 1; };
  function goTo(cp, to, v, dt) { const d = dist(to, cp); if (d < 1e-3) return 0; const st = Math.min(d, v * dt), x = cp.x, z = cp.z; cp.x += (to.x - x) / d * st; cp.z += (to.z - z) / d * st; W.collide(cp); cp.y = W.ground(cp.x, cp.z);
    let a = Math.atan2(to.x - x, to.z - z) - cat.g.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); cat.g.rotation.y += a * Math.min(1, dt * 10); return Math.hypot(cp.x - x, cp.z - z); }
  // what takes her eye. at(): where it is now · sit(): where she goes · on: it is there · spent: done with (she was won back from it, or carried through it)
  const ringM = new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: .3, depthWrite: false }), ring = r => { const m = W.keep(new THREE.Mesh(new THREE.RingGeometry(r - .1, r + .06, 56).rotateX(-Math.PI / 2), ringM)); m.visible = false; scene.add(m); return m; };
  const ZONES = Object.entries(AT.zones).map(([id, z]) => { const at = V(...z.at), sit = V(...z.sit); return { id, r: z.r, at: () => at, sit: () => sit, on: true, spent: false, met: false, ring: ring(z.r) }; });
  // the bicycle: it comes along W- or N-street towards you once, when you walk there with her
  const BK = (() => { const was = W.seed(); W.seed(340535); const b = makeBike({ color: '#c8553d' }), rider = W.bean({ prop: 'none', print: '', age: 'adult', hair: 'short', topStyle: 'shirt', bottom: 'longyi', hat: 'bucket' }); W.seed(was); rider.crowd = true; rider.dry = true; scene.add(W.keep(b.g)); seatOn(b, rider, 'saddle'); b.g.visible = false;
    const p = new THREE.Vector3(), o = { b, rider, p, run: null, done: false, v: 0 }; ZONES.push(o.zone = { id: 'bike', r: AT.bike.r, at: () => p, sit: () => tq.set(p.x + (o.run?.ux ? 0 : .9), 0, p.z + (o.run?.ux ? .9 : 0)), on: false, spent: false, met: false, ring: ring(AT.bike.r) }); return o; })();
  function bike(dt) {
    const z = BK.zone; if (!BK.run) { if (BK.done || H.taken || H.met >= H.cap || TR.length < 8) return;
      for (const l of AT.bike.lines) { const alongX = l.z !== undefined, off = alongX ? hp.z - l.z : hp.x - l.x, t = alongX ? hp.x : hp.z, a = alongX ? l.x0 : l.z0, b = alongX ? l.x1 : l.z1; if (Math.abs(off) > 2.4 || t < a + 3 || t > b - 3) continue;
        const o = TR[Math.max(0, TR.length - 8)], mv = alongX ? hp.x - o.x : hp.z - o.z; if (Math.abs(mv) < 1) continue; const s = Math.sign(mv), from = Math.max(a, Math.min(b, t + s * AT.bike.ahead)); if (Math.abs(from - t) < 11) continue; // it comes from ahead of you, from out of the picture
        BK.run = { ux: alongX ? -s : 0, uz: alongX ? 0 : -s, end: alongX ? (s > 0 ? a : b) : (s > 0 ? a : b), alongX }; BK.p.set(alongX ? from : l.x, 0, alongX ? l.z : from); BK.v = AT.bike.v; BK.b.g.visible = true; BK.b.g.rotation.y = Math.atan2(-BK.run.uz, BK.run.ux); z.on = true; BK.rider.anim.setLoop('cycle'); W.onFx?.('bike', BK.p); break; }
      return; }
    const R = BK.run, held = H.taken === z; BK.v += ((held ? 0 : AT.bike.v) - BK.v) * Math.min(1, dt * 2.5); BK.p.x += R.ux * BK.v * dt; BK.p.z += R.uz * BK.v * dt; BK.b.roll(BK.v * dt); BK.b.g.position.set(BK.p.x, W.ground(BK.p.x, BK.p.z) + .02, BK.p.z);
    const t = R.alongX ? BK.p.x : BK.p.z, past = (R.alongX ? R.ux : R.uz) > 0 ? t > R.end : t < R.end; if (!held && (past || dist(BK.p, hp) > 26 && !seen(BK.p) && (R.ux * (hp.x - BK.p.x) + R.uz * (hp.z - BK.p.z)) < 0)) { BK.run = null; BK.done = true; BK.b.g.visible = false; z.on = false; z.spent = true; }
  }
  // the walker dog: when you come near home with her he is on your way, pleased to see you
  const DG = (() => { const dog = W.pets.find(c => c.ch.dog && c.role === 'walker'), p = new THREE.Vector3(), o = { dog, p, on: false }; if (dog) ZONES.push(o.zone = { id: 'dog', r: AT.dog.r, at: () => dog.g.position, sit: () => tq.set(dog.g.position.x + .7, 0, dog.g.position.z + .5), on: false, spent: false, met: false, ring: ring(AT.dog.r) }); return o; })();
  function dogStep(dt) {
    const d = DG.dog, z = DG.zone; if (!d) return;
    if (!DG.on) { if (z.spent || H.taken || H.met >= H.cap || dist(hp, UNCLE) > AT.dog.near) return; const [x, zz] = AT.dog.at[hp.x > AT.dog.east[0] && hp.z < AT.dog.east[1] ? 1 : 0]; DG.p.set(x, 0, zz); DG.on = true; DG.was = d.held; d.held = 'm2'; d.target = null; if (!seen(d.g.position) && !seen(DG.p)) d.g.position.set(x, W.ground(x, zz), zz); return; }
    const dp = d.g.position, far = dist(dp, DG.p); if (far > .3) { if (d.anim.loop !== 'run') d.anim.setLoop('run'); const st = Math.min(far, 3 * dt); d.g.rotation.y = Math.atan2(DG.p.x - dp.x, DG.p.z - dp.z); dp.x += (DG.p.x - dp.x) / far * st; dp.z += (DG.p.z - dp.z) / far * st; W.collide(dp); dp.y = W.ground(dp.x, dp.z); }
    else { if (d.anim.loop !== 'sit') d.anim.setLoop('sit'); d.anim.happy = 1; d.g.rotation.y = Math.atan2(hp.x - dp.x, hp.z - dp.z); } z.on = far < 2 && !z.spent;
  }
  const dogOff = () => { const d = DG.dog; if (!d || !DG.on) return; DG.on = false; DG.zone.on = false; d.held = DG.was ?? false; d.target = d.home.clone(); d.anim.setLoop('walk'); };
  const active = z => z.on && !z.spent && (z.met || H.met < H.cap);
  const piece = W.keep(mesh(new THREE.ConeGeometry(.035, .16, 6), '#c9a46b', 0, -9, 0, { cast: false })); piece.visible = false;
  const goalHome = () => day.goal(`${GOAL.home} ${'🐟'.repeat(H.pieces)}`);
  function show() { // ငါးခြောက် ပြ: by her, it wins her back; before a zone, it carries her through
    if (H.pieces <= 0 || hero.anim.one && hero.anim.one !== 'jump') return; H.pieces--; H.shown++; goalHome(); face(hero, cat); hero.anim.play('offer'); hero.ch.arms[1].hand.add(piece); piece.position.set(0, -.08, .05); piece.rotation.z = Math.PI / 2; piece.visible = true; later(1.3, () => { piece.visible = false; piece.removeFromParent(); });
    cat.anim.emote('heart', 1.4); if (H.taken) later(.5, comeBack); else H.charm = { zone: null, t: 16 };
  }
  function comeBack() { const z = H.taken; if (!z) return; z.spent = true; H.taken = null; H.hearts = 1; H.squat = 0; H.sat = false; trailNew(); if (z === DG.zone) dogOff(); }
  const canShow = () => M.phase === 'home' && live() && H.pieces > 0 && (H.taken ? dist(hp, cat.g.position) < NEAR : !H.charm && !H.sat && ZONES.some(z => active(z) && dist(hp, z.at()) < z.r + 8));
  function home(dt) {
    const cp = cat.g.position, run = hero.anim.loop === 'run', far = dist(hp, cp);
    { const t = TR[TR.length - 1], d = Math.hypot(hp.x - t.x, hp.z - t.z); if (d > 3) trailNew(); else if (d >= .25) { TR.push({ x: hp.x, z: hp.z, s: t.s + d }); while (TR.length > 2 && TR[1].s < TR[TR.length - 1].s - 40) TR.shift(); } }
    bike(dt); dogStep(dt);
    for (const z of ZONES) { const a = active(z), p = z.at(); z.ring.visible = a && dist(hp, p) < z.r + 8; if (z.ring.visible) z.ring.position.set(p.x, W.ground(p.x, p.z) + .03, p.z); }
    if (M.auto) { cp.set(hp.x - Math.sin(hero.g.rotation.y) * .8, 0, hp.z - Math.cos(hero.g.rotation.y) * .8); cp.y = W.ground(cp.x, cp.z); H.hearts = 1; return; } // (zone.next() plays it through: at his heel)
    if (H.taken) { // at the thing, until you come with fish; with none left, squat by her 5 s
      const to = H.taken.sit(), d = dist(to, cp); if (d > .35) { if (cat.anim.loop !== 'run') cat.anim.setLoop('run'); goTo(cp, to, 3.2, dt); } else { if (cat.anim.loop !== 'sit') cat.anim.setLoop('sit'); face(cat, { g: { position: H.taken.at() } }); }
      if (H.pieces <= 0 && far < NEAR && !W.steer) { H.squat += dt; H.hearts = Math.min(1, H.squat / SQUAT); if (H.squat >= SQUAT) comeBack(); } else if (H.pieces <= 0) { H.squat = 0; H.hearts = 0; }
      return; }
    // she sits down if you run; up again when you have stopped running and are back by her
    H.runT = run ? H.runT + dt : 0; if (!H.sat && H.runT > .45) { H.sat = true; cat.anim.setLoop('sit'); cat.anim.emote('dots', 1.6); if (!H.told4) H.ev = 'sat'; } else if (H.sat && !run && far < RISE) { H.sat = false; H.runT = 0; }
    if (H.sat) { if (cat.anim.loop !== 'sit') cat.anim.setLoop('sit'); face(cat, hero); }
    else { // on his trail, HEEL behind him, at his pace; a corner is cut only where the straight line is clear
      const headS = TR[TR.length - 1].s, goal = Math.max(TR[0].s, headS - HEEL); if (H.s > goal) H.s = goal; let to = null;
      for (let k = goal; k > H.s; k -= .5) { trailAt(k, tq); if (dist(tq, cp) < 4 && clear(cp, tq)) { H.s = k; to = tq; break; } }
      if (!to) { trailAt(H.s, tq); if (dist(tq, cp) < .3) { H.s = Math.min(goal, H.s + .5); trailAt(H.s, tq); } to = tq; }
      { trailAt(H.s + .5, tr2); const ux = tr2.x - to.x, uz = tr2.z - to.z, l = Math.hypot(ux, uz); // half a step to one side of his trail, the side nearer the lens (or the right of the picture), so that he does not hide her; only where there is room
        if (l > .1 && W.orbit) { W.orbit.forward(ef); W.orbit.right(er); const side = (-uz * (er.x * .5 - ef.x) + ux * (er.z * .5 - ef.z)) > 0 ? 1 : -1, x = to.x - uz / l * SIDE * side, z = to.z + ux / l * SIDE * side; if (free(x, z) && clear(cp, tr2.set(x, 0, z))) to = tq.set(x, 0, z); } }
      const d = dist(to, cp), behind = goal - H.s + d;
      if (d > .18) { const v = Math.max(1.25, hero.anim.speed || 0) * (behind > 1.6 ? 1.3 : 1), loop = v > 1.9 ? 'run' : 'walk'; if (cat.anim.loop !== loop) cat.anim.setLoop(loop); const moved = goTo(cp, to, v, dt); H.stuck = moved < v * dt * .2 ? H.stuck + dt : 0;
        if (H.stuck > 3) { H.stuck = 0; H.s = Math.min(goal, H.s + .5); if (!seen(cp)) { trailAt(goal, tq); if (!seen(tq)) cp.set(tq.x, W.ground(tq.x, tq.z), tq.z); } } } // against something: on along the trail; set down on it only out of the picture
      else { H.stuck = 0; if (cat.anim.loop !== 'sit' && cat.anim.loop !== 'idle') cat.anim.setLoop(W.steer ? 'idle' : 'sit'); if (!W.steer) face(cat, hero); }
    }
    // the zones
    const inZ = ZONES.find(z => active(z) && dist(cp, z.at()) < z.r);
    if (H.charm) { if (inZ && !H.charm.zone) { H.charm.zone = inZ; if (!inZ.met) { inZ.met = true; H.met++; } } if (H.charm.zone ? H.charm.zone !== inZ : (H.charm.t -= dt) < 0) { if (H.charm.zone) H.charm.zone.spent = true; H.charm = null; } }
    if (inZ && !H.charm) { if (!inZ.met) { inZ.met = true; H.met++; } H.hearts = Math.max(0, H.hearts - dt / DRAIN); if (H.hearts <= 0) { H.taken = inZ; H.left++; H.sat = false; H.squat = 0; cat.anim.emote('bang', 1.2); H.ev = 'taken'; } }
    else H.hearts = Math.min(1, H.hearts + dt / FILL);
  }

  // ---------- the scene ----------
  const roam = g => { W.orbit?.release(); crew.follow(true); hud.cinematic(false); day.goal(g); };
  let carry = null, held = false, fish = null;
  const AMP_SOLID = { ...L.AMP.solid }, strayHome = { p: stray.g.position.clone(), ry: stray.g.rotation.y };
  function stage(home) { // before 1-5 she is nowhere (the cushion is empty); after it she sits on it by U Ba Tin
    cat.g.visible = home; if (home) { cat.g.position.set(CUSHION.x, .09, CUSHION.z); cat.anim.setLoop('sit'); cat.g.rotation.y = Math.PI / 2; }
  }
  function cleanup() { // every way out of the mission (acts.js): nothing of it is left behind
    const done = M.phase === 'done';
    M.on = false; M.phase = 'off'; M.waiters.length = 0; M.auto = false; queue.length = 0; wipe(); meow.visible = false; K.hop = null; card(false);
    if (fish) { scene.remove(fish); fish = null; } if (held) { held = false; letGo(); }
    if (carry) { carry.end(); carry = null; L.AMP.g.position.copy(L.AMP.at).setY(.02); L.AMP.g.rotation.y = 0; Object.assign(L.AMP.solid, AMP_SOLID); }
    hero.arrive = false; W.gait = null; W.handsFull = false; W.watch = W.camFocus = null; W.orbit?.release();
    crew.ambient(true); crew.back(0); for (const m of FOUR) m.paired = false; phoekyaw.anim.setLoop('idle');
    tag.visible = false; for (const z of ZONES) { z.ring.visible = false; z.spent = z.met = false; } dogOff(); BK.run = null; BK.done = false; BK.b.g.visible = false; BK.zone.on = false; piece.visible = false; piece.removeFromParent();
    for (const m of BANDS) m.count = 0; for (const t of TRACES) t.read = false; leaf = null; LEAF.visible = false;
    hud.unstamp(); for (const w of WIT) { w.asked = w.busy = false; } for (const o of WRONG) o.seen = false; for (const c of KEEP) c.extra = true;
    stray.held = false; stray.g.position.copy(strayHome.p); stray.g.rotation.y = strayHome.ry;
    stage(done);
  }
  const debug = { skip: false, win() { if (!M.on || M.auto) return false; M.auto = true; return true; }, cat, M, PERCH, AT, call, bubs, chips,
    WIT, ask, TRACES, BANDS, HINT, placeOf, H, ZONES, BK, DG, tag, show, TR, active: z => active(z),
    state: () => ({ phase: M.phase, found: M.found, finding: M.finding, shot: M.shot, leaves: M.leaves, calls: M.calls, heard: M.heard, hint: M.hint, moving: M.moving, asked: [...M.asked], wrong: [...M.wrong], read: [...M.read], hintT: +M.hintT.toFixed(1), stage: M.stage, led: M.led, mark: M.mark, looked: M.looked, flashed: M.flashed, prints: M.prints, bubs: bubs.length, chips: chips.map(c => [c.el.dataset.cat, +c.el.dataset.n]),
      hearts: +H.hearts.toFixed(2), pieces: H.pieces, left: H.left, met: H.met, metIn: ZONES.filter(z => z.met).map(z => z.id), taken: H.taken?.id ?? null, sat: H.sat, charm: H.charm ? H.charm.zone?.id ?? true : null, zones: ZONES.filter(z => z.ring.visible).map(z => z.id), tag: tag.visible,
      cat: cat.g.visible ? cat.g.position.toArray().map(v => +v.toFixed(2)) : null, loop: cat.anim.loop, gait: hero.anim.loop, carry: !!carry, fish: fish && [fish.position.x, fish.position.z] }) };

  async function mission(ctx) {
    Object.assign(M, { on: true, easy: !!ctx.easy, phase: 'search', found: false, moving: false, out: null, callT: 0, calls: 0, heard: 0, hint: false, meowT: 2, asked: [], wrong: [], read: [], hintT: 0, stage: 0, led: false, mark: null, looked: null, flashed: null, stayT: 2, finding: false, turned: false, shot: null, leafT: 2, leaves: 0, glanceT: 3 }); seed = 340534;
    hud.unstamp(); for (const c of KEEP) c.extra = false; layTraces(); card(true);
    cat.g.visible = true; cat.g.position.copy(PERCH[0].at); cat.g.rotation.y = PERCH[0].ry; cat.anim.setLoop('sit');
    stray.held = 'm2'; stray.target = null; stray.g.visible = true; stray.g.position.set(AT.stray[0], AT.stray[2], AT.stray[1]); stray.g.rotation.y = AT.stray[3]; stray.anim.setLoop('sit'); // the grey one is out: a cat answers, and it is not her
    crew.ambient(false); roam(GOAL.find);
    // the search: nothing leads you; what finds her is looking up under the tree
    if (ctx.mid || debug.skip) M.found = true; /* a reload after she was found (the checkpoint) · checks: debug.skip = straight to the tree */
    await until(() => M.found); const fresh = M.phase === 'search' && !ctx.mid && !debug.skip;
    if (!M.finding) { M.turned = true; fiveAt(); W.snapCam(); } /* (not by the shot: the checkpoint, or a check playing it through with zone.next() or M.out) */
    M.phase = 'found'; if (fresh) await ctx.play('perch');
    ctx.S.m2 = { found: true }; save(); // the checkpoint: a reload starts here, at the banyan, with her found
    // the fish: now you know where to go, so a goal marker is right
    M.phase = 'trip'; park(true); roam(GOAL.fish); await ctx.press(LABEL.beg, () => cart); await ctx.play('fish');
    held = true; take(holdable('basket', 'ငါးခြောက်', b => { if (hang(b, 'dried_fish', 0, .06, 0, { s: 1.15 })) return; const f = mesh(new THREE.ConeGeometry(.06, .26, 6), '#c9a46b', 0, .08, 0, { parent: b }); f.rotation.z = Math.PI / 2; }));
    hud.toast('+ ငါးခြောက်'); M.phase = 'back'; roam(GOAL.put);
    await ctx.press(LABEL.put, () => V(...AT.put));
    await comeDown(ctx.SCENES['1-5'].beats.wait[0][1]); park(false);
    // home: she follows; rows 4 and 5 are said the first time she sits because you ran, the first time something takes her
    const [cap, pieces] = CAP[M.easy ? 'easy' : 'normal']; Object.assign(H, { hearts: 1, pieces, cap, met: 0, left: 0, charm: null, taken: null, sat: false, runT: 0, squat: 0, ev: null, told4: false, told5: false, stuck: 0, shown: 0 }); trailNew();
    W.gait = l => H.taken && H.pieces <= 0 && l === 'idle' && dist(hp, cat.g.position) < NEAR ? 'squat' : l; // out of fish: he squats by her
    M.phase = 'home'; crew.back(BACK); roam(GOAL.home); goalHome();
    if (M.auto) H.ev = 'sat'; /* (played through by zone.next(): row 4 as if he had run once) */
    for (;;) { await until(() => H.ev); const ev = H.ev; H.ev = null; if (ev === 'home') break;
      if (ev === 'sat' && !H.told4) { H.told4 = true; await ctx.play('mid1'); } else if (ev === 'taken' && !H.told5) { H.told5 = true; await ctx.play('bolt'); } }
    hud.cinematic(true); M.phase = 'done'; card(false); W.gait = null; crew.back(0); dogOff(); for (const z of ZONES) z.ring.visible = false; face(uncle, hero); face(hero, uncle);
    const chest = uncle.ch.sockets?.chest; if (chest) { chest.add(cat.g); cat.g.position.set(0, -.25, .12); cat.g.rotation.set(0, Math.PI / 2, 0); cat.anim.setLoop('sit'); } // in his arms
    await ctx.play('done');
    scene.attach(cat.g); stage(true); cat.anim.emote('heart'); delete ctx.S.m2; save();
    W.gait = null; roam(GOAL.amp);
    await ctx.press(LABEL.lift, () => AMP);
    hud.cinematic(true); L.AMP.solid.x0 = L.AMP.solid.x1 = 1e9; // lifted: no longer in the way
    const ax = L.AMP.at.x + 1; put(hero, ax, L.AMP.at.z - .45, Math.PI / 2); crew.put(phoekyaw, ax, L.AMP.at.z + .45, Math.PI / 2); W.snapCam(); // (pulled 1 m out from under his awning, where the camera can see them)
    carry = pair(W, hero, phoekyaw, L.AMP.g, { side: 'R', gap: .9, y: .3 }); roam(GOAL.carry); crew.follow(true);
    await ctx.press(LABEL.down, () => LOT);
    hud.cinematic(true); carry.end(); carry = null; L.AMP.g.position.y = .02; // set down at the lot (the pile cue takes it from here)
    const n = H.left; // how often she left you: never 3, once 2, more 1
    return { done: false, mark: n ? n > 1 ? 1 : 2 : 3, why: n ? `ရွှေဝါ ထွက်သွား ${'၀၁၂၃၄၅၆၇၈၉'[Math.min(n, 9)]} ခါ` : 'ရွှေဝါ တစ်ခါမှ မထွက်သွားဘူး' }; // rows 9-10 came before the carry; acts.js goes straight on to 'tick' (row 11)
  }
  const VD = PEOPLE.vendor.g.position, shots = { uncle: { target: V(L.UNCLE.x + .55, L.UNCLE.z + .1, 1.05), dist: 4.0, az: .55, elev: .2 }, // rows 9-10, Shwe Wa in his arms: from the lane, under his awning (talk.js fixed framing)
    stall: { target: V(VD.x, VD.z, 1.05), dist: 2.6, az: -2.97, elev: .3 }, // T23c: row 7, the vendor's 「ဦးဘတင့် ရွှေဝါအတွက်လား…」: three-quarter on from the lane's south side (the free framing had her umbrella pole and the vegetables over her face)
    perch: { target: V(...AT.talk.at, .8), dist: AT.talk.dist, az: AT.talk.az, elev: AT.talk.elev }, // row 6 under the banyan
    slow: { get target() { const c = chocho.g.position; return V(c.x, c.z, .75); }, dist: 3.0, az: 1.3, elev: .35 } }; // row 4, Cho Cho's 「ပြေးမလိုက်နဲ့နော်…」: she follows, so the target is wherever she stands (a getter: talk.js copies the shot at the line)
  // the search's own press spots: never a goal (no cone, no arrow, no map dot). The call is the hero's own: any other press spot he stands in is nearer
  const searching = () => M.on && M.phase === 'search' && !M.finding && live(), here = new THREE.Vector3(), canAsk = w => searching() && !w.asked && !w.busy && w.kids.every(up);
  const spots = [
    { at: () => here.set(hp.x, 0, hp.z), r: .05, label: () => searching() ? LABEL.call : canShow() ? LABEL.show : null, goal: () => false, run: () => { if (M.phase === 'search') call(); else show(); } },
    { hold: true, at: () => UNCLE, r: 1.7, label: () => M.phase === 'home' && live() && !H.taken && dist(hp, cat.g.position) < 6 ? LABEL.uncle : null, goal: () => M.on && M.phase === 'home', run: () => { H.ev = 'home'; } }, // home: the mark stays on U Ba Tin; the press is there once she is with you
    ...WIT.map(w => ({ at: w.at, r: w.cfg.r, label: () => canAsk(w) ? LABEL.ask : null, goal: () => false, run: () => { ask(w); } })),
    { at: () => PERCH[0].base, r: AT.near, label: () => searching() && !WIT.some(w => canAsk(w) && dist(hp, w.at()) < w.cfg.r) /* (grandpa sits under her: whoever stands by him asks him first) */ ? LABEL.up : null, goal: () => M.hint && M.mark === 'tree', run: () => { find(); } },
    { auto: true, at: () => placeOf(M.mark), mark: () => { const p = placeOf(M.mark); return V(p.x, p.z, -.6); }, stand: () => hp.clone(), r: 0, label: () => null, goal: () => M.on && M.phase === 'search' && M.hint && M.mark !== 'tree', run() {} }, // the hint's marker: over the clue it leads to
  ];
  return { mission, cleanup, stage, shots, spots, debug };
}
