// motion.js (T21 phase 1) — tune the glb hero's motion live. See docs/plans/T21.md.
// ?glb=art/private/hero-face.glb (default; absent -> procedural only + one console warning). Loops: sliders of multipliers on the animator's own numbers.
// One-shots: duration scale. Save = Copy JSON / Download hero-glb.json -> commit as motion/hero-glb.json (the game applies it to the glb hero only).
import * as THREE from 'three';
const qs = new URLSearchParams(location.search);
const { makeChibi, ChibiAnimator, setFaces, bucketPour } = await import('./chibi.js?v=42');
const { CAST } = await import('./cast.js?v=24');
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
const LOOPS = ['idle', 'walk', 'jog', 'run', 'sit', 'floor', 'squat', 'carry', 'eat', 'vend', 'push'];
const LOOP_MY = { idle: 'ရပ်နေ', walk: 'လမ်းလျှောက်', jog: 'အပေါ့ပြေး', run: 'ပြေး', sit: 'ခုံပေါ်ထိုင်', floor: 'မြေပေါ်ထိုင် (တင်ပျဉ်ခွေ)', squat: 'ဆုပ်ထိုင်', carry: 'သယ်', eat: 'စား', vend: 'ဈေးရောင်း', push: 'တွန်း' };
const SHOTS = ['jump', 'shake', 'splash', 'bowl', 'sitdown', 'standup', 'kadaw', 'wave', 'squirt', 'pick', 'bigthrow', 'laugh', 'call'];
const SHOT_MY = { jump: 'ခုန်', shake: 'ရေထိ → ခါ', splash: 'ရေပက်', bowl: 'ဖလားနဲ့ ပက်', sitdown: 'ထိုင်ချ', standup: 'ထ', kadaw: 'ကန်တော့', wave: 'လက်ပြ', squirt: 'ရေသေနတ်', pick: 'ကောက်', bigthrow: 'ပစ်', laugh: 'ရယ်', call: 'ခေါ်' };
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
  if ((type !== 'splash' && type !== 'pour' && type !== 'throw') || !root.visible) return; /* a hidden character (compare switch) makes no water */
  const f = new THREE.Vector3(Math.sin(root.rotation.y), 0, Math.cos(root.rotation.y));
  if (type === 'throw') { const v = f.clone().multiplyScalar(3.6); v.y = 4.2; spawn(B.getWorldPosition(new THREE.Vector3()), v, 1.2); return; } /* the balloon leaves the hand (the game's arc: yangon/main.js) */
  if (B.userData.pour) { for (const d of bucketPour(B, type === 'pour' ? B.userData.pourN || 8 : B.userData.pour0 ?? 16, f)) spawn(d.p, d.v, d.s); return; }
  if (type === 'pour') return;
  const w = B.getWorldPosition(new THREE.Vector3()).addScaledVector(f, .2 * root.scale.x); w.y += .1;
  for (let i = 0; i < 64; i++) { const v = f.clone().multiplyScalar(2.2 + Math.random() * 1.6); v.x += (Math.random() - .5) * 1.8; v.z += (Math.random() - .5) * 1.8; v.y = 1.4 + Math.random() * 1.6; spawn(w.clone().add(new THREE.Vector3((Math.random() - .5) * .2, Math.random() * .1, (Math.random() - .5) * .2)), v, .8 + Math.random() * .5); }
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

// ---- state ----
let loop = 'walk', playing = true, rate = 1, compare = glb ? 'both' : 'proc', scroll = 0;
const setLoop = n => { loop = n; for (const h of all) h.anim.setLoop(n); syncLoop(); };
const play = n => { for (const h of all) { if (n === 'shake') h.anim.soak(.6); h.anim.play(n); } }; /* shake = the way the game plays a hit: soak, then shake it off */
let hands = 'bucket'; const setHands = t => { hands = t; for (const h of all) h.ch.tool = t; }; /* with / without the bucket: the animator carries the bucket arm differently */
function setCompare(c) {
  compare = c; proc.ch.root.visible = c !== 'glb' || !glb; if (glb) glb.ch.root.visible = c !== 'proc';
  proc.ch.root.position.x = c === 'both' && glb ? -.7 : 0; if (glb) glb.ch.root.position.x = c === 'both' ? .7 : 0;
}
function step(n = 1, dt = .05) {
  for (let i = 0; i < n; i++) { for (const h of all) h.anim.update(dt); stepWater(dt); scroll = (scroll - prim.anim.speed * dt) % 1; grid.position.z = scroll; }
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
panel.append(el('h3', { textContent: 'လက်ထဲမှာ (in hand)' }), btnGroup([['bucket', 'ရေပုံး (bucket)'], ['bowl', 'ဖလား (bowl · ငဇွဲ)'], ['none', 'လက်ဗလာ (empty)']], () => hands, setHands));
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

window.motionLab = { ChibiAnimator, pause: v => { playing = !v; }, THREE, scene, cam, renderer, anim: prim.anim, ch: prim.ch, proc, glb, all, tuning, setLoop, setHands, play, step, set, setDur, load, json, hasGlb: !!glb };
window.ready = true;
let last = performance.now();
renderer.setAnimationLoop(() => {
  const n = performance.now(), dt = Math.min(.05, (n - last) / 1e3); last = n;
  if (playing) step(1, dt * rate); else renderer.render(scene, cam);
  hud.textContent = `${loop}  ·  ${prim.anim.speed.toFixed(2)} m/s  ·  cycle ${prim.anim.freq.toFixed(2)} Hz` + (prim.anim.slip > .01 ? `  ·  ခြေချော် ${Math.round(prim.anim.slip * 100)}% (slip)` : '');
});
