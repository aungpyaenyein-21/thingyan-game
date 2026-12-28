// yangon/m1.js — M1, Auntie Sein's shopping (scene 1-4 · docs/plans/T23b-m1.md · DAY1.md §၅, correction 9). The rope bucket from her
// 3rd-floor balcony brings the money down; she shouts the list and the street eats half of it; at the vegetable cart you pick one of
// two look-alikes three times (the menu's title is the shouted scrap, so nothing has to be remembered); the basket goes into the
// bucket; a wrong one she sees from up there (row 7) and only the wrong ones are asked again; then you steer the bucket up (pulley.js)
// and the cloth comes down. No losing; nothing is saved mid-mission (a reload starts 1-4 again).
// createM1(deps) → { mission(ctx) (acts.js), cues (story.js), stage(k), spot (the bucket's press point, on the ground), shots (talk.js), debug }
import { pulley } from './pulley.js?v=3';
import { hang, model } from '../props.js?v=1'; // the Blender props (docs/PROPS.md)

const VEG = [ // choices in this order; right = the index of the right one
  { title: 'ချဉ်… 🚗ပီ ပီ! …ရွက်', items: ['🥬 ကန်စွန်းရွက်', '🌿 ချဉ်ပေါင်ရွက်'], right: 1 },
  { title: 'ခရမ်း… 🚗ပီ ပီ! …သီး', items: ['🍅 ခရမ်းချဉ်သီး', '🍆 ခရမ်းသီး'], right: 0 },
  { title: '🛺ကလင် ကလင်! …ဥ', items: ['🦆 ဘဲဥ', '🐔 ကြက်ဥ'], right: 1 },
];
const MARKS = { // (x, z) of the five
  bucket: { hero: [.7, -4.1], ngazwe: [-.5, -3.9], maythu: [1.75, -3.9], chocho: [.1, -3.2], phoekyaw: [1.6, -3.0] },
  cart: { hero: [-1.6, -2.1], ngazwe: [-.6, -1.5], maythu: [-.1, -2.0], chocho: [-2.4, -2.2], phoekyaw: [-3.4, -2.6] },
};
const GOAL = { money: 'ပုံးထဲက ပိုက်ဆံ ယူ', cart: 'ဟင်းသီးဟင်းရွက်သည် ဆီ သွား', back: 'ဟင်းရွက် ပုံးထဲ ထည့်', swap: 'လဲပေးရမယ် — ဟင်းသီးဟင်းရွက်သည်' };
const WRONG = ['wrong', 'wrong:fruit', 'wrong:egg'];
const MY = n => String(n).replace(/\d/g, d => '၀၁၂၃၄၅၆၇၈၉'[d]);

