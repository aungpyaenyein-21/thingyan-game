// yangon/day.js — the daily rhythm (SCENARIO v6 §0, the same every day): morning at home → the gang and today's mission →
// five o'clock at the mandat → night at home with one question. This file owns the parts every day shares: the phase
// (and its light), the range Mum allows today, the goal line on the HUD, the 「ရက် N」 title and the end-of-day card, and
// the ?day=&step= debug start. What happens in each scene is story.js (lines) and main.js (play).
import { MM } from './set.js?v=42';

// W.setTime (world.js): −1 early morning · 0 midday · .6 the golden five o'clock · 1.7 night. T23a: the sky follows the clock (skyOf).
export const PHASES = { morning: -.85, day: 0, five: .6, night: 1.7 };
export const skyOf = h => h < 12 ? -Math.min(1, (12 - h) * .17) : h <= 15 ? 0 : (h - 15) * .3; // 7 → −.85 · 9 → −.51 · 11 → −.17 · 12–15 → 0 · 16 → .3 · 17 → .6 · 18 → .9
// every scene of a day, in order (day 1: SCENARIO v7 §3 / docs/script/DAY1.md)
export const STEPS = { 1: ['pro', '1-1', '1-2', '1-3', '1-4', '1-5', '1-6', '1-7', '1-8', '1-9', '1-10', '1-11', 'done'] };
export const ix = (S, id) => (STEPS[S.day] ?? []).indexOf(id); // step compare: ix(S, S.step) >= ix(S, '1-3')
/* the scene picker's labels (T13) */
export const STEP_LABELS = { pro: 'အဖွင့်', '1-1': 'အိမ်ထဲ (Scene A)', '1-2': 'အိမ်ရှေ့ (Scene B)', '1-3': 'ဖလား ငှား', '1-4': 'ပိတ်စ (မနက် ၉)', '1-5': 'အသံချဲ့စက် (၁၀)', '1-6': 'ပိတောက်ပန်း (၁၁)',
  '1-7': 'မီးကြိုး (နေ့လယ် ၂)', '1-8': 'စက္ကူအလံ (ညနေ ၄)', '1-9': 'မဏ္ဍပ် (၅ နာရီ)', '1-10': 'ဖလား ပျောက်', '1-11': 'ည — အိမ်', done: 'ရက် ၂ ကတ်' };
// the clock a scene starts with when you jump to it / reload (an activity sets its own hour when you reach it); 'night' = the night phase
export const STAGE_HOUR = { pro: 7, '1-1': 7, '1-2': 8, '1-3': 8, '1-4': 8, '1-5': 9, '1-6': 10, '1-7': 11, '1-8': 14, '1-9': 16, '1-10': 17, '1-11': 'night', done: 'night' };
// the day's title card (SCENARIO §3 heading)
const TITLE = { 1: ['ရက် ၁', 'အကြိုနေ့ — 「မဏ္ဍပ် ဆောက်」'], 2: ['ရက် ၂', 'အကျနေ့'] };
// where Mum lets you go: a polygon on the ward's ground (x, z). Day 1 has none (T23a: the whole built ① map, DAY1 correction 15);
// day 2+ will; the 1-10 chase sets a short temporary one (range.set)
export const RANGES = {};
// what a save has to hold to start straight at a scene (?day=1&step=1-7): the items the earlier activities delivered (piles at the lot) · the six parts once built
const FIVE = ['cloth', 'speaker', 'blossom', 'lights', 'flags'], ALL6 = ['floor', ...FIVE];
const BEFORE = {
  pro: {}, '1-1': {}, '1-2': {}, '1-3': { listed: true }, '1-4': { listed: true }, '1-5': { listed: true, got: ['cloth'] }, '1-6': { listed: true, got: ['cloth', 'speaker'] },
  '1-7': { listed: true, got: ['cloth', 'speaker', 'blossom'] }, '1-8': { listed: true, got: ['cloth', 'speaker', 'blossom', 'lights'] }, '1-9': { listed: true, got: FIVE },
  '1-10': { listed: true, parts: ALL6 }, '1-11': { listed: true, parts: ALL6 }, done: { listed: true, parts: ALL6 },
};

