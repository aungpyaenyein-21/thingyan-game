// T23b — the talk camera, as the player sees it: every spoken line held ~1.6 s, then read from the LIVE camera (W.cam) by this file's own
// geometry — nothing of talk.js is used. A line is bad when
//   face   the speaker's face: a 5 × 5 grid of points over the face part of the head's box (hat and hair included: from .35 under its centre to
//          .2 over it, ± .4 of its width), facing the camera — the centre, or 3+ of
//          the 25 points, are out of the free frame (4 % margins, 12 px above the text box #dlg) or behind something drawn: another character, a
//          prop, a wall … (every visible mesh; skipped only: sprites, instanced spray / petals, see-through (opacity < .9, a faded building),
//          depthWrite-off decals, and near-lens-faded furniture where it really is faded — under half its pixels drawn at that distance)
//   fg     another character's head box (hat included) nearer than the speaker covers more than FG of the frame
//   small  the speaker's head box is under MIN px tall (desk 56 · phone 44: a little under the 1-4 balcony wide, the farthest framing in the day)
// Off-screen voices (o.voice, nobody visible) are exempt.
// Parts (3 at a time, N=):
//   desk:a desk:b desk:c phone:a phone:b phone:c   the whole day, missions jumped by zone.next() — a = 1-1…1-3, b = 1-4…1-6, c = 1-7…the day-2 card
//   play6:desk play6:phone                         1-6 played the same way (T23c)
//   play7:desk play7:phone                         1-7 played (the bot that splashes) and 1-8 walked to and talked through (T23c)
//   play:desk play:phone                           1-4 and 1-5 PLAYED (docs/day1m/play.cjs: walked by keys / the touch stick, E pressed, tiptoed) —
//                                                  a picture of every line → docs/talkcam/sheet-desk.jpg / sheet-phone.jpg (contact sheets)
// run: serve the repo (PORT, default 8797), then  NODE_PATH=$(npm root -g) node docs/talkcam/check.cjs   (ONLY=play,desk:b … · ANGLE=metal on a Mac)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const URL = `http://localhost:${process.env.PORT || 8797}/yangon.html`, HOLD = 1600, FG = .2, MIN = { desk: 56, phone: 44 };
const ONLY = process.env.ONLY?.split(','), want = k => !ONLY || ONLY.some(o => k === o || k.startsWith(o + ':'));
const ANGLE = process.env.ANGLE ? [`--use-angle=${process.env.ANGLE}`] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const RANGES = { a: ['1-1', '1-4'], b: ['1-4', '1-7'], c: ['1-7', null] }, SIZES = { desk: [1280, 800], phone: [844, 390] };
const SHOTS = process.env.SHOTS || path.join(require('os').tmpdir(), 'talkcam-shots'), SHEETS = process.env.SHEETS || __dirname;
const fails = [], errs = [], log = (...a) => console.log(...a), ok = (c, m) => { log(c ? '  ok  ' : '  FAIL', m); if (!c) fails.push(m); };

