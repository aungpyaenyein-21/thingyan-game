// T27 K1, K2: the town kit in the game's light, one near picture per part with the kid beside it, and ten from
// the player's own distance (docs/town/in-game-*.jpg).
//   python3 -m http.server 8905 --bind 127.0.0.1      (repo root)
//   NODE_PATH=$(npm root -g) PORT=8905 OUT=/some/dir nice -n 15 node docs/town/shots.cjs      (ONLY=pole_tangle,… · OUT default: docs/town)
// Also: no page errors, every part found, and kit.html without art/town.glb still opens (nothing thrown).
const { chromium } = require('playwright'); const PORT = process.env.PORT || 8905, OUT = process.env.OUT || __dirname, ONLY = process.env.ONLY?.split(',');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=metal'] }); let fail = 0; const ok = (c, t) => { if (!c) fail++; console.log((c ? '  ok   ' : '  FAIL ') + t); };
  const open = async block => { const c = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), p = await c.newPage(); p.errs = []; p.warns = [];
    p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'warning') p.warns.push(m.text()); }); if (block) await p.route('**/art/town.glb*', r => r.fulfill({ status: 404, body: '' }));
    await p.goto(`http://127.0.0.1:${PORT}/kit.html?q=high`); await p.waitForFunction(() => window.kit?.W.time() > .5, null, { timeout: 60000 }); return p; };
  const p = await open(false), spots = await p.evaluate(() => kit.spots.map(s => s.n));
  ok(!(await p.evaluate(() => kit.missing.length)), 'every part is in the file');
  await p.addStyleTag({ content: 'body > :not(canvas) { visibility: hidden !important }' }); // the buttons and the stick
  const shot = async (file, i, cam) => { await p.evaluate(({ i, cam }) => { const { W, go, spots, hero } = kit; W.orbit.release(); go(i); hero.g.rotation.y = cam?.az ?? 0;
      if (cam) { const s = spots[i]; W.orbit.focus(new W.THREE.Vector3(s.x + (cam.x ?? 0), cam.y, .3), { dist: cam.d, az: cam.az, elev: cam.el ?? .34, t: .01 }); } W.orbit.snap(cam ? undefined : hero.g.position); }, { i, cam });
    await p.waitForTimeout(1600); await p.screenshot({ path: `${OUT}/${file}.jpg`, type: 'jpeg', quality: 88 }); };
  // near, a little from the side: target height, distance, side
  const CAM = { laundry_line: { y: 1.1, d: 7.4, az: .3 }, water_tank: { y: 1.15, d: 6.4, az: .4 }, pole_tangle: { y: 2.2, d: 8.6, az: -.35, el: .16 }, generator: { x: .3, y: .8, d: 5, az: .35 }, water_drums: { x: .2, y: .6, d: 4.6, az: .3, el: .5 }, hand_pump: { x: .25, y: .65, d: 4.4, az: .1 },
    fritter_stall: { x: .1, y: 1, d: 5.8, az: .3 }, tyre_swing: { y: 1.15, d: 6, az: .45 }, pot_row: { x: .15, y: .6, d: 4.4, az: .3 }, banyan_shrine: { x: .2, y: 2.9, d: 11.5, az: .3, el: .2 }, mini_pandal: { y: 1.1, d: 8.6, az: .12 },
    stupa: { y: 2.45, d: 12.6, az: .3, el: .2 }, dhamma_hall: { x: .2, y: 1.7, d: 12, az: .28, el: .22 }, rail_halt: { y: 1.2, d: 10.5, az: .3, el: .3 }, timber_house: { y: 1.6, d: 9.8, az: .35, el: .22 }, mango_tree: { y: 2.5, d: 10.5, az: .2, el: .16 }, row_house: { y: 1.3, d: 13.5, az: .25, el: .28 },
    rail_track: { y: .5, d: 9, az: .5, el: .4 }, rail_gate: { x: .2, y: 1, d: 8.4, az: .25 }, goal_post: { y: .9, d: 6.4, az: .35 }, swing_set: { y: 1, d: 6.6, az: .35 }, bench_shade: { y: 1.2, d: 7, az: .35, el: .24 }, cycle_repair: { x: .2, y: .65, d: 5, az: .25 }, tailor_table: { x: .2, y: .6, d: 4.2, az: .3 },
    lottery_table: { x: -.3, y: 1, d: 6.4, az: .2 }, flower_stall: { x: .2, y: .65, d: 4.6, az: .2 }, ice_cart: { x: .2, y: 1, d: 5.8, az: .3 }, book_rack: { y: .75, d: 4.6, az: .25 }, rice_bins: { x: .2, y: .55, d: 4.8, az: .25 }, drain_slab: { x: .3, y: .45, d: 6.4, az: .3, el: .42 }, mural_wall: { y: .8, d: 6, az: .15 },
    bamboo_barrier: { y: .6, d: 6.4, az: .3 }, fence_bamboo: { y: .65, d: 5.4, az: .3 }, fence_gap: { y: .65, d: 5.4, az: .2 }, swing_bough: { x: -.3, y: 1.7, d: 8, az: .25, el: .24 } };
  for (const [i, n] of spots.entries()) if (!ONLY || ONLY.includes(n)) await shot(`in-game-${String(i + 1).padStart(2, '0')}-${n}`, i, CAM[n]);
  if (!ONLY) for (const n of ['pole_tangle', 'fritter_stall', 'banyan_shrine', 'mini_pandal', 'stupa', 'dhamma_hall', 'rail_halt', 'timber_house', 'row_house', 'ice_cart']) await shot(`in-game-play-${n}`, spots.indexOf(n)); // from where the player's camera stands
  ok(!p.errs.length, 'no page errors ' + p.errs.join(' | ')); await p.context().close();
  if (!ONLY) { const e = await open(true); ok(await e.evaluate(() => kit.missing.length > 0 && kit.has('pot')) && !e.errs.length, 'without town.glb: the page opens, the day-1 props are there ' + e.errs.join(' | ')); console.log('  warnings then:', e.warns.filter(t => /glb/.test(t))); }
  await b.close(); process.exitCode = fail ? 1 : 0;
})();
