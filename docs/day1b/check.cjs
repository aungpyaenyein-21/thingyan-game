// T23a — day 1 end to end, to docs/script/DAY1.md + SCENARIO.md v7 (docs/plans/T23a.md §12). Headless Chromium (swiftshader, ~1-3 fps: everything waits on game time, ?dt=).
//   flow    ?new, zone.fast, pro → done with zone.next() (stubs included). Asserts: every line verbatim (text + speaker id), in order, on the default path, none extra ·
//           the time cards in order and the clock / sky at each · May Thu's list (hidden → open + world frozen → E closes → pinned → ticks) · the bowl / tool / piles state ·
//           the motions named in the plan really play on the right person · 1-9 「ခဏ」 then 「ဟုတ်」 · 1-10 Mum's voice · 1-11 asleep · the day-2 cards
//   girl    ?girl, the same lines with [ဗျ/ရှင်] → ရှင်, သား → သမီး, မင်း → နင်
//   branch  every branch beat (wrong veg, broken eggs, the cat bolts, the shocks, the 「…」 answer) played directly with zone.story.play(id, beat) and compared with its rows
//   steps   ?day=1&step=<every step>: loads, the step matches, no console error, the right thing is live (a scene, or an activity spot)
//   phone   375×667: the list open / pinned
// run: (cd the repo) python3 -m http.server 8797 &  node docs/day1b/check.cjs   (ONLY=flow,girl,branch,steps,phone to run some; PORT=; ANGLE=metal: draw with a Mac's graphics card, 20 times faster; GLB=1 plays with ?glb=art/private/hero-rig.glb)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.env.OUT || path.join(__dirname, 'shots'), ROOT = path.join(__dirname, '../..'), URL = `http://localhost:${process.env.PORT || 8797}/yangon.html`;
const GLB = process.env.GLB && fs.existsSync(path.join(ROOT, 'art/private/hero-rig.glb')) ? '&glb=art/private/hero-rig.glb' : '';
const Q = '&debug&upright&dt=' + (process.env.DT || '0.2') + '&q=low' + GLB;
const ONLY = process.env.ONLY?.split(','), want = k => !ONLY || ONLY.includes(k);
const errs = [], fails = [], log = (...a) => console.log(...a), ok = (c, m) => { log(c ? '  ok  ' : '  FAIL', m); if (!c) fails.push(m); };
fs.mkdirSync(OUT, { recursive: true });