// in the page: __measure(line, minPx) → the live frame, by the rules above
const MEASURE = (FG) => { if (window.__measure) return; const z = zone, T = z.W.THREE, rc = new T.Raycaster(), bx = new T.Box3(), v = new T.Vector3(), cr = new T.Vector3(), up = new T.Vector3();
  const shown = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
  const headBox = c => { const b = c.ch.body, a = b.matrixWorldAutoUpdate; b.matrixWorldAutoUpdate = true; c.g.updateMatrixWorld(true); bx.setFromObject(c.ch.head); b.matrixWorldAutoUpdate = a; return bx.clone(); }; /* (off screen the body's matrix is stopped) */
  const rect = (b, cam) => { let x0 = 9, x1 = -9, y0 = 9, y1 = -9, z = 0; for (let i = 0; i < 8; i++) { v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); z = Math.max(z, v.z); } return { x0, x1, y0, y1, z }; };
  const name = o => { for (let q = o; q; q = q.parent) { const c = z.W.chars.find(c => c.g === q); if (c) return 'char:' + (Object.keys(z.people).find(k => z.people[k] === c) ?? `extra(${c.extra ? 'life ' : ''}${c.anim?.loop} ${c.g.position.x.toFixed(1)},${c.g.position.z.toFixed(1)})`); } return (o.name || o.parent?.name || o.geometry?.type) + ':' + (Array.isArray(o.material) ? o.material[0] : o.material)?.color?.getHexString?.(); };
  window.__measure = (l, minPx) => {
    const S = l.o?.who && z.people[l.o.who]; if (!S || l.o.voice || !S.g.visible || !S.g.parent) return { exempt: true };
    const cam = z.W.cam, hb = headBox(S), c = hb.getCenter(new T.Vector3()), sz = hb.getSize(new T.Vector3()), box = document.getElementById('dlg'), q = box.hidden ? null : box.getBoundingClientRect(), top = q && q.height ? q.top : innerHeight;
    cr.setFromMatrixColumn(cam.matrixWorld, 0); up.set(0, 1, 0);
    const pts = [c.clone()]; for (const u of [-.4, -.2, 0, .2, .4]) for (const w of [-.35, -.2, -.07, .07, .2]) if (u || w) pts.push(c.clone().addScaledVector(cr, sz.x * u).addScaledVector(up, sz.y * w));
    const nearIn = z.W.near.uNearIn.value, nearOut = z.W.near.uNearOut.value, ss = d => { const t = Math.min(1, Math.max(0, (d - nearIn) / (nearOut - nearIn))); return t * t * (3 - 2 * t); };
    const meshes = []; z.W.scene.traverse(o => { if (!(o.isMesh || o.isSkinnedMesh) || o.isInstancedMesh || !shown(o)) return; for (let p = o; p; p = p.parent) if (p === S.g) return;
      const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m || (m.transparent && m.opacity < .9) || m.depthWrite === false) return; meshes.push(o); });
    const res = pts.map(p => { const s = p.clone().project(cam), px = (s.x * .5 + .5) * innerWidth, py = (-s.y * .5 + .5) * innerHeight;
      const inF = s.z < 1 && px > innerWidth * .04 && px < innerWidth * .96 && py > innerHeight * .04 && py < top - 12;
      const D = cam.position.distanceTo(p); rc.set(cam.position, p.clone().sub(cam.position).normalize()); rc.near = .1; rc.far = D - .1;
      let by = null; for (const h of rc.intersectObjects(meshes, false)) { const m = Array.isArray(h.object.material) ? h.object.material[0] : h.object.material; if (m.userData?.near && ss(h.distance) < .5) continue; by = name(h.object) + '@' + h.distance.toFixed(1); if (!name(h.object).startsWith('char:') && (window.__why ||= []).length < 40) { const o = h.object, bb = new T.Box3().setFromObject(o); window.__why.push(({ by, pt: h.point.toArray().map(x => +x.toFixed(2)), cam: cam.position.toArray().map(x => +x.toFixed(2)), n: o.geometry.attributes.position.count, side: m.side, det: +o.matrixWorld.determinant().toFixed(2), bb: [bb.min.toArray().map(x => +x.toFixed(1)), bb.max.toArray().map(x => +x.toFixed(1))], face: h.face && h.face.normal.toArray().map(x => +x.toFixed(2)) })); } break; }
      return { inF, by }; });
    const badPt = r => !r.inF || !!r.by, nBad = res.filter(badPt).length, face = badPt(res[0]) || nBad >= 3;
    const R = rect(hb, cam), headPx = Math.round((Math.min(1, R.y1) - Math.max(-1, R.y0)) / 2 * innerHeight), small = headPx < minPx;
    let fg = 0, fgBy = null; const dS = cam.position.distanceTo(c);
    for (const o of z.W.chars) { if (o === S || !o.g.visible || !o.ch.body.visible || !shown(o.g)) continue; const b = headBox(o); if (cam.position.distanceTo(b.getCenter(v)) > dS || v.project(cam).z > 1) continue; /* (a head behind the camera covers nothing: its corners would project inside out) */
      const r = rect(b, cam), cl = (a, b) => Math.max(0, Math.min(1, b) - Math.max(-1, a)), share = r.z > 1 ? 1 : cl(r.x0, r.x1) * cl(r.y0, r.y1) / 4; /* (a corner behind the lens: the head is at the lens and fills the frame) */ if (share > fg) { fg = share; fgBy = name(o.g); } }
    const lg = z.director?.log.at(-1);
    return { who: l.o.who, text: l.text.slice(0, 22), face, blockedBy: [...new Set(res.map(r => r.by).filter(Boolean))], out: res.filter(r => !r.inF).length, hid: res.filter(r => r.by).length, headPx, small, fg: +fg.toFixed(2), fgBy, bigFg: fg > FG, bad: face || small || fg > FG,
      dist: +cam.position.distanceTo(c).toFixed(1), shot: lg && [lg.want, lg.kind, lg.free, lg.dist, lg.elev] };
  };
};
// the contact sheet: python3 -c SHEET out cols file caption file caption … (PIL)
const SHEET = `
import sys
from PIL import Image, ImageDraw
out, cols, a = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
items = list(zip(a[0::2], a[1::2])); W = 1600 // cols
ims = []
for f, c in items:
    im = Image.open(f); im = im.resize((W, int(im.height * W / im.width))); ims.append((im, c))
H = max(i.height for i, _ in ims) + 18; rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (W * cols, H * rows), 'white'); d = ImageDraw.Draw(sheet)
for k, (im, c) in enumerate(ims):
    x, y = (k % cols) * W, (k // cols) * H; sheet.paste(im, (x, y + 18)); d.text((x + 4, y + 3), c, fill=(200, 0, 0) if 'BAD' in c else (0, 0, 0))
sheet.save(out, quality=72)
`;

