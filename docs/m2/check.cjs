// docs/m2/check.cjs — T34, mission 2 (1-5): the search for Shwe Wa, the banyan, the fish, the walk home (docs/plans/T34-m2-search.md §9). Frame-stepped: the game's clock is in our hand
// (docs/map/frozen.cjs), the hero is walked by the keys (docs/m2/bot.cjs), 844 × 390. Times are the game's seconds.
//   node docs/m2/check.cjs            PORT (8934) · ONLY=clues,call,bots,wrong,shot,reload,home,marks,rows,easy,pics · ANGLE=metal (else swiftshader)
//   clues   every clue is reached from his door and is inside the picture when stood at; nothing points at her: no goal marker, no cone, no edge arrow, no chip of hers beyond 14 m
//   call    a call at 13 m is answered with her chip and the bell, at 15 m not; another cat at 9 m answers with a chip and no bell
//   bots    three first searches: straight to the banyan calling · every clue in order · doing nothing (led by the hint ladder): each finds her; how far, how long
//   wrong   both wrong leads (the stray's meow, the N-street kids' grey cat on the wall): Cho Cho shakes her head at each wrong cat, and it still ends at the tree
//   shot    the look-up shot: she is in the picture, solid, nothing of the tree before her, the tree solid too · from which sides the tree goes see-through, and why
//   reload  a reload after she is found starts at the banyan with her found
//   home    two ways home: she is never inside a solid and never jumps in the picture · running makes her sit (row 4) · a zone empties the hearts (row 5) · a piece gets her back ·
//           a piece shown before a zone carries her through · out of fish: squat 5 s · the friends hang back
//   marks   the mark is 3, 2, 1 for 0, 1, 2 leavings
//   rows    rows 1-11 of DAY1.md §၆, each once, in a normal run from his door to the tick
//   easy    the easy level: two zones, five pieces, half the hint times, longer prints within the pool
//   pics    the pictures for the creator (docs/m2/*.jpg)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), B = require('./bot.cjs');
const PORT = +(process.env.PORT ?? 8934), ONLY = process.env.ONLY?.split(','), ROOT = path.join(__dirname, '../..'); let fails = 0;
const log = (...a) => console.log(...a), ok = (c, t) => { log((c ? '  ok   ' : '  FAIL ') + t); if (!c) fails++; return c; };
const MMN = s => +s.replace(/[၀-၉]/g, d => '၀၁၂၃၄၅၆၇၈၉'.indexOf(d));
const ROWS = (() => { const L = fs.readFileSync(path.join(ROOT, 'docs/script/DAY1.md'), 'utf8').split('\n'), a = L.findIndex(l => l.startsWith('### ၆။')), z = L.findIndex((l, i) => i > a && l.startsWith('### ')), out = {};
  for (const l of L.slice(a, z)) { const c = l.split('|').slice(1, -1).map(s => s.trim()); if (c.length === 7 && /^[၀-၉]+$/.test(c[0])) out[MMN(c[0])] = c[4].replaceAll('[ဗျ/ရှင်]', 'ဗျ'); } return out; })();

