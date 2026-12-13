// motion.js (T21 phase 1) — tune the glb hero's motion live. See docs/plans/T21.md.
// ?glb=art/private/hero-face.glb (default; absent -> procedural only + one console warning). Loops: sliders of multipliers on the animator's own numbers.
// One-shots: duration scale. Save = Copy JSON / Download hero-glb.json -> commit as motion/hero-glb.json (the game applies it to the glb hero only).
import * as THREE from 'three';
const qs = new URLSearchParams(location.search);
const { makeChibi, ChibiAnimator, setFaces, bucketPour } = await import('./chibi.js?v=42');
const { CAST, notebook } = await import('./cast.js?v=25');
const { loadModel, HERO_GLB, setFaceRenderer } = await import('./gltfchibi.js?v=6');
const model = qs.has('glb') ? HERO_GLB : await loadModel('art/private/hero-face.glb');

const view = document.getElementById('view'), panel = document.getElementById('panel'), hud = document.getElementById('hud');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(Math.min(2, devicePixelRatio)); view.prepend(renderer.domElement);
setFaceRenderer(renderer);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#e8d6c0');
scene.add(new THREE.HemisphereLight('#ffe2c4', '#9a7fb8', 1.8)); const sun = new THREE.DirectionalLight('#ffd6a0', 2.2); sun.position.set(-3, 5, 4); scene.add(sun);
const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 32), new THREE.MeshLambertMaterial({ color: '#d9b894' })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.002; scene.add(floor);
const grid = new THREE.GridHelper(40, 40, '#7a5a3a', '#b08e68'); grid.position.y = .001; scene.add(grid); /* treadmill: scrolled by the ground speed */
const cam = new THREE.PerspectiveCamera(28, 1, .1, 100);
const CAMS = { front: [0, .9, 4.6], side: [4.6, .9, 0], q: [2.4, 1.2, 3.8] };
let camName = 'front';
function resize() { const w = view.clientWidth, h = view.clientHeight; renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
function setCam(n) { camName = n; cam.position.set(...CAMS[n]); cam.lookAt(0, .5, 0); }

// ---- the live tuning object (the glb hero holds a reference to it; mutate in place) ----
const tuning = { version: 1, loops: {}, oneshots: {} };
const LOOPS = ['idle', 'walk', 'jog', 'run', 'sneak', 'sit', 'floor', 'sleep', 'huddle', 'climb', 'onladder', 'squat', 'carry', 'eat', 'vend', 'push'];
const LOOP_MY = { idle: 'ရပ်နေ', walk: 'လမ်းလျှောက်', jog: 'အပေါ့ပြေး', run: 'ပြေး', sneak: 'ခြေဖျားထောက် တိတ်တိတ်', sit: 'ခုံပေါ်ထိုင်', floor: 'မြေပေါ်ထိုင် (တင်ပျဉ်ခွေ)', sleep: 'ဖျာပေါ် အိပ်', huddle: 'ခေါင်းချင်းဆိုင် ဝိုင်းဖွဲ့ (၁-၂)', climb: 'လှေကား တက် (နောက်ပြန် = ဆင်း · ၁-၆)', onladder: 'လှေကားပေါ် ရပ် (၁-၆)', squat: 'ဆုပ်ထိုင်', carry: 'သယ်', eat: 'စား', vend: 'ဈေးရောင်း', push: 'တွန်း' };
const SHOTS = ['jump', 'leap', 'cheer', 'startle', 'catch', 'setdown', 'handsplash', 'patdown', 'fist', 'whisper', 'raise', 'pluck', 'shake', 'pick', 'offer', 'handover', 'handup', 'splash', 'bowl', 'sitdown', 'standup', 'kadaw', 'wave', 'squirt', 'bigthrow', 'laugh', 'call', 'nod', 'scratch', 'shrug', 'glance', 'hark', 'shout', 'point', 'note', 'showbook', 'closebook', 'shield'];
const SHOT_MY = { jump: 'ခုန်', leap: 'ခုန်ပြီး လှမ်း (ငဇွဲ ၁-၆)', cheer: 'လက်သီးမြှောက် (၁-၉)', startle: 'လန့်ပြီး နောက်ဆုတ် (၁-၁၀)', catch: 'ပဝါဖမ်း (၁-၁၁)', setdown: 'ဖလားကို လမ်းဘေး ချထား (ငဇွဲ ၁-၉)', handsplash: 'လက်နဲ့ ရေကော်ပက် (ငဇွဲ ၁-၉)', patdown: 'ကိုယ်ပေါ် စမ်းရှာ (ငဇွဲ ၁-၁၀)', fist: 'မြေကြီးကြည့် · လက်သီးဆုပ် (ငဇွဲ ၁-၁၀)', whisper: 'တိုးတိုးပြော (မေသူ ၁-၅ · ဘယ်/ညာ အလှည့်ကျ)', raise: 'လှေကား ထောင် (၁-၆)', pluck: 'ပန်းခက် ခူး (၁-၆)', shake: 'ရေထိ → ခါ', nod: 'ခေါင်းညိတ်', scratch: 'ခေါင်းကုတ်', shrug: 'ပခုံးတွန့် · လက်ဖြန့်', glance: 'လှည့်ကြည့် (ဘယ်/ညာ အလှည့်ကျ)', hark: 'နားကို လက်နဲ့ကာ (ငဇွဲ ၁-၄)', shout: 'အပေါ်ထပ်ကို မော့အော် (၁-၄)', point: 'လက်ညှိုးထိုး (ရှေ့/ဘယ်/ညာ အလှည့်ကျ)', note: 'စာအုပ်ထဲ ရေး (မေသူ)', showbook: 'စာအုပ် ဖွင့်ပြ (မေသူ ၁-၂)', closebook: 'စာအုပ် ပိတ် (မေသူ ၁-၉)', shield: 'ကျောခိုင်းပြီး စာအုပ်ကာ (မေသူ ၁-၂)', offer: 'ကမ်း (ရိုသေ · ၁-၃)', handover: 'ကမ်း (ပျော် · ၁-၆)', handup: 'အပေါ်ကို လှမ်းပေး (၁-၇)', splash: 'ရေပက်', bowl: 'ဖလားနဲ့ ပက်', sitdown: 'ထိုင်ချ', standup: 'ထ', kadaw: 'ကန်တော့', wave: 'လက်ပြ', squirt: 'ရေသေနတ်', pick: 'ကောက်', bigthrow: 'ပစ်', laugh: 'ရယ်', call: 'ခေါ်' };
const SL = [['gait', 'သဘာဝ လမ်းလျှောက် (ခြေမချော်)', 'natural gait: walk, jog, run', 0, 1], ['width', 'ခြေနှစ်ဖက် အကွာ ကျဉ်း', 'narrow track (needs natural gait)', 0, 1], ['roll', 'ခြေချင်းဝတ် လှိမ့်မှု', 'ankle roll (needs natural gait)', 0],
  ['cycle', 'လှုပ်ရှားမှု အမြန်နှုန်း', 'cycle speed', .25], ['speed', 'မြေပေါ် သွားနှုန်း', 'ground speed', 0], ['leg', 'ခြေထောက် လှမ်းအကွာ', 'leg swing', 0], ['knee', 'ဒူး ကွေးမှု', 'knee bend', 0],
  ['arm', 'လက် လွှဲမှု', 'arm swing', 0], ['elbow', 'တံတောင် ကွေးမှု', 'elbow bend', 0], ['bounce', 'ခုန်ပေါက်မှု', 'bounce', 0], ['lean', 'ကိုယ် ရှေ့ကိုင်း', 'body lean', 0],
  ['sway', 'ခါး ယိမ်းမှု', 'hip sway', 0], ['head', 'ခေါင်း ညိတ်မှု', 'head bob', 0]];

// ---- the characters: the procedural kid (reference) and the glb hero ----
const opts = { ...CAST[0].opts, tools: ['bucket', 'bowl'], tool: 'bucket' };
/* the water of a bucket throw, so the throw can be judged with its water. A small copy of world.js: the same drop, gravity (-11) and old burst recipe; the glb hero's pour is the game's own bucketPour */
const NW = 400, water = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.07, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color('#3fd3e0').multiplyScalar(1.2) }), NW); water.frustumCulled = false; water.count = 0; scene.add(water);
const drops = [], _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3();
const spawn = (p, v, s) => { if (drops.length < NW) drops.push({ p, v, s }); };
function fx(type, B, root) {
  if ((type !== 'splash' && type !== 'pour' && type !== 'throw' && type !== 'flick') || !root.visible) return; /* a hidden character (compare switch) makes no water */
  const f = new THREE.Vector3(Math.sin(root.rotation.y), 0, Math.cos(root.rotation.y));
  if (type === 'flick') { const w = B.getWorldPosition(new THREE.Vector3()); for (let i = 0; i < 6; i++) { const v = f.clone().multiplyScalar(2 + Math.random() * 1.2); v.x += (Math.random() - .5) * 1.2; v.z += (Math.random() - .5) * 1.2; v.y = 1.6 + Math.random() * 1.2; spawn(w.clone(), v, .45 + Math.random() * .3); } return; } /* a handful from a bare hand */
  if (type === 'throw') { const v = f.clone().multiplyScalar(3.6); v.y = 4.2; spawn(B.getWorldPosition(new THREE.Vector3()), v, 1.2); return; } /* the balloon leaves the hand (the game's arc: yangon/main.js) */
  if (B.userData.pour) { for (const d of bucketPour(B, type === 'pour' ? B.userData.pourN || 8 : B.userData.pour0 ?? 16, f)) spawn(d.p, d.v, d.s); return; }
  if (type === 'pour') return;
  const w = B.getWorldPosition(new THREE.Vector3()).addScaledVector(f, .2 * root.scale.x); w.y += .1;
  for (let i = 0; i < 64; i++) { const v = f.clone().multiplyScalar(2.2 + Math.random() * 1.6); v.x += (Math.random() - .5) * 1.8; v.z += (Math.random() - .5) * 1.8; v.y = 1.4 + Math.random() * 1.6; spawn(w.clone().add(new THREE.Vector3((Math.random() - .5) * .2, Math.random() * .1, (Math.random() - .5) * .2)), v, .8 + Math.random() * .5); }
}
/* the towel mum throws (tuner only): it flies in from the front, reaches him at t = .45 of the catch, then stays between his hands */
const towel = new THREE.Mesh(new THREE.BoxGeometry(.13, .09, .03), new THREE.MeshLambertMaterial({ color: '#f4f1e8' })); towel.visible = false; scene.add(towel);
const _t0 = new THREE.Vector3(), _t1 = new THREE.Vector3(), _t2 = new THREE.Vector3();
function stepTowel() {
  const a = prim.anim; if (a.one !== 'catch') { towel.visible = false; return; }
  const [aL, aR] = prim.ch.arms, gp = prim.ch.grip; /* between the palms (the grip points, not the wrists), a little in front of them */
  if (gp) { aL.hand.localToWorld(_t1.set(gp.x, gp.y, gp.z)); aR.hand.localToWorld(_t2.set(-gp.x, gp.y, gp.z)); } else { aL.hand.getWorldPosition(_t1); aR.hand.getWorldPosition(_t2); }
  _t1.add(_t2).multiplyScalar(.5); _t1.z += .03;
  const t = a.oneT; towel.visible = true;
  if (t < .45) { const u = t / .45; _t0.set(prim.ch.root.position.x + .25, .62, 1.9); towel.position.lerpVectors(_t0, _t1, u); towel.position.y += .22 * Math.sin(Math.PI * u); towel.rotation.set(u * 5, u * 2, 0); }
  else { towel.position.copy(_t1); towel.rotation.set(.3, 0, 0); }
}
function stepWater(dt) {
  let n = 0;
  for (const d of drops) { d.v.y -= 11 * dt; d.p.addScaledVector(d.v, dt); if (d.p.y < .05) continue; drops[n] = d; water.setMatrixAt(n++, _m.compose(d.p, _q, _s.setScalar(d.s))); }
  drops.length = n; water.count = n; water.instanceMatrix.needsUpdate = true;
}
const mk = (x, withModel) => { const ch = makeChibi(withModel ? { ...opts, model, tuning } : opts), anim = new ChibiAnimator(ch, (t, o) => fx(t, o, ch.root)); ch.root.position.set(x, 0, 0); scene.add(ch.root); return { ch, anim }; };
const proc = mk(-.7, false), glb = model ? mk(.7, true) : null;
if (!glb) proc.ch.tuning = tuning; /* no model: the sliders drive the procedural kid, so the hook can still be seen */
const prim = glb || proc, all = glb ? [proc, glb] : [proc];