(async () => {
  const b = await chromium.launch({ args: ANGLE });
  fs.mkdirSync(SHOTS, { recursive: true });
  const measure = async (p, l, size) => { await p.evaluate(MEASURE, FG); return p.evaluate(([l, m]) => __measure(l, m), [l, MIN[size]]); };
  const perf = (tag, q) => log(`   ${tag}: worst ms per call — score ${q?.score?.toFixed(2) ?? '?'} · refine ${q?.refine?.toFixed(1) ?? '?'} · live re-check ${q?.live?.toFixed(2) ?? '?'}`);
  const report = (tag, seen) => { const M = seen.filter(m => !m.exempt), bad = M.filter(m => m.bad);
    log(`== ${tag}: ${M.length} lines measured (${seen.length - M.length} exempt), ${bad.length} bad`); for (const m of bad) log('     ', JSON.stringify(m));
    ok(bad.length === 0, `${tag}: every speaker's face seen whole, readable, no big head in front (${bad.length} of ${M.length} not)`); return { tag, n: M.length, bad: bad.length }; };

  async function part(size, range) { // the whole day, missions jumped
    const [w, h] = SIZES[size], [from, to] = RANGES[range], tag = `${size}:${range}`;
    const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
    p.on('pageerror', e => errs.push(tag + ' pageerror ' + e.message)); p.on('console', m => { const t = m.text(); if ((m.type() === 'error' || m.type() === 'warning') && !t.includes("'map'") && !t.includes('GPU stall')) errs.push(tag + ' ' + t.slice(0, 160)); });
    await p.goto(`${URL}?new&day=1&step=${from}&debug&q=low`); await p.waitForFunction(() => window.zone, null, { timeout: 120000 });
    await p.evaluate(() => { const z = zone; z.fast = false; window.__L = []; z.hud.onLine((n, t, o) => { if (!o?.closed) __L.push({ o: o ?? {}, text: t, at: performance.now() }); }); });
    const seen = [], t0 = Date.now(); let measured = 0;
    while (Date.now() - t0 < 900000) {
      const s = await p.evaluate(() => ({ step: zone.S().step, playing: zone.story.playing, busy: zone.hud.busy(), talking: zone.hud.talking(), typing: zone.hud.typing(), menu: !document.getElementById('menu').hidden,
        pulley: !!document.getElementById('pulley'), paper: zone.list.isOpen, end: !document.getElementById('end').hidden, n: __L.length, mini: !!zone.hud.mini() }));
      if ((to && s.step === to) || (s.end && s.step === 'done')) break;
      if (s.pulley) await p.evaluate(() => zone.m1.pulley?.auto());
      else if (s.menu) await p.evaluate(() => zone.choose('yes'));
      else if (s.mini) { /* 1-6's timing presses (T23c): E when the marker is in the middle (zone.fast is off for the lines, so the mission plays them) */
        const m = await p.evaluate(() => { const m = zone.hud.mini(); return m && { x: (Math.sin(m.T * m.speed - Math.PI / 2) + 1) / 2, band: m.band, T: m.T }; });
        if (m && m.T > .35 && Math.abs(m.x - .5) < m.band * .2) await p.keyboard.press('KeyE'); await p.waitForTimeout(15); continue; }
      else if (s.talking) {
        if (s.typing || s.n === 0) { await p.waitForTimeout(80); continue; }
        const wait = await p.evaluate(h => Math.max(0, __L.at(-1).at + h - performance.now()), HOLD); if (wait > 0) await p.waitForTimeout(wait);
        if (s.n > measured) { measured = s.n; seen.push(await measure(p, await p.evaluate(() => __L.at(-1)), size)); }
        await p.keyboard.press('KeyE'); await p.waitForTimeout(120); continue;
      }
      else if (s.paper) await p.evaluate(() => zone.hud.action());
      else if (!s.busy && !s.playing) await p.evaluate(() => zone.next());
      await p.waitForTimeout(150);
    }
    const end = await p.evaluate(() => zone.S().step); perf(tag, await p.evaluate(() => zone.director?.perf));
    ok(seen.length > 10 && (to ? end === to : end === 'done'), `${tag}: played ${from} → ${to ?? 'the day-2 card'} (${end})`);
    await p.close(); return report(tag, seen);
  }

  async function played(size, six = false, seven = false) { // 1-4 and 1-5 as a player plays them (six: 1-6, T23c); a picture of every line
    const [w, h] = SIZES[size], tag = `${seven ? 'play7' : six ? 'play6' : 'play'}:${size}`, P = require('../day1m/play.cjs')({ b, URL, errs, log, ok }), seen = [], pics = [];
    const hook = async (p, l) => { // a line is up: hold it, then measure the live frame and photograph it
      await p.waitForFunction(() => !zone.hud.typing(), null, { timeout: 20000 }).catch(() => {});
      const wait = await p.evaluate(([at, h]) => Math.max(0, at + h - performance.now()), [l.at, HOLD]); if (wait > 0) await p.waitForTimeout(wait);
      await p.evaluate(() => { window.__why = []; }); const m = await measure(p, l, size); if (m.bad && m.blockedBy?.length) log('   why', JSON.stringify(await p.evaluate(() => ({ hits: (window.__why || []).slice(0, 2), tries: zone.director.debug.tries, again: !!zone.director.scene?.again, talking: !!zone.W.orbit?.talking, log: zone.director.log.slice(-3), cam: zone.W.cam.position.toArray().map(x => +x.toFixed(2)) })))); const f = path.join(SHOTS, `${six ? '6-' : ''}${size}-${String(seen.length).padStart(2, '0')}.jpg`); seen.push(m);
      await p.screenshot({ path: f, type: 'jpeg', quality: 60 });
      pics.push([f, `${seen.length - 1} ${l.o?.who ?? '-'} ` + (m.exempt ? 'voice' : (m.bad ? 'BAD ' : 'ok ') + `${m.headPx}px fg${m.fg} ${m.dist}m` + (m.face ? ' face:' + (m.blockedBy.join(',') || 'out') : ''))]);
    };
    if (seven) { const r = await P.lightsPlay(size, { width: w, height: h }, size === 'phone', async (p, l) => { await hook(p, l); if (l.o?.who === 'maythu') perf(tag + ' 1-7', await p.evaluate(() => zone.director?.perf)); }, { how: 'bot' });
      ok(r.st.step === '1-8', `${tag}: 1-7 played to the end (${r.st.step})`);
      const p = await P.open('new&day=1&step=1-8', { viewport: { width: w, height: h }, touch: size === 'phone' }); p.__touch = size === 'phone'; p.__onLine = hook; await p.evaluate(() => document.querySelector('#rot:not([hidden]) button')?.click()); await p.evaluate(() => { zone.fast = false; zone.hero.g.position.set(zone.at.grocer[0], 0, zone.at.grocer[1]); zone.crew.snap?.(); zone.W.snapCam?.(); }); /* (in front of the grocer's: the walk there is not 1-8) */
      for (let k = 0; k < 600 && (await P.lines(p) || (await p.evaluate(() => zone.S().step)) === '1-8'); k++) { if (!await p.evaluate(() => zone.acts.running)) await P.steer(p, P.SPOT, { r: 1.5, max: 800, stop: () => p.evaluate(() => !!zone.acts.running) }); await p.waitForTimeout(90); }
      const s8 = await p.evaluate(() => zone.S().step); await p.close(); ok(s8 === '1-9', `${tag}: 1-8 talked through (${s8})`);
      const out = path.join(SHEETS, `sheet7-${size}.jpg`); execFileSync('python3', ['-c', SHEET, out, String(w > h ? 4 : 6), ...pics.flat()]); log(`   contact sheet → ${out} (${pics.length} lines)`); return report(tag, seen); }
    if (six) { await P.padaukPlay(size, { width: w, height: h }, size === 'phone', async (p, l) => { await hook(p, l); if (l.o?.who === 'maythu') perf(tag + ' 1-6', await p.evaluate(() => zone.director?.perf)); }, { misses: 1 });
      const out = path.join(SHEETS, `sheet6-${size}.jpg`); execFileSync('python3', ['-c', SHEET, out, String(w > h ? 4 : 6), ...pics.flat()]); log(`   contact sheet → ${out} (${pics.length} lines)`); return report(tag, seen); }
    const p = await P.open('new&day=1&step=1-4', { viewport: { width: w, height: h }, fast: false });
    await P.play(p, { lines: 'keys', max: 300000, onLine: hook, fast: false }); /* (fast: false — after the pulley too: zone.fast moves lines on by itself and cuts the camera) */ const s1 = await p.evaluate(() => zone.S().step); perf(tag + ' 1-4', await p.evaluate(() => zone.director?.perf)); await p.close();
    ok(s1 === '1-5', `${tag}: 1-4 played to the end (${s1})`);
    await P.catPlay(size, { width: w, height: h }, size === 'phone', async (p, l) => { await hook(p, l); if (l.o?.who === 'maythu') perf(tag + ' 1-5', await p.evaluate(() => zone.director?.perf)); });
    const out = path.join(SHEETS, `sheet-${size}.jpg`);
    execFileSync('python3', ['-c', SHEET, out, String(w > h ? 4 : 6), ...pics.flat()]);
    log(`   contact sheet → ${out} (${pics.length} lines)`);
    return report(tag, seen);
  }

  const todo = [];
  for (const s of Object.keys(SIZES)) if (want(`play:${s}`)) todo.push(() => played(s));
  for (const s of Object.keys(SIZES)) if (want(`play6:${s}`)) todo.push(() => played(s, true)); // T23c: 1-6
  for (const s of Object.keys(SIZES)) if (want(`play7:${s}`)) todo.push(() => played(s, false, true)); // T23c: 1-7 and 1-8
  for (const s of Object.keys(SIZES)) for (const r of Object.keys(RANGES)) if (want(`${s}:${r}`)) todo.push(() => part(s, r));
  const running = new Set(), N = +(process.env.N || 3), out = [];
  for (const f of todo) { while (running.size >= N) await Promise.race(running); const t = f().then(x => out.push(x), e => ok(false, `threw ${e.message.split('\n')[0]}`)); running.add(t); t.finally(() => running.delete(t)); }
  await Promise.all(running);
  log('\nbad lines:', out.map(o => `${o.tag} ${o.bad}/${o.n}`).join(' · '), '· total', out.reduce((a, o) => a + o.bad, 0), '/', out.reduce((a, o) => a + o.n, 0));
  log('console errors/warnings:', errs.length ? '\n' + [...new Set(errs)].slice(0, 10).join('\n') : 'none'); ok(errs.length === 0, '0 console errors');
  log(fails.length ? '\nFAILURES: ' + fails.length + '\n' + fails.join('\n') : '\nALL PASS'); await b.close(); process.exit(fails.length ? 1 : 0);
})();