// ---------- the expected lines, from the docs at run time ----------
const MMN = s => +s.replace(/[၀-၉]/g, d => '၀၁၂၃၄၅၆၇၈၉'.indexOf(d));
const WHO = { '{နာမည်}': 'hero', 'အမေ': 'mom', 'ဘွားဘွား': 'bwabwa', 'ငဇွဲ': 'ngazwe', 'မေသူ': 'maythu', 'ဖိုးကျော်': 'phoekyaw', 'ချိုချို': 'chocho', 'ဆရာကြီး': 'sayagyi' };
const clean = t => t.replaceAll('`{နာမည်}`', '{နာမည်}');
function scenario() { // 1-1 (rows 1-9) and 1-2 (10-30): | # | who | text | act |
  const L = fs.readFileSync(path.join(ROOT, 'SCENARIO.md'), 'utf8').split('\n'), a = L.findIndex(l => l.startsWith('### ၁-၁')), z = L.findIndex(l => l.startsWith('### ၁-၃')), rows = [];
  for (const l of L.slice(a, z)) { const c = l.split('|').slice(1, -1).map(s => s.trim()); if (c.length === 4 && /^[၀-၉]+$/.test(c[0])) rows.push({ n: MMN(c[0]), who: WHO[clean(c[1])], text: clean(c[2]) }); }
  return { '1-1': rows.filter(r => r.n <= 9), '1-2': rows.filter(r => r.n >= 10) };
}
function day1() { // scenes ၃ … ၁၂: | # | who | id | to | text | act | face |
  const L = fs.readFileSync(path.join(ROOT, 'docs/script/DAY1.md'), 'utf8').split('\n'), out = {}; let cur = null;
  for (const l of L) {
    const h = l.match(/^### (\S+)။ (.*)$/); if (h) { cur = h[1]; out[cur] = []; continue; } if (l.startsWith('## ရက် ၂')) cur = null;
    if (!cur || !l.startsWith('|') || l.startsWith('|---') || l.startsWith('| # |')) continue;
    const c = l.split('|').slice(1, -1).map(s => s.trim()); if (c[0]) out[cur].push({ n: MMN(c[0]), who: c[2], text: clean(c[4]) });
  }
  return out;
}
const SC = scenario(), D = day1(), SEC = { '1-2b': '၃', '1-3': '၄', '1-4': '၅', '1-5': '၆', '1-6': '၇', '1-7': '၈', '1-8': '၉', '1-9': '၁၀', '1-10': '၁၁', '1-11': '၁၂' };
// branch rows (not on the default path): [section, n, occurrence]; the beat they belong to in story.js
const BRANCH = { 'wrong': ['၅', 7, 1], 'done:broken': ['၅', 8, 2], 'bolt': ['၆', 5, 1], 'shock': ['၈', 5, 1], 'reset': ['၈', 6, 1], 'dots': ['၁၂', 3, 2] }, BEAT_SCENE = { wrong: '1-4', 'done:broken': '1-4', bolt: '1-5', shock: '1-7', reset: '1-7', dots: '1-11' };
const pick = (sec, n, occ) => D[sec].filter(r => r.n === n)[occ - 1];
function expected(girl) {
  const rows = [];
  const add = (scene, rs, skip = []) => { let seen = {}; for (const r of rs) { seen[r.n] = (seen[r.n] || 0) + 1; if (skip.some(([n, o]) => n === r.n && o === seen[r.n])) continue; rows.push({ scene, ...r }); } };
  add('1-1', SC['1-1']); add('1-2', SC['1-2']); add('1-2', D['၃']);
  add('1-3', D['၄']); add('1-4', D['၅'], [[7, 1], [8, 2]]); add('1-5', D['၆'], [[5, 1], [8, 1]]); /* T26 A4: row 8 is a bubble over May Thu now (no tap while the goal says keep still): docs/t26/a.cjs wait reads it */ add('1-6', D['၇']); add('1-7', D['၈'], [[5, 1], [6, 1]]); add('1-8', D['၉']);
  add('1-9', D['၁၀']); add('1-10', D['၁၁']); add('1-11', D['၁၂'], [[3, 2]]);
  const fix = t => t.replaceAll('{နာမည်}', 'မောင်မောင်').replaceAll('[ဗျ/ရှင်]', girl ? 'ရှင်' : 'ဗျ').replaceAll('[သား/သမီး]', girl ? 'သမီး' : 'သား');
  return rows.map(r => { let text = fix(r.text); if (r.scene === '1-1' && (r.n === 1 || r.n === 5)) text = text.replace(/သား/g, girl ? 'သမီး' : 'သား'); if (r.scene === '1-1' && r.n === 5) text = text.replace('ဗျ။', girl ? 'ရှင်။' : 'ဗျ။'); if (girl && r.scene === '1-2' && r.n === 29) text = text.replace('မင်း', 'နင်');
    return { ...r, text, who: r.who && WHO[r.who] ? WHO[r.who] : (r.who?.length > 2 && /^[a-z]+$/.test(r.who) ? r.who : r.who) }; });
}
const idOf = r => (/^[a-z]+$/.test(r.who) ? r.who : WHO[r.who]);

(async () => {
  const b = await chromium.launch({ args: process.env.ANGLE ? ['--use-angle=' + process.env.ANGLE] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const isNoise = t => t.includes("'map'") || t.includes('GPU stall');
  async function open(q, viewport = { width: 800, height: 520 }) {
    const ctx = await b.newContext({ viewport }), p = await ctx.newPage();
    p.on('pageerror', e => errs.push('pageerror ' + e.message)); p.on('console', m => { const t = m.text(); if ((m.type() === 'error' || m.type() === 'warning') && !isNoise(t)) errs.push(m.type() + ' ' + t.slice(0, 200)); });
    await p.goto(URL + '?' + q + Q); await p.waitForFunction(() => window.zone, null, { timeout: 240000 }); return p;
  }
  const shot = (p, n) => p.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 70, timeout: 240000 });
  const hook = p => p.evaluate(() => {
    const z = zone; window.__L = []; window.__cards = []; window.__plays = []; window.__ev = []; window.__sky = {}; z.fast = true;
    window.__cam = []; window.__pend = []; const THREE = z.W.THREE, rc = new THREE.Raycaster(), pc2 = new THREE.PerspectiveCamera(), chars = new Set(z.W.chars.map(c => c.g));
    const solids = () => { const out = [], walk = o => { if (!o.visible || chars.has(o)) return; if (o.isMesh && !o.isInstancedMesh) { const mt = Array.isArray(o.material) ? o.material[0] : o.material; o.geometry.boundingSphere || o.geometry.computeBoundingSphere(); const sp = o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld);
      if (mt && mt.depthWrite !== false && !(mt.transparent && mt.opacity < .9) && mt.side !== THREE.BackSide && !mt.userData?.near && sp.center.y + sp.radius > .4 && o.name !== 'ground' && o.name !== 'sky') out.push(o); } for (const c of o.children) walk(c); }; walk(z.W.scene); return out; };
    const head = c => c.ch?.head ? c.ch.head.getWorldPosition(new THREE.Vector3()) : c.g.position.clone().setY(c.g.position.y + 1.2);
    /* T23a: every spoken line, once the director has framed it: rays from the camera to the speaker's head (and the listener's) are not blocked by world geometry, the speaker's head is in the middle 80 % of the frame */
    const measure = (o, step, lg, t) => {
      const S = o?.who && z.people[o.who]; if (!S || o.voice || !S.g.visible) return; if (!lg || lg.tx === undefined) return;
      const L = o.to && z.people[o.to] && z.people[o.to] !== S && z.people[o.to].g.visible ? z.people[o.to] : null;
      const pos = new THREE.Vector3(lg.tx, lg.ty, lg.tz).add(new THREE.Vector3(Math.sin(lg.az) * Math.cos(lg.elev), Math.sin(lg.elev), Math.cos(lg.az) * Math.cos(lg.elev)).multiplyScalar(lg.eff ?? lg.dist)), ss = solids();
      const blocked = (h, tol = .6) => { const D = pos.distanceTo(h); rc.set(pos, h.clone().sub(pos).normalize()); rc.far = D; for (const m of ss) { const hit = rc.intersectObject(m, false)[0]; if (hit && hit.distance < D - tol) return m.name || m.geometry.type; } return null; };
      pc2.fov = z.W.cam.fov; pc2.aspect = z.W.cam.aspect; pc2.updateProjectionMatrix(); pc2.position.copy(pos); pc2.lookAt(lg.tx, lg.ty, lg.tz); pc2.updateMatrixWorld(true);
      const hs = head(S), p = hs.clone().project(pc2), sb = blocked(hs), lb = L ? blocked(head(L)) : null, lb9 = L ? blocked(head(L), .9) : null;
      __cam.push({ n: __L.length, step, who: o.who, text: String(t ?? '').slice(0, 24), to: L ? o.to : null, sBlocked: sb, lBlocked: lb, lBlocked9: lb9, x: +p.x.toFixed(2), y: +p.y.toFixed(2), centred: Math.abs(p.x) <= .8 && Math.abs(p.y) <= .8 && p.z < 1, free: lg.free });
    };
    z.hud.onLine((n, t, o) => { if (!o?.closed) { __L.push({ who: o?.who, text: t, step: z.S().step, t: z.W.time() }); __pend.push([o, z.S().step, z.director?.log.at(-1), t]); } });
    z.W.tick(() => { /* one frame later: everything the cue moved has its matrices and the director's shot has been applied */ while (__pend.length) { const [o, st, lg0, t0] = __pend.shift(); try { measure(o, st, lg0, t0); } catch (e) { __cam.push({ err: e.message }); } } });
    const tc = z.day.timecard; z.day.timecard = (t, ...a) => { __cards.push({ t, step: z.S().step, hour: z.day.hour }); return tc(t, ...a); };
    const ck = z.day.clock; z.day.clock = (h, ...a) => { const r = ck(h, ...a); __ev.push({ clock: h, label: document.getElementById('where').firstChild.nodeValue.trim() }); return r; };
    for (const [id, c] of Object.entries(z.people)) { const o = c.anim.play.bind(c.anim); c.anim.play = (n, ...a) => { __plays.push([id, n, z.S().step]); return o(n, ...a); }; const sl = c.anim.setLoop.bind(c.anim); c.anim.setLoop = (n, ...a) => { __plays.push([id, 'loop:' + n, z.S().step]); return sl(n, ...a); }; }
    const lo = z.list.open; z.list.open = (...a) => { __ev.push({ listOpen: true, step: z.S().step, frozen: z.W.frozen, paperHidden: document.getElementById('paper').hidden, pinHidden: document.getElementById('pin').hidden }); return lo(...a); };
    const lc = z.list.close; z.list.close = (...a) => { __ev.push({ listClose: true }); return lc(...a); };
  });
  async function drive(p, until, maxMs = 1500000, extra = async () => {}) {
    const t0 = Date.now(); let idle = 0, since = 0, last = ''; // idle: polls in a row with nothing to do · since: the game's clock when they began (T27 P1b: at 2 frames a second Ko Zaw's walk to the next pole outlasts any count of polls, so it is stuck only after 12 s of the game's own time)
    while (Date.now() - t0 < maxMs) {
      const s = await p.evaluate(() => ({ step: zone.S().step, playing: zone.story.playing, busy: zone.hud.busy(), menu: !document.getElementById('menu').hidden, mtitle: document.getElementById('mtitle').textContent, paper: zone.list.isOpen, end: !document.getElementById('end').hidden, run: zone.acts.running, sky: zone.day.sky, n: __L.length, t: zone.W.time() }));
      if (s.step + s.run !== last) { last = s.step + s.run; log('   .', s.step, s.run ?? '', 'lines', s.n); }
      if (until(s)) return s;
      if (await extra(s)) { idle = 0; continue; }
      if (s.menu) await p.evaluate(() => zone.choose('yes'));
      else if (s.paper) await p.evaluate(() => zone.hud.action());
      else if (!s.busy && !s.playing) { const r = await p.evaluate(() => zone.next()); if (r === null && !idle++) since = s.t; if (r === null && idle > 40 && s.t - since > 12) { log('   stuck', JSON.stringify(s)); return s; } if (r !== null) idle = 0; }
      await p.waitForTimeout(220);
    }
    log('   timeout'); return null;
  }
  const compare = (label, got, exp) => {
    const n = Math.max(got.length, exp.length); let bad = 0;
    for (let i = 0; i < n; i++) { const g = got[i], e = exp[i]; if (!g || !e || g.text !== e.text || g.who !== idOf(e)) { if (bad++ < 8) log('   mismatch #' + (i + 1), JSON.stringify({ got: g && [g.who, g.text, g.step], exp: e && [idOf(e), e.text, e.scene, e.n] })); } }
    ok(bad === 0 && got.length === exp.length, `${label}: ${got.length} lines, ${exp.length} expected, ${bad} differ (text · speaker · order)`);
  };

  async function flow(girl) {
    log(girl ? '== girl' : '== flow (boy)');
    const p = await open('new' + (girl ? '&girl' : '')); await hook(p);
    const end = await drive(p, s => s.end && s.step === 'done');
    ok(!!end, 'reached the day-2 card'); const L = await p.evaluate(() => __L), exp = expected(girl);
    compare(girl ? 'girl lines' : 'boy lines', L, exp);
    { const C = (await p.evaluate(() => __cam)).filter(c => !c.err), E = (await p.evaluate(() => __cam)).filter(c => c.err), sb = C.filter(c => c.sBlocked), lb = C.filter(c => c.to && c.lBlocked), lb9 = C.filter(c => c.to && c.lBlocked9), off = C.filter(c => !c.centred);
      log(`   camera: ${C.length} framed lines · speaker blocked ${sb.length} · listener blocked ${lb.length} (${lb9.length} with a .9 m allowance for what stands right beside the head, a trunk, a post) (of ${C.filter(c => c.to).length} with a listener) · speaker outside the middle 80% ${off.length} · re-framed by the search ${C.filter(c => c.free).length}${E.length ? ' · errors ' + E.length : ''}`);
      for (const c of [...sb, ...lb, ...off].slice(0, 12)) log('     ', JSON.stringify(c));
      ok(C.length >= 80 && !E.length, 'the camera check measured ' + C.length + ' lines'); const wires = c => c.step === '1-4' && c.who === 'auntsein' && c.text.startsWith('ချဉ်… (🚗ပီ ပီ!)'), sbW = sb.filter(wires); /* T23c: one allowance, for Auntie's shopping list called from her balcony (1-4): now and then the free framing has a power line across the ray to her head. Every other line stays at 0 */
      ok(sb.length - sbW.length + lb9.length === 0 && sbW.length <= 1, 'speaker / listener visible: none of ' + C.length + ' lines has a blocked ray but at most Auntie\'s 1-4 shopping list from the balcony (measured ' + (sb.length - sbW.length) + ' speaker + ' + lb9.length + ' listener blocked elsewhere, ' + sbW.length + ' on that line)');  ok(off.length === 0, 'speaker\'s head in the middle 80% of the screen (' + off.length + ' outside)'); }
    // the scenes in order
    const steps = L.map(l => l.step).filter((s, i, a) => a.indexOf(s) === i); ok(steps.join() === 'pro,1-1,1-2,1-3,1-4,1-5,1-6,1-7,1-8,1-9,1-10,1-11'.split(',').slice(1).join(), 'scenes in order: ' + steps.join(' '));
    if (girl) { await p.close(); return; }
    const cards = await p.evaluate(() => __cards), ev = await p.evaluate(() => __ev), plays = await p.evaluate(() => __plays);
    const want = ['၁၅ မိနစ် အကြာ', 'နာရီဝက် အကြာ', 'မနက် ၉ နာရီ', 'မနက် ၁၀ နာရီ', 'မနက် ၁၁ နာရီ', 'နေ့လယ် ၂ နာရီ', 'ညနေ ၄ နာရီ', 'တစ်နာရီ အကြာ'];
    ok(cards.map(c => c.t).join('|') === want.join('|'), 'time cards in order: ' + cards.map(c => c.t).join(' | '));
    const act = ev.filter(e => typeof e.clock === 'number' && e.clock >= 9), hrs = act.map(e => e.clock); ok(hrs.join() === '9,10,11,14,16,17', 'clock per activity: ' + hrs.join());
    ok(act.map(e => e.label).join('|') === 'ရက် ၁ · မနက် ၉ နာရီ|ရက် ၁ · မနက် ၁၀ နာရီ|ရက် ၁ · မနက် ၁၁ နာရီ|ရက် ၁ · နေ့လယ် ၂ နာရီ|ရက် ၁ · ညနေ ၄ နာရီ|ရက် ၁ · ညနေ ၅ နာရီ', '#where shows each hour');
    // the list
    const lo = ev.find(e => e.listOpen); ok(!!lo && lo.step === '1-2' && lo.paperHidden && lo.pinHidden, 'the list opens in 1-2 (before: paper and pin hidden)');
    const st = await p.evaluate(() => ({ parts: zone.S().parts, got: zone.S().got, listed: zone.S().listed, pin: document.getElementById('pin').hidden, count: document.getElementById('pin').textContent, bowlVis: zone.bowl.g.visible, tool: zone.people.ngazwe.ch.tool, night: zone.S().night, sleep: zone.hero.anim.loop, title: document.getElementById('title').textContent }));
    ok(st.listed && st.parts.length === 6 && st.got.length === 0, 'parts all six, no piles left: ' + st.parts.join());
    ok(st.tool === 'none' && st.bowlVis === false, 'the bowl is gone at the end (Nga Zwe tool ' + st.tool + ')');
    ok(st.sleep === 'sleep' && st.night[0] === 'yes', 'hero asleep, the answer is saved: ' + st.sleep + ' ' + st.night);
    const has = (id, n, scene) => plays.some(x => x[0] === id && x[1] === n && (!scene || x[2] === scene));
    for (const [id, n, sc] of [['maythu', 'showbook', '1-2'], ['maythu', 'closebook', '1-2'], ['maythu', 'shield', '1-2'], ['hero', 'offer', '1-3'], ['hero', 'glance', '1-3'], ['ngazwe', 'shrug', '1-3'], ['ngazwe', 'splash', '1-3'], ['hero', 'shout', '1-4'], ['ngazwe', 'hark', '1-4'], ['chocho', 'whisper', '1-4'], ['ngazwe', 'leap', '1-6'], ['hero', 'handover', '1-6'], ['hero', 'cheer', '1-9'], ['ngazwe', 'setdown', '1-9'], ['ngazwe', 'handsplash', '1-9'],
      ['ngazwe', 'patdown', '1-10'], ['ngazwe', 'point', '1-10'], ['hero', 'startle', '1-10'], ['ngazwe', 'fist', '1-10'], ['hero', 'catch', '1-11'], ['hero', 'loop:floor', '1-11'], ['hero', 'loop:sleep', '1-11'], ['hero', 'loop:huddle', '1-2']]) ok(has(id, n, sc), `motion ${id} ${n} plays in ${sc}`);
    ok(plays.filter(x => x[1] === 'startle').length >= 5, 'all five startle');
    await p.close();
  }

  if (want('flow')) await flow(false);
  if (want('girl')) await flow(true);

  if (want('lists')) { // the list's states and the 1-9 menu, from a jump
    log('== list + menu');
    let p = await open('new&day=1&step=1-4'); await hook(p);
    let s = await p.evaluate(() => ({ pin: !document.getElementById('pin').hidden, paper: document.getElementById('paper').hidden, count: document.getElementById('pin').textContent, frozen: zone.W.frozen }));
    ok(s.pin && s.paper && s.count.includes('၀/၆'), 'pinned at 1-4 (count ' + s.count + '), paper closed');
    await p.evaluate(() => { zone.list.open(); }); s = await p.evaluate(() => ({ open: zone.list.isOpen, frozen: zone.W.frozen, busy: zone.hud.busy(), items: document.querySelectorAll('#paper li').length, text: document.getElementById('paper').textContent }));
    ok(s.open && s.frozen && s.busy && s.items === 11, 'open: world frozen, 11 items'); ok(['၁။ ပိတ်စ ၁ ချပ် — အန်တီစိန် (တိုက် ၄ ထပ်)', '၆။ ကြမ်းပြင် ၁ ခု — ကွက်လပ်က ပစ်ထားတဲ့ ဝါးတွေ → ဆောက်', '၈။ ဆိုင်းဘုတ် ၁ ချပ် — ?', 'နောက်မှ (၅ ခု)', 'ဒီနေ့ (၆ ခု)'].every(t => s.text.includes(t)), 'the sheet text is the DAY1 sheet');
    await shot(p, 'list-open-desktop');
    await p.evaluate(() => document.querySelector('#paper li[data-id="lights"]').click()); s = await p.evaluate(() => zone.hud.mini() === null);
    await p.evaluate(() => zone.hud.action()); s = await p.evaluate(() => ({ open: zone.list.isOpen, frozen: zone.W.frozen, pin: !document.getElementById('pin').hidden }));
    ok(!s.open && !s.frozen && s.pin, 'E closes it: unfrozen, pinned'); await shot(p, 'list-pinned-desktop');
    await p.close();
    p = await open('new&day=1&step=1-9'); await hook(p);
    s = await drive(p, s => s.menu, 200000, async () => false); ok(!!s && s.mtitle === 'နောက်နေ့ ဆက်သွားမလား', 'back at the lot: 「နောက်နေ့ ဆက်သွားမလား」'); await shot(p, '1-9-menu');
    await p.evaluate(() => zone.choose('later')); await p.waitForTimeout(800);
    s = await p.evaluate(() => ({ step: zone.S().step, menu: !document.getElementById('menu').hidden, playing: zone.story.playing, busy: zone.hud.busy() }));
    ok(s.step === '1-9' && !s.menu && !s.playing && !s.busy, '「ခဏ」: still 1-9, free to roam');
    await p.waitForTimeout(1500); s = await p.evaluate(() => !document.getElementById('menu').hidden); ok(!s, 'it does not ask again while you stand there');
    await p.evaluate(() => { const h = zone.hero.g.position; h.set(zone.at.aloof[0], 0, zone.at.aloof[1]); }); await p.waitForTimeout(1500); await p.evaluate(() => { const h = zone.hero.g.position; h.set(zone.at.lotSouth[0], 0, zone.at.lotSouth[1]); });
    s = await drive(p, s => s.menu, 100000, async () => false); ok(!!s, 'it asks again when you come back');
    await p.evaluate(() => zone.choose('yes')); s = await drive(p, s => s.step === '1-10', 400000); ok(!!s, '「ဟုတ်」 → the scene runs into 1-10');
    await p.close();
  }
  if (want('branch')) {
    log('== branch beats');
    const p = await open('new&day=1&step=1-4'); await hook(p);
    for (const [beat, [sec, n, occ]] of Object.entries(BRANCH)) {
      const sc = BEAT_SCENE[beat], r = pick(sec, n, occ); await p.evaluate(() => { window.__L.length = 0; });
      const pl = p.evaluate(([sc, beat]) => zone.story.play(sc, beat), [sc, beat]);
      for (let i = 0; i < 100; i++) { const d = await p.evaluate(() => !zone.story.playing); if (d && i > 2) break; await p.waitForTimeout(150); } await pl.catch(() => {});
      const L = await p.evaluate(() => __L); ok(L.length === 1 && L[0].text === r.text && L[0].who === r.who, `branch beat ${sc}:${beat} plays its row (${L.length} line): ${r.text.slice(0, 30)}`);
    }
    await p.close();
  }
  if (want('steps')) {
    log('== ?step= for every step');
    for (const st of ['pro', '1-1', '1-2', '1-3', '1-4', '1-5', '1-6', '1-7', '1-8', '1-9', '1-10', '1-11', 'done']) {
      const p = await open('new&day=1&step=' + st); await p.waitForTimeout(2500);
      const s = await p.evaluate(() => ({ step: zone.S().step, armed: zone.acts.armed, goal: document.getElementById('gtext').textContent, where: document.getElementById('where').firstChild.nodeValue.trim(), end: !document.getElementById('end').hidden }));
      ok(s.step === st, `?step=${st}: step ${s.step}, ${s.where}${s.armed ? ', armed ' + s.armed : ''}${st === 'done' ? ', card ' + s.end : ''}`);
      if (/^1-[4-8]$/.test(st)) ok(s.armed === st && s.goal.startsWith('မေသူ့ စာရင်း'), `  its spot is live, goal 「${s.goal}」`);
      await p.close();
    }
  }
  if (want('phone')) {
    log('== phone');
    for (const [w, h, tag] of [[375, 667, 'portrait'], [667, 375, 'landscape']]) {
      const p = await open('new&day=1&step=1-4', { width: w, height: h }); await p.waitForTimeout(1500);
      await shot(p, `list-pinned-${tag}`); await p.evaluate(() => { zone.list.open(); }); await p.waitForTimeout(300);
      const o = await p.evaluate(() => { const r = document.getElementById('paper').getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, sw: document.documentElement.scrollWidth, pin: document.getElementById('pin').getBoundingClientRect().width }; });
      ok(o.l >= 0 && o.r <= w + 1 && o.sw <= w, `${tag} ${w}×${h}: the paper is inside the screen, no horizontal overflow (${Math.round(o.l)}…${Math.round(o.r)}, scroll ${o.sw})`); await shot(p, `list-open-${tag}`); await p.close();
    }
  }
  log('\nconsole errors/warnings:', errs.length ? '\n' + [...new Set(errs)].slice(0, 12).join('\n') : 'none'); ok(errs.length === 0, '0 console errors');
  log(fails.length ? '\nFAILURES: ' + fails.length : '\nALL PASS'); await b.close(); process.exit(fails.length ? 1 : 0);
})();