/* something to pick up (tuner only): a small box in front of him at one of three heights. The hands go to it the way carry.js drives a pick-up (reach weight up over .22 s, then back) */
const PICKS = { none: null, ground: .04, bench: .27, chest: .43 }; let pickAt = 'none';
const thing = new THREE.Mesh(new THREE.BoxGeometry(.11, .07, .11), new THREE.MeshLambertMaterial({ color: '#dfe5ea' })); thing.visible = false; scene.add(thing);
const stand = new THREE.Mesh(new THREE.BoxGeometry(.3, 1, .22), new THREE.MeshLambertMaterial({ color: '#9a7a4e' })); stand.visible = false; scene.add(stand);
const setPick = k => { pickAt = k; const y = PICKS[k]; thing.visible = y != null; stand.visible = y != null && y > .1; if (y != null) { thing.position.set(prim.ch.root.position.x, y, .25); stand.scale.y = y - .035; stand.position.set(prim.ch.root.position.x, (y - .035) / 2, .27); } };
const _pl = new THREE.Vector3(), _pr = new THREE.Vector3();
function reachPick(h) {
  if (h.anim.one !== 'pick' || PICKS[pickAt] == null) { if (h.picking) { h.anim.reach.L = h.anim.reach.R = null; h.picking = false; } return; }
  const t = h.anim.oneT, w = Math.min(1, t / .22) * (1 - Math.min(1, Math.max(0, (t - .4) / .15))), x = h.ch.root.position.x, y = PICKS[pickAt];
  h.anim.reach.L = { target: _pl.set(x + .05, y, .25), w }; h.anim.reach.R = { target: _pr.set(x - .05, y, .25), w }; h.picking = true;
}
// ---- state ----
let loop = 'walk', playing = true, rate = 1, compare = glb ? 'both' : 'proc', scroll = 0;
const setLoop = n => { loop = n; for (const h of all) h.anim.setLoop(n); syncLoop(); };
let glanceDir = -1, pointI = -1; const POINTS = [0, .85, -.85]; let whisperDir = -1; const play = n => { if (n === 'whisper') { whisperDir = -whisperDir; for (const h of all) h.anim.whisperDir = whisperDir; } if (n === 'glance') glanceDir = -glanceDir; if (n === 'point') pointI = (pointI + 1) % 3; for (const h of all) h.anim.pointDir = POINTS[Math.max(0, pointI)]; for (const h of all) { if (n === 'shake') h.anim.soak(.6); h.anim.glanceDir = glanceDir; h.anim.play(n); } }; /* shake = the way the game plays a hit: soak, then shake it off */
let hands = 'bucket'; const setHands = t => { hands = t; for (const h of all) { h.ch.tool = t === 'book' ? 'none' : t; h.ch.bowlAt = null; /* picking a hand option puts the bowl back in his hand */
  if (t === 'book' && !h.ch.book) { notebook(h.ch); if (h.ch.glb && h.ch.pencil) { h.ch.pencil.position.x = .118; h.ch.pencilHome.pos.copy(h.ch.pencil.position); } } /* May Thu's notebook + pencil (cast.js), on this body; the pencil sits at the glb's ear */
  if (h.ch.book) h.ch.book.visible = t === 'book'; if (h.ch.pencil) h.ch.pencil.visible = t === 'book'; } }; /* with / without the bucket: the animator carries the bucket arm differently */
