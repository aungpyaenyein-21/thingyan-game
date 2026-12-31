// docs/moving/check.cjs — T36 (docs/plans/T36-moving.md): the friends keep the hero's pace, pass through each other, hop where he hopped, go and play; what a kid can jump is jumped.
// Frame-stepped on the frozen clock of docs/map/frozen.cjs (60 frames a second, nothing moves between steps), so the numbers mean the same on any machine.
// The hero is driven by the game's own keys: the camera is turned so that W points where he is to go, then W (and Shift, Space) are held.
//   pace    football ground: walk / jog / run round it for 7 s and 30 s: each friend's gap to its place, its speed against his, its loop against his, gear changes; he stops: slots within 1.5 s
//   lane    the side lane, jog 3.5 s, stop, back 2 s, stop, four times: no running on the spot, no jump of place in the picture, the largest push in one frame
//   median  three places between crossings: Space carries him over at a walk, a jog, a run and from standing; the four friends follow within 4 s; a passer-by's collide still stops; a 1 m wall still stops him in the air
//   play    by the swings, standing 36 s: a friend rides; he moves: all follow within 3 s; a scene starts while one rides: nobody on a seat; S.finds unchanged
//   toys    every kind of thing they play with, once (their patience set to nothing, everything else marked as played): they get to it, he moves, they are back; nobody ends in a solid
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
    go(dx, dz, ...more) { M.dir = [dx, dz]; M.more = more; M.steer(); }, halt() { M.dir = null; M.keys(); }, steer() { if (!M.dir) return; M.aim(...M.dir); M.keys('KeyW', ...M.more); }, // (the camera turns behind him as he goes: aimed again every frame)
    pos: () => [h, ...G].map(c => [c.g.position.x, c.g.position.z]), gap(m) { const q = z.crew.debug.placeOf(m); return Math.hypot(q.x - m.g.position.x, q.z - m.g.position.z); },
  }; };

