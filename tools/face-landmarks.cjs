// tools/face-landmarks.cjs (T20): headless run of tools/face-landmarks.html -> art/private/face-landmarks.json (private, ignored by git)
// needs `python3 -m http.server 8813` at the repo root and NODE_PATH=$(npm root -g). Usage: node tools/face-landmarks.cjs [out.json]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), OUT = process.argv[2] || path.join(root, 'art/private/face-landmarks.json'), BASE = process.env.BASE || 'http://localhost:8001';
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1300, height: 900 } });
  p.on('console', m => { if (m.type() === 'error') console.log('console error:', m.text()); }); p.on('pageerror', e => console.log('pageerror:', e.message));
  await p.goto(BASE + '/tools/face-landmarks.html'); await p.waitForFunction(() => window.LMDONE, null, { timeout: 180000 });
  const lm = await p.evaluate(() => window.LM); fs.writeFileSync(OUT, JSON.stringify(lm)); console.log('wrote', OUT);
  console.log('warnings:', JSON.stringify(lm.warnings)); console.log('stageB residual px (ears, top, chin)', JSON.stringify(lm.stageB), 'earTint', lm.earTint);
  console.log('cell 1 lands at (plane units)', JSON.stringify(lm.cell1Plane), '| render chin', JSON.stringify(lm.render.chin), '| nose', JSON.stringify(lm.nose), '| thanaka', JSON.stringify(lm.thanaka));
  for (const c of lm.cells) console.log(c.n, c.how, 'rms', c.rmsPx, 'err', JSON.stringify(c.errPx), 'scale', c.scaleX, c.scaleY, 'gainUp', JSON.stringify(c.gainUp), 'gainMo', JSON.stringify(c.gainMo), 'rings', c.ringN);
  await b.close();
})();