function setCompare(c) {
  compare = c; proc.ch.root.visible = c !== 'glb' || !glb; if (glb) glb.ch.root.visible = c !== 'proc';
  proc.ch.root.position.x = c === 'both' && glb ? -.7 : 0; if (glb) glb.ch.root.position.x = c === 'both' ? .7 : 0; setPick(pickAt);
}
function step(n = 1, dt = .05) {
  for (let i = 0; i < n; i++) { for (const h of all) { reachPick(h); h.anim.update(dt); } stepTowel(); stepSpeaker(); lastDt = dt; stepLadder(); stepWater(dt); scroll = (scroll - prim.anim.speed * dt * (prim.anim.back ? -1 : 1)) % 1; grid.position.z = scroll; for (const h of all) if (h.ch.bowlAt) h.ch.bowlAt.z -= prim.anim.speed * dt * (prim.anim.back ? -1 : 1); /* a bowl left on the ground rides the treadmill away with the ground */ }
  renderer.render(scene, cam);
}

// ---- the tuning edits ----
const DEF = { gait: 0, width: 0 }; /* everything else is a multiplier (default 1) */
const get = (l, k) => tuning.loops[l]?.[k] ?? DEF[k] ?? 1;
function set(l, k, v) {
  v = +v; const e = tuning.loops[l] ||= {};
  if (Math.abs(v - (DEF[k] ?? 1)) < 1e-9) delete e[k]; else e[k] = v;
  if (!Object.keys(e).length) delete tuning.loops[l];
}
const getDur = n => tuning.oneshots[n]?.dur ?? 1;
function setDur(n, v) { v = +v; if (Math.abs(v - 1) < 1e-9) delete tuning.oneshots[n]; else tuning.oneshots[n] = { dur: v }; }
const json = () => JSON.stringify({ version: 1, loops: tuning.loops, oneshots: tuning.oneshots }, null, 2);
function load(j) {
  if (typeof j === 'string') j = JSON.parse(j);
  for (const k of Object.keys(tuning.loops)) delete tuning.loops[k]; for (const k of Object.keys(tuning.oneshots)) delete tuning.oneshots[k];
  Object.assign(tuning.loops, JSON.parse(JSON.stringify(j?.loops ?? {}))); Object.assign(tuning.oneshots, JSON.parse(JSON.stringify(j?.oneshots ?? {})));
  syncLoop(); syncShots();
}

