// yangon/rooms.js — the interiors you can walk into: tea shop, clothes shop (a tailor's), barber off the main street, and home
// on the lane (T5). Each is a cut-away room built far off the island (only two walls, so the camera sees in), switched in with
// world.setRoom(). People and what you do inside live in main.js; this is the set and where things are.
import { PAL } from '../world.js?v=45';
import { has, parts, place } from '../props.js?v=8'; // the Blender props (docs/PROPS.md)
import { icon, TEA_MENU } from './icons.js?v=1';

export function buildRooms(W) {
  const { THREE, scene, M, mesh, box, cyl, textTex, stripeTex, solid, rnd, pick } = W;
  const floorTex = (a, b, n = 8) => { const t = stripeTex(a, b, 2, true); t.repeat.set(n, n * .75); return new THREE.MeshLambertMaterial({ map: t }); };
  // a room: floor, a back wall (−z) and a left wall (−x), skirting; walls cast no shadow so the sun doesn't black out the floor
  function room(cx, cz, w, d, wall, wallLow, floorM, opts = {}) {
    const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, H = 3;
    box(w + .4, .5, d + .4, '#3b3040', cx, -.48, cz, { cast: false });
    mesh(new THREE.BoxGeometry(w, .06, d), floorM, cx, .02, cz, { cast: false });
    box(w, H, .2, wall, cx, .02, z0 - .1, { cast: false }); box(.2, H, d, wall, x0 - .1, .02, cz, { cast: false });
    box(w, 1.0, .22, wallLow, cx, .02, z0 - .09, { cast: false }); box(.22, 1.0, d, wallLow, x0 - .09, .02, cz, { cast: false }); // the lower half painted darker, like every tea shop
    box(.6, .04, .4, '#c8553d', cx, .05, z1 - .3, { cast: false }); // doormat = the way out
    const r = { bounds: { x0, x1, z0, z1 }, ground: () => .05, camBounds: { x0: cx, x1: cx, z0: cz, z1: cz } /* T35: the camera aims at the middle of the floor, from as far as the whole floor needs (camera.js ROOM) */, dist: opts.dist, elev: opts.elev, view: opts.view ?? 9, background: opts.bg ?? '#2e2236',
      door: new THREE.Vector3(cx, 0, z1 - .3), spawn: new THREE.Vector3(cx, 0, z1 - .9) };
    return r;
  }
  const poster = (x, y, z, w, h, tex, ry = 0) => { const m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex }), x, y, z, { cast: false }); m.rotation.y = ry; return m; };
  const R = {};

  // ---------- the big tea shop (လက်ဖက်ရည်ဆိုင်ကြီး): rows of wooden tables and chairs, ceiling fans, a thermos of green tea and a red
  // tissue box on every table, a little bin by the legs, the long counter with the kettle and the snack case, the name banner
  // across the back wall, the picture menu, the TV with football on. Who sits where, and the waiters, are main.js's.
  {
    const cx = 130, cz = 0, W2 = 14, D2 = 10, r = R.tea = room(cx, cz, W2, D2, '#f6efe0', '#7fae9a', floorTex('#b9b2a8', '#aaa298', 12), { view: 14.5 });
    const z0 = cz - D2 / 2, x0 = cx - W2 / 2;
    const BZ = z0 + 1.2, BT = .85; // T35 (issue #104): the counter stands .45 m into the room and is .85 m high (it was 1.05), so the owner behind it is seen from the chest up: .8 m behind it, 1.07 m in front to the first tables
    box(5.0, BT - .05, .7, '#8a5a3a', cx - 3.6, .05, BZ); box(5.1, .06, .8, '#d9cdb8', cx - 3.6, BT, BZ);           // counter
    box(1.6, .5, .5, '#cfe6f2', cx - 5.2, BT + .05, BZ); for (let i = 0; i < 6; i++) mesh(new THREE.SphereGeometry(.09, 8, 6), pick(['#e8b85a', '#fbf4e6', '#d99a4a']), cx - 5.8 + (i % 3) * .4, BT + .2 + (i >> 1 & 1) * .14, BZ - .05); // glass case of snacks
    cyl(.3, .26, .7, '#c9a24a', cx - 2.0, BT + .03, BZ - .05, 14); cyl(.12, .3, .3, '#c9a24a', cx - 2.0, BT + .73, BZ - .05, 14); cyl(.04, .04, .3, '#5a4a52', cx - 1.65, BT + .25, BZ - .05, 6).rotation.z = 1.2; // the big brass kettle
    for (let i = 0; i < 6; i++) cyl(.06, .05, .1, '#fff6ea', cx - 4.3 + i * .3, BT + .03, BZ + .2, 8);                          // cups lined up for the pour
    for (let i = 0; i < 4; i++) { cyl(.07, .07, .26, i % 2 ? '#d9dde3' : '#fbf4e6', cx - 2.9 + i * .2, BT + .05, BZ - .25, 8); cyl(.05, .05, .05, '#e0302f', cx - 2.9 + i * .2, BT + .31, BZ - .25, 8); } // thermoses waiting to go out
    solid(cx - 3.6, BZ, 5.1, .8);
    poster(cx - 3.6, 2.55, z0 + .02, 4.6, .5, textTex('ရွှေလမင်း လက်ဖက်ရည်ဆိုင် · ကြိုဆိုပါ၏', '#fbf4e6', '#5a3a8a', 1024, 112, 60)); // the name banner over the counter
    poster(cx + 2.9, 2.2, z0 + .02, 7.0, 1.1, (() => { // the long blue price board, white writing, like every big tea shop
      const c = document.createElement('canvas'); c.width = 1024; c.height = 160; const q = c.getContext('2d'); q.fillStyle = '#1f5fa8'; q.fillRect(0, 0, 1024, 160);
      q.fillStyle = '#fff'; q.font = '26px "Noto Sans Myanmar",Padauk,sans-serif'; q.textAlign = 'left';
      [['လက်ဖက်ရည်', '၄၀၀'], ['ကော်ဖီ', '၄၀၀'], ['ပလာတာ', '၃၀၀'], ['ပေါက်စီ', '၅၀၀'], ['အီကြာကွေး', '၂၀၀'], ['နံပြား ပဲပြုတ်', '၅၀၀'], ['မုန့်ဟင်းခါး', '၇၀၀'], ['ရှမ်းခေါက်ဆွဲ', '၁၀၀၀'], ['ထမင်းကြော်', '၁၀၀၀'], ['ကြေးအိုး', '၁၅၀၀'], ['ရေနွေးကြမ်း', 'အလကား'], ['သံပုရာရည်', '၅၀၀']]
        .forEach(([n, pr], i) => { const x = 18 + (i % 4) * 252, y = 40 + (i >> 2) * 46; q.fillText(n, x, y); q.textAlign = 'right'; q.fillText(pr, x + 232, y); q.textAlign = 'left'; });
      q.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 1; i < 4; i++) q.fillRect(i * 252 + 6, 12, 2, 136);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })());
    poster(x0 + .03, 2.62, cz + 2.6, 3.6, .4, textTex('4G ဖုန်းကတ် · ငွေဖြည့် ရပြီ', '#2f73c4', '#fff6ea', 512, 64, 34), Math.PI / 2); // a phone-card banner (2016–19: everyone's first 4G)
    for (const [lx, lz] of [[cx - 1.0, cz - .8], [cx + 1.6, cz - .8], [cx + 4.2, cz - .8], [cx - 1.0, cz + 1.6], [cx + 3.0, cz + 1.6]]) { // little yellow paper lamps hung from the ceiling
      cyl(.008, .008, .5, '#5a4a52', lx, 2.55, lz, 3); mesh(new THREE.BoxGeometry(.26, .22, .26), new THREE.MeshBasicMaterial({ color: '#ffd84a' }), lx, 2.45, lz, { cast: false }); }
    poster(cx + 5.6, 1.4, z0 + .02, .7, .9, textTex('၂၀၁၈', '#fff6ea', '#c8553d', 128, 160, 44));
    // the picture menu on the side wall, "FOOD" across its top like the real ones
    const board = document.createElement('canvas'); board.width = 512; board.height = 256; const g = board.getContext('2d');
    g.fillStyle = '#fbf4e6'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#f2c14e'; g.fillRect(0, 0, 512, 44); g.fillStyle = '#c8553d'; g.font = 'bold 32px sans-serif'; g.textAlign = 'center'; g.fillText('FOOD', 256, 34);
    const imgs = [...TEA_MENU.drinks.slice(0, 4), ...TEA_MENU.snacks.slice(0, 4)];
    const tex = new THREE.CanvasTexture(board); tex.colorSpace = THREE.SRGBColorSpace;
    imgs.forEach(([k, n], i) => { const im = new Image(); im.onload = () => { g.drawImage(im, 20 + (i % 4) * 124, 54 + (i >> 2) * 100, 64, 64); g.font = '18px "Noto Sans Myanmar",Padauk,sans-serif'; g.fillStyle = '#5a3550'; g.fillText(n, 52 + (i % 4) * 124 + 40, 136 + (i >> 2) * 100); tex.needsUpdate = true; }; im.src = icon(k); });
    poster(x0 + .03, 1.95, cz - 2.2, 2.8, 1.4, tex, Math.PI / 2);
    box(.06, .9, 1.5, '#26222b', x0 + .03, 1.7, cz + 1.6, { cast: false }); poster(x0 + .07, 2.15, cz + 1.6, 1.3, .75, (() => { // the TV: a match is on
      const c = document.createElement('canvas'); c.width = 160; c.height = 90; const q = c.getContext('2d'); q.fillStyle = '#3f8f4a'; q.fillRect(0, 0, 160, 90); q.strokeStyle = '#fff'; q.lineWidth = 2; q.strokeRect(8, 8, 144, 74); q.beginPath(); q.moveTo(80, 8); q.lineTo(80, 82); q.stroke(); q.beginPath(); q.arc(80, 45, 12, 0, 7); q.stroke();
      for (let i = 0; i < 10; i++) { q.fillStyle = i % 2 ? '#e0574f' : '#4fb3d9'; q.fillRect(20 + (i * 37) % 120, 20 + (i * 23) % 50, 3, 5); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })(), Math.PI / 2);
    // ceiling fans
    r.spin = [];
    for (const [fx, fz] of [[cx - 2.3, cz - 1.6], [cx + 2.9, cz - 1.6], [cx + .3, cz + 1.8]]) {
      cyl(.02, .02, .35, '#8f8794', fx, 2.75, fz, 4);
      const fan = W.keep(new THREE.Group()); fan.position.set(fx, 2.72, fz); scene.add(fan); cyl(.1, .1, .1, '#e9e1d2', 0, -.05, 0, 10, { parent: fan });
      for (let i = 0; i < 3; i++) { const bg = new THREE.BoxGeometry(.6, .02, .12); bg.translate(.38, 0, 0); mesh(bg, '#e9e1d2', 0, -.02, 0, { parent: fan }).rotation.y = i * 2.09; }
      r.spin.push(fan);
    }
    // wooden tables in rows, a chair either side; main.js seats people on them (seat.lift raises a sitter to chair height)
    r.tables = [];
    for (const tz of [cz - 2.0, cz + .4, cz + 2.8]) for (const tx of [cx - 3.6, cx - 1.0, cx + 1.6, cx + 4.2]) {
      box(.9, .05, .65, '#c89a6a', tx, .62, tz); box(.82, .1, .57, '#a8744a', tx, .53, tz); for (const lx of [-.38, .38]) for (const lz of [-.26, .26]) box(.05, .5, .05, '#6b4a32', tx + lx, .05, tz + lz);
      const seats = [-1, 1].map(s => { const x = tx + s * .62; // low wooden stools, no backs
        box(.32, .05, .42, '#d9944a', x, .36, tz); for (const lx of [-.12, .12]) for (const lz of [-.16, .16]) box(.04, .31, .04, '#a8683a', x + lx, .05, tz + lz);
        return { x, z: tz, ry: s < 0 ? Math.PI / 2 : -Math.PI / 2, lift: .12 }; });
      const jug = pick(['#e86aa6', '#4f7fd0', '#d9dde3']); W.swap(() => { cyl(.08, .09, .26, jug, tx + .25, .67, tz - .18, 10); cyl(.05, .07, .06, jug, tx + .25, .93, tz - .18, 10); }, () => { for (const p of parts('tea_set')) if (p.name === 'tintteapot') mesh(p.geo, M(jug, { flatShading: false }), tx + .33, .67, tz - .28); return has('tea_set'); }); // the green tea jug: pink, blue or steel
      box(.16, .09, .11, '#e0302f', tx - .22, .67, tz - .2);                                                                          // red tissue box
      if (rnd() < .6) cyl(.11, .1, .24, pick(['#c9d2dc', '#c9d2dc', '#f48fb1']), tx + .3, .05, tz + .48, 10);                           // the little bin (mostly steel)
      if (rnd() < .2) { box(.3, .26, .16, pick(['#e0574f', '#4f8f5a', '#7a8fd0']), tx - .55, .05, tz + .45); box(.31, .05, .17, '#f2c14e', tx - .55, .15, tz + .45); } // somebody's woven shopping bag
      solid(tx, tz, .9, .65); r.tables.push({ x: tx, z: tz, top: .67, seats });
    }
    r.counter = new THREE.Vector3(cx - 3.6, 0, BZ + .85); r.boss = { x: cx - 3.6, z: z0 + .2 }; r.bar = { z: BZ, top: BT, x0: cx - 6.15, x1: cx - 1.05 }; // (bar: the counter itself, for the palata man's griddle in main.js and the check)
    r.aisle = { xs: [cx - 2.3, cx + .3, cx + 2.9], zs: [BZ + .9, cz - .8, cz + 1.6] }; // walkways between the tables, for the waiters and the paper seller
  }

  // ---------- clothes shop / tailor (အထည်ဆိုင်): longyi bolts stacked on the shelves, shirts on rails, a sewing machine, a tall mirror ----------
  {
    const cx = 152, cz = 0, r = R.clothes = room(cx, cz, 7, 6, '#fbf0dc', '#e0a84f', floorTex('#e6d6c0', '#d6c2a8', 8), { view: 8.6 });
    const z0 = cz - 3, x0 = cx - 3.5;
    for (let row = 0; row < 3; row++) { box(4.4, .06, .5, '#8a5a3a', cx + .8, .7 + row * .7, z0 + .3); for (let i = 0; i < 9; i++) box(.4, .32, .42, pick(['#a8434a', '#4a5aa8', '#3f7a5a', '#7a4a9a', '#e0a84f', '#e9a0b4', '#2e3a59', '#c8553d']), cx - 1.2 + i * .47, .77 + row * .7, z0 + .3); } // longyi + htamein bolts
    solid(cx + .8, z0 + .3, 4.4, .5);
    for (const rz of [cz - .8, cz + .8]) { box(.04, .04, 1.6, '#8f8794', x0 + .5, 1.6, rz); for (let i = 0; i < 6; i++) { box(.06, .7, .42, pick(['#ff7f6b', '#4fb3d9', '#8bd17c', '#fff6ea', '#2e3a59', '#f2c14e', '#7e57c2']), x0 + .5, .88, rz - .65 + i * .26); } } // shirts on rails along the left wall
    box(1.5, .9, .7, '#8a5a3a', cx + 2.2, .05, cz + 1.4); box(.5, .3, .3, '#26222b', cx + 2.0, .95, cz + 1.4); cyl(.04, .04, .2, '#c9a24a', cx + 2.25, 1.0, cz + 1.4, 6); solid(cx + 2.2, cz + 1.4, 1.5, .7); // counter + sewing machine
    for (const mx of [cx - .6, cx + .6]) { cyl(.04, .04, 1, '#8f8794', mx, .05, cz, 6); cyl(.22, .28, .7, pick(['#e0574f', '#4fb3d9', '#f2c14e']), mx, 1.0, cz, 10); mesh(new THREE.SphereGeometry(.16, 10, 8), '#e9e1d2', mx, 1.85, cz); solid(mx, cz, .5, .5); } // two dress forms
    box(.06, 2.2, 1.1, '#d9b06a', x0 + .03, .05, cz + 2.0, { cast: false }); poster(x0 + .08, 1.15, cz + 2.0, .95, 2.0, (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const q = c.getContext('2d'); const gr = q.createLinearGradient(0, 0, 64, 128); gr.addColorStop(0, '#dff0f8'); gr.addColorStop(1, '#a9c8d8'); q.fillStyle = gr; q.fillRect(0, 0, 64, 128); q.fillStyle = 'rgba(255,255,255,.6)'; q.fillRect(10, 8, 6, 110); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })(), Math.PI / 2);
    r.mirror = new THREE.Vector3(x0 + .9, 0, cz + 2.0); r.boss = { x: cx + 2.2, z: cz + .8 };
  }

  // ---------- barber (ဆံပင်ညှပ်ဆိုင်): two red chairs facing the long mirror, a wall of hairstyle posters, the waiting bench ----------
  {
    const cx = 172, cz = 0, r = R.barber = room(cx, cz, 6, 5.4, '#e6f2ee', '#3f6fa8', floorTex('#fff6ea', '#2e2e38', 12), { view: 8 });
    const z0 = cz - 2.7, x0 = cx - 3;
    poster(x0 + .06, 1.55, cz - .4, 3.2, 1.2, (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const q = c.getContext('2d'); const gr = q.createLinearGradient(0, 0, 256, 96); gr.addColorStop(0, '#e6f6fb'); gr.addColorStop(1, '#a9d0e0'); q.fillStyle = gr; q.fillRect(0, 0, 256, 96); q.fillStyle = 'rgba(255,255,255,.55)'; for (const x of [30, 140]) q.fillRect(x, 6, 10, 84); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })(), Math.PI / 2);
    box(.3, .06, 3.2, '#fff6ea', x0 + .15, .95, cz - .4); for (let i = 0; i < 6; i++) cyl(.05, .05, .2, pick(['#e0574f', '#4fb3d9', '#8bd17c', '#f2c14e']), x0 + .15, 1.0, cz - 1.8 + i * .5, 8); // shelf of tonics
    r.chairs = [];
    for (const chz of [cz - 1.2, cz + .6]) {
      const X = x0 + 1.3; cyl(.16, .2, .3, '#9aa3ad', X, .05, chz, 10); box(.6, .14, .6, '#c8553d', X, .35, chz); box(.14, .7, .6, '#c8553d', X + .3, .45, chz); box(.5, .08, .1, '#c8553d', X, .62, chz - .3); box(.5, .08, .1, '#c8553d', X, .62, chz + .3);
      solid(X, chz, .7, .7); r.chairs.push({ x: X - .05, z: chz, ry: -Math.PI / 2, lift: .22 });
    }
    // posters of the styles you can ask for, drawn the way barbershop posters are: a row of heads
    poster(cx + .2, 1.9, z0 + .02, 3.6, 1.1, (() => { const c = document.createElement('canvas'); c.width = 360; c.height = 110; const q = c.getContext('2d'); q.fillStyle = '#fff6ea'; q.fillRect(0, 0, 360, 110);
      const hair = ['#2b1d1a', '#c9407a', '#3b4a9a', '#d98a2b', '#2f8a6a']; for (let i = 0; i < 5; i++) { const x = 36 + i * 72; q.fillStyle = '#efc29c'; q.beginPath(); q.arc(x, 62, 24, 0, 7); q.fill(); q.fillStyle = hair[i];
        if (i === 1) { q.fillRect(x - 5, 18, 10, 30); } else if (i === 2) { for (let k = -2; k <= 2; k++) { q.beginPath(); q.moveTo(x + k * 9 - 6, 48); q.lineTo(x + k * 9, 22); q.lineTo(x + k * 9 + 6, 48); q.fill(); } } else { q.beginPath(); q.arc(x, 56, 26, Math.PI, 0); q.fill(); if (i === 3) q.fillRect(x - 26, 56, 10, 30); } }
      q.fillStyle = '#5a3550'; q.font = '16px "Noto Sans Myanmar",Padauk,sans-serif'; q.textAlign = 'center'; q.fillText('သင်္ကြန် ဆံပင်ပုံစံ', 180, 104); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })());
    box(1.6, .3, .45, '#8a5a3a', cx + 1.6, .25, z0 + .5); box(1.6, .06, .5, '#a8744a', cx + 1.6, .55, z0 + .5); solid(cx + 1.6, z0 + .5, 1.6, .45); // waiting bench
    r.boss = { x: x0 + 2.0, z: cz - .3 };
  }

  // ---------- home (T5 · SCENARIO v6 1-1 / 1-8): the downstairs room of the timber house on the lane — plank walls, a woven
  // sleeping mat with pillows and a blanket, Bwa Bwa's low chair, the wall shelf where the silver bowl lives, the shrine
  // shelf up in the corner, a window onto the lane; the doormat is the way out to the lane ----------
  {
    const cx = 192, cz = 0, r = R.home = room(cx, cz, 6, 5, '#d9b98f', '#a8744a', floorTex('#c9a27a', '#bb9268', 6), { view: 8, bg: '#2a1f2c' });
    const z0 = cz - 2.5, x0 = cx - 3;
    for (let i = 0; i < 9; i++) box(.03, 2.9, .02, '#b8946a', x0 + .35 + i * .66, .05, z0 + .01, { cast: false }); // plank seams on the back wall
    box(1.3, .9, .06, '#3b2a24', cx + .6, 1.2, z0 + .02, { cast: false }); for (const s of [-1, 1]) box(.6, .86, .04, '#9fc3dc', cx + .6 + s * .32, 1.22, z0 + .05, { cast: false }); // window onto the lane
    // the sleeping mat (ဖျာ) along the left wall: two pillows, a folded blanket — where you wake and where you sleep
    W.swap(() => {
    mesh(new THREE.BoxGeometry(1.5, .03, 2.1), new THREE.MeshLambertMaterial({ map: stripeTex('#e6cf8f', '#cdb06a', 10) }), x0 + 1.0, .06, cz - .4, { cast: false });
    for (const px of [-.35, .35]) box(.42, .1, .28, '#fff6ea', x0 + 1.0 + px, .08, cz - 1.25, { cast: false });
    box(1.2, .08, .5, '#c86a6a', x0 + 1.0, .08, cz + .35, { cast: false });
    }, () => place(W, 'bedding', x0 + 1.0, .05, cz - .4, { cast: false }));
    r.mat = { x: x0 + 1.0, z: cz - .7, ry: Math.PI };
    // Bwa Bwa's low chair (ခုံပု) by the window, a betel box beside it
    const CX = cx + 1.6, CZ = cz - 1.3;
    box(.5, .26, .46, '#7a5038', CX, .05, CZ); box(.5, .4, .06, '#7a5038', CX, .31, CZ - .22); for (const lx of [-.2, .2]) for (const lz of [-.18, .18]) box(.04, .05, .04, '#5a3a28', CX + lx, .02, CZ + lz);
    box(.3, .14, .22, '#a8432f', CX + .55, .05, CZ + .1); box(.32, .03, .24, '#d9a84a', CX + .55, .19, CZ + .1);
    solid(CX, CZ, .55, .5);
    r.chair = { x: CX, z: CZ + .05, ry: 0, lift: .2 };
    // the wall shelf where the bowl sits (r.shelf: the spot on top) and, up in the corner, the shrine shelf (ဘုရားစင်)
    const SX = cx - .9; box(1.2, .05, .32, '#8a5a3a', SX, 1.05, z0 + .18); for (const s of [-1, 1]) box(.04, .2, .3, '#6b4a32', SX + s * .5, .85, z0 + .18);
    box(.22, .3, .18, '#e8d8a8', SX + .4, 1.1, z0 + .16); box(.16, .2, .14, '#c8553d', SX - .42, 1.1, z0 + .16); // a tin of tea leaf, a jar
    r.shelf = new THREE.Vector3(SX, 1.1, z0 + .2);
    W.swap(() => {
    box(.8, .05, .4, '#6b3a2a', x0 + .45, 2.3, z0 + .45, { cast: false }); box(.18, .26, .14, '#d9a84a', x0 + .45, 2.35, z0 + .4); // shrine shelf + a little Buddha
    for (const px of [-.25, .25]) { cyl(.04, .03, .14, '#fff6ea', x0 + .45 + px, 2.35, z0 + .5, 8); mesh(new THREE.SphereGeometry(.06, 8, 6), '#ffc83d', x0 + .45 + px, 2.52, z0 + .5); } // padauk in two vases
    }, () => [-1, 1].map(s => place(W, 'padauk_cluster', x0 + .42 + s * .23, 2.34, z0 + .26, { cast: false, ry: s }))[0] && place(W, 'shrine', x0 + .42, 2.2, z0 + .24, { s: .85, cast: false }));
    r.mom = { x: cx + .2, z: cz + .9, ry: Math.PI * .85 }; // where Mum stands in the morning, between you and the door
  }
  return R;
}