(async () => {
  const b = await chromium.launch({ args: process.env.ANGLE ? ['--use-angle=' + process.env.ANGLE] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), { open } = require('../map/frozen.cjs')(b);
  const start = o => B.start(open, PORT, o), pic = (p, n) => B.shot(p, path.join(__dirname, n + '.jpg')), step = B.step;
  const { st, until, free, walk, press, found, toHome, watch, watched, walkHome, finish, playAll, WAYS, WASH, DOOR } = B;

  const parts = {
    async clues() {
      const p = await start(); await p.evaluate(() => { window.__fx = []; const f = zone.W.onFx; zone.W.onFx = (n, q) => { __fx.push(n); f?.(n, q); }; });
      const L = await p.evaluate(() => { const A = zone.m2.AT, d = [zone.L.UNCLE.x + .95, zone.L.UNCLE.z], leg = (a, b) => __m.way(a, b)?.d ?? null, P = { door: d, ball: [-4.6, 22.2], sw: A.ask.sw.at, tyre: [-40.6, 3.9], stone: [A.traces.stone.way[0][0], A.traces.stone.way[0][1] + .62], banyan: [A.tree[0] + 1.6, A.tree[1] + 2.9], cart: [-1.7, -2.3] };
        return { legs: [['door', 'ball'], ['ball', 'sw'], ['sw', 'tyre'], ['tyre', 'stone'], ['stone', 'banyan'], ['door', 'banyan'], ['banyan', 'cart']].map(([a, b]) => [a + ' → ' + b, leg(P[a], P[b])]), prints: zone.m2.state().prints }; });
      const sum = L.legs.slice(0, 5).reduce((s, l) => s + l[1], 0); log('   her trail on the grid of W.collide: ' + L.legs.slice(0, 5).map(l => `${l[0]} ${l[1]} m`).join(' · ') + ` = ${sum.toFixed(0)} m (design: 141) · the short way ${L.legs[5][1]} m · banyan → the seller ${L.legs[6][1]} m (design: 46)`);
      ok(L.legs.every(l => l[1] !== null) && Math.abs(sum - 141) < 25, `her whole trail can be walked, ${sum.toFixed(0)} m`); ok(L.prints > 40 && L.prints <= 120, `${L.prints} prints lie (budget 120 of a pool of 200)`);
      const list = await p.evaluate(() => [...zone.m2.WIT.map(w => { const fixed = !!w.cfg.at, k = w.kids.reduce((a, b) => Math.hypot(a.g.position.x - w.at().x, a.g.position.z - w.at().z) < Math.hypot(b.g.position.x - w.at().x, b.g.position.z - w.at().z) ? a : b); return { id: w.id, kind: 'ask', at: [w.at().x + (fixed ? 0 : .7), w.at().z + (fixed ? 0 : .7)], see: [k.g.position.toArray()] /* (the one who answers) */ }; }), ...zone.m2.TRACES.map(t => ({ id: t.id, kind: 'trace', at: [t.at.x, t.at.z + (t.id === 't:stone' ? .62 : 0)], see: [t.at.toArray(), t.near.toArray()] })),
        { id: 'cat:stray', kind: 'cat', at: [zone.m2.AT.stray[0] + 1.4, zone.m2.AT.stray[1] - .6], see: [[zone.m2.AT.stray[0], zone.m2.AT.stray[2], zone.m2.AT.stray[1]]] }, { id: 'cat:wall', kind: 'cat', at: [zone.m2.AT.wall[0] + 1.0, zone.m2.AT.wall[1]], see: [[zone.m2.AT.wall[0], 1, zone.m2.AT.wall[1]]] }]);
      let quiet = 0, far = 0;
      for (const c of list) { const way = await p.evaluate(at => __m.way([zone.L.UNCLE.x + .95, zone.L.UNCLE.z], at)?.d ?? null, c.at); await p.evaluate(at => __m.put(...at), c.at); await step(p, 40);
        const r = await p.evaluate(c => ({ seen: c.see.every(q => __m.onScreen({ x: q[0], y: q[1], z: q[2] }, .3)), d: Math.hypot(zone.hero.g.position.x - zone.m2.cat.g.position.x, zone.hero.g.position.z - zone.m2.cat.g.position.z), stood: Math.hypot(zone.hero.g.position.x - c.at[0], zone.hero.g.position.z - c.at[1]) }), c), s = await st(p);
        const does = c.kind === 'ask' ? s.prompt === 'မေးမယ်' : c.kind === 'trace' ? s.read.includes(c.id) : true;
        ok(way !== null && r.stood < 1 && r.seen && does, `${c.id}: ${way} m from his door, in the picture when stood at${c.kind === 'ask' ? ', the button says မေးမယ်' : c.kind === 'trace' ? ', read by walking onto its start' : ''}`);
        if (r.d > 14) { far++; await p.evaluate(() => zone.m2.M.callT = 0); await press(p) ?? await p.evaluate(() => zone.m2.call()); if (c.kind === 'ask') await p.evaluate(() => zone.m2.call()); await step(p, 80); const t = await st(p); if (!t.goals && !t.edge && !t.chips.some(x => x[0] === 'her') && !t.hint) quiet++; else log('   not quiet at ' + c.id, JSON.stringify([t.goals, t.edge, t.chips, t.hint])); await step(p, 200); } }
      ok(quiet === far && far >= 9, `farther than 14 m from her (${far} places, a call at each): no goal marker, no cone, no edge arrow, no chip of hers`);
      const s = await st(p); ok(s.wrong.length === 2, 'Cho Cho shook her head at both wrong cats: ' + s.wrong.join(', ')); await p.context().close();
    },
    async call() {
      const p = await start(); await p.evaluate(() => { window.__fx = []; const f = zone.W.onFx; zone.W.onFx = (n, q) => { __fx.push(n); f?.(n, q); }; });
      const at = async (x, z) => { await p.evaluate(([x, z]) => { __m.put(x, z); zone.m2.M.callT = 0; __fx.length = 0; }, [x, z]); await step(p, 30); const d = await p.evaluate(() => Math.hypot(zone.hero.g.position.x - zone.m2.cat.g.position.x, zone.hero.g.position.z - zone.m2.cat.g.position.z)); const pr = await press(p); await step(p, 75); const s = await st(p), fx = await p.evaluate(() => [...__fx]); await step(p, 160); return { d: +d.toFixed(1), pr, chips: s.chips, bell: fx.includes('icebell') }; };
      let r = await at(-42.5, -11.2); ok(r.pr === 'ရွှေဝါ!' && Math.abs(r.d - 13) < .6 && r.chips.some(c => c[0] === 'her' && c[1] === 0) && r.bell, `a call ${r.d} m from her: her chip (the small one) and her bell`);
      r = await at(-42.5, -9.1); ok(Math.abs(r.d - 15) < .6 && !r.chips.some(c => c[0] === 'her') && !r.bell, `a call ${r.d} m from her: nothing of hers`);
      r = await at(-40.2, -18.6); ok(r.d < 10 && r.d > 5 && r.chips.some(c => c[0] === 'her' && c[1] === 1) && r.bell, `${r.d} m: the middle chip`); r = await at(-40.4, -21.6); ok(r.d < 5 && r.chips.some(c => c[0] === 'her' && c[1] === 2), `${r.d} m: the large chip, at the top, pointing up`); await pic(p, 'call-near');
      r = await at(-4.3, -4.6); const ds = await p.evaluate(() => Math.hypot(zone.hero.g.position.x - zone.m2.AT.stray[0], zone.hero.g.position.z - zone.m2.AT.stray[1])); ok(Math.abs(ds - 9) < .7 && r.chips.length === 1 && r.chips[0][0] === 'other' && !r.bell, `a call ${ds.toFixed(1)} m from the stray, ${r.d} m from her: a chip without a bell, no bell rings`);
      await p.context().close();
    },
    async bots() {
      const res = {};
      { const p = await start(); const d0 = (await st(p)).t; let calls = 0; // straight to the banyan, calling on the way
        const r = await walk(p, () => [zone.m2.AT.tree[0] + 1.6, zone.m2.AT.tree[1] + 3.0], { r: .6, each: () => { if (zone.W.time() - (__m.cT ?? 0) > 7 && !zone.hero.anim.one) { __m.cT = zone.W.time(); zone.m2.call(); } return zone.m2.M.heard ? 'heard' : null; } }); const h = await st(p); await walk(p, () => [zone.m2.AT.tree[0] + 1.6, zone.m2.AT.tree[1] + 3.0], { r: .6 });
        const s = await st(p), pr = await press(p), t = s.t - d0; ok(r.why === 'heard' && pr === 'အပေါ် ကြည့်' && await found(p), `straight: ${s.walked} m, ${t.toFixed(0)} s to the tree (her first answer after ${(h.t - d0).toFixed(0)} s, ${h.walked} m), ${s.calls} calls, no marker on the way (${s.goals}), she is found`); res.straight = [s.walked, t]; await p.context().close(); }
      { const p = await start(), d0 = (await st(p)).t, seen = []; // every clue in order
        for (const id of ['t:door', 'ball', 'sw', 't:sw', 'tyre', 't:stone', 't:roots']) { const to = await p.evaluate(id => { const q = zone.m2.placeOf(id); return [q.x, q.z + (id === 't:stone' ? .62 : 0)]; }, id); await walk(p, to, { r: id.startsWith('t:') ? .6 : 1.2, each: `() => zone.m2.M.read.includes('${id}') || (__m.prompt() === 'မေးမယ်' && zone.m2.WIT.find(w => w.id === '${id}') && Math.hypot(zone.hero.g.position.x - ${to[0]}, zone.hero.g.position.z - ${to[1]}) < 1.5) || null` });
          if (!id.startsWith('t:')) { const pr = await press(p); if (pr !== 'မေးမယ်') log('   no ask at ' + id, pr); await until(p, `() => zone.m2.M.read.includes('${id}')`, 12); } const s = await st(p); if (s.read.includes(id)) seen.push(id); }
        await walk(p, () => [zone.m2.AT.tree[0] + 1.6, zone.m2.AT.tree[1] + 3.0], { r: .6 }); const s = await st(p), pr = await press(p), t = s.t - d0; await pic(p, 'lookup');
        ok(seen.length === 7 && pr === 'အပေါ် ကြည့်' && !s.hint && await found(p), `clues: all seven read in order (${seen.length}), ${s.walked} m, ${t.toFixed(0)} s, the hint's marker never came, she is found`); res.clues = [s.walked, t]; await p.context().close(); }
      { const p = await start(), d0 = (await st(p)).t; let first = null, n = 0; // does nothing: the hint ladder leads it
        for (let k = 0; k < 14; k++) { await until(p, () => zone.goals().length > 0 || zone.m2.M.phase !== 'search', 170); const s = await st(p); if (s.phase !== 'search') break; first ??= s.t - d0; n++;
          const to = await p.evaluate(() => { const g = zone.goals()[0], id = zone.m2.M.mark; return [g.x, g.z + (id === 't:stone' ? .62 : 0), id]; }); await walk(p, to[2] === 'tree' ? [to[0] + 1.6, to[1] + 3.0] /* (under the crown, where the others stand to look up) */ : [to[0], to[1]], { r: to[2] === 'tree' ? .6 : .9, each: `() => zone.m2.M.mark !== '${to[2]}' || null`, secs: 120 }); const pr = await p.evaluate(() => __m.prompt()); if (pr === 'မေးမယ်' || pr === 'အပေါ် ကြည့်') await press(p); if (process.env.TRACE) log('   ', to[2], JSON.stringify((await st(p)).hero), pr, (await st(p)).t.toFixed(0)); if (to[2] === 'tree') { if (pr === 'မေးမယ်') { await step(p, 60 * 7); await press(p); } /* (he stood by grandpa: grandpa first, then up) */ break; } await until(p, `() => zone.m2.M.mark !== '${to[2]}'`, 14); }
        const s = await st(p), t = s.t - d0; ok(first !== null && first <= 151 && await found(p), `idle: the marker stands after ${first?.toFixed(0)} s (≤ 150) and leads from clue to clue (${n} of them): ${s.walked} m, ${t.toFixed(0)} s, she is found`); res.idle = [s.walked, t]; await p.context().close(); }
      log('   a first search: ' + Object.entries(res).map(([k, [m, t]]) => `${k} ${m} m in ${t.toFixed(0)} s`).join(' · '));
    },
    async wrong() {
      const p = await start(); await p.evaluate(() => { window.__sh = []; zone.W.tick(() => { if (zone.people.chocho.anim.one === 'nohead' && __sh[__sh.length - 1] !== zone.m2.M.wrong.length) __sh.push(zone.m2.M.wrong.length); }); });
      const w0 = await walk(p, () => [zone.m2.AT.stray[0] + 1.3, zone.m2.AT.stray[1] - .9], { r: .5 }); await step(p, 120); let s = await st(p); if (!s.wrong.includes('stray')) log('   ', JSON.stringify(w0), JSON.stringify(s.hero), await p.evaluate(() => [zone.people.chocho.g.visible, zone.people.chocho.anim.one, zone.people.chocho.g.position.toArray().map(n => +n.toFixed(1)), zone.crew.following])); ok(s.wrong.includes('stray'), 'the stray on the old car (line 3\'s meow): Cho Cho shakes her head'); await pic(p, 'wrong-stray');
      await walk(p, () => zone.m2.AT.ask.nst.at, { r: 1.2 }); const pr = await press(p); await step(p, 60 * 6 + 20); await pic(p, 'ask-nst'); await until(p, () => zone.m2.M.read.includes('nst'), 8); s = await st(p); ok(pr === 'မေးမယ်' && s.asked.includes('nst'), 'the N-street kids: a grey chip and an arrow west (after their splash)');
      await walk(p, () => [zone.m2.AT.wall[0] + 1.0, zone.m2.AT.wall[1]], { r: .5 }); await step(p, 60); s = await st(p); const sh = await p.evaluate(() => __sh); ok(s.wrong.includes('wall') && sh.length >= 2, `the cat on the west wall: Cho Cho shakes her head (her pose played ${sh.length} times)`); await pic(p, 'wrong-wall');
      await p.evaluate(() => zone.m2.call()); await step(p, 70); s = await st(p); ok(s.chips.some(c => c[0] === 'her'), 'a call there is answered by her too (11 m from the banyan): the wrong lead brought you near');
      await walk(p, () => [zone.m2.AT.tree[0] + 1.6, zone.m2.AT.tree[1] + 3.0], { r: .6 }); const up = await press(p); ok(up === 'အပေါ် ကြည့်' && await found(p), `both wrong leads taken, ${(await st(p)).walked} m: she is found`); await p.context().close();
    },
    async shot() {
      const p = await start(); await p.evaluate(() => __m.put(zone.m2.AT.tree[0] + 2.2, zone.m2.AT.tree[1] + 1.2)); await step(p, 60); const under = await p.evaluate(() => +__m.tree().material.opacity.toFixed(2)); await p.evaluate(() => __m.put(zone.m2.AT.tree[0] + 1.6, zone.m2.AT.tree[1] + 3.0)); await step(p, 40);
      await press(p); await step(p, 230); // the four are calling
      const r = await p.evaluate(() => { const W = zone.W, T = W.THREE, c = zone.m2.cat, cp = c.g.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, .3, 0)) /* (her head: she sits on the bough) */, tree = __m.tree(), ray = new T.Raycaster(W.cam.position.clone(), cp.clone().sub(W.cam.position).normalize()), hit = ray.intersectObject(tree, false)[0];
        const mats = []; c.g.traverse(o => { if (o.isMesh && o.visible && o.material && !o.isSprite) mats.push(o.material); }); return { on: __m.onScreen(cp, 0), solid: mats.every(m => !m.transparent || m.opacity === 1 || m.depthWrite === false && m.opacity < .3 /* (her shadow blob) */), tree: tree.material.opacity, before: hit ? +(hit.distance - W.cam.position.distanceTo(cp)).toFixed(2) : null, cam: W.cam.position.toArray().map(n => +n.toFixed(1)), az: +W.orbit.state.az.toFixed(2), five: ['hero', 'ngazwe', 'maythu', 'phoekyaw', 'chocho'].every(k => !__m.treeBox.containsPoint(zone.people[k].g.position.clone().setY(1))) }; });
      await pic(p, 'lookup-shot'); ok(r.on && r.solid && r.tree === 1 && under < .5 && (r.before === null || r.before > -.05) && r.five, `the look-up shot: she is in the picture at ${r.on}, solid, nothing of the tree before her (${r.before ?? 'no hit'}), the tree solid (${r.tree}; ${under} a moment before, with the hero under its crown), the five outside its box · lens at ${r.cam}`);
      const el = await p.evaluate(() => { const W = zone.W, T = W.THREE, A = zone.m2.AT, tree = __m.tree(), head = zone.m2.cat.g.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, .3, 0)), out = [];
        for (const e of [A.look.elev, 0, .15, .3]) { const eye = new T.Vector3(A.perch[0] + Math.sin(A.look.az) * Math.cos(e) * A.look.dist, A.perch[2] - .25 + Math.sin(e) * A.look.dist, A.perch[1] + Math.cos(A.look.az) * Math.cos(e) * A.look.dist), hit = new T.Raycaster(eye, head.clone().sub(eye).normalize()).intersectObject(tree, false)[0]; out.push(`elev ${e}: lens ${eye.y.toFixed(1)} m high, ${hit && hit.distance < eye.distanceTo(head) - .05 ? 'the tree is ' + (eye.distanceTo(head) - hit.distance).toFixed(1) + ' m before her head' : 'her head is clear'}`); } return out; });
      log('   the same lens at other heights: ' + el.join(' · '));
      // why the tree goes see-through, and from where: world.js fades a tall() thing when the ray from the hero (feet, chest) to the lens crosses its one box. The banyan's box is its whole crown
      const tab = await p.evaluate(() => { const W = zone.W, T = W.THREE, box = __m.treeBox, A = zone.m2.AT.tree, ray = new T.Ray(), hit = new T.Vector3(), eye = new T.Vector3(), out = { box: [box.min.toArray().map(n => +n.toFixed(2)), box.max.toArray().map(n => +n.toFixed(2))], rows: [] };
        for (const [n, dx, dz] of [['under the crown (2.5 m east)', 2.5, 0], ['5 m north', 0, -5], ['5 m east', 5, 0], ['5 m south', 0, 5], ['5 m west', -5, 0]]) { const row = []; for (const [cn, az] of [['S', 0], ['E', Math.PI / 2], ['N', Math.PI], ['W', -Math.PI / 2]]) { const h = new T.Vector3(A[0] + dx, 0, A[1] + dz); let f = false;
          eye.set(h.x + Math.sin(az) * 9, 1 + 6.2, h.z + Math.cos(az) * 9); for (const y of [.25, 1.1]) { ray.origin.set(h.x, y, h.z); ray.direction.copy(eye).sub(ray.origin); const d = ray.direction.length(); ray.direction.divideScalar(d); if (ray.intersectBox(box, hit) && hit.distanceTo(ray.origin) < d) f = true; } row.push(cn + (f ? ':see-through' : ':solid')); } out.rows.push(n + ' → lens ' + row.join(' ')); } return out; });
      log('   the banyan\'s see-through box ' + JSON.stringify(tab.box)); for (const l of tab.rows) log('   hero ' + l);
      await p.context().close();
    },
    async reload() {
      const p = await start(); await p.evaluate(() => __m.put(zone.m2.AT.tree[0] + 1.6, zone.m2.AT.tree[1] + 3.0)); await step(p, 30); await press(p); ok(await found(p), 'she is found (the checkpoint is saved: ' + JSON.stringify(await p.evaluate(() => zone.S().m2)) + ')');
      await p.reload(); await p.waitForFunction(() => window.zone?.W, null, { timeout: 60000, polling: 200 }); await p.waitForTimeout(1500); await p.evaluate(() => { __f.begin(); }); await p.evaluate(B.PAGE); await p.evaluate(() => __f.blind()); await step(p, 90);
      const s = await st(p), d = await p.evaluate(() => Math.hypot(zone.hero.g.position.x - zone.m2.AT.tree[0], zone.hero.g.position.z - zone.m2.AT.tree[1])), lines = await p.evaluate(() => __m.lines.length);
      ok(s.run === '1-5' && s.phase === 'trip' && s.found && d < 6 && s.goal.startsWith('ငါးခြောက်') && s.goals === 1 && !lines, `a reload after she is found: at the banyan (${d.toFixed(1)} m), her found, the goal 「${s.goal}」 with its marker, no opening rows again`); await pic(p, 'reload');
      await p.evaluate(() => { const S = zone.S(); S.step = '1-6'; localStorage.setItem('thingyan.v6', JSON.stringify(S)); }); await p.reload(); await p.waitForFunction(() => window.zone?.W, null, { timeout: 60000, polling: 200 }); await p.waitForTimeout(800); ok(await p.evaluate(() => zone.S().m2 === undefined), 'the checkpoint is gone once the step is another'); await p.context().close();
    },
    async home() {
      for (const [name, way] of Object.entries(WAYS)) { const p = await start({ skip: true }); await toHome(p); await watch(p); const s0 = await st(p);
        const ev = await walkHome(p, way), w = await watched(p), s = await st(p);
        ok(s.prompt === 'ဦးဘတင်' && w.solid === 0 && w.jump < .12, `home by the ${name} way: ${s.walked} m in ${(s.t - s0.t).toFixed(0)} s, ${w.n} frames: she is never inside a solid (${w.solid}), her largest step in the picture ${w.jump} m${w.jump >= .12 ? ' at ' + w.at : ''}`);
        ok(w.rings.length >= 3 && w.zones.length <= 3 && w.back && w.back[1] >= 3 && w.back[1] <= 4.6, `   three zones on the way (rings seen: ${w.rings.join(', ')}; she was in ${w.zones.join(', ') || 'none'}), hearts down to ${w.minHearts}, ${s.left} leaving(s): ${ev.join(' · ') || 'none'} · the nearest friend ${w.back?.[1]} m behind her (a tenth of the time under ${w.back?.[0]})`);
        if (name === 'north') ok(w.rings.includes('bike'), '   the bicycle came along'); await p.context().close(); }
      { const p = await start({ skip: true }); await toHome(p); // running: she sits; row 4 once; up again when you are back
        let r = await walk(p, [-42.2, -13], { run: true, each: () => zone.m2.H.sat || null }); const c0 = await st(p); await free(p); r = await walk(p, [-42.2, -13], { run: true }); const c1 = await st(p), far = Math.hypot(c1.hero[0] - c1.cat[0], c1.hero[1] - c1.cat[2]);
        ok(c0.sat && c1.sat && far > 5, `run: she sits down after ${c0.walked.toFixed(1)} m of running; run on and she stays behind (${far.toFixed(1)} m)`);
        await walk(p, () => [zone.m2.cat.g.position.x, zone.m2.cat.g.position.z - 1.5], { r: .6 }); await step(p, 20); const c2 = await st(p); await walk(p, [-42.2, -13]); const c3 = await st(p), n4 = await p.evaluate(t => __m.lines.filter(l => l[1] === t).length, ROWS[4]);
        ok(!c2.sat && Math.hypot(c3.hero[0] - c3.cat[0], c3.hero[1] - c3.cat[2]) < 2.2 && n4 === 1, `   back by her she gets up and heels again; row 4 was said once (${n4})`);
        // a zone empties the hearts; a piece gets her back; before the next zone a piece carries her through
        await pic(p, 'home-hearts'); const ev = await walkHome(p, WASH.slice(1), { stay: ['washing'], before: ['dog'] }), s = await st(p), n5 = await p.evaluate(t => __m.lines.filter(l => l[1] === t).length, ROWS[5]);
        ok(ev.includes('in:washing') && ev.includes('taken:washing') && ev.includes('press ငါးခြောက် ပြ') && n5 === 1 && s.left === 1, `stood in the washing's zone: the hearts empty, she goes there, row 5 once (${n5}); ငါးခြောက် ပြ by her wins her back`);
        ok(ev.includes('ring:dog') && !ev.includes('taken:dog') && s.pieces === 1 && s.prompt === 'ဦးဘတင်', `a piece shown as the dog's ring comes up carries her through it (${ev.join(' · ')}); ${s.pieces} piece left, at his door`); await p.context().close(); }
      { const p = await start({ skip: true }); await toHome(p); await p.evaluate(() => { zone.m2.H.pieces = 0; }); const ev = await walkHome(p, WAYS.west.slice(0, 3), { stay: ['wallcat'], on: 'squat' }), s = await st(p), sq = ev.find(e => e.startsWith('squat'));
        ok(ev.includes('taken:wallcat') && sq && Math.abs(parseFloat(sq.slice(6)) - 5) < 1 && !s.taken, `out of fish: no ငါးခြောက် ပြ; squatting by her she comes after ${sq?.slice(6)}`); await pic(p, 'home-ring'); await p.context().close(); }
    },
    async marks() {
      for (const [n, stay] of [[0, []], [1, ['washing']], [2, ['wallcat', 'washing']]]) { const p = await start({ skip: true }); await toHome(p); const ev = await walkHome(p, WASH, { stay, before: ['dog', ...['wallcat', 'washing'].filter(z => !stay.includes(z))].slice(0, 3 - stay.length) }), s = await st(p); await finish(p);
        const last = await p.evaluate(() => zone.acts.last); ok(s.left === n && last?.mark === 3 - n, `she left ${n} time(s) (${ev.filter(e => e.startsWith('taken')).join(', ') || 'never'}): mark ${last?.mark} 「${last?.why}」`); await p.context().close(); }
    },
    async rows() {
      const p = await start(); await p.evaluate(() => { window.__cue = []; new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) if (n.classList?.contains('cuebub')) __cue.push(n.textContent); }).observe(document.body, { childList: true }); });
      await walk(p, () => [zone.m2.AT.tree[0] + 1.6, zone.m2.AT.tree[1] + 3.0], { r: .6, run: true }); await press(p); await found(p);
      await walk(p, [-1.7, -2.3], { r: .9, run: true }); let pr = [await press(p)]; await until(p, () => (__m.tick(), zone.m2.M.phase === 'back' && !zone.hud.busy() && !zone.story.playing), 30);
      await walk(p, () => zone.m2.AT.put, { r: .9, run: true }); pr.push(await press(p)); await until(p, () => zone.m2.M.phase === 'home' && !zone.hud.busy(), 60);
      await walk(p, [-42.2, -18], { run: true, each: () => zone.m2.H.sat || null }); await free(p); await walk(p, () => [zone.m2.cat.g.position.x, zone.m2.cat.g.position.z + 1.4], { r: .6 }); await step(p, 20); // he ran once: row 4
      const ev = await walkHome(p, WASH, { stay: ['washing'], before: ['dog'] }); pr.push(await finish(p)); const s = await st(p), L = await p.evaluate(() => __m.lines.map(l => l[1])), cue = await p.evaluate(() => __cue);
      const all = [...L.slice(0, 3), ...L.slice(3), ...cue], want = Object.entries(ROWS); let good = 0; for (const [n, t] of want) { const k = all.filter(x => x === t).length; if (k === 1) good++; else log(`   row ${n} played ${k} times`); }
      ok(want.length === 11 && good === 11 && L.length === 10 && cue.length === 1, `a normal run from his door to the tick: rows 1-11 of DAY1.md §၆ word for word, each once (${good}/11; ${L.length} in the box, row 8 the bubble): order ${[...L, ...cue].map(t => want.find(w => w[1] === t)?.[0] ?? '?').join(' ')}`);
      ok(pr.join() === 'ငါးခြောက် တောင်း,ငါးခြောက် ချ,ဦးဘတင်' && s.step === '1-6', `the presses ${pr.join(' · ')}; the day goes on (${s.step}), mark ${(await p.evaluate(() => zone.acts.last))?.mark}`); await p.context().close();
    },
    async easy() {
      const p = await start({ mode: 'easy', skip: true }), s0 = await st(p); ok(s0.prints > 84 && s0.prints <= 200, `easy: the prints are longer (${s0.prints}, the pool is 200)`); await toHome(p); const s = await st(p); ok(s.pieces === 5 && await p.evaluate(() => zone.m2.H.cap) === 2, `easy: ${s.pieces} pieces, two zones count`);
      const ev = await walkHome(p, WAYS.west), w = await st(p); ok(w.metIn.length === 2 && w.prompt === 'ဦးဘတင်', `easy, home by the west way: ${w.metIn.length} zones met (${w.metIn.join(', ')}), then none (${ev.join(' · ') || 'nothing took her'})`); await p.context().close();
      const q = await start({ mode: 'easy' }); await until(q, () => zone.goals().length > 0, 80); const t = await st(q); ok(t.hint && t.hintT < 76, `easy: the hint's marker after ${t.hintT} s (75)`); await q.context().close();
    },
    async pics() { // for the creator: his door, each clue with its bubble, the opened map with its stamps (the look-up shot, the hearts and a ring come from the parts above)
      const p = await start(); await step(p, 150); await pic(p, 'door');
      for (const [id, f] of [['ball', 150], ['sw', 400], ['tyre', 150], ['swings', 330], ['east', 230], ['grandpa', 120]]) { await p.evaluate(id => { const a = zone.m2.WIT.find(w => w.id === id).at(); __m.put(a.x + .8, a.z + .9); }, id); await step(p, 40); await press(p); await step(p, f); await pic(p, 'ask-' + id); await step(p, 420); }
      for (const [id, x, z] of [['door', -3.9, -.9], ['sw', -22.6, 25.4], ['stone', -33.1, -2.4], ['roots', -35.4, -27.6]]) { await p.evaluate(([x, z]) => __m.put(x, z), [x, z]); await step(p, 50); await pic(p, 'trace-' + id); }
      await p.evaluate(() => { __m.put(-30, 6.3); document.getElementById('where').classList.add('big'); }); await step(p, 30); await pic(p, 'map'); await p.context().close();
    },
  };
  for (const [k, f] of Object.entries(parts)) { if (ONLY && !ONLY.includes(k)) continue; log(k); const t0 = Date.now(); try { await f(); } catch (e) { ok(false, k + ' threw: ' + e.message.split('\n')[0].slice(0, 300)); } log(`   (${((Date.now() - t0) / 1000).toFixed(0)} s)`); }
  await b.close(); log(fails ? `${fails} FAILED` : 'all ok'); process.exit(fails ? 1 : 0);
})();