// ---- the panel ----
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const h3 = t => panel.append(el('h3', { textContent: t }));
const msg = el('div', { id: 'msg' });
const flash = t => { msg.textContent = t; };
function slider(label, hint, min, max, getV, onV) {
  const inp = el('input', { type: 'range', min, max, step: .05 }), out = el('output'), lab = el('label', {}, label, el('small', { textContent: hint }));
  const show = () => { inp.value = getV(); out.textContent = (+inp.value).toFixed(2); };
  inp.addEventListener('input', () => { onV(+inp.value); out.textContent = (+inp.value).toFixed(2); });
  const row = el('div', { className: 'row' }, lab, inp, out); row.sync = show; show(); return row;
}
const btnGroup = (items, cur, on) => {
  const g = el('div', { className: 'grp' }), bs = items.map(([v, t]) => { const b = el('button', { textContent: t }); b.dataset.v = v; b.onclick = () => { on(v); mark(); }; return b; });
  const mark = () => bs.forEach(b => b.classList.toggle('on', b.dataset.v === String(cur())));
  g.append(...bs); g.mark = mark; mark(); return g;
};

h3('လှုပ်ရှားမှု (loop)');
const loopSel = el('select'); for (const l of LOOPS) loopSel.append(el('option', { value: l, textContent: `${LOOP_MY[l]} (${l})` }));
loopSel.value = loop; loopSel.onchange = () => setLoop(loopSel.value); panel.append(loopSel);
const loopRows = SL.map(([k, my, en, min, max]) => slider(my, en, min, max ?? 2, () => get(loop, k), v => set(loop, k, v)));
panel.append(...loopRows);
panel.append(el('div', { className: 'grp' }, el('button', { textContent: 'ဒီလှုပ်ရှားမှု မူလပြန်ထား (reset)', onclick: () => { delete tuning.loops[loop]; syncLoop(); } })));
function syncLoop() { loopSel.value = loop; loopRows.forEach(r => r.sync()); }

