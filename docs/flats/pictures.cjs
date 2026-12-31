// T37: before / after pictures for the creator, 844 × 390, on a frozen clock.
//   NODE_PATH=$(npm root -g) OLD=8942 NEW=8951 nice -n 15 node docs/flats/pictures.cjs      (OLD: main before T37 · ONLY=flats-a,… · OUT, default docs/flats)
const { chromium } = require('playwright'), fs = require('fs'); const { OLD = 8942, NEW = 8951, OUT = __dirname } = process.env, ONLY = process.env.ONLY?.split(',');
const AT = { // where the hero stands · the camera: at, dist, az, elev · the time of day
  'flats-a': [[0, 2], [-2.5, 4, -6], 17, .3, .1], 'auntie-sein': [[.7, -3.5], [.6, 6.6, -5.6], 6.5, .1, -.3], 'flats-b': [[-4, -.5], [-7, 2.6, 0], 11, 1.35, .15], 'monastery-block': [[34, 54.6], [29.6, 3.2, 52.6], 13, .55, .3],
  'shops-street': [[20, 7.5], [20, 2.4, 4], 16, 0, .28], 'shops-walk': [[18, 5.4], [22, 1.3, 4], 9, -1.3, .25], 'shop-room': [[14.6, 4.7], [13.6, 1.25, 2.5], 5.6, .1, .12], 'shops-evening': [[20, 5.5], [20, 2, 3], 12, 0, .2, 1], 'back-lane': [[20, -1.4], [20, 1.4, 0], 9, 2.9, .3],
  'stop-old-place': [[1, 7.4], [1.5, 1.2, 3], 11, .4, .3], 'stop-new-place': [[-8.2, 7.2], [-10.4, 1.2, 5.6], 9, .35, .25] };
(async () => { const b = await chromium.launch({ args: ['--use-angle=metal'] }), { open } = require('../map/frozen.cjs')(b), want = n => !ONLY || ONLY.includes(n); let errs = 0;
  for (const [tag, port] of [['before', OLD], ['after', NEW]]) { const p = await open(port, 'new&day=1&step=1-4&q=high'); await p.evaluate(() => zone.acts.arm(null));
    for (const [n, v] of Object.entries(AT)) if (want(n)) { const u = await p.evaluate(async ([[hx, hz], l, dist, az, elev, time = 0]) => { const W = zone.W, h = zone.hero.g; W.orbit.release(); h.position.set(hx, 0, hz); W.collide(h.position); h.position.y = W.ground(h.position.x, h.position.z); W.setTime(time); W.orbit.focus(new W.THREE.Vector3(...l), { dist, az, elev, t: .01 }); await __f.step(80); W.setTime(time); await __f.step(20); W.renderer.shadowMap.needsUpdate = true; W.post.draw();
        const c = document.createElement('canvas'); c.width = 844; c.height = 390; c.getContext('2d').drawImage(W.renderer.domElement, 0, 0, 844, 390); return c.toDataURL('image/jpeg', .85); }, v); fs.writeFileSync(`${OUT}/${n}-${tag}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
    errs += p.errs.length; await p.context().close(); }
  if (want('kit')) { const p = await b.newPage({ viewport: { width: 844, height: 390 } }); await p.goto(`http://127.0.0.1:${NEW}/kit.html?set=flats&q=high`); await p.waitForFunction(() => window.kit?.W.time() > .5); await p.addStyleTag({ content: 'body > :not(canvas) { visibility: hidden !important }' });
    for (const [i, x] of [8, 30, 50].entries()) { await p.evaluate(x => kit.W.orbit.focus(new kit.W.THREE.Vector3(x, 1.2, 0), { dist: 14, az: .15, elev: .16, t: .01 }), x); await p.waitForTimeout(900); await p.screenshot({ path: `${OUT}/kit-${i + 1}.jpg`, type: 'jpeg', quality: 85 }); } }
  await b.close(); console.log('page errors', errs); })();