// ?day=1&step=1-7 → the save is set up as if you had just got there (and it's saved, so a reload stays)
export function debugStart(S) {
  const P = new URLSearchParams(location.search), step = P.get('step'), day = +(P.get('day') || 0);
  if (!step && !day) return false;
  const d = day || +step.split('-')[0], st = step || STEPS[d]?.[0];
  if (!STEPS[d]?.includes(st)) return false;
  Object.assign(S, { day: d, step: st, parts: [], got: [], night: [], listed: false }, structuredClone(BEFORE[st] ?? {}));
  P.delete('day'); P.delete('step'); history.replaceState(null, '', location.pathname + (P.size ? '?' + P : '')); // a reload carries on from the save
  return true;
}

const $ = id => document.getElementById(id);
const inside = (poly, x, z) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };

// hud: yangon/hud.js · S: the save · opts.out(): Mum's call when you step out of range (main.js says the line)
export function createDay(W, hud, S, opts = {}) {
  const { out = () => {}, busy = () => false } = opts;
  const { THREE } = W;
  let at = null, poly = RANGES[S.day] ?? null, watching = false, steer = null, outFn = null, skyTo = null, skyNow = 0, hour = null;
  const last = new THREE.Vector3(), mid = new THREE.Vector3(), tmp = new THREE.Vector3();
  const centre = () => { mid.set(0, 0, 0); for (const [x, z] of poly) mid.x += x / poly.length, mid.z += z / poly.length; return mid; };

  // ---------- phase: the light and what life.js does (vendors pack up at night …) ----------
  const WHERE = { morning: 'မနက်', day: 'နေ့လယ်', five: 'ညနေ ၅ နာရီ', night: 'ည' };
  const label = d => { const w = $('where'); if (w) w.firstChild.nodeValue = `ရက် ${MM(S.day)} · ${d}\n  `; };
  const setSky = t => { skyNow = t; W.setTime(t); };
  function phase(p) { at = p; hour = null; skyTo = null; setSky(PHASES[p]); label(WHERE[p]); }
  // T23a: the clock — the label on #where, the phase life.js / the sound read, and the sky (a 2 s ease; secs 0 = at once)
  const hourName = h => (h < 12 ? 'မနက်' : h <= 15 ? 'နေ့လယ်' : 'ညနေ') + ` ${MM(h < 13 ? h : h - 12)} နာရီ`;
  function clock(h, secs = 2) {
    if (h === 'night') return phase('night');
    hour = h; at = h < 12 ? 'morning' : h <= 15 ? 'day' : h <= 18 ? 'five' : 'night'; label(hourName(h));
    if (secs <= 0 || !skyTo && Math.abs(skyOf(h) - skyNow) < .001) { skyTo = null; setSky(skyOf(h)); } else skyTo = { to: skyOf(h), from: skyNow, t: 0, secs };
  }
  W.tick(dt => { if (!skyTo) return; skyTo.t += dt; const k = Math.min(1, skyTo.t / skyTo.secs), e = k * k * (3 - 2 * k); setSky(skyTo.from + (skyTo.to - skyTo.from) * e); if (k >= 1) skyTo = null; });
  // a short time card over the picture (「မနက် ၉ နာရီ」 · 「၁၅ မိနစ် အကြာ」); no thanaka reset (that is a new day's title)
  function timecard(text, ms = 2200) {
    const t = $('title'); t.innerHTML = ''; t.append(text); t.classList.remove('gone'); t.style.zIndex = '6'; /* above the fade, so a card can sit on a dark cut */
    return new Promise(r => setTimeout(() => { t.classList.add('gone'); t.style.zIndex = ''; r(); }, window.zone?.fast ? 200 : ms));
  }

  // ---------- the goal line (SCENARIO §0 table) — '' hides the panel ----------
  function goal(text) { S.goal = text; $('gtext').textContent = text; $('goal').hidden = !text; }

  // ---------- title card 「ရက် N」 and the end-of-day card ----------
  function title(n = S.day, ms = 2600) {
    const t = $('title'), [a, b] = TITLE[n] ?? [`ရက် ${MM(n)}`, ''];
    W.player?.ch?.setThanaka?.(true); /* T20b: a new day, Mum has put the thanaka back on (the glb hero's layer; a no-op for the procedural kid) */
    t.innerHTML = ''; t.append(a); const s = document.createElement('small'); s.textContent = b; t.append(s);
    t.classList.remove('gone'); return new Promise(r => setTimeout(() => { t.classList.add('gone'); r(); }, ms));
  }
  let onCard = null; // T26 A5: main.js fills the rest of the end card (the page, the picture, the marbles, the replays)
  function card(head, body = '') { $('ehead').textContent = head; $('ebody').textContent = body; onCard?.(); $('end').hidden = false; }
  // T26 A5: the finished pandal for the end card — the canvas read in a frame callback queued after the world's own, so right after its draw (no preserveDrawingBuffer);
  // a blank read (the order missed) tries the next frame, five at most · stored ≤ 60 KB (a jpeg data URL) in the save · silent if it fails
  const photo = { take: (tries = 5) => new Promise(res => requestAnimationFrame(() => {
    try {
      const c = [...document.body.children].find(e => e.tagName === 'CANVAS'), w = 360, h = Math.round(w * c.height / c.width), o = document.createElement('canvas'); o.width = w; o.height = h;
      const g = o.getContext('2d'); g.drawImage(c, 0, 0, w, h); const px = g.getImageData(0, 0, w, h).data; let lit = 0; for (let i = 0; i < px.length; i += 4 * 97) lit += px[i] + px[i + 1] + px[i + 2] > 30;
      if (lit < 20) { if (tries > 1) return photo.take(tries - 1).then(res); return res(''); }
      let q = .75, u = o.toDataURL('image/jpeg', q); while (u.length > 80000 && q > .3) u = o.toDataURL('image/jpeg', q -= .1); /* (80 000 base64 characters ≈ 60 KB) */
      S.photo = u; opts.save?.(); res(u);
    } catch (e) { res(''); }
  })) };

  // ---------- range: step out and Mum calls your name, and you walk yourself back 2 m (no teleport) ----------
  function walkTo(to, done) { // the player walks there on their own (a cutscene); the world's input can't turn the walk off meanwhile
    const pa = W.player.anim, own = pa.setLoop;
    pa.setLoop = function () { return own.call(this, 'walk'); }; own.call(pa, 'walk');
    steer = { to: to.clone(), done: () => { pa.setLoop = own; own.call(pa, 'idle'); done?.(); }, t: 0 };
  }
  W.tick(dt => {
    if (steer) {
      const p = W.player.g.position, d = tmp.set(steer.to.x - p.x, 0, steer.to.z - p.z), l = d.length(), s = Math.min(l, (W.player.anim.speed || 1.4) * dt);
      steer.t += dt;
      if (l < .08 || steer.t > 4) { const f = steer.done; steer = null; f(); return; }
      W.player.g.rotation.y = Math.atan2(d.x, d.z); p.addScaledVector(d.normalize(), s); W.collide(p); p.y = W.ground(p.x, p.z);
      return;
    }
    if (!watching || !poly || W.frozen || hud.busy()) return;
    const p = W.player.g.position;
    if (inside(poly, p.x, p.z)) { last.copy(p); return; }
    // out: Mum's voice, then back to where you were and 2 m further in
    const back = tmp.copy(centre()).sub(last).setY(0).normalize().multiplyScalar(2).add(last);
    hud.cinematic(true); (outFn ?? out)();
    walkTo(back, () => { if (!busy()) hud.cinematic(false); });
  });

  return {
    hourName, get at() { return at; }, get hour() { return hour; }, get sky() { return skyNow; }, phase, clock, timecard, goal, title, card, walkTo, photo, set onCard(f) { onCard = f; },
    get steering() { return !!steer; },
    range: { get poly() { return poly; }, set(p, o = {}) { poly = p; outFn = o.out ?? null; }, watch(on) { watching = on; }, inside: (x, z) => !poly || inside(poly, x, z) },
  };
}