h3('တစ်ခါလှုပ် (one-shots)');
const shotRows = SHOTS.map(n => {
  const inp = el('input', { type: 'range', min: .3, max: 3, step: .05 }), out = el('output'), b = el('button', { textContent: `${SHOT_MY[n]} (${n})`, style: 'flex:0 0 44%;text-align:left' });
  const show = () => { inp.value = getDur(n); out.textContent = (+inp.value).toFixed(2) + '×'; };
  b.onclick = () => play(n); inp.addEventListener('input', () => { setDur(n, inp.value); out.textContent = (+inp.value).toFixed(2) + '×'; });
  const row = el('div', { className: 'row' }, b, inp, out); row.sync = show; show(); return row;
});
panel.append(...shotRows, el('div', { className: 'row' }, el('small', { textContent: 'slider = ကြာချိန် အဆ (duration ×) · ကြီးလေ နှေးလေ' })));
panel.append(el('div', { className: 'grp' }, el('button', { textContent: 'တစ်ခါလှုပ် အားလုံး မူလပြန်ထား (reset)', onclick: () => { for (const k of Object.keys(tuning.oneshots)) delete tuning.oneshots[k]; syncShots(); } })));
function syncShots() { shotRows.forEach(r => r.sync()); }

h3('ကစား (playback)');
const pp = el('button', { textContent: 'ရပ် / ဆက် (pause / play)', onclick: () => { playing = !playing; pp.classList.toggle('on', !playing); } });
panel.append(el('div', { className: 'grp' }, pp), btnGroup([[.25, '0.25×'], [.5, '0.5×'], [1, '1×']], () => rate, v => { rate = v; }));
panel.append(el('h3', { textContent: 'ကင်မရာ (camera)' }), btnGroup([['front', 'ရှေ့ (front)'], ['side', 'ဘေး (side)'], ['q', '¾']], () => camName, setCam));
panel.append(el('h3', { textContent: 'လက်ထဲမှာ (in hand)' }), btnGroup([['bucket', 'ရေပုံး (bucket)'], ['bowl', 'ဖလား (bowl · ငဇွဲ)'], ['book', 'စာအုပ် (မေသူ)'], ['none', 'လက်ဗလာ (empty)']], () => hands, setHands));
let droop = 0, away = 0; const setDroop = v => { droop = +v; for (const h of all) h.anim.droop = droop; }, setAway = v => { away = +v; for (const h of all) h.anim.away = away; };
panel.append(el('h3', { textContent: 'ကိုယ်ဟန် ထိန်းထား (held posture)' }), slider('ခေါင်းငုံ့ · စိတ်ဓာတ်ကျ', 'head down, limp (stand / floor sit / walk)', 0, 1, () => droop, setDroop), btnGroup([[-1, 'မျက်နှာလွှဲ ညာ'], [0, 'မလွှဲ'], [1, 'မျက်နှာလွှဲ ဘယ်']], () => away, v => setAway(v)));
let back = 0; const setBack = v => { back = +v; for (const h of all) h.anim.back = !!back; };
panel.append(el('h3', { textContent: 'ဦးတည်ရာ (direction of the loop)' }), btnGroup([[0, 'ရှေ့ကို'], [1, 'နောက်ပြန် (backwards)']], () => back, setBack));
/* carrying a heavy thing between two (1-5): the hand on the handle. The box is a stand-in for the speaker; the partner is not shown */
const speaker = new THREE.Mesh(new THREE.BoxGeometry(.24, .28, .2), new THREE.MeshLambertMaterial({ color: '#3a3f4a' })); speaker.visible = false; scene.add(speaker);
let share = 0; const setShare = v => { share = v === 'L' || v === 'R' ? v : 0; for (const h of all) h.anim.share = share || null; };
function stepSpeaker() { const a = prim.anim; speaker.visible = carryObj === 'speaker' && ((a.shareK || 0) > .03 || !!a.share); if (!speaker.visible) return; const sg = a.shareS || (a.share === 'R' ? -1 : 1), hd = prim.ch.arms[sg > 0 ? 0 : 1].hand.getWorldPosition(_t0);
  speaker.position.set(hd.x + sg * .135, Math.max(.14, hd.y - .09), hd.z); } /* its near side at the hand, the handle near the top; on the ground until the hand lifts it */
