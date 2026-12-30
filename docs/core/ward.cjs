// docs/core/ward.cjs — T29 B: the old core's buildings in the game, one camera a picture, for two builds side by side. The clock is frozen (docs/map/frozen.cjs).
//   NODE_PATH=$(npm root -g) nice -n 15 node docs/core/ward.cjs <port> <before|after> [names,…] [folder]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [, , PORT, TAG, ONLY, DIR = __dirname] = process.argv, S = 27; // (the south town stands 27 m further south than on the sheet)
// name: [where the kid stands, what is looked at, distance, azimuth (0 = from the south, PI / 2 = from the east), elevation, time (0 day, 1 dusk, 2 night)]
const VIEWS = {
  home: [[4.4, -4.3], [5.4, 1.5, -7.2], 11.5, .4, .36], 'home-door': [[4.4, -4.3], [4.5, 1.0, -5.3], 5.2, .35, .3], 'home-back': [[6.6, -11.2], [5.6, 1.5, -7.6], 11, 2.7, .45], 'home-dusk': [[4.4, -4.3], [5.4, 1.5, -7.2], 11.5, .4, .36, 1],
  pink: [[15.1, -1.7], [14.2, 1.9, -5.2], 6.2, .3, .3], teal: [[25.7, -1.7], [24.9, 1.9, -5.2], 6.2, -.3, .3], 'yards-north': [[17.6, -12.6], [19, 1.4, -8], 15, 2.75, .42], yards: [[20, -5.4], [20, 1, -5], 18, 0, .7],
  sheds: [[13, 44.5], [1.5, 1.2, 50.6], 19, .7, .6], 'market-in': [[3.4, 50.5], [3.4, .8, 50.5], 10.5, .785, .8], 'market-street': [[13, 53.5], [9, 1.2, 50.8], 14, 1.1, .55], 'shed-aisle': [[7.2, 47.3], [3, 1.2, 47.3], 7, 1.57, .25],
  kyaung: [[21.2, 50], [20.9, 1.8, 46.2], 12.5, .3, .38], 'kyaung-gate': [[13.4, 46.6], [15, 1.6, 45.8], 4.4, -.95, .25], 'kyaung-behind': [[21.2, 42.2], [21.2, 1.5, 43.5], 11, .2, .6], east: [[30.6, 48], [29, 1.4, 44], 14, .3, .5],
  stand: [[16.4, 55.6], [17.4, 1.2, 53.6], 8.5, -.35, .35],
  tea: [[13.0, 61.8], [7.4, 1.5, 60.4], 13, 1.2, .38], 'tea-market': [[6, 56.2], [6.1, 1.5, 58.5], 11.5, 2.9, .38], 'tea-lane': [[5, 63.6], [6, 1.5, 61], 11, -.3, .45], 'tea-kitchen': [[.6, 60.2], [1.6, 1.1, 60.4], 7, -1.0, .4], 'tea-night': [[13.0, 61.8], [7.4, 1.5, 60.4], 13, 1.2, .38, 2],
  school: [[18.6, 61.2], [20.1, 1.3, 59.4], 12.5, .3, .42], 'school-near': [[20.1, 61.0], [20.1, 1.4, 59.4], 7.5, .15, .25],
  'home-behind': [[5.6, -10.4], [5.6, 1, -8.5], 12, .3, .6], 'school-behind': [[20.1, 57.0], [20.1, 1, 58], 11, .2, .55], 'tea-behind': [[1.0, 57.8], [3.0, 1, 58.8], 12, 1.4, .5], 'yard-behind': [[14.1, -9.9], [14.1, 1, -8], 5.5, .2, .8],
  htoo: [[28.9, 62.6], [29.4, 1.3, 59.6], 9, .3, .38], ladder: [[33, 61.6], [31.4, 1.4, 59.6], 7, 1.1, .35],
};
module.exports = { VIEWS };
if (require.main === module) (async () => {
  const b = await chromium.launch({ args: ['--use-angle=metal'] }), { open } = require('../map/frozen.cjs')(b), p = await open(PORT, 'new&day=1&step=1-4&q=high', { viewport: { width: 960, height: 540 } });
  await p.evaluate(() => { zone.acts.arm(null); });
  for (const [n, [at, look, dist, az, elev, time = 0]] of Object.entries(VIEWS)) { if (ONLY && ONLY !== 'all' && !ONLY.split(',').includes(n)) continue;
    const r = await p.evaluate(async ([at, look, dist, az, elev, time]) => { const W = zone.W, h = zone.hero.g, V = W.THREE.Vector3; W.orbit.release(); h.position.set(at[0], 0, at[1]); W.collide(h.position); h.position.y = W.ground(h.position.x, h.position.z); h.rotation.y = Math.atan2(look[0] - at[0], look[2] - at[1]);
      W.setTime(time); W.orbit.focus(new V(...look), { dist, az, elev, t: .01 }); await __f.step(70); W.setTime(time); W.renderer.shadowMap.needsUpdate = true; W.post.draw(); const c = document.createElement('canvas'), s = W.renderer.domElement; c.width = 960; c.height = 540; c.getContext('2d').drawImage(s, 0, 0, 960, 540); return { pic: c.toDataURL('image/jpeg', .82), hero: h.position.toArray().map(v => +v.toFixed(2)) }; }, [at, look, dist, az, elev, time]);
    fs.writeFileSync(path.join(DIR, `ward-${n}-${TAG}.jpg`), Buffer.from(r.pic.split(',')[1], 'base64')); console.log(n, r.hero.join()); }
  console.log('page errors', p.errs.length, p.errs.slice(0, 4)); await b.close();
})();