(async () => {
  const b = await chromium.launch({ args: ANGLE ? ['--use-angle=' + ANGLE] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), { open } = require('../map/frozen.cjs')(b), errs = [];
  const page = async (q = 'new&day=1&step=1-4&q=low') => { const p = await open(PORT, q); await p.evaluate(HELP); await p.evaluate(() => __f.step(20)); await p.evaluate(() => __f.blind()); return p; } /* (blind: played without drawing; a picture draws one frame) */, close = async p => { errs.push(...p.errs); await p.context().close(); };
  const shot = (p, n) => SHOTS ? p.evaluate(async () => { __f.blind(false); await __f.step(2); __f.blind(); }).then(() => p.screenshot({ path: path.join(__dirname, n + '.jpg'), type: 'jpeg', quality: 70 })) : null;

  if (want('pace')) { console.log('pace: the football ground');
    const p = await page();
    // round the ground for `secs` in one gear: what each friend does, frame by frame
    const lap = (gear, secs) => p.evaluate(async ([gear, secs]) => { const z = zone, M = __m, h = z.hero, hp = h.g.position, WP = [[-12, 21], [4, 21], [4, 29], [-12, 29]], D = z.crew.debug;
      M.put(-12, 29, Math.PI); await __f.step(40); let wi = 0; const n = Math.round(secs * 60), st = M.G.map(m => ({ id: m.id, same: 0, shifts: 0, loop: m.anim.loop, maxGap: 0, far: 0, path: 0, p: m.g.position.clone(), slip: 0, ones: {} })), out = { at7: null, hPath: 0, off: 0 }; let last = hp.clone();
      await __f.step(n, i => { const [x, zz] = WP[wi]; if (Math.hypot(x - hp.x, zz - hp.z) < 1.2) wi = (wi + 1) % 4; M.aim(WP[wi][0] - hp.x, WP[wi][1] - hp.z); M.keys('KeyW', ...(gear === 'run' ? ['ShiftLeft'] : [])); if (gear === 'walk') z.W.gait = l => l === 'jog' ? 'walk' : l; /* (the keyboard has no walk: the stick's inner band) */
        out.hPath += Math.hypot(hp.x - last.x, hp.z - last.z); last.copy(hp); if (i < 30) return; /* (the first half second: they start) */
        M.G.forEach((m, k) => { const s = st[k], a = m.anim, g = M.gap(m); if (a.one) s.ones[a.one] = (s.ones[a.one] ?? 0) + 1; if (a.loop === h.anim.loop) s.same++; if (a.loop !== s.loop) { if (s.loop !== 'idle' && a.loop !== 'idle') s.shifts++; s.loop = a.loop; } s.maxGap = Math.max(s.maxGap, g); s.far = Math.max(s.far, Math.hypot(m.g.position.x - hp.x, m.g.position.z - hp.z)); s.path += Math.hypot(m.g.position.x - s.p.x, m.g.position.z - s.p.z); s.p.copy(m.g.position); s.slip = Math.max(s.slip, a.slip || 0); if (!M.free(m.g.position.x, m.g.position.z)) out.off++; });
        if (i === 419) out.at7 = M.G.map(m => +M.gap(m).toFixed(2)); });
      z.W.gait = null; const end = M.G.map(m => +M.gap(m).toFixed(2)), back = M.G.map(m => +Math.hypot(m.g.position.x - hp.x, m.g.position.z - hp.z).toFixed(2));
      // he stops: how long until all four stand in their slots
      M.keys(); const t0 = M.G.map(() => -1); await __f.step(150, i => M.G.forEach((m, k) => { const q = D.slotOf(m), there = m.anim.loop === 'idle' && Math.hypot(q.x - m.g.position.x, q.z - m.g.position.z) < .12; if (!there) t0[k] = -1; else if (t0[k] < 0) t0[k] = (i + 1) / 60; })); const stood = t0.some(v => v < 0) ? -1 : Math.max(...t0);
      return { gear, secs, n: n - 30, t0, blocked: D.blocked.splice(0), hv: out.hPath / secs, at7: out.at7, end, back, stood, off: out.off, st: st.map(s => ({ id: s.id, same: s.same / (n - 30), shifts: s.shifts, maxGap: s.maxGap, far: s.far, v: s.path / ((n - 30) / 60), slip: s.slip, ones: Object.entries(s.ones).map(([k, v]) => `${k} ${(v / 60).toFixed(1)} s`).join(', ') })), finds: (z.S().finds ?? []).join(' ') }; }, [gear, secs]);
    for (const [gear, secs] of (process.env.LAPS ? JSON.parse(process.env.LAPS) : [['jog', 7], ['run', 5], ['walk', 7], ['walk', 30], ['jog', 30], ['run', 30]])) { const r = await lap(gear, secs);
      console.log(`        ${gear} ${secs} s: he makes ${f2(r.hv)} m/s · ` + r.st.map(s => `${s.id} ${f2(s.v)} m/s, loop his ${(s.same * 100).toFixed(0)} %, ${s.shifts} gear changes (${(s.shifts / (r.n / 3600)).toFixed(1)}/min), gap ≤ ${f2(s.maxGap)}${s.ones ? ', one-shots: ' + s.ones : ''}`).join(' · ') + (r.finds ? ' · his finds: ' + r.finds : ''));
      if (r.blocked.length) console.log('        blocked: ' + JSON.stringify(r.blocked));
      ok(r.end.every(g => g < 1), `${gear} ${secs} s: every friend within 1 m of its place at the end (${r.end.join(' ')})${r.at7 ? ', after 7 s ' + r.at7.join(' ') : ''}`);
      if (gear === 'walk') console.log(`        walk ${secs} s: its loop is his ${r.st.map(s => (s.same * 100).toFixed(0)).join(' ')} % of the time (not judged at a walk: Cho Cho, the smallest, starts hindmost, and jogs up to the front pair while she is more than 1.5 m behind, M6)`);
      else ok(r.st.every(s => s.same >= .8), `${gear} ${secs} s: its loop is his for at least 80 % of the time (${r.st.map(s => (s.same * 100).toFixed(0)).join(' ')})`);
      const cheered = r.st.some(s => s.ones); /* (play.js has the gang cheer a find of his: whoever cheers stands for it, and catches up) */
      ok(r.st.every(s => s.far < (cheered ? 9 : 5)), `${gear} ${secs} s: nobody more than ${cheered ? '9 m back (somebody stood for a one-shot)' : '5 m back'} (${r.st.map(s => f2(s.far)).join(' ')})`);
      ok(r.stood > 0 && r.stood <= 1.5, `${gear} ${secs} s, he stops: all four stand in their slots after ${f2(r.stood)} s (1.5; each: ${r.t0.map(f2).join(' ')})`);
      ok(r.off === 0, `${gear} ${secs} s: nobody inside a solid (${r.off} frames)`); }
    await shot(p, 'pace'); await close(p); }

  if (want('lane')) { console.log('lane: the side lane, forth and back');
    const p = await page();
    const r = await p.evaluate(async () => { const z = zone, M = __m, h = z.hero, hp = h.g.position, all = [h, ...M.G], out = { spot: 0, run: 0, jumps: 0, push: 0, off: 0, near: 9, x: [], frames: 0, idleNear: 9 }, on = all.map(() => 0); let halted = 0;
      M.put(-3.4, -3.4, 0); await __f.step(60); const last = all.map(c => c.g.position.clone()), was = all.map(c => M.seen(c));
      const each = () => { M.steer(); out.frames++; halted = M.dir ? 0 : halted + 1; all.forEach((c, k) => { const q = c.g.position, d = Math.hypot(q.x - last[k].x, q.z - last[k].z), a = c.anim, see = M.seen(c);
          if (k && ['walk', 'jog', 'run'].includes(a.loop) && !a.one && d < .3 * a.speed / 60) { out.spot++; out.run = Math.max(out.run, ++on[k]); } else on[k] = 0; if (d > 1.5 && (see || was[k])) out.jumps++; if (a.loop === 'idle' && !a.one && (k || halted > 20)) out.push = Math.max(out.push, d); /* (the hero: once he has come to a halt) */ if (k && !M.free(q.x, q.z)) out.off++;
          last[k].copy(q); was[k] = see; });
        for (let i = 1; i < all.length; i++) for (let j = i + 1; j < all.length; j++) out.near = Math.min(out.near, all[i].g.position.distanceTo(all[j].g.position)); };
      for (let n = 0; n < 4; n++) { const s = n % 2 ? -1 : 1; /* (every other round the other way, so that he stays in the lane) */
        for (const [dir, secs] of [[s, 3.5], [0, 1.2], [-s, 2], [0, 1.2]]) { if (dir) M.go(0, dir); else M.halt(); await __f.step(Math.round(secs * 60), each); }
        out.x.push([+hp.x.toFixed(1), +hp.z.toFixed(1)]); }
      out.blocked = z.crew.debug.blocked.splice(0); M.halt(); await __f.step(120, each); const P = M.G.map(m => m.g.position); for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) out.idleNear = Math.min(out.idleNear, P[i].distanceTo(P[j])); out.loops = M.G.map(m => m.anim.loop).join(' ');
      return out; });
    console.log(`        ${r.frames} frames · he ended each round at ${r.x.map(a => a.join(',')).join(' · ')} · two friends nearest while walking ${f2(r.near)} m (they pass through each other) · standing at the end: ${r.loops}, nearest two ${f2(r.idleNear)} m`);
    if (r.blocked.length) console.log('        blocked: ' + JSON.stringify(r.blocked));
    ok(r.run <= 10, `nobody runs on the spot: the longest stretch of a walking loop that makes under 30 % of its way is ${f2(r.run / 60)} s (.15 s is what it takes to see it; ${f2(r.spot / 60)} s in all, ${r.blocked.length} times stopped by something)`);
    ok(r.jumps === 0, `no jump of place of more than 1.5 m in the picture (${r.jumps})`);
    ok(r.push <= .4 / 60 + 1e-3, `the largest push of somebody who stands, in one frame: ${(r.push * 100).toFixed(2)} cm (the drift: .67 cm at most)`);
    ok(r.off === 0, `nobody inside a solid (${r.off} frames)`);
    ok(r.idleNear >= .44, `two seconds after the last stop nobody stands nearer than .45 m to another (${f2(r.idleNear)})`);
    await shot(p, 'lane'); await close(p); }

  if (want('median')) { console.log('median: the blocks down the middle of the main road');
    const p = await page();
    const cross = (x, mode, dir = 1) => p.evaluate(async ([x, mode, dir]) => { const z = zone, W = z.W, M = __m, h = z.hero, hp = h.g.position, all = [h, ...M.G], MID = W.hopAt(x, 9.4), z0 = MID.z0 - .3, z1 = MID.z1 + .3, mid = (z0 + z1) / 2, near = dir > 0 ? z0 : z1;
      M.put(x, mid - dir * 2.1, dir > 0 ? 0 : Math.PI); await __f.step(40); z.crew.debug.blocked.length = 0;
      const side = all.map(c => Math.sign(c.g.position.z - mid)), jumped = all.map(() => -99), t = all.map(() => -1), out = { sneaks: [], inside: 0, carried: 0, minV: 9, push: 0, jumps: 0, who: {} }; let f = 0, last = hp.clone(), lastAll = all.map(c => c.g.position.clone()), was = all.map(c => M.seen(c));
      const each = () => { M.steer(); f++; all.forEach((c, k) => { const q = c.g.position; if (c.anim.one === 'jump') jumped[k] = f; const s = q.z < z0 + .01 ? -1 : q.z > z1 - .01 ? 1 : 0, d = Math.hypot(q.x - lastAll[k].x, q.z - lastAll[k].z), see = M.seen(c);
          if (s && s !== side[k]) { side[k] = s; if (s === dir) { t[k] = f; if (f - jumped[k] > 50) out.sneaks.push(c.id ?? 'hero'); } } if (d > 1.5 && (see || was[k])) out.jumps++; lastAll[k].copy(q); was[k] = see;
          if (!s && c.anim.one !== 'jump' && !c.anim.air) { if (k && z.crew.debug.st.get(c).hop) out.carried++; /* (came down on it: carried out the way it was going, M3) */ else { out.inside++; out.who[c.id ?? 'hero'] = (out.who[c.id ?? 'hero'] ?? 0) + 1; } } });
        if (W.hopAt(hp.x, hp.z) && W.hopAt(last.x, last.z)) out.minV = Math.min(out.minV, Math.hypot(hp.x - last.x, hp.z - last.z) * 60); last.copy(hp); }; /* (from the frame after he came over its edge) */
      const space = () => { M.key('Space', true); M.key('Space', false); }, gear = mode === 'run' ? ['ShiftLeft'] : []; if (mode === 'walk') W.gait = l => l === 'jog' ? 'walk' : l;
      if (mode === 'stand' || mode === 'push') { M.go(0, dir); await __f.step(mode === 'push' ? 90 : 45, each); out.held = Math.abs(hp.z - near) < .02; if (mode === 'stand') { M.halt(); await __f.step(25, each); space(); M.go(0, dir); await __f.step(80, each); } }
      else { M.go(0, dir, ...gear); let done = false; await __f.step(200, () => { each(); if (!done && (near - hp.z) * dir < .35) { done = true; space(); } return f > 150 || (done && (hp.z - mid) * dir > 1.6); }); }
      const over = (hp.z - (dir > 0 ? z1 : z0)) * dir >= 0, hf = t[0]; M.halt(); W.gait = null; /* he stands on the far side: how long until the four are over */
      await __f.step(260, () => { each(); return over && t.every(v => v > 0) && f - Math.max(...t) > 40; });
      return { x, mode, dir, over, held: out.held, hz: +hp.z.toFixed(2), t: t.map(v => v < 0 ? -1 : +((v - hf) / 60).toFixed(2)), sneaks: out.sneaks, inside: out.inside, carried: out.carried, who: out.who, minV: out.minV === 9 ? null : +out.minV.toFixed(2), jumps: out.jumps, blocked: z.crew.debug.blocked.splice(0), loops: M.G.map(m => m.anim.loop).join(' ') }; }, [x, mode, dir]);
    const rows = []; for (const x of [-12, 5, 26]) for (const mode of ['jog', 'walk', 'run', 'stand']) rows.push(await cross(x, mode)); rows.push(await cross(-12, 'jog', -1), await cross(26, 'stand', -1));
    for (const r of rows) console.log(`        x ${r.x} ${r.dir > 0 ? 'southwards' : 'northwards'}, ${r.mode}: he ${r.over ? 'is over' : 'is NOT over'} (z ${r.hz}), slowest over the block ${r.minV} m/s · the friends over after ${r.t.slice(1).join(' ')} s${r.blocked.length ? ' · stopped: ' + JSON.stringify(r.blocked) : ''}`);
    ok(rows.every(r => r.over), `Space carries him over the blocks: ${rows.filter(r => r.over).length} of ${rows.length} crossings (walk, jog, run, from standing; three places, both ways)`);
    ok(rows.every(r => r.minV === null || r.minV >= 2.19), `over the block he never makes less than 2.2 m/s (slowest ${Math.min(...rows.map(r => r.minV ?? 9))})`);
    ok(rows.every(r => r.t.slice(1).every(v => v >= 0 && v <= 4)), `the four friends are over within 4 s of him (slowest ${Math.max(...rows.flatMap(r => r.t.slice(1).map(v => v < 0 ? 99 : v)))} s)`);
    ok(rows.every(r => !r.sneaks.length), `nobody crosses without a jump (${rows.flatMap(r => r.sneaks).join(' ') || 'none'})`);
    ok(rows.every(r => r.inside === 0), `nobody stands or walks inside the block's band (${rows.reduce((n, r) => n + r.inside, 0)} frames; ${rows.reduce((n, r) => n + r.carried, 0)} frames a friend that came down on it was carried off it${rows.some(r => r.inside) ? ': ' + JSON.stringify(rows.filter(r => r.inside).map(r => [r.x, r.mode, r.who])) : ''})`);
    ok(rows.every(r => r.jumps === 0), `no jump of place in the picture (${rows.reduce((n, r) => n + r.jumps, 0)})`);
    for (const x of [-12, 26]) { const r = await cross(x, 'push'); ok(!r.over && r.t.every(v => v < 0), `x ${x}: pushing against the blocks without Space carries nobody over (he stands at z ${r.hz}${r.held ? ', against them' : ': something on the road stopped him before them'})`); }
    const more = await p.evaluate(async () => { const z = zone, W = z.W, M = __m, h = z.hero, hp = h.g.position, V = new W.THREE.Vector3(), out = {};
      V.set(5, 0, 9.4); W.collide(V); out.walker = Math.abs(V.z - 9.4) > .4; V.set(5, 0, 9.4); W.collide(V, true); out.up = Math.abs(V.z - 9.4) < 1e-6; out.hops = W.solids.filter(s => s.hop).map(s => [(s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2, s.x1 - s.x0, s.z1 - s.z0].map(v => +v.toFixed(2))); out.n = W.solids.length;
      // a 1 m wall (the compound walls of plots.js: .18 m thick, .96 m high): a run and a jump at it
      const wall = W.solids.filter(s => !s.hop && Math.abs(s.z1 - s.z0 - .18) < .01 && s.x1 - s.x0 > 4).map(s => ({ s, x: (s.x0 + s.x1) / 2, z: (s.z0 + s.z1) / 2 })).find(w => [1, -1].some(d => [.6, 1, 1.5, 2].every(k => M.free(w.x, w.z + d * k)) && (w.d = d)));
      M.put(wall.x, wall.z + wall.d * 2, wall.d > 0 ? Math.PI : 0); await __f.step(30); M.go(0, -wall.d, 'ShiftLeft'); let sp = false, air = 0; await __f.step(140, () => { M.steer(); if (!sp && Math.abs(hp.z - wall.z) < .9) { sp = true; M.key('Space', true); M.key('Space', false); } if (h.anim.air) air++; }); M.halt();
      out.wall = { at: [wall.x, wall.z].map(v => +v.toFixed(1)), stopped: (hp.z - wall.z) * wall.d > .35, air, z: +hp.z.toFixed(2) }; return out; });
    ok(more.walker && more.up, `a passer-by's collide(p) is still put out of the blocks (${more.walker}); collide(p, true) goes through (${more.up})`);
    ok(more.wall.stopped && more.wall.air > 10, `a 1 m wall still stops him in the air: at ${more.wall.at} he ran and jumped (${more.wall.air} frames in the air) and stands at z ${more.wall.z}`);
    console.log(`        hoppable solids (${more.hops.length} of ${more.n}): ${more.hops.map(s => s.join(' ')).join(' · ')}`);
    await shot(p, 'wall');
    await p.evaluate(async () => { const M = __m, z = zone, hp = z.hero.g.position; M.put(5, 7.3, 0); await __f.step(40); M.go(0, 1); let sp = false; await __f.step(200, () => { M.steer(); if (!sp && 8.93 - hp.z < .35) { sp = true; M.key('Space', true); M.key('Space', false); } return z.hero.anim.air && hp.z > 9.25; }); }); await shot(p, 'median-he'); // he is over the blocks
    await p.evaluate(async () => { const M = __m, z = zone; await __f.step(200, () => { M.steer(); return M.G.some(m => m.anim.air && z.W.hopAt(m.g.position.x, m.g.position.z)); }); }); await shot(p, 'median-friends'); await p.evaluate(() => __m.halt()); // a friend is
    await close(p); }

  if (want('play')) { console.log('play: by the swings, standing');
    const p = await page();
    const r = await p.evaluate(async () => { const z = zone, W = z.W, M = __m, h = z.hero, hp = h.g.position, T = z.things, GP = T.gangPlay, [sx, sz] = T.at.SWINGSET, out = {}, up = m => m.g.position.y > W.ground(m.g.position.x, m.g.position.z) + .12 || Math.abs(m.g.rotation.x) > .01, riding = () => M.G.filter(m => m.playing && up(m));
      M.put(sx + .55, sz + 1.5, Math.PI); await __f.step(30); const finds0 = JSON.stringify(z.S().finds ?? []); let rode = 0, most = 0, first = -1, cheers = 0; const ids = new Set(), early = [];
      await __f.step(36 * 60, i => { const pl = M.G.filter(m => m.playing); most = Math.max(most, pl.length); if (pl.length && first < 0) first = i / 60; if (pl.length && i < 24 * 60) early.push(i); for (const g of GP.games) ids.add(g.toy.id); if (riding().length) rode++; if (M.G.some(m => !m.playing && m.anim.one === 'cheer' && m.anim.oneT < .02)) cheers++; });
      Object.assign(out, { first, rode: rode / 60, most, ids: [...ids], early: early.length, cheers, at36: M.G.map(m => `${m.id} ${m.anim.loop}${m.playing ? ' (at play)' : ''}`).join(' · ') });
      // he moves: all four follow again
      let back = -1, there = -1; const fol = m => !m.playing && !up(m) && (M.gap(m) < 1.5 || ['walk', 'jog', 'run'].includes(m.anim.loop)); M.go(1, 0); await __f.step(360, i => { M.steer(); if (back < 0 && M.G.every(fol)) back = (i + 1) / 60; if (there < 0 && M.G.every(m => fol(m) && M.gap(m) < 1.5)) there = (i + 1) / 60; return there > 0 && i > 200; }); M.halt(); out.back = back; out.there = there; out.ended = T.playEnded;
      out.finds = JSON.stringify(z.S().finds ?? []) === finds0; out.findsNow = (z.S().finds ?? []).join(' ');
      // again, and this time a scene starts while one rides
      M.put(sx + .55, sz + 1.5, Math.PI); let t = 0; await __f.step(50 * 60, i => { t = i / 60; return riding().length > 0 && GP.games.some(g => g.st === 'on' && g.t > 1); }); out.rodeAgain = riding().map(m => m.id).join(' '); out.wait = t;
      z.acts.arm('1-4'); z.acts.start('1-4'); out.sameTick = M.G.filter(m => m.playing || up(m)).map(m => m.id); await __f.step(1); out.frame1 = M.G.filter(m => m.playing || up(m) || ['swing', 'sit', 'pump'].includes(m.anim.loop)).map(m => m.id + ' ' + m.anim.loop); out.games = GP.games.length; out.step = z.acts.running;
      return out; });
    console.log(`        the first friend goes after ${f2(r.first)} s · most at play at once ${r.most} · what they played: ${r.ids.join(', ')} · a friend rode for ${f2(r.rode)} s of the 36 · the others cheered ${r.cheers} times · at 36 s: ${r.at36}`);
    ok(r.rode > 1, `standing 36 s by the swings: a friend rides (${f2(r.rode)} s on a seat)`);
    ok(r.early === 0 && r.first >= 25, `nobody goes before 25 s (first at ${f2(r.first)} s)`);
    ok(r.most <= 2, `never more than two at play (${r.most})`);
    ok(r.back > 0 && r.back <= 3, `he moves: all four are off their seats and follow again after ${f2(r.back)} s (3; within 1.5 m of their places after ${f2(r.there)} s; it ended on "${r.ended}")`);
    ok(r.finds, `the friends' play is no find of his (S.finds: ${r.findsNow || 'none'})`);
    ok(r.rodeAgain && !r.sameTick.length && !r.frame1.length && r.games === 0, `a scene starts (1-4) while ${r.rodeAgain || 'nobody'} rides (after ${f2(r.wait)} s): nobody on a seat or at play at once (${r.sameTick.join(' ') || 'none'}) nor on its first frame (${r.frame1.join(', ') || 'none'})`);
    await shot(p, 'play-scene'); await close(p);
    const q = await page(); await q.evaluate(async () => { const z = zone, M = __m, [sx, sz] = z.things.at.SWINGSET, up = m => m.g.position.y > z.W.ground(m.g.position.x, m.g.position.z) + .12; M.put(sx + .55, sz + 1.5, Math.PI); await __f.step(50 * 60, () => M.G.some(m => m.playing && up(m)) && z.things.gangPlay.games.some(g => g.st === 'on' && g.t > 2.5)); }); await shot(q, 'play'); await close(q); }

  if (want('toys')) { console.log('toys: every kind of thing the friends play with, once');
    const p = await page();
    const rows = await p.evaluate(async () => { const z = zone, W = z.W, M = __m, h = z.hero, hp = h.g.position, GP = z.things.gangPlay, out = [], kinds = [...new Set(GP.toys.map(t => t.id.replace(/[.\d].*$/, '')))];
      const up = m => m.g.position.y > W.ground(m.g.position.x, m.g.position.z) + .12 || Math.abs(m.g.rotation.x) > .01, lineClear = (a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / .25); for (let i = 0; i <= n; i++) if (!M.free(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) return false; return true; };
      for (const kind of kinds) { let done = null;
        for (const toy of GP.toys.filter(t => t.id.replace(/[.\d].*$/, '') === kind)) { if (done) break; // he stands 3–4.5 m from it, wherever the ground is open round him
          for (let a = 0; a < 16 && !done; a++) for (const r of kind === 'station' ? [9, 10.5] /* (out of its kids' own reach: within 8 m they fight him, and that is his) */ : [3.2, 4.4]) { const x = toy.at.x + Math.sin(a * .3927) * r, zz = toy.at.z + Math.cos(a * .3927) * r; if (!M.free(x, zz) || ![[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].every(([dx, dz]) => lineClear({ x, z: zz }, { x: x + dx, z: zz + dz }))) continue;
            M.put(x, zz, Math.atan2(toy.at.x - x, toy.at.z - zz)); await __f.step(30); if (!toy.free()) break; for (const t of GP.toys) if (t !== toy) GP.used.add(t.id); GP.used.delete(toy.id); for (const m of M.G) GP.T.set(m, 0); /* their patience is over, and this is the only thing left */
            let on = -1, most = 0, rode = 0, t = 0; const seen = new Set(), finds0 = JSON.stringify(z.S().finds ?? []); await __f.step(14 * 60, i => { t = i / 60; const g = GP.games.find(g => g.toy === toy); for (const m of M.G) if (m.playing) seen.add(m.id); if (g?.st === 'on' && on < 0) on = t; most = Math.max(most, M.G.filter(m => m.playing).length); if (M.G.some(m => m.playing && up(m))) rode++; for (const t2 of GP.toys) if (t2 !== toy) GP.used.add(t2.id); return on >= 0 && t - on > 5; });
            if (on < 0) { M.go(1, 0); await __f.step(20, () => M.steer()); M.halt(); await __f.step(40); continue; } /* (no clear line from where they stood: another side) */
            const finds = JSON.stringify(z.S().finds ?? []) === finds0 ? '' : (z.S().finds ?? []).join(' '); /* (while he stood and they played; what he finds by walking is his own) */ let back = -1, there = -1; const each = M.G.map(() => -1), p0 = hp.clone(), fol = m => !m.playing && !up(m) && (M.gap(m) < 1.5 || ['walk', 'jog', 'run'].includes(m.anim.loop)); /* following again: off the thing, on its feet, in its place or on its way to it */
            M.go(Math.sin(a * .3927), Math.cos(a * .3927)); await __f.step(360, i => { M.steer(); M.G.forEach((m, k) => { if (fol(m)) { if (each[k] < 0) each[k] = (i + 1) / 60; } else each[k] = -1; }); if (back < 0 && each.every(v => v > 0)) back = (i + 1) / 60; if (there < 0 && M.G.every(m => fol(m) && M.gap(m) < 1.5)) there = (i + 1) / 60; return there > 0 && i > 200; }); const went = Math.hypot(hp.x - p0.x, hp.z - p0.z); M.halt(); await __f.step(60);
            done = { kind, id: toy.id, n: toy.n, on, who: [...seen].join(' '), most, rode: rode / 60, back, inSolid: M.G.filter(m => !M.free(m.g.position.x, m.g.position.z)).map(m => m.id).join(' '), finds, each: each.map(v => v.toFixed(2)).join(' '), went, there, late: back < 0 ? M.G.filter(m => m.playing || up(m) || M.gap(m) >= 1.5).map(m => `${m.id} ${m.anim.one ?? m.anim.loop} ${M.gap(m).toFixed(1)} m`).join(', ') : '' }; break; } }
        out.push(done ?? { kind, id: null }); }
      return out; });
    for (const r of rows) ok(r.id && r.back > 0 && r.back <= 3 && !r.inSolid && r.most <= 2 && !r.finds, r.id ? `${r.kind} (${r.id}): ${r.who} at it after ${f2(r.on)} s${r.rode ? `, on a seat ${f2(r.rode)} s` : ''}; he moves: all four follow again after ${f2(r.back)} s (3), within 1.5 m of their places after ${r.there > 0 ? f2(r.there) + ' s' : 'more than 6 s'}${r.late ? ' LATE: ' + r.late : ''}${r.inSolid ? ', IN A SOLID: ' + r.inSolid : ''}${r.finds ? ', his finds: ' + r.finds : ''}` : `${r.kind}: no friend got to one`);
    await close(p); }

  if (want('road')) { console.log('road: standing in a lane of the main road');
    const p = await page();
    const r = await p.evaluate(async () => { const z = zone, W = z.W, M = __m, h = z.hero, hp = h.g.position, L = z.life, bus = L.bus.position, B = L.BUS, x = Math.min(50, z.L.STOP.x + 9), out = { gap: 99, moved: 0, cars: 99 };
      M.put(x, B.lane, -Math.PI / 2); z.crew.follow(false); for (const m of M.G) m.g.visible = false; /* he alone: the bus must stop for him, not for a friend */ await __f.step(10); const at = hp.clone(); let stopped = -1, t = 0, since = 0;
      await __f.step(120 * 60, i => { t = i / 60; const front = bus.x - B.len / 2, gap = front - hp.x; if (B.away <= 0 && gap > -B.len && gap < 30) { out.gap = Math.min(out.gap, gap); if (gap < 2.5) { if (stopped < 0) stopped = t; since = t - stopped; } } out.moved = Math.max(out.moved, Math.hypot(hp.x - at.x, hp.z - at.z));
        for (const v of L.vehicles()) if (v !== bus && Math.abs(v.z - hp.z) < .6) out.cars = Math.min(out.cars, Math.abs(v.x - hp.x)); return since >= 12; });
      return { ...out, x, lane: B.lane, stopped, since, why: B.why, busAt: +bus.x.toFixed(2), waited: t }; });
    ok(r.stopped > 0 && r.since >= 12 && r.gap > .3 && r.moved < .05, `he stands in the bus's lane (x ${r.x}, z ${r.lane}): the bus comes after ${f2(r.stopped)} s, stops ${f2(r.gap)} m before him and waits the 12 s he stands there (because of "${r.why}"); he is moved ${(r.moved * 100).toFixed(0)} cm` + (r.cars < 99 ? ` · a car in his lane came no nearer than ${f2(r.cars)} m (its middle)` : ''));
    await shot(p, 'road'); await close(p); }

  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  console.log(fails ? `\n${fails} FAILED` : '\nall ok'); await b.close(); process.exit(fails ? 1 : 0);
})();