panel.append(el('h3', { textContent: '၂ ယောက် မသယ် (carry between two: 1-5)' }), btnGroup([[0, 'မသယ်'], ['L', 'ဘယ်လက်'], ['R', 'ညာလက်']], () => share, setShare));
/* the bamboo ladder (tuner only): on the shoulder while anim.shoulder is set, upright in front of him during 'raise' (it follows his hands, then tips onto the tree) */
const ladder = new THREE.Group(); ladder.visible = false; scene.add(ladder);
{ const bm = new THREE.MeshLambertMaterial({ color: '#c9a55a' }), LEN = 1.7, WID = .26; for (const x of [-WID / 2, WID / 2]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, LEN, 6), bm); r.position.set(x, LEN / 2, 0); ladder.add(r); }
  for (let y = .2; y < LEN; y += .26) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, WID, 6), bm); r.rotation.z = Math.PI / 2; r.position.set(0, y, 0); ladder.add(r); } } /* origin = the middle of its feet, rails along +y */
let ladPhi = 0, carryObj = 'speaker', climbY = 0, lastDt = 0; ladder.rotation.order = 'ZXY';
const bloom = new THREE.Mesh(new THREE.IcosahedronGeometry(.05, 1), new THREE.MeshLambertMaterial({ color: '#f2c230' })); bloom.visible = false; scene.add(bloom); /* a padauk blossom branch (stand-in) */
function stepLadder() { const a = prim.anim, ch = prim.ch, rz = ch.root.position.z, rx = ch.root.position.x;
  if (a.one === 'raise') { ladder.visible = true; const F = .26, t = a.oneT; ch.arms[0].hand.getWorldPosition(_t1); ch.arms[1].hand.getWorldPosition(_t2); _t1.add(_t2).multiplyScalar(.5);
    if (t < 1.25) ladPhi = Math.max(-.17, Math.min(0, Math.atan2(rz + F - _t1.z - .035, _t1.y))); /* upright until his hands push it over */ else ladPhi += (-.17 - ladPhi) * Math.min(1, (t - 1.25) * .25 + .04);
    ladder.position.set(rx, 0, rz + F); ladder.rotation.set(-ladPhi, 0, 0); return; }
  const onL = a.loop === 'climb' || a.loop === 'onladder'; /* on the ladder: it leans on the tree in front of him and he goes up and down it (in the game the scene moves him: anim.climbV) */
  if (onL) { if (climbY < .05) climbY = a.loop === 'climb' ? .05 : .4; climbY += (a.climbV || 0) * lastDt; if (climbY > .62) climbY = .05; else if (climbY < .05) climbY = .62; } else climbY = 0;
  for (const h of all) { h.ch.root.position.y = climbY; h.ch.root.position.z = climbY * .172; }
  if (onL) { ladder.visible = true; ladder.position.set(rx, 0, .14); ladder.rotation.set(.17, 0, 0); }
  bloom.visible = a.one === 'pluck'; if (bloom.visible) { if (a.oneT < .6) { ch.arms[1].sh.getWorldPosition(bloom.position); bloom.position.x -= .15; bloom.position.y += .16; bloom.position.z += .24; } else ch.arms[1].hand.getWorldPosition(bloom.position); }
  if (onL) return;
  ladder.visible = carryObj === 'ladder' && ((a.shareK || 0) > .03 || !!a.share); if (!ladder.visible) return; const sg = a.shareS || 1, hd = ch.arms[sg > 0 ? 0 : 1].hand.getWorldPosition(_t0);
  ladder.position.set(hd.x + sg * .03, Math.max(.014, hd.y - .13 - .05), hd.z - 1.25); ladder.rotation.set(Math.PI / 2, 0, Math.PI / 2); /* on edge along his path, the top rail in his hand; he is the one in front */
}
panel.append(btnGroup([['speaker', 'အသံချဲ့စက်'], ['ladder', 'လှေကား (၁-၆)']], () => carryObj, v => { carryObj = v; }));
let hold = 0; const setHold = v => { hold = +v; for (const h of all) h.anim.hold = !!hold; };
panel.append(el('h3', { textContent: 'ရပ်တန့် (freeze: 1-9 ဝီစီသံ)' }), btnGroup([[0, 'လှုပ်'], [1, 'ရပ်တန့်!']], () => hold, setHold));
const pickGrp = btnGroup([['none', 'မထား'], ['ground', 'မြေပေါ်'], ['bench', 'ခုံပေါ်'], ['chest', 'ရင်ဘတ်အမြင့်']], () => pickAt, setPick);
panel.append(el('h3', { textContent: 'ကောက်စရာ ထားမယ့် အမြင့် (thing to pick up)' }), pickGrp);
if (glb) panel.append(el('h3', { textContent: 'နှိုင်းယှဉ် (compare)' }), btnGroup([['glb', 'glb'], ['proc', 'procedural'], ['both', 'နှစ်ခုလုံး (both)']], () => compare, setCompare));
else panel.append(el('div', { id: 'noglb', className: 'row', textContent: 'glb မတွေ့ပါ — procedural ကိုသာ ပြထားသည် (no glb found)' }));

