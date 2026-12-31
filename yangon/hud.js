// yangon/hud.js — the DOM side of the ward: dialogue box, toasts, pick-one menus (barber, clothes, the night choice),
// the timing mini-game, May Thu's paper (T23a: the world stands still while it is open), the minimap flash, fades, the area banner and the minimap. Everything that blocks walking goes through sync().
const $ = id => document.getElementById(id);

export function createHud(W) {
  let talking = null, menuOpen = null, mini = null, scene = false, paperOpen = false, flashes = [], loose = false;
  const lo = () => loose && !menuOpen && !mini && !paperOpen; // T26 B2, a loose scene (1-1, the friends' coming in 1-2, the first lines of 1-3): lines are up and you can still walk about and splash
  const sync = () => { const held = !lo() && !!(talking || menuOpen || mini || scene), c = document.body.classList; W.frozen = held || paperOpen; W.looseTalk = lo() && !!talking; c.toggle('busy', held); c.toggle('cine', scene && !lo()); c.toggle('loose', lo() && !!(talking || scene)); c.toggle('paper', paperOpen); }; // busy: phones tuck the HUD away

  // phones: tap the little map to open it big (with your bag); ⚙ holds sound / graphics / install / credits
  const stop = e => e.stopPropagation();
  $('where').addEventListener('pointerdown', e => { stop(e); $('where').classList.toggle('big'); });
  $('opt')?.addEventListener('pointerdown', e => { stop(e); document.body.classList.toggle('opts'); });
  $('opts')?.addEventListener('pointerdown', stop);
  addEventListener('pointerdown', () => { document.body.classList.remove('opts'); $('where').classList.remove('big'); }); // a tap anywhere else closes them
  if ($('jump')) $('jump').innerHTML = '<b>⏫</b>ခုန်';

  // ---------- dialogue ----------
  // lines: [who, text, opts?] — opts reach onLine() listeners (and the box shutting calls them with (null, null, { closed: true })) (T10: the talk director; story.js passes { face, act, cue, voice, shot,
  // react, to, who: cast id }). The text types itself in (TYPE clusters/s — a stacked Burmese syllable is one); a tap first finishes
  // the line, the next tap moves on. A line waits for the player (T16); story.js's hold() timer only runs with ?autotalk / zone.fast.
  const waiting = [], lineFns = []; // a conversation that starts while another is open waits its turn instead of cutting in
  let typing = null; const TYPE = 28;
  function talk(lines, done) { if (talking) { waiting.push([lines, done]); return; } talking = { lines, i: -1, done }; sync(); next(); }
  function next() {
    const t = talking; t.i++; typing = null;
    if (t.i >= t.lines.length) { $('dlg').hidden = true; talking = null; sync(); for (const f of lineFns) f(null, null, { closed: true }); t.done?.(); if (!talking && waiting.length) talk(...waiting.shift()); return; }
    const [who, text, opts = {}] = t.lines[t.i];
    $('dname').textContent = who || ''; $('dlg').classList.toggle('say', !who); $('dlg').hidden = false;
    typeIn(text ?? '');
    for (const f of lineFns) f(who, text, opts);
  }
  // the box keeps the whole line's size from the start (the rest sits there invisible), so it never grows while it types
  const shown = document.createElement('span'), rest = document.createElement('span'); rest.style.opacity = '0';
  function typeIn(text) {
    const ends = clusters(text); $('dtext').replaceChildren(shown, rest);
    if (ends.length < 2) { shown.textContent = text; rest.textContent = ''; return; }
    typing = { text, ends, k: 0, acc: 0 }; shown.textContent = ''; rest.textContent = text;
  }
  function finish() { if (!typing) return false; shown.textContent = typing.text; rest.textContent = ''; typing = null; return true; } // a tap mid-line: the whole line at once
  W.tick(dt => {
    $('dlg').classList.toggle('ready', !!talking && !typing); // T16: the 「▸ ဆက်」 hint pulses once the line is fully typed — the line waits for the player
    if (!typing) return;
    const ty = typing; ty.acc += dt * TYPE; const k = Math.min(ty.ends.length, Math.floor(ty.acc));
    if (k !== ty.k) { ty.k = k; const at = ty.ends[k - 1] ?? 0; shown.textContent = ty.text.slice(0, at); rest.textContent = ty.text.slice(at); }
    if (k >= ty.ends.length) typing = null;
  });
  const say = lines => new Promise(r => talk(lines, r));
  const tap = () => { if (talking && !finish()) next(); };
  W.onTap = () => { if (W.looseTalk) tap(); }; // a short tap on the picture moves a loose line on, like anywhere else (a drag walks / turns the view)
  $('dlg').addEventListener('pointerdown', e => { e.stopPropagation(); tap(); });

  // ---------- toast + area banner ----------
  let toastT = 0, areaT = 0;
  const clear = () => { toastT = areaT = 0; $('toast').hidden = true; $('area').classList.remove('on'); }; // T26 B3: nothing of the old place is left on the screen of the new one
  const toast = t => { $('toast').textContent = t; $('toast').hidden = false; toastT = 2.6; };
  const area = (t, tries = 0) => { /* T26 B7: a small strip under the goal line for 1.2 s (it was a big banner over the middle) · T23a: not over a time card: wait (real time, ≤ 6 s) until it has gone */
    const card = $('title'); if (card && !card.classList.contains('gone') && tries < 20) { setTimeout(() => area(t, tries + 1), 300); return; }
    const g = $('goal').getBoundingClientRect(), pin = $('pin')?.getBoundingClientRect(), a = $('area'); // right of May Thu's pinned list, when it is there
    a.style.left = (pin?.width ? pin.right + 8 : g.height ? g.left : 14) + 'px'; a.textContent = t; a.classList.add('on'); areaT = 1.2; };
  new ResizeObserver(() => { const g = $('goal').getBoundingClientRect(); document.documentElement.style.setProperty('--goalb', (g.height ? g.bottom : 0) + 'px'); }).observe($('goal')); // T26 B7: the list's pin hangs under the goal line, however many lines that has

  // ---------- menus: one list of choices; an item's on() returning true keeps the menu open (live previews) ----------
  const later = []; // pictures still to draw, one per frame so nothing stalls
  W.tick(() => { const f = later.shift(); if (f) f(); });
  function menu({ title, items, close = 'ပိတ်မယ်', onClose, side = false }) {
    later.length = 0; // side: dock to the right so you can see yourself (wardrobe)
    menuOpen = { onClose, forced: close === null, at: performance.now() }; sync(); $('menu').classList.toggle('side', side); $('menu').classList.toggle('low', !side && items.length <= 3 && !items.some(i => i.img || i.swatch || i.head)); /* T26 B7: a story's question sits in the lower third: the faces stay in the picture */
    $('mtitle').textContent = title;
    const list = $('mlist'); list.innerHTML = '';
    for (const it of items) {
      if (it.head) { const h = document.createElement('div'); h.className = 'mhead'; h.textContent = it.head; list.appendChild(h); continue; }
      const b = document.createElement('button'); b.type = 'button'; b.disabled = !!it.disabled; if (it.cls) b.className = it.cls;
      if (it.swatch) { const s = document.createElement('i'); s.style.background = it.swatch; b.appendChild(s); }
      if (it.img) { // a picture; a function means "draw it when there's a moment" — the menu opens at once and fills in
        const im = document.createElement('img'); im.alt = ''; b.appendChild(im); b.classList.add('pic');
        if (typeof it.img === 'function') { im.classList.add('wait'); later.push(() => { if (im.isConnected) { im.src = it.img(); im.classList.remove('wait'); } }); } else im.src = it.img;
      }
      b.append(it.label); if (it.note) { const em = document.createElement('em'); em.textContent = it.note; b.appendChild(em); }
      b.addEventListener('click', e => { e.stopPropagation(); if (it.on?.(b)) { if (b.isConnected) { list.querySelectorAll('button.on').forEach(x => x.classList.remove('on')); b.classList.add('on'); } } else closeMenu(); }); // isConnected: a pick that re-opened the menu has marked its own choice
      list.appendChild(b);
    }
    $('mclose').textContent = close ?? ''; $('mclose').hidden = close === null; $('menu').hidden = false; // close: null = you have to pick one (the night question)
    (list.querySelector('button.on:not(:disabled)') ?? list.querySelector('button:not(:disabled)'))?.focus({ preventScroll: true }); // keyboard starts on your current choice
  }
  function closeMenu(byUser) { if (!menuOpen || byUser && menuOpen.forced) return; const f = menuOpen.onClose; menuOpen = null; $('menu').hidden = true; sync(); f?.(); }
  $('mclose').addEventListener('click', e => { e.stopPropagation(); closeMenu(true); });

  // ---------- timing mini-game: tap when the cursor is in the gold band; the band narrows each hit ----------
  function timing({ title, need = 3, band = .26, speed = 1.6, tighten = .75, faster = 1.25, widen = 1, within = 0, resets = 2, hold = 0, onHit, onMiss, onReset, onDone }) { // T23c: tighten / faster: what a hit does to the band and the speed · widen: what a miss does to the band · T26 A3 within: `need` hits inside this many presses, or the count, band and speed start again (onReset; at most `resets` times, then the count just goes on: never stuck) · hold: a miss stops the cursor this long (the branch sways: rushing costs time)
    mini = { need, hits: 0, band, speed, tighten, faster, widen, within, resets, hold, held: 0, tries: 0, band0: band, speed0: speed, T: 0, onHit, onMiss, onReset, onDone }; sync();
    $('mtitle2').textContent = title; $('mini').hidden = false; drawMini();
  }
  function drawMini() { $('mcount').textContent = `${mm(mini.hits)}/${mm(mini.need)}`; $('mband').style.width = `${mini.band * 100}%`; $('mband').style.left = `${(1 - mini.band) / 2 * 100}%`; }
  const cur = () => (Math.sin(mini.T * mini.speed - Math.PI / 2) + 1) / 2; // T23c: the cursor starts at the left edge, so the press that opened the game can't score
  function snap() {
    if (mini.T < .3 || mini.held > 0) return; // T23c: that press (or a double tap) is not a try · T26: nor one while the branch sways
    const x = cur();
    mini.tries++;
    if (Math.abs(x - .5) < mini.band / 2) { mini.hits++; mini.band *= mini.tighten; mini.speed *= mini.faster; mini.onHit?.(); } else { mini.band = Math.min(.8, mini.band * mini.widen); mini.held = mini.hold; mini.onMiss?.(); }
    if (mini.within && mini.resets > 0 && mini.hits < mini.need && mini.tries >= mini.within) { Object.assign(mini, { hits: 0, tries: 0, band: mini.band0, speed: mini.speed0, resets: mini.resets - 1 }); mini.onReset?.(); }
    drawMini();
    if (mini.hits >= mini.need) { const f = mini.onDone; mini = null; $('mini').hidden = true; sync(); f?.(); }
  }
  $('mini').addEventListener('pointerdown', e => { e.stopPropagation(); if (mini) snap(); });

  // ---------- fades + cutscenes ----------
  const fade = (on, ms = 800) => new Promise(r => { const f = $('fade'); f.style.transition = `opacity ${ms}ms`; f.style.opacity = on ? 1 : 0; setTimeout(r, ms); });
  const cinematic = on => { scene = on; sync(); };

  // May Thu's paper (list.js): open = the world stands still; E / a tap on the sheet's ✕ calls the close it registered
  let paperClose = null;
  function paper(on, close = null) { paperOpen = !!on; paperClose = on ? close : null; sync(); }
  // a place on the minimap, pulsing for a moment (a tap on an item of the list); on phones the map opens big meanwhile
  function flash(p, secs = 2.5) { if (!p) return; flashes.push({ x: p.x, z: p.z, t: secs }); if (matchMedia('(pointer:coarse)').matches) { $('where').classList.add('big'); setTimeout(() => $('where').classList.remove('big'), secs * 1000); } }

  // E / the round button: whatever is open gets it first
  function action() {
    if (talking) { tap(); return true; }
    if (mini) { snap(); return true; }
    if (paperOpen) { paperClose?.(); return true; } // T23a: E closes May Thu's paper
    if (menuOpen) return true; // menus take clicks / taps
    if (scene) return !lo();
    return false;
  }
  addEventListener('keydown', e => { // T23b: a menu by keyboard — arrows move the focus, Enter presses it (not the Enter that opened the menu: 250 ms)
    if (!menuOpen) return; if (e.code === 'Escape') return closeMenu(true);
    const bs = [...document.querySelectorAll('#menu button:not(:disabled):not([hidden])')], i = bs.indexOf(document.activeElement);
    if (e.code === 'Enter' && !e.repeat && performance.now() - menuOpen.at > 250) bs[Math.max(0, i)]?.click();
    else if (/^Arrow/.test(e.code)) { e.preventDefault(); bs[(i + (/Up|Left/.test(e.code) ? -1 : 1) + bs.length) % bs.length]?.focus({ preventScroll: true }); }
  });

  // ---------- minimap: the ward in plain colours. Small: 30 m round you, a goal farther off held at its edge; opened: the whole ward with its names (T27 D5) ----------
  let ground = null, B = null, names = [], bigBase = null, mapT = 0; const ROUND = 30, SMALL = [$('map').width, $('map').height], BIGW = 468;
  function initMap(rects, bounds, places = []) { ground = rects; B = bounds; names = places; } // rects: { x0, x1, z0, z1, c }, the later over the earlier · places: [{ label, x, z }], written on the opened map (T26 B6)
  function paint(g, w, h, k, ox, oz) { g.fillStyle = '#d3a877'; g.fillRect(0, 0, w, h); for (const r of [{ ...B, c: '#9cc58a' }, ...ground]) { const x = Math.round((r.x0 - ox) * k), z = Math.round((r.z0 - oz) * k); g.fillStyle = r.c; g.fillRect(x, z, Math.max(1, Math.round((r.x1 - ox) * k) - x), Math.max(1, Math.round((r.z1 - oz) * k) - z)); } }
  function openMap() { // painted once, the names on it: main.js puts each beside its place, clear of where you and the goal's dot stand; here they are pushed apart until no two touch
    if (bigBase) return bigBase; const k = BIGW / (B.x1 - B.x0), c = bigBase = document.createElement('canvas'); c.width = BIGW; c.height = Math.round((B.z1 - B.z0) * k); const g = c.getContext('2d'); paint(g, c.width, c.height, k, B.x0, B.z0);
    g.font = '24px "Noto Sans Myanmar",Padauk,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = 'rgba(255,246,232,.95)'; g.fillStyle = '#5a3550';
    const L = names.map(n => { const m = g.measureText(n.label); return { label: n.label, x: (n.x - B.x0) * k, y: (n.z - B.z0) * k, w: m.width / 2 + 6, up: m.actualBoundingBoxAscent + 5, dn: m.actualBoundingBoxDescent + 5 }; });
    for (let i = 0; i < 40; i++) for (const a of L) { a.x = Math.max(a.w, Math.min(c.width - a.w, a.x)); a.y = Math.max(a.up, Math.min(c.height - a.dn, a.y)); for (const b of L) { if (a === b || a.y > b.y || Math.abs(a.x - b.x) >= a.w + b.w) continue; const over = a.y + a.dn - (b.y - b.up); if (over > 0) { a.y -= over / 2 + .5; b.y += over / 2 + .5; } } }
    c.labels = L; for (const n of L) { g.strokeText(n.label, n.x, n.y); g.fillText(n.label, n.x, n.y); } return c;
  }
  // T34: what a search has found, stamped on the opened map (m2.js): { x, z, kind: 'cat' | 'paw' | 'no', c: its colour, dir: [dx, dz] an arrow that way, no: crossed out } · { part: a rect of the ward, greyed }
  let stamps = [];
  function drawStamps(g, k, ox, oz, u) {
    for (const s of stamps) if (s.part) { g.fillStyle = 'rgba(96,88,104,.45)'; g.fillRect((s.part.x0 - ox) * k, (s.part.z0 - oz) * k, (s.part.x1 - s.part.x0) * k, (s.part.z1 - s.part.z0) * k); }
    g.lineJoin = g.lineCap = 'round';
    for (const s of stamps) { if (s.part) continue; const x = (s.x - ox) * k, y = (s.z - oz) * k, r = 5.2 * u;
      if (s.dir) { const l = Math.hypot(s.dir[0], s.dir[1]) || 1, dx = s.dir[0] / l, dy = s.dir[1] / l, a = r + 2.5 * u, b = r + 13 * u, hx = x + dx * b, hy = y + dy * b; for (const [w, c] of [[5.4 * u, '#fff6ea'], [2.6 * u, '#5a3550']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x + dx * a, y + dy * a); g.lineTo(hx, hy); g.moveTo(hx - (dx * 5 - dy * 3.6) * u, hy - (dy * 5 + dx * 3.6) * u); g.lineTo(hx, hy); g.lineTo(hx - (dx * 5 + dy * 3.6) * u, hy - (dy * 5 - dx * 3.6) * u); g.stroke(); } }
      g.lineWidth = 1.4 * u; g.strokeStyle = '#5a3550'; g.fillStyle = s.kind === 'no' ? '#fff6ea' : s.c;
      if (s.kind === 'paw') { for (const [px, py, pr] of [[0, 1.6, 3], [-3.2, -1.8, 1.5], [0, -3.4, 1.5], [3.2, -1.8, 1.5]]) { g.beginPath(); g.arc(x + px * u, y + py * u, pr * u, 0, 7); g.fill(); g.stroke(); } }
      else { if (s.kind === 'cat') for (const e of [-1, 1]) { g.beginPath(); g.moveTo(x + e * r * .95, y - r * .2); g.lineTo(x + e * r * .9, y - r * 1.5); g.lineTo(x + e * r * .2, y - r * .85); g.closePath(); g.fill(); g.stroke(); } g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); }
      if (s.no || s.kind === 'no') { g.strokeStyle = '#c8553d'; g.lineWidth = 2.6 * u; g.beginPath(); g.moveTo(x - r * .62, y - r * .62); g.lineTo(x + r * .62, y + r * .62); g.moveTo(x + r * .62, y - r * .62); g.lineTo(x - r * .62, y + r * .62); g.stroke(); } }
  }
  function drawMap(player, goals, T) {
    const c = $('map'), g = c.getContext('2d'), big = $('where').classList.contains('big'), base = big ? openMap() : null, w = big ? base.width : SMALL[0], h = big ? base.height : SMALL[1], k = w / (big ? B.x1 - B.x0 : ROUND * 2), ox = big ? B.x0 : player.x - w / 2 / k, oz = big ? B.z0 : player.z - h / 2 / k, u = big ? 2.4 : 1.5;
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } if (big) { g.drawImage(base, 0, 0); if (stamps.length) drawStamps(g, k, ox, oz, u); } else paint(g, w, h, k, ox, oz);
    const E = 6 * u, pt = p => [Math.max(E, Math.min(w - E, (p.x - ox) * k)), Math.max(E, Math.min(h - E, (p.z - oz) * k))]; // what is farther off than the map stands at its edge
    const [x, y] = [(player.x - ox) * k, (player.z - oz) * k];
    if (W.orbit) { // north stays up; a soft wedge shows which way the camera looks (T2)
      const a = Math.atan2(-Math.cos(W.orbit.az), -Math.sin(W.orbit.az)), r = 22 * u; g.fillStyle = 'rgba(255,246,232,.55)';
      g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a - .55, a + .55); g.closePath(); g.fill();
    }
    for (const p of goals) { if (p.x > B.x1 + 20) continue; /* (inside a room, which stands off the island) */ const [x, y] = pt(p); g.fillStyle = '#f2c14e'; g.strokeStyle = '#5a3550'; g.lineWidth = 1.5 * u; g.beginPath(); g.arc(x, y, (4 + Math.sin(T * 4) * .8) * u, 0, 7); g.fill(); g.stroke(); }
    for (const f of flashes) { const [x, y] = pt(f), q = (T * 2.2) % 1; g.strokeStyle = g.fillStyle = '#c8553d'; g.lineWidth = 2.5 * u; g.beginPath(); g.arc(x, y, (5 + q * 16) * u, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, 5 * u, 0, 7); g.fill(); }
    g.save(); g.translate(x, y); g.rotate(-W.player.g.rotation.y); g.scale(.85 * u, .85 * u); g.fillStyle = '#1fb6c6'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, 8); g.lineTo(6, -6); g.lineTo(0, -3); g.lineTo(-6, -6); g.closePath(); g.stroke(); g.fill(); g.restore(); // you: an arrow the way you face (T26 B6)
  }

  W.tick((dt, T) => {
    for (let i = flashes.length - 1; i >= 0; i--) if ((flashes[i].t -= dt) <= 0) flashes.splice(i, 1);
    if (mini) { if (mini.held > 0) mini.held -= dt; else mini.T += dt; $('mini').classList.toggle('sway', mini.held > 0); $('mcur').style.left = `${cur() * 100}%`; }
    if (toastT > 0 && (toastT -= dt) <= 0) $('toast').hidden = true;
    if (areaT > 0 && (areaT -= dt) <= 0) $('area').classList.remove('on');
  });

  const tool = t => { $('tool').innerHTML = t === 'gun' ? '<i>🔫</i><b>ရေသေနတ်</b><small>R · ပြောင်း</small>' : t === 'balloon' ? '<i>🎈</i><b>ပူဖောင်း</b><small>R · ပြောင်း</small>' : '<i>🪣</i><b>ရေပုံး</b><small>R · ပြောင်း</small>'; $('tool').classList.toggle('gun', t === 'gun' || t === 'balloon'); };
  tool(W.player?.ch.tool ?? 'bucket');
  return { talk, say, next, finish, typing: () => !!typing, onLine: f => lineFns.push(f), toast, area, clear, menu, closeMenu, timing, fade, paper, flash, cinematic, action, initMap, openMap, tool, stamp: s => { stamps.push(s); }, unstamp: () => { stamps = []; }, stamps: () => stamps,
    map: (p, goals, T, dt) => { if ((mapT -= dt) <= 0 && ground) { mapT = .1; drawMap(p, goals, T); } },
    loose: on => { if (on !== undefined) { loose = !!on; sync(); } return loose; },
    talking: () => !!talking, menuOpen: () => !!menuOpen, mini: () => mini, busy: () => !!(talking || menuOpen || mini || scene || paperOpen) };
}
// play(): the "what can I do here" loop both maps share. spots: [{ at() → Vector3, r, label() → text | null, goal() → bool, run() }];
// a spot your goal points at beats a nearer bystander for the E prompt. goals() → positions for the gold arrows + minimap dots.
export function play(W, hud, { spots, goals, areaAt, mapAt }) { // mapAt: where to put your dot when you're in a room
  const { THREE } = W, PP = new THREE.Vector3();
  const markers = Array.from({ length: 12 }, () => { const m = W.keep(W.mesh(new THREE.ConeGeometry(.2, .42, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, .95, .16) }), 0, 0, 0, { cast: false })); m.rotation.x = Math.PI; return m; });
  // T27 D5: no goal's cone in the picture: a gold arrow at the edge of the screen, on the way to the nearest one. It stands clear of the panels and buttons (farther in where one is in the way)
  const edge = document.createElement('div'), HUD = '#goal,#pin,#where,#turn,#splash,#jump,#tool,#opt,#stick,#prompt,#toast,#area.on', ep = new THREE.Vector3(), er = new THREE.Vector3(), ef = new THREE.Vector3(); let boxes = [], boxT = 0, ea = 0, eat = null;
  edge.id = 'edge'; edge.hidden = true; edge.setAttribute('aria-hidden', 'true'); edge.style.cssText = 'position:fixed;left:-20px;top:-20px;width:40px;height:40px;z-index:2;pointer-events:none'; edge.innerHTML = '<svg viewBox="-20 -20 40 40" width="40" height="40"><path d="M16 0L-10-13L-4 0L-10 13Z" fill="#f2c14e" stroke="#5a3550" stroke-width="2.5" stroke-linejoin="round"/></svg>'; document.body.appendChild(edge);
  function pointTo(g, busy, dt, T) {
    const inView = p => { ep.set(p.x, (p.y || 0) + 2.2, p.z).project(W.cam); return ep.z < 1 && Math.abs(ep.x) < .96 && Math.abs(ep.y) < .94; }, h = W.player.g.position;
    if (busy || !W.orbit || !W.orbit.free && !W.orbit.state.drag || !g.length || g.some(inView)) { edge.hidden = true; eat = null; return; }
    const p = g.reduce((a, b) => Math.hypot(b.x - h.x, b.z - h.z) < Math.hypot(a.x - h.x, a.z - h.z) ? b : a), dx = p.x - h.x, dz = p.z - h.z; W.orbit.right(er); W.orbit.forward(ef); const sx = dx * er.x + dz * er.z, sy = -(dx * ef.x + dz * ef.z), l = Math.hypot(sx, sy) || 1, ux = sx / l, uy = sy / l, w = innerWidth, H = innerHeight;
    if ((boxT -= dt) <= 0) { boxT = .3; boxes = [...document.querySelectorAll(HUD)].map(e => e.getBoundingClientRect()).filter(r => r.width && r.height); }
    let r = Math.min((w / 2 - 30) / (Math.abs(ux) || 1e-6), (H / 2 - 30) / (Math.abs(uy) || 1e-6)); const at = r => [w / 2 + ux * r, H / 2 + uy * r], bad = ([x, y]) => boxes.some(b => x > b.left - 24 && x < b.right + 24 && y > b.top - 24 && y < b.bottom + 24);
    while (r > 90 && bad(at(r))) r -= 6;
    const [x, y] = at(r + Math.sin(T * 5) * 4), k = eat ? Math.min(1, dt * 12) : 1; eat = eat ? [eat[0] + (x - eat[0]) * k, eat[1] + (y - eat[1]) * k] : [x, y]; ea = Math.atan2(uy, ux); edge.hidden = false; edge.style.transform = `translate(${eat[0].toFixed(1)}px,${eat[1].toFixed(1)}px) rotate(${ea.toFixed(3)}rad)`;
  }
  const PROMPT = $('prompt'), PTEXT = $('ptext'), SPLASH = $('splash');
  let here = null, lastUI = '', lastArea = null;
  W.onAction = () => { if (hud.action()) return true; if (here) { here.run(); return true; } return false; };
  W.tick((dt, T) => {
    here = null; let best = 1e9, label = null;
    if (!W.frozen) {
      const pp = PP.copy(W.player.g.position).setY(0);
      for (const s of spots) { const l = s.label(); if (!l) continue; const d = s.at().distanceTo(pp) - s.r; if (d >= 0) continue; const score = d - (s.goal() ? 10 : 0); if (score < best) { best = score; here = s; label = l; } }
    }
    const busy = hud.busy() && !hud.loose(), ui = `${label}|${busy}`;
    if (ui !== lastUI) { lastUI = ui; PROMPT.hidden = !label; if (label) PTEXT.textContent = label; SPLASH.classList.toggle('act', !!label || busy); SPLASH.innerHTML = label || busy ? '<b>👋</b>လုပ်' : '<b>💦</b>ရေပက်'; }
    const g = goals();
    markers.forEach((m, i) => { const p = g[i]; m.visible = !!p && !busy; if (p) { const k = Math.min(1, W.cam.position.distanceTo(p) / 10); m.scale.setScalar(k); /* close to the camera (a room): no bigger on screen than 10 m away */ m.position.set(p.x, (p.y || 0) + 2.2 + Math.sin(T * 3 + i) * .12 * k, p.z); m.rotation.y = T * 1.5; } });
    pointTo(g, busy, dt, T); hud.map(mapAt?.() ?? W.player.g.position, g, T, dt);
    const a = areaAt(W.player.g.position.x, W.player.g.position.z);
    if (a && a.name !== lastArea) { if (lastArea && !W.quiet) hud.area(a.name); lastArea = a.name; }
  });
  return { here: () => here?.label() };
}
// where a typewriter may stop: after each cluster — a base letter with its vowel signs, medials, asat and tone marks, and a
// consonant stacked under a virama (U+1039) or a kinzi riding on top. Not Unicode's grapheme rules, which split Burmese syllables
export function clusters(text) {
  const ends = [], mark = c => (c >= 0x102B && c <= 0x103E) || (c >= 0x1056 && c <= 0x1059) || (c >= 0x105E && c <= 0x1060) || (c >= 0x1062 && c <= 0x1064) || (c >= 0x1067 && c <= 0x106D) || (c >= 0x1071 && c <= 0x1074) || (c >= 0x1082 && c <= 0x108D) || c === 0x108F || (c >= 0x109A && c <= 0x109D) || c === 0x200C || c === 0x200D || (c >= 0xFE00 && c <= 0xFE0F);
  let prev = 0;
  for (let i = 0; i < text.length;) {
    const c = text.codePointAt(i), n = c > 0xFFFF ? 2 : 1;
    if (i > 0 && !mark(c) && prev !== 0x1039) ends.push(i); // (a kinzi — င ် ္ — joins the consonant after it through the ္)
    prev = c; i += n;
  }
  ends.push(text.length); return ends;
}
export const mm = n => String(n).replace(/\d/g, d => '၀၁၂၃၄၅၆၇၈၉'[d]);
