// docs/m2/bot.cjs — T34: what the checks of mission 2 share. The game's clock is in our hand (docs/map/frozen.cjs): nothing moves but by step(n). The hero is moved the way a player moves him:
// by the keys (W.keys, turned to the camera), never set down except where a check says so. In the page: __m (below).
const PAGE = () => {
  const W = zone.W, T = W.THREE, h = zone.hero.g.position, v = new T.Vector3(), er = new T.Vector3(), ef = new T.Vector3(), B = W.bounds, S = .5, KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft'];
  const free = (x, z) => { v.set(x, 0, z); W.collide(v); return Math.hypot(v.x - x, v.z - z) < 1e-6; };
  const nx = Math.round((B.x1 - B.x0) / S), nz = Math.round((B.z1 - B.z0) / S), G = new Uint8Array(nx * nz), X = i => B.x0 + (i + .5) * S, Z = j => B.z0 + (j + .5) * S;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) G[i + j * nx] = free(X(i), Z(j)) && free(X(i) + .2, Z(j)) && free(X(i) - .2, Z(j)) && free(X(i), Z(j) + .2) && free(X(i), Z(j) - .2) ? 1 : 0; // (a cell with a little room round it: the gang comes too)
  const cell = (x, z) => { let bi = -1, bd = 9; const i0 = Math.floor((x - B.x0) / S), j0 = Math.floor((z - B.z0) / S); for (let i = i0 - 4; i <= i0 + 4; i++) for (let j = j0 - 4; j <= j0 + 4; j++) { if (i < 0 || j < 0 || i >= nx || j >= nz || !G[i + j * nx]) continue; const d = Math.hypot(X(i) - x, Z(j) - z); if (d < bd) { bd = d; bi = i + j * nx; } } return bi; };
  const line = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .25); for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; if (!free(x, z) || !free(x + .25, z) || !free(x - .25, z) || !free(x, z + .25) || !free(x, z - .25)) return false; } return true; };
  // the shortest way on the grid of W.collide (8 neighbours, no corner cut), pulled straight where the line is clear → { d: metres, way: [[x, z] …] } or null; avoid: [[x, z, r] …] cells nobody goes through
  function way(a, b, avoid = []) { const s = cell(...a), e = cell(...b); if (s < 0 || e < 0) return null; const D = new Float32Array(nx * nz).fill(1e9), P = new Int32Array(nx * nz).fill(-1), Q = [s]; D[s] = 0; const bad = c => avoid.some(([x, z, r]) => Math.hypot(X(c % nx) - x, Z((c / nx) | 0) - z) < r);
    for (let q = 0; q < Q.length; q++) { const c = Q[q], i = c % nx, j = (c / nx) | 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const p = i + di, r = j + dj; if (p < 0 || r < 0 || p >= nx || r >= nz || !G[p + r * nx]) continue; if (di && dj && (!G[p + j * nx] || !G[i + r * nx])) continue; const n = p + r * nx; if (bad(n)) continue; const d = D[c] + (di && dj ? 1.4142 : 1) * S; if (d < D[n] - 1e-4) { D[n] = d; P[n] = c; Q.push(n); } } }
    if (D[e] > 1e8) return null; const raw = []; for (let c = e; c >= 0; c = P[c]) raw.push([X(c % nx), Z((c / nx) | 0)]); raw.reverse(); if (line(raw[raw.length - 1], b)) raw.push(b);
    const out = [raw[0]]; for (let i = 0; i < raw.length - 1;) { let k = i + 1; for (let m = Math.min(raw.length - 1, i + 40); m > i + 1; m--) if (!avoid.length && line(raw[i], raw[m]) || avoid.length && line(raw[i], raw[m]) && !avoid.some(([x, z, r]) => { for (let t = 0; t <= 1; t += .05) if (Math.hypot(raw[i][0] + (raw[m][0] - raw[i][0]) * t - x, raw[i][1] + (raw[m][1] - raw[i][1]) * t - z) < r) return true; return false; })) { k = m; break; } out.push(raw[k]); i = k; }
    let d = 0; for (let i = 1; i < out.length; i++) d += Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]); return { d: +d.toFixed(1), way: out.map(p => [+p[0].toFixed(2), +p[1].toFixed(2)]) }; }
  // the keys give eight ways to go; to walk a straight line any other way the bot changes between the two nearest from frame to frame (what is owed is kept in E)
  const OCT = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].map(([a, b]) => { const l = Math.hypot(a, b); return [a, b, a / l, b / l]; }), E = [0, 0];
  const keys = (x, z, run) => { const dx = x - h.x, dz = z - h.z, d = Math.hypot(dx, dz) || 1; W.orbit.right(er); W.orbit.forward(ef); const sx = (dx * er.x + dz * er.z) / d, sy = (dx * ef.x + dz * ef.z) / d, k = W.keys; E[0] = E[0] * .9 + sx; E[1] = E[1] * .9 + sy;
    const o = OCT.reduce((a, b) => b[2] * E[0] + b[3] * E[1] > a[2] * E[0] + a[3] * E[1] ? b : a); E[0] -= o[2]; E[1] -= o[3]; k.KeyD = o[0] > 0; k.KeyA = o[0] < 0; k.KeyW = o[1] > 0; k.KeyS = o[1] < 0; k.ShiftLeft = !!run; return d; };
  const still = () => { for (const k of KEYS) W.keys[k] = false; };
  const m = window.__m = { way, free, still, walked: 0, log: [], trace: null,
    // one frame of the bot: towards the next point of its way; → true when it is there. A line of the story is tapped on; it waits while a made shot runs
    tick() { const dlg = !document.getElementById('dlg').hidden; if (dlg) { still(); if (++m.tapT % 24 === 0) zone.hud.action(); return false; } m.tapT = 0; if (zone.hud.busy() || zone.story.playing) { still(); return false; }
      if (m.last) m.walked += Math.hypot(h.x - m.last[0], h.z - m.last[1]); m.last = [h.x, h.z]; if (!m.path?.length) { still(); return true; }
      const [x, z] = m.path[0], d = Math.hypot(x - h.x, z - h.z); if (d < (m.path.length > 1 ? .25 : m.r)) { m.path.shift(); if (!m.path.length) { still(); return true; } return false; }
      keys(x, z, m.run); m.stuckT = Math.hypot(h.x - (m.p0?.[0] ?? 1e9), h.z - (m.p0?.[1] ?? 1e9)) < .004 ? (m.stuckT ?? 0) + 1 : 0; m.p0 = [h.x, h.z]; if (m.stuckT > 90) { const w = way([h.x, h.z], m.path[m.path.length - 1], m.avoid); m.stuckT = 0; if (w) m.path = w.way.slice(1); m.replans = (m.replans ?? 0) + 1; } return false; },
    go(to, { run = false, r = .5, avoid = [] } = {}) { const w = way([h.x, h.z], to, avoid); if (!w) return null; m.path = w.way.slice(1); m.run = run; m.r = r; m.avoid = avoid; m.stuckT = 0; return w.d; },
    // walk there (keys), up to `secs`; each(): → truthy stops it. → { there, t: seconds it took, why: what each() said }
    async walk(to, o = {}) { if (m.go(to, o) === null) return { there: false, why: 'no way' }; let n = 0, why = null, there = false; await __f.step(Math.round((o.secs ?? 240) * 60), () => { n++; if (m.tick()) { there = true; return true; } if (o.each && (why = o.each())) return true; m.sample?.(); }); still(); return { there, t: +(n / 60).toFixed(1), why }; },
    put(x, z) { h.set(x, W.ground(x, z), z); W.collide(h); zone.crew.snap(); W.snapCam(); m.last = null; },
    press() { const p = document.getElementById('prompt'); if (p.hidden) return null; const t = document.getElementById('ptext').textContent; W.onAction(); return t; }, // the action button, as the player's E
    prompt: () => document.getElementById('prompt').hidden ? null : document.getElementById('ptext').textContent,
    onScreen(p, y = .5) { v.set(p.x, (p.y ?? 0) + y, p.z).project(W.cam); return v.z < 1 && Math.abs(v.x) < .98 && Math.abs(v.y) < .98 ? [+((v.x * .5 + .5) * innerWidth).toFixed(0), +((-v.y * .5 + .5) * innerHeight).toFixed(0)] : null; },
    lines: [], // every line of the story as it comes up: [who, text]
    tree() { if (m.treeMesh) return m.treeMesh; const b = new T.Box3(); W.scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh) return; b.setFromObject(o); const c = b.getCenter(new T.Vector3()); if (Math.hypot(c.x - zone.m2.AT.tree[0], c.z - zone.m2.AT.tree[1]) < .6 && b.max.y > 6) { m.treeMesh = o; m.treeBox = b.clone(); } }); return m.treeMesh; },
  };
  zone.hud.onLine((who, text, o) => { if (text) m.lines.push([o?.who ?? who, text]); });
  return { cells: G.reduce((a, b) => a + b, 0) };
};
module.exports = { PAGE,
  // open 1-5 and play the opening rows (fast), the search just begun; mode: 'easy' | undefined
  async start(open, port, { mode, q = '', skip = false, vp } = {}) { const p = await open(port, 'new&day=1&step=1-5' + (mode ? '&mode=' + mode : '') + q, vp ? { viewport: vp } : {}); await p.evaluate(PAGE); await p.evaluate(skip => { __f.blind(); zone.fast = true; zone.m2.skip = skip; const A = zone.SPOTS.find(s => s.goal() && s.auto), at = A.at(); zone.hero.g.position.set(at.x + .5, 0, at.z); }, skip);
    await p.evaluate(() => __f.step(60 * 30, () => zone.m2.M.on && !zone.hud.busy() && !zone.story.playing)); await p.evaluate(() => { zone.fast = false; __m.walked = 0; __m.last = null; }); return p; },
  shot: async (p, file) => { await p.evaluate(() => __f.blind(false)); await p.evaluate(() => __f.step(1)); await p.screenshot({ path: file, type: 'jpeg', quality: 72 }); await p.evaluate(() => __f.blind()); },
};