h3('သိမ်း (save)');
const ta = el('textarea', { spellcheck: false, placeholder: 'JSON — paste here and press Load' });
const copy = async () => { const t = json(); ta.value = t; try { await navigator.clipboard.writeText(t); flash('ကူးပြီး (copied)'); } catch { ta.select(); document.execCommand('copy'); flash('ကူးပြီး (copied, fallback)'); } };
const download = () => { const a = el('a', { href: URL.createObjectURL(new Blob([json()], { type: 'application/json' })), download: 'hero-glb.json' }); document.body.append(a); a.click(); a.remove(); flash('hero-glb.json ဒေါင်းလုဒ် (downloaded)'); };
const loadBtn = () => { try { load(ta.value); flash('ဖတ်ပြီး (loaded)'); } catch (e) { flash('JSON မမှန်ပါ: ' + e.message); } };
panel.append(el('div', { className: 'grp' }, el('button', { textContent: 'JSON ကူး (Copy)', onclick: copy }), el('button', { textContent: 'ဒေါင်းလုဒ် (Download)', onclick: download }), el('button', { textContent: 'JSON ဖတ် (Load)', onclick: loadBtn })), ta, msg);

try { const r = await fetch('motion/hero-glb.json'); if (r.ok) load(await r.json()); } catch { /* no saved tuning yet */ }
setCam('front'); setCompare(compare); setLoop(loop);

window.motionLab = { ChibiAnimator, pause: v => { playing = !v; }, THREE, scene, cam, renderer, anim: prim.anim, ch: prim.ch, proc, glb, all, tuning, setLoop, setHands, setPick, setDroop, setAway, setBack, setHold, setShare, setCarryObj: v => { carryObj = v; }, play, step, set, setDur, load, json, hasGlb: !!glb };
window.ready = true;
let last = performance.now();
renderer.setAnimationLoop(() => {
  const n = performance.now(), dt = Math.min(.05, (n - last) / 1e3); last = n;
  if (playing) step(1, dt * rate); else renderer.render(scene, cam);
  hud.textContent = `${loop}  ·  ${prim.anim.speed.toFixed(2)} m/s  ·  cycle ${prim.anim.freq.toFixed(2)} Hz` + (prim.anim.slip > .01 ? `  ·  ခြေချော် ${Math.round(prim.anim.slip * 100)}% (slip)` : '');
});