// deps: W, hud, day, crew, sound, PEOPLE, AB (her balcony, set.js bal()), cart (the cart's centre), put, face, wait, jet, holdable, take, letGo
export function createM1({ W, hud, day, crew, sound, PEOPLE, AB, cart, put, face, wait, jet, holdable, take, letGo }) {
  const { THREE, scene, mesh, box, cyl, stripeTex } = W, V = (x, z, y = 0) => new THREE.Vector3(x, y, z);
  const { hero, auntsein: auntie, vendor, ngazwe } = PEOPLE;
  const shots = { balcony: { target: V(.6, -5.0, 1.7), dist: 7.2, az: .1, elev: .05 }, cart: { target: V(-1.6, -1.5, .8), dist: 4.6, az: Math.PI - .55, elev: .32 } };
  // ---------- the rope bucket (the 2026-10-28 one): hangs empty at the balcony, comes down and goes up ----------
  const TOP = AB.at(.55, .2, .6), BOT = .06, WHEEL = TOP.y + 1.0; // (.6 out: clear of the rail) · the wheel on its bracket, under the balcony above
  const BUCKET = V(TOP.x, TOP.z + .33), CART = V(-1.7, -2.0); // press points on the ground (r 1.7): up on the balcony nobody reaches (BUCKET: where T23a's BUCKET_SPOT was, to the cm) · the customers' side of the cart
  const bucket = W.keep(new THREE.Group()); scene.add(bucket);
  const NEW = hang(bucket, 'bucket', 0, 0, 0, { s: 1.65, tint: '#2f6fb0' }), RIM = NEW ? .665 : .42; // where the rope is tied: the top of its handle
  if (!NEW) cyl(.27, .2, .42, '#3f8fd0', 0, 0, 0, 12, { parent: bucket });
  if (!NEW) mesh(new THREE.TorusGeometry(.26, .02, 4, 16, Math.PI), '#2b2730', 0, .42, 0, { parent: bucket });
  const lay = (n, x, y, z, s, ry = 0) => { const m = model(n, { s }); m.position.set(x, y, z); m.rotation.y = ry; bucket.add(m); return m; };
  const load = {
    money: [box(.28, .04, .16, '#6fae7a', 0, .4, 0, { parent: bucket })],
    veg: NEW ? [lay('chinpaung', -.04, .3, .06, 1.1, .5), lay('tomatoes', .08, .28, -.07, .8)] : [mesh(new THREE.IcosahedronGeometry(.15, 0), '#5fa04a', -.06, .46, 0, { parent: bucket }), mesh(new THREE.SphereGeometry(.08, 8, 6), '#e8463a', .1, .46, .05, { parent: bucket }), mesh(new THREE.SphereGeometry(.07, 8, 6), '#fff6ea', .08, .47, -.08, { parent: bucket })],
    cloth: [mesh(new THREE.BoxGeometry(.38, .18, .28), new THREE.MeshLambertMaterial({ map: stripeTex('#f48fb1', '#fff6ea', 6) }), 0, .48, 0, { parent: bucket })],
  };
  const wall = AB.at(.55, 0, -.27).z; box(.05, .05, TOP.z - wall, '#5a4a52', TOP.x, WHEEL + .02, (TOP.z + wall) / 2); // the bracket out of the wall
  mesh(new THREE.TorusGeometry(.08, .02, 6, 12), '#5a4a52', TOP.x, WHEEL, TOP.z).rotation.y = Math.PI / 2;
  const rope = W.keep(mesh(new THREE.CylinderGeometry(.015, .015, 1, 4), '#efe3c8', 0, 0, 0, { cast: false }));
  const BK = { y: TOP.y, to: TOP.y, done: null };
  const fill = what => { for (const k in load) for (const m of load[k]) m.visible = k === what; };
  const send = down => new Promise(r => { BK.done?.(); BK.to = down ? BOT : TOP.y; BK.done = r; });
  W.tick((dt, T) => {
    const d = BK.to - BK.y; BK.y += Math.sign(d) * Math.min(Math.abs(d), dt * 1.3);
    if (Math.abs(BK.y - BK.to) <= .01 && BK.done) { const f = BK.done; BK.done = null; f(); }
    const sw = Math.abs(BK.y - BK.to) > .01 ? Math.sin(T * 5) * .05 : Math.sin(T * 1.3) * .01, len = WHEEL - (BK.y + RIM);
    bucket.position.set(TOP.x + sw, BK.y, TOP.z); bucket.rotation.z = sw * .5;
    rope.position.set(TOP.x + sw * .5, BK.y + RIM + len / 2, TOP.z); rope.scale.y = Math.max(.01, len); rope.rotation.z = -sw * .3 / Math.max(len, .5);
  });
  fill(null);

  // ---------- staging ----------
  const P = id => id === 'hero' ? hero : PEOPLE[id];
  function stage(k) { // the five on their marks, facing the bucket / the cart
    const to = k === 'bucket' ? V(TOP.x, TOP.z) : cart;
    for (const [id, [x, z]] of Object.entries(MARKS[k])) { const c = P(id); if (c === hero) put(c, x, z); else crew.put(c, x, z); c.anim.setLoop('idle'); face(c, to); }
  }
  const roam = g => { W.orbit?.release(); crew.follow(true); hud.cinematic(false); day.goal(g); };
  async function stageAt(k) {
    crew.follow(false); hud.cinematic(true); await hud.fade(true, 250);
    stage(k); const s = shots[k === 'bucket' ? 'balcony' : 'cart']; W.orbit?.focus(s.target, { dist: s.dist, az: s.az, elev: s.elev, t: .01 }); W.snapCam();
    await hud.fade(false, 250);
  }
  let held = false; // the basket in his hands (main.js holdable / take / letGo)
  const basket = on => { if (on === held) return; held = on; if (!on) return letGo();
    take(holdable('basket', 'ဟင်းသီးဟင်းရွက်', b => { if (hang(b, 'basket_bamboo', 0, .42, 0, { s: 1.05 })) return; cyl(.2, .15, .16, '#c99a5b', 0, 0, 0, 12, { parent: b }); mesh(new THREE.IcosahedronGeometry(.11, 0), '#5fa04a', -.06, .2, 0, { parent: b });
      for (const [x, z, c] of [[.07, .05, '#e8463a'], [.09, -.05, '#e8463a'], [-.02, -.08, '#fff6ea'], [.0, .09, '#fff6ea']]) mesh(new THREE.SphereGeometry(.05, 8, 6), c, x, .18, z, { parent: b }); })); };

  // ---------- the cart: one menu per word ----------
  const debug = { right: null, pulley: null, pick: null, bucket: () => ({ y: +BK.y.toFixed(2), top: +TOP.y.toFixed(2), fill: Object.keys(load).find(k => load[k][0].visible) ?? null }) };
  async function choose(pick) { // false: closed half-way (the picks so far stay)
    for (let i = 0; i < VEG.length; i++) {
      if (pick[i]) continue;
      const k = await new Promise(res => { let got = null; debug.right = VEG[i].right;
        hud.menu({ title: VEG[i].title, close: 'ခဏ စဉ်းစားဦးမယ်', items: VEG[i].items.map((label, j) => ({ label, on: () => { got = j; } })), onClose: () => res(got) }); });
      debug.right = null; if (k === null) return false;
      pick[i] = { k, right: k === VEG[i].right };
    }
    return true;
  }
  function haul(easy) { // the pulley over the town (paused underneath); zone.fast steers it · → [eggs, seconds]
    return new Promise(res => { hud.cinematic(true); W.paused = true;
      const h = debug.pulley = pulley({ sound, easy, onDone: (eggs, secs) => { W.paused = false; debug.pulley = null; res([eggs, secs]); } });
      if (window.zone?.fast) h.auto(); });
  }

  // row 4: the horn and the bell sound as the typed text reaches 🚗 / 🛺 (a line tapped through stays quiet; the words say it too)
  let noise = null;
  hud.onLine((n, t) => { noise = t?.includes('🚗') ? { k: 0, at: [...t.matchAll(/🚗|🛺/gu)].map(m => [m.index, m[0] === '🚗' ? 'horn' : 'bike']) } : null; });
  W.tick(() => { if (!noise || !hud.typing()) return; const n = document.getElementById('dtext').firstChild?.textContent.length ?? 0;
    while (noise.k < noise.at.length && n > noise.at[noise.k][0]) sound.fx(noise.at[noise.k++][1]); });

  let down = Promise.resolve();
  const cues = {
    bucketDown: () => { fill('money'); down = send(true); }, // (not awaited: it comes down while row 3 plays)
    clothDown: async () => { await send(true); fill(null); hero.anim.play('pick'); send(false); }, // row 8: the cloth comes down, the bucket goes back up empty
    vendorSplash: async () => { // 💦 she sprinkles her greens over the kids; Nga Zwe scoops with the bowl and splashes her back; she laughs
      jet(V(cart.x + .2, cart.z, 1.0), V(-1.1, -1.9, 1.1), { n: 30, t: .5, spread: .35, own: vendor.g }); await wait(.7);
      face(ngazwe, vendor); ngazwe.anim.play('splash'); await wait(.35);
      jet(V(ngazwe.g.position.x, ngazwe.g.position.z, 1.0), V(vendor.g.position.x, vendor.g.position.z, 1.3), { n: 24, t: .45, own: ngazwe.g }); await wait(.5);
      vendor.anim.play('laugh'); await wait(.8);
    },
  };

  async function mission(ctx) {
    await down; roam(GOAL.money); await ctx.press('ပိုက်ဆံ ယူ', () => BUCKET);
    fill(null); hero.anim.play('pick'); hud.toast('+ ပိုက်ဆံ');
    await ctx.play('mid1');
    const pick = debug.pick = [null, null, null]; let hinted = false, swap = false, swaps = 0; // swaps: wrong ones taken back (T26 A2)
    for (;;) {
      roam(swap ? GOAL.swap : GOAL.cart); await ctx.press(swap ? 'လဲမယ်' : 'ဈေးဝယ်', () => CART);
      await stageAt('cart'); if (!hinted) { hinted = true; await ctx.play('mid2'); hud.cinematic(true); }
      if (!await choose(pick)) continue;
      basket(true); roam(GOAL.back); await ctx.press('ပုံးထဲ ထည့်', () => BUCKET);
      await stageAt('bucket'); basket(false); fill('veg');
      const bad = pick.findIndex(p => !p.right); if (bad < 0) break;
      await ctx.play(WRONG[bad]); hud.cinematic(true); // she names the first; every wrong one is asked again
      pick.forEach((p, i) => { if (!p.right) { pick[i] = null; swaps++; } }); fill(null); basket(true); swap = true;
    }
    const [eggs, secs] = await haul(ctx.easy); BK.y = BK.to = TOP.y; fill('cloth'); W.orbit?.release();
    const mark = eggs === 10 && !swaps ? 3 : eggs >= 7 && swaps <= 1 ? 2 : 1; // T26 A2: 10 eggs, nothing taken back / ≥ 7 and at most one / else
    return { done: eggs === 10 ? 'done:ok' : 'done:broken', mark, why: `ကြက်ဥ ${MY(eggs)}/၁၀` + (swaps ? ` · ဟင်းရွက် လဲ ${MY(swaps)} ခါ` : ''), extra: secs }; // extra: the pulley runs with the world paused
  }
  return { mission, cues, stage, spot: BUCKET, shots, debug };
}
