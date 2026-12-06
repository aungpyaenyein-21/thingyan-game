// T20 check: node docs/glb/face.cjs   (needs `python3 -m http.server 8813` at the repo root; NODE_PATH=$(npm root -g))
// Needs the packed glb art/private/hero-face.glb (node tools/face-landmarks.cjs; node tools/pack-face.cjs ...). Everything that shows the model or the sheet goes to $FACE_OUT
// (the scratchpad), never into the repo. ONLY=side,q,gif,time,sceneb,flow to run a part.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const BASE = process.env.BASE || 'http://localhost:8813', OUT = process.env.FACE_OUT || '/private/tmp/claude-502/s/503950232088/scratchpad/t20b', ROOT = path.join(__dirname, '../..');
const PACKED = 'art/private/hero-face.glb', RAW = 'art/private/maungmaung-blank-rig.glb', SHEET = '/art/private/maungmaung-expressions.jpg';
const ONLY = process.env.ONLY?.split(','), want = k => !ONLY || ONLY.includes(k);
fs.mkdirSync(OUT, { recursive: true });
let fail = 0; const ok = (c, m, extra = '') => { console.log((c ? 'PASS ' : 'FAIL ') + m + (extra ? '  ' + extra : '')); if (!c) fail++; };
const NOISE = /GL Driver Message|parameter 'map' has value of undefined/;
const FACES = [['ok', 'ok'], ['joy', 'joy'], ['shock', 'shock'], ['worry', 'worry'], ['lie', 'lie'], ['mad', 'mad'], ['pout', 'pout'], ['sly', 'sly'], ['sad', 'sad'], ['wet', 'wet'], ['cry', 'cry'], ['blink', { eyes: 'blink', brows: 0, mouth: 'smile', extra: null }]]; /* cell n = FACES[n-1] */
const save = (name, dataUrl) => fs.writeFileSync(path.join(OUT, name), Buffer.from(dataUrl.split(',')[1], 'base64'));
(async () => {
  if (!fs.existsSync(path.join(ROOT, PACKED))) { console.log('SKIP: ' + PACKED + ' not present (node tools/face-landmarks.cjs && node tools/pack-face.cjs ...)'); process.exit(0); }
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const open = async (q, w = 640, h = 640, page = 'docs/glb/face.html') => {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.logs = [];
    p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !NOISE.test(m.text())) p.logs.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => p.logs.push('pageerror: ' + e.message));
    await p.goto(`${BASE}/${page}?q=low&${q}`); await p.waitForFunction(() => window.ready, null, { timeout: 180000 }); return p;
  };
  const SKIN = process.env.SKIN ? '&skin=' + process.env.SKIN : '';
  const p = await open('glb=' + PACKED + SKIN);
  ok(await p.evaluate(() => window.lab.packed), 'the packed glb carries the face (lab hook present)');
  // the sheet + landmarks, in the page
  const LM = await p.evaluate(async () => { const r = await fetch('/art/private/face-landmarks.json'); return r.ok ? r.json() : null; });
  ok(!!LM && LM.cells.length === 12, 'landmark JSON: 12 cells', LM ? 'warnings ' + JSON.stringify(LM.warnings) : '');
  if (want('side')) {
    const SIDE = async ({ FACES, LM, SHEET }) => {
      const L = window.lab, RAWD = (() => { if (!L.hook) return null; const u = L.hook.state.uni; L.hook.setThanaka(false); u.uOnU.value = 0; u.uOnM.value = 0; L.hook.state.last = ''; return L.apply('ok').then(() => { const r = L.flat(1024); u.uOnU.value = 1; u.uOnM.value = 1; L.hook.state.last = ''; L.hook.setThanaka(true); return r; }); })(), RAW0 = await RAWD, PPU = 1024 / (2 * L.PLANE.half), toPlane = (x, y) => [(x - 512) / PPU, L.PLANE.ccy - (y - 512) / PPU];
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = SHEET; });
      const sc = document.createElement('canvas'); sc.width = img.width; sc.height = img.height; const sg = sc.getContext('2d', { willReadFrequently: true }); sg.drawImage(img, 0, 0); const sheet = sg.getImageData(0, 0, sc.width, sc.height);
      const out = { cells: [] }, big = document.createElement('canvas'); big.width = 8 * 300; big.height = 3 * 300; const bg = big.getContext('2d'); bg.fillStyle = '#fff'; bg.fillRect(0, 0, big.width, big.height);
      const fc = document.createElement('canvas'); fc.width = fc.height = 1024;
      const lum = (d, S, x, y) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= S || y >= S) return null; const i = (y * S + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
      const patch = (d, S, x, y) => { const a = [0, 0, 0]; let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const c = lum(d, S, x + dx, y + dy); if (!c) return null; for (let k = 0; k < 3; k++) a[k] += c[k]; n++; } return a.map(v => v / n); };
      const Zs = L.ZONES, seam = d => { /* mean |colour step| across the upper-zone sides + bottom and the mouth ellipse edge (skin on both sides only) */
        const pts = [], u = Zs.up, mo = Zs.mo, e = .01;
        for (let t = 0; t <= 1; t += .05) { const bb = u.c[1] - u.h[1] + t * 2 * u.h[1] * .95; pts.push([[-u.h[0], bb], [-1, 0], 'upL'], [[u.h[0], bb], [1, 0], 'upR']); }
        for (let t = -.9; t <= .9; t += .05) pts.push([[t * u.h[0], u.c[1] - u.h[1]], [0, -1], 'upB']);
        for (let th = 0; th < 6.28; th += .2) pts.push([[mo.c[0] + Math.cos(th) * mo.r[0], mo.c[1] + Math.sin(th) * mo.r[1]], [Math.cos(th), Math.sin(th)], 'mo']);
        const acc = { all: [], up: [], mo: [] };
        for (const [[a, b], [na, nb], tag] of pts) {
          const px = (aa, bb) => [aa * PPU + 512, 512 - (bb - L.PLANE.ccy) * PPU], i1 = px(a - na * e, b - nb * e), o1 = px(a + na * e, b + nb * e), A = patch(d.data, 1024, ...i1), B = patch(d.data, 1024, ...o1);
          if (!A || !B) continue; if (RAW0) { const ra = patch(RAW0.data, 1024, ...i1), rb = patch(RAW0.data, 1024, ...o1), df = (x, y) => (Math.abs(x[0] - y[0]) + Math.abs(x[1] - y[1]) + Math.abs(x[2] - y[2])) / 3; if (df(A, ra) > 45 || df(B, rb) > 45) continue; } /* a pasted FEATURE (brow tip, lid) crossing the edge is not a skin seam */ const ya = (A[0] + A[1] + A[2]) / 3, yb = (B[0] + B[1] + B[2]) / 3; if (ya < 110 || yb < 110 || ya > 235 || yb > 235) continue; /* skin on both sides: not ink, not white */
          const s = (Math.abs(A[0] - B[0]) + Math.abs(A[1] - B[1]) + Math.abs(A[2] - B[2])) / 3; acc.all.push(s); acc[tag === 'mo' ? 'mo' : 'up'].push(s);
        }
        const m = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null; return { all: m(acc.all), up: m(acc.up), mo: m(acc.mo), n: acc.all.length };
      };
      /* baked features vs the sheet's (ink / non-skin masks through the cell's map): ghost = a feature in the render the sheet does not have, miss = the reverse; centroid offset in px of the 1024 render */
      const feat = (d, S, n, d1, W, M, kind, skinRef) => { /* d1: the flat render; sheet: sheet ImageData; M: sheet px -> plane */
        const det = M[0] * M[4] - M[1] * M[3], inv = (a, b) => { const x = a - M[2], y = b - M[5]; return [(M[4] * x - M[1] * y) / det, (-M[3] * x + M[0] * y) / det]; };
        const box = kind === 'up' ? { a0: -.1, a1: .1, b0: .70, b1: .803 } : { a0: -.05, a1: .05, b0: .62, b1: .672 }, isF = (c, ref) => kind === 'up' ? (c[0] + c[1] + c[2]) / 3 < 85 : Math.hypot(c[0] - ref[0], c[1] - ref[1], c[2] - ref[2]) > 60;
        let g = 0, m = 0, both = 0, cr = [0, 0, 0], cs = [0, 0, 0];
        for (let b = box.b1; b > box.b0; b -= .0012) for (let a = box.a0; a < box.a1; a += .0012) {
          const rp = [a * PPU + 512, 512 - (b - L.PLANE.ccy) * PPU], sp = inv(a, b), ri = lum(d1.data, 1024, rp[0], rp[1]), si = lum(sheet.data, sheet.width, sp[0], sp[1]); if (!ri || !si) continue; if (RAW0) { const h = lum(RAW0.data, 1024, rp[0], rp[1]); if (h && (h[0] + h[1] + h[2]) / 3 < 90) continue; } /* the model's own fringe is in front: sheet hair there is not a feature of the face */
          const fr = isF(ri, LM.render.skin), fs = isF(si, LM.cells[n - 1].skin);
          if (fr) { cr[0] += a; cr[1] += b; cr[2]++; } if (fs) { cs[0] += a; cs[1] += b; cs[2]++; } if (fr && fs) both++; else if (fr) g++; else if (fs) m++;
        }
        const tot = cs[2] || 1; return cs[2] < 300 ? { ghostPct: null, missPct: null, offPx: null, sheetPx: cs[2] } : { ghostPct: 100 * g / tot, missPct: 100 * m / tot, offPx: cr[2] && cs[2] ? Math.hypot(cr[0] / cr[2] - cs[0] / cs[2], cr[1] / cr[2] - cs[1] / cs[2]) * PPU : null, sheetPx: cs[2] };
      };
      for (let n = 1; n <= FACES.length; n++) {
        const [nm, parts] = FACES[n - 1]; const cells = await L.apply(parts); L.hook?.setThanaka(true); const dOn = L.flat(1024); L.hook?.setThanaka(false); const d = L.flat(1024); L.hook?.setThanaka(true); /* the numbers are measured WITHOUT the thanaka layer (the leaves are not the face's seam); the picture has it */
        fc.getContext('2d').putImageData(dOn, 0, 0); const col = (n - 1) % 4, row = ((n - 1) / 4) | 0;
        const r = LM.cells[n - 1].rect; bg.drawImage(img, r.x, r.y, r.w, r.h, col * 600, row * 300, 300, 300); bg.drawImage(fc, 0, 0, 1024, 1024, col * 600 + 300, row * 300, 300, 300);
        const M = LM.cells[n - 1].M, up = feat(d, 1024, n, d, sheet, M, 'up'), mo = feat(d, 1024, n, d, sheet, M, 'mo');
        out.cells.push({ n, name: nm, cells, up, mo, seam: seam(d), rmsPx: LM.cells[n - 1].rmsPx });
      }
      out.png = big.toDataURL('image/png'); return out;
    };
    const R = await p.evaluate(SIDE, { FACES, LM, SHEET });
    const pr = await open('glb=' + RAW), BASE0 = await pr.evaluate(SIDE, { FACES: FACES.slice(0, 1), LM, SHEET }); await pr.close(); /* the unpacked glb: its own face, the natural skin step at the same places */
    console.log('baseline seam step of the glb\'s own face (no patch):', JSON.stringify(BASE0.cells[0].seam));
    save('side-by-side.png', R.png);
    const f = x => x == null ? '-' : x.toFixed(1);
    console.log('cell face   cells(U/M/E)  anchor-rms@1024px  upper: offset px / ghost% / miss%   mouth: offset px / ghost% / miss%   seam step (all/up/mouth) n');
    for (const c of R.cells) console.log(String(c.n).padStart(3), c.name.padEnd(6), `${c.cells.U}/${c.cells.M}/${c.cells.E}`.padEnd(8), 'rms', f(c.rmsPx).padStart(5), ' up', f(c.up.offPx).padStart(5), f(c.up.ghostPct).padStart(5), f(c.up.missPct).padStart(5), ' mo', f(c.mo.offPx).padStart(5), f(c.mo.ghostPct).padStart(5), f(c.mo.missPct).padStart(5), ' seam', f(c.seam.all), f(c.seam.up), f(c.seam.mo), c.seam.n);
    fs.writeFileSync(path.join(OUT, 'side-by-side.json'), JSON.stringify(R.cells));
    ok(R.cells.every(c => c.cells && c.cells.U >= 1), 'all 12 faces resolve to cells');
    const off = R.cells.flatMap(c => [c.up.offPx, c.mo.offPx].filter(v => v != null)), ghost = R.cells.map(c => c.up.ghostPct).filter(v => v != null); ok(Math.max(...off) < 12, 'baked features land within 12 px of the sheet\'s (1024 render)', 'worst ' + Math.max(...off).toFixed(1)); ok(Math.max(...ghost) < 25, 'no ghost of the glb\'s own brows/eyes (upper zone ghost < 25 % of the sheet ink)', 'worst ' + Math.max(...ghost).toFixed(1) + ' %');
    const sm = R.cells.map(c => c.seam.all).filter(v => v != null), b0 = BASE0.cells[0].seam.all; ok(Math.max(...sm) < b0 + 8, 'seam colour step within 8/255 of the glb\'s natural skin step at the same places', 'max ' + Math.max(...sm).toFixed(1) + ' mean ' + (sm.reduce((a, b) => a + b, 0) / sm.length).toFixed(1) + ' baseline ' + b0.toFixed(1));
  }
  if (want('q')) {
    const png = await p.evaluate(async FACES => {
      const L = window.lab, S = 360, big = document.createElement('canvas'); big.width = 4 * S; big.height = 3 * S; const g = big.getContext('2d');
      for (let n = 1; n <= 12; n++) { await L.apply(FACES[n - 1][1]); g.drawImage(L.lit('q', S), ((n - 1) % 4) * S, (((n - 1) / 4) | 0) * S); }
      const big2 = document.createElement('canvas'); big2.width = 4 * S; big2.height = 3 * S; const g2 = big2.getContext('2d');
      for (let n = 1; n <= 12; n++) { await L.apply(FACES[n - 1][1]); g2.drawImage(L.lit('front', S), ((n - 1) % 4) * S, (((n - 1) / 4) | 0) * S); }
      return [big.toDataURL('image/png'), big2.toDataURL('image/png')];
    }, FACES);
    save('three-quarter.png', png[0]); save('front-lit.png', png[1]);
  }
  if (want('gif')) {
    const R = await p.evaluate(async () => {
      const L = window.lab, A = L.anim, frames = [], log = []; await L.ready(); A.setLoop('idle'); A.one = null; A.talking = false; A.mood(null);
      const cap = (seg, dt) => { L.step(1, dt); const c = L.ch.faceCells; frames.push(L.lit('front', 256).toDataURL('image/jpeg', .9)); log.push({ seg, U: c?.U, M: c?.M, draws: L.hook.state.draws }); };
      A.T = 3.52; for (let i = 0; i < 16; i++) cap('blink', .02);            /* the auto-blink: T % 3.7 < .12 */
      A.talking = true; for (let i = 0; i < 46; i++) cap('talk-ok', .03);      /* ok face, the talk flap: smile family */
      A.mood('sad'); for (let i = 0; i < 46; i++) cap('talk-sad', .03);       /* sad mood stays under the flap */
      A.talking = false; A.mood(null); for (let i = 0; i < 6; i++) cap('rest', .05);
      return { frames, log };
    });
    const dir = path.join(OUT, 'gif'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    R.frames.forEach((f, i) => fs.writeFileSync(path.join(dir, String(i).padStart(3, '0') + '.jpg'), Buffer.from(f.split(',')[1], 'base64')));
    execSync(`ffmpeg -y -loglevel error -framerate 16 -i ${dir}/%03d.jpg -vf "split[a][b];[a]palettegen[p];[b][p]paletteuse" ${path.join(OUT, 'blink-talk.gif')}`);
    const seg = k => R.log.filter(l => l.seg === k), uniq = (a, k) => [...new Set(a.map(l => l[k]))];
    console.log('GIF frames', R.frames.length, '| blink U cells', uniq(seg('blink'), 'U'), '| talk-ok M cells', uniq(seg('talk-ok'), 'M'), 'U', uniq(seg('talk-ok'), 'U'), '| talk-sad M cells', uniq(seg('talk-sad'), 'M'), 'U', uniq(seg('talk-sad'), 'U'), '| redraws', R.log[R.log.length - 1].draws - R.log[0].draws + 1);
    ok(uniq(seg('blink'), 'U').includes(12) && uniq(seg('blink'), 'U').includes(1), 'blink: the upper zone goes 1 -> 12 -> 1');
    ok(uniq(seg('talk-ok'), 'M').length >= 3 && uniq(seg('talk-ok'), 'M').includes(2), 'talk flap (ok face): the mouth alternates through cells 1 / 2 / 3', JSON.stringify(uniq(seg('talk-ok'), 'M')));
    ok(uniq(seg('talk-sad'), 'U').filter(u => u !== 12).join() === '9' && !uniq(seg('talk-sad'), 'M').includes(2), 'talk flap (sad mood): the face stays cell 9 (blink-cut aside), the flap mouth is cell 3 / its own line', JSON.stringify([uniq(seg('talk-sad'), 'U'), uniq(seg('talk-sad'), 'M')]));
    ok(seg('rest').at(-1).U === 1, 'mood cleared: back to cell 1', JSON.stringify(uniq(seg('rest'), 'U')));
  }
  if (want('time')) {
    const t = await p.evaluate(async () => ({ t: await window.lab.timeDraws(40), st: window.lab.stats() }));
    console.log('FACE CHANGE (software GL, read-back sync after each redraw):', JSON.stringify(t.t), '| stats', JSON.stringify(t.st));
    ok(t.t.medianMs < 400, 'face change redraw median ' + t.t.medianMs.toFixed(1) + ' ms (swiftshader CPU)');
  }
  ok(!p.logs.length, 'lab console 0', JSON.stringify(p.logs)); await p.close();
  const staged = execSync('git ls-files art/private; git diff --cached --name-only', { cwd: ROOT }).toString().split('\n').filter(f => /^art\/private\//.test(f) && !/\.gitignore$/.test(f));
  ok(!staged.length, 'nothing under art/private is tracked or staged (except .gitignore)', staged.join(','));
  await b.close(); console.log(fail ? 'FAILURES: ' + fail : 'ALL PASS'); process.exit(fail ? 1 : 0);
})();
