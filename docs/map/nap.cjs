// docs/map/nap.cjs — T27 P1: what sleeping takes out of the picture. From the corners of the ward, all round, the same frozen frame drawn twice: as the game draws it, and with
// every sleeper put back as their simple body. For each view: how many pixels differ, and who is behind it (a sleeper alone in the picture, their distance from you).
//   NODE_PATH=$(npm root -g) PORT=8902 nice -n 15 node docs/map/nap.cjs
const { chromium } = require('playwright'), { PORT = 8902 } = process.env;
const LOOK = async ([at, name]) => { const W = zone.W, T = W.THREE, h = zone.hero.g.position, out = [], cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true }), gl = W.renderer?.domElement ?? document.querySelector('canvas');
  cv.width = 844; cv.height = 390; const grab = () => { W.post.draw(); g.drawImage(gl, 0, 0, 844, 390); return g.getImageData(0, 0, 844, 390).data; }, diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 12) n++; return n; };
  for (let k = 0; k < 8; k++) { h.set(at[0], 0, at[1]); W.collide(h); h.y = W.ground(h.x, h.z); W.orbit.face(k * Math.PI / 4); W.orbit.snap(h.clone().setY(h.y + .5)); await __f.step(20);
    const Z = [...W.chars, ...W.pets].filter(c => c.asleep && c.g.visible), wake = c => { c.g.children = c.limbs; if (c.ch.body) { c.ch.body.visible = true; c.ch.body.matrixWorldAutoUpdate = true; } c.ch.setFar(2); c.anim.update(0); c.g.updateMatrixWorld(true); }, back = c => { c.g.children = []; if (c.ch.body) c.ch.body.visible = false; };
    const none = grab(), noise = diff(none, grab()); Z.forEach(wake); const all = diff(none, grab()); Z.forEach(back); const who = [];
    if (all > noise) for (const c of Z) { wake(c); const n = diff(none, grab()); back(c); if (n > noise) who.push(`${Math.hypot(c.g.position.x - h.x, c.g.position.z - h.z).toFixed(0)} m: ${n} px`); }
    out.push({ name, turn: k * 45, awake: W.far.awake, asleep: Z.length, noise, all, who }); }
  return out; };
(async () => { const b = await chromium.launch({ args: ['--use-angle=metal'] }), { open } = require('./frozen.cjs')(b), p = await open(PORT, 'new&day=1&step=1-4&q=high', { viewport: { width: 844, height: 390 } });
  await p.evaluate(async () => { zone.acts.arm(null); await __f.step(60); });
  const spots = await p.evaluate(() => { const A = zone.at; return { door: A.door, school: A.padauk, kitchen: A.kitchen }; });
  for (const k of ['door', 'school', 'kitchen']) { const at = process.env[k.toUpperCase()]?.split(',').map(Number) ?? spots[k]; if (!at) continue; for (const r of await p.evaluate(LOOK, [at, k])) console.log(`${r.name.padEnd(8)} ${String(r.turn).padStart(3)}°  awake ${r.awake} asleep ${r.asleep} · ${r.all} px of 329160 differ (noise ${r.noise})${r.who.length ? ' · ' + r.who.join(', ') : ''}`); }
  if (p.errs.length) console.log('page errors', p.errs); await b.close(); })();
