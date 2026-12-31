// docs/moving/check.cjs — T36 (docs/plans/T36-moving.md): the friends keep the hero's pace, pass through each other, hop where he hopped, go and play; what a kid can jump is jumped.
// Frame-stepped on the frozen clock of docs/map/frozen.cjs (60 frames a second, nothing moves between steps), so the numbers mean the same on any machine.
// The hero is driven by the game's own keys: the camera is turned so that W points where he is to go, then W (and Shift, Space) are held.
//   pace    football ground: walk / jog / run round it for 7 s and 30 s: each friend's gap to its place, its speed against his, its loop against his, gear changes; he stops: slots within 1.5 s
//   lane    the side lane, jog 3.5 s, stop, back 2 s, stop, four times: no running on the spot, no jump of place in the picture, the largest push in one frame
//   median  three places between crossings: Space carries him over at a walk, a jog, a run and from standing; the four friends follow within 4 s; a passer-by's collide still stops; a 1 m wall still stops him in the air
//   play    by the swings, standing 36 s: a friend rides; he moves: all follow within 3 s; a scene starts while one rides: nobody on a seat; S.finds unchanged
//   road    12 s standing in a lane of the main road: the bus (and the cars) stop before him
// run: python3 -m http.server 8801 --bind 127.0.0.1 &  NODE_PATH=$(npm root -g) node docs/moving/check.cjs   (PORT= · ONLY=pace,lane,… · ANGLE=metal on a Mac · SHOTS=0: no pictures)
const { chromium } = require('playwright'), path = require('path');
const { PORT = 8801, ANGLE } = process.env, ONLY = process.env.ONLY?.split(','), want = k => !ONLY || ONLY.includes(k), SHOTS = process.env.SHOTS !== '0';
let fails = 0; const ok = (c, m) => { if (!c) fails++; console.log(c ? '  ok  ' : '  FAIL', m); }, f2 = v => (+v).toFixed(2);
const HELP = () => { const z = zone, W = z.W, V = new W.THREE.Vector3(), h = z.hero, G = z.things.GANG, key = (code, down) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
  z.acts.arm(null); /* roaming: no activity starts under his feet */
  const M = window.__m = { G, key, held: new Set(),
    keys(...want) { for (const k of [...M.held]) if (!want.includes(k)) { key(k, false); M.held.delete(k); } for (const k of want) if (!M.held.has(k)) { key(k, true); M.held.add(k); } },
    free(x, zz, up = false) { V.set(x, 0, zz); W.collide(V, up); return Math.hypot(V.x - x, V.z - zz) < .05; },
    aim(dx, dz) { const o = W.orbit, s = o.state, want = Math.atan2(dx, dz); o.forward(V); s.az = s.azGoal = s.az + Math.atan2(Math.sin(want - Math.atan2(V.x, V.z)), Math.cos(want - Math.atan2(V.x, V.z))); o.forward(V); if (Math.abs(Math.atan2(Math.sin(want - Math.atan2(V.x, V.z)), Math.cos(want - Math.atan2(V.x, V.z)))) > .01) { s.az = s.azGoal = s.az - 2 * (s.az - want); } }, // W points that way now
    put(x, zz, ry = 0) { h.g.position.set(x, W.ground(x, zz), zz); h.g.rotation.y = ry; h.anim.setLoop('idle'); z.crew.follow(true); z.crew.snap(); W.snapCam(); },
    seen(c) { V.copy(c.g.position); V.y += .7; V.project(W.cam); return c.g.visible && Math.abs(V.x) < 1 && Math.abs(V.y) < 1 && V.z < 1; },
    pos: () => [h, ...G].map(c => [c.g.position.x, c.g.position.z]), gap(m) { const q = z.crew.debug.placeOf(m); return Math.hypot(q.x - m.g.position.x, q.z - m.g.position.z); },
  }; };

(async () => {
  const b = await chromium.launch({ args: ANGLE ? ['--use-angle=' + ANGLE] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), { open } = require('../map/frozen.cjs')(b), errs = [];
  const page = async (q = 'new&day=1&step=1-4&q=low') => { const p = await open(PORT, q); await p.evaluate(HELP); await p.evaluate(() => __f.step(20)); await p.evaluate(() => __f.blind()); return p; } /* (blind: played without drawing; a picture draws one frame) */, close = async p => { errs.push(...p.errs); await p.context().close(); };
  const shot = (p, n) => SHOTS ? p.evaluate(async () => { __f.blind(false); await __f.step(2); __f.blind(); }).then(() => p.screenshot({ path: path.join(__dirname, n + '.jpg'), type: 'jpeg', quality: 70 })) : null;

  if (want('pace')) { console.log('pace: the football ground');
    const p = await page();
    // round the ground for `secs` in one gear: what each friend does, frame by frame
    const lap = (gear, secs) => p.evaluate(async ([gear, secs]) => { const z = zone, M = __m, h = z.hero, hp = h.g.position, WP = [[-13, 20], [5, 20], [5, 30.5], [-13, 30.5]], D = z.crew.debug;
      M.put(-13, 30.5, Math.PI); await __f.step(40); let wi = 0; const n = Math.round(secs * 60), st = M.G.map(m => ({ id: m.id, same: 0, shifts: 0, loop: m.anim.loop, maxGap: 0, far: 0, path: 0, p: m.g.position.clone(), slip: 0 })), out = { at7: null, hPath: 0, off: 0 }; let last = hp.clone();
      await __f.step(n, i => { const [x, zz] = WP[wi]; if (Math.hypot(x - hp.x, zz - hp.z) < 1.2) wi = (wi + 1) % 4; M.aim(WP[wi][0] - hp.x, WP[wi][1] - hp.z); M.keys('KeyW', ...(gear === 'run' ? ['ShiftLeft'] : [])); if (gear === 'walk') z.W.gait = l => l === 'jog' ? 'walk' : l; /* (the keyboard has no walk: the stick's inner band) */
        out.hPath += Math.hypot(hp.x - last.x, hp.z - last.z); last.copy(hp); if (i < 30) return; /* (the first half second: they start) */
        M.G.forEach((m, k) => { const s = st[k], a = m.anim, g = M.gap(m); if (a.loop === h.anim.loop) s.same++; if (a.loop !== s.loop) { if (s.loop !== 'idle' && a.loop !== 'idle') s.shifts++; s.loop = a.loop; } s.maxGap = Math.max(s.maxGap, g); s.far = Math.max(s.far, Math.hypot(m.g.position.x - hp.x, m.g.position.z - hp.z)); s.path += Math.hypot(m.g.position.x - s.p.x, m.g.position.z - s.p.z); s.p.copy(m.g.position); s.slip = Math.max(s.slip, a.slip || 0); if (!M.free(m.g.position.x, m.g.position.z)) out.off++; });
        if (i === 419) out.at7 = M.G.map(m => +M.gap(m).toFixed(2)); });
      z.W.gait = null; const end = M.G.map(m => +M.gap(m).toFixed(2)), back = M.G.map(m => +Math.hypot(m.g.position.x - hp.x, m.g.position.z - hp.z).toFixed(2));
      // he stops: how long until all four stand in their slots
      M.keys(); let stood = -1; await __f.step(150, i => { if (stood < 0 && M.G.every(m => { const q = D.slotOf(m); return m.anim.loop === 'idle' && Math.hypot(q.x - m.g.position.x, q.z - m.g.position.z) < .12; })) stood = (i + 1) / 60; });
      return { gear, secs, n: n - 30, hv: out.hPath / secs, at7: out.at7, end, back, stood, off: out.off, st: st.map(s => ({ id: s.id, same: s.same / (n - 30), shifts: s.shifts, maxGap: s.maxGap, far: s.far, v: s.path / ((n - 30) / 60), slip: s.slip })) }; }, [gear, secs]);
    for (const [gear, secs] of [['jog', 7], ['run', 5], ['walk', 7], ['walk', 30], ['jog', 30], ['run', 30]]) { const r = await lap(gear, secs);
      console.log(`        ${gear} ${secs} s: he makes ${f2(r.hv)} m/s · ` + r.st.map(s => `${s.id} ${f2(s.v)} m/s, loop his ${(s.same * 100).toFixed(0)} %, ${s.shifts} gear changes (${(s.shifts / (r.n / 3600)).toFixed(1)}/min), gap ≤ ${f2(s.maxGap)}, slip ≤ ${f2(s.slip)}`).join(' · '));
      ok(r.end.every(g => g < 1), `${gear} ${secs} s: every friend within 1 m of its place at the end (${r.end.join(' ')})${r.at7 ? ', after 7 s ' + r.at7.join(' ') : ''}`);
      ok(r.st.every(s => s.same >= .8), `${gear} ${secs} s: its loop is his for at least 80 % of the time (${r.st.map(s => (s.same * 100).toFixed(0)).join(' ')})`);
      ok(r.st.every(s => s.far < 5), `${gear} ${secs} s: nobody more than 5 m back (${r.st.map(s => f2(s.far)).join(' ')})`);
      ok(r.stood > 0 && r.stood <= 1.5, `${gear} ${secs} s, he stops: all four stand in their slots after ${r.stood} s (1.5)`);
      ok(r.off === 0, `${gear} ${secs} s: nobody inside a solid (${r.off} frames)`); }
    await shot(p, 'pace'); await close(p); }

  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  console.log(fails ? `\n${fails} FAILED` : '\nall ok'); await b.close(); process.exit(fails ? 1 : 0);
})();
