// yangon/list.js — May Thu's paper (T23a · docs/script/DAY1.md §၃ 「မေသူ့ စာရွက်」): the day's list on a torn notebook page.
// States: hidden (before 1-2's list) → open (the world stands still: hud.paper) → pinned (a small paper at the screen side, tap to open again).
// Ticks are not stored: an item is ticked when it is in S.got or S.parts. Tapping an item on the open paper flashes its place on the minimap.
import { MM } from './set.js?v=52';

// the sheet, word for word (DAY1 §၃). id = the part / item it ticks; at = where the minimap flash goes (main.js gives positions); q = 「?」: nobody knows yet
export const SHEET = {
  title: 'မဏ္ဍပ် — လိုတာ (၁၁ ခု)',
  today: [['ဒီနေ့ (၆ ခု)', [
    ['မနက်', [['cloth', 'ပိတ်စ', '၁ ချပ်', 'အန်တီစိန် (တိုက် ၄ ထပ်)'], ['speaker', 'အသံချဲ့စက်', '၁ လုံး', 'ဦးဘတင် (ဘေးလမ်း)'], ['blossom', 'ပိတောက်ပန်း', '၁ စည်း', 'မူလတန်းကျောင်း (နေမပူခင်)']]],
    ['နေ့လယ်', [['lights', 'မီးကြိုး', '၁ ချောင်း', 'ကိုဇော် (ဈေး နောက်လမ်း)'], ['flags', 'စက္ကူအလံ', '၁ ကြိုး', 'ကုန်စုံဆိုင်']]],
    ['ညနေ ၅ နာရီ', [['floor', 'ကြမ်းပြင်', '၁ ခု', 'ကွက်လပ်က ပစ်ထားတဲ့ ဝါးတွေ → ဆောက်']]],
  ]]],
  later: ['နောက်မှ (၅ ခု)', [['ribbon', 'ဖဲကြိုး', '၁ လိပ်', 'ရွှေရည် အထည်ဆိုင် (မနက်ဖြန် ပေးမယ်တဲ့)'], ['sign', 'ဆိုင်းဘုတ်', '၁ ချပ်', '?'], ['pipe', 'ရေပိုက်', '၁ ချောင်း', 'လက်ဖက်ရည်ဆိုင်ကြီး (ဒီနေ့ လူပြည့်)'],
    ['drum', 'ရေစည်', '၁ လုံး', '?'], ['ice', 'ရေခဲ', '၁ တုံး', '?']]],
};

// T26 A2: the four missions' items carry their padauk flowers (S.marks) beside the tick; marks(n, why) pops the three up when a mission ends
export const ACT_OF = { cloth: '1-4', speaker: '1-5', blossom: '1-6', lights: '1-7' };
export const flowers = (n, el = document.createElement('span')) => { el.className = 'fl'; el.replaceChildren(...[0, 1, 2].map(i => { const f = document.createElement('i'); f.textContent = '🌼'; if (i >= n) f.className = 'no'; return f; })); el.setAttribute('aria-label', `ပိတောက်ပန်း ${MM(n)}/၃`); return el; };
export function createList({ S, hud, at = () => null }) {
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const paper = el('div', 'panel'); paper.id = 'paper'; paper.hidden = true; paper.setAttribute('role', 'dialog'); paper.setAttribute('aria-label', 'မေသူ့ စာရင်း');
  const pin = el('button', 'panel'); pin.id = 'pin'; pin.type = 'button'; pin.hidden = true; pin.setAttribute('aria-label', 'မေသူ့ စာရင်း');
  const count = el('b'); pin.append(count);
  const rows = new Map();
  let n = 0;
  const li = (id, name, qty, who, later) => {
    const q = who === '?', r = el('li', (later ? 'later ' : '') + (q ? 'q' : '')); r.dataset.id = id; r.tabIndex = 0; r.setAttribute('role', 'button');
    const num = ++n; r.append(el('b', '', MM(num) + '။ '), name + ' ', el('i', '', qty), ' — ' + who, el('u', 'tick', '✓')); rows.set(id, r);
    if (ACT_OF[id]) { r.classList.add('m'); r.append(el('s', 'fl')); }
    const go = () => pick(id); r.addEventListener('click', e => { e.stopPropagation(); go(); }); r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    return r;
  };
  const sheet = el('div', 'sheet'); paper.append(sheet);
  sheet.append(el('h3', '', SHEET.title));
  for (const [head, groups] of SHEET.today) { sheet.append(el('h4', '', head)); for (const [when, items] of groups) { sheet.append(el('h5', '', when)); const ol = el('ol'); for (const it of items) ol.append(li(it[0], it[1], it[2], it[3], false)); sheet.append(ol); } }
  sheet.append(el('h4', '', SHEET.later[0])); { const ol = el('ol'); for (const it of SHEET.later[1]) ol.append(li(it[0], it[1], it[2], it[3], true)); sheet.append(ol); }
  sheet.append(el('i', 'blot'));
  const x = el('button', 'x', 'ပိတ်မယ်'); x.type = 'button'; sheet.append(x);
  document.body.append(paper, pin);
  for (const e of [paper, pin]) e.addEventListener('pointerdown', ev => ev.stopPropagation());

  let isOpen = false, resolve = null;
  const done = id => S.got.includes(id) || S.parts.includes(id);
  const TODAY = ['cloth', 'speaker', 'blossom', 'lights', 'flags', 'floor'];
  function refresh(newId) {
    let k = 0; for (const id of TODAY) { const d = done(id), r = rows.get(id), m = S.marks?.[ACT_OF[id]]; r.classList.toggle('done', d); if (d) k++; if (ACT_OF[id]) { const f = r.querySelector('.fl'); f.hidden = !m; if (m) flowers(m, f); } if (d && id === newId) { const t = r.querySelector('.tick'); t.classList.remove('new'); void t.offsetWidth; t.classList.add('new'); } }
    count.textContent = `${MM(k)}/${MM(TODAY.length)}`; pin.hidden = !S.listed || isOpen; return k;
  }
  function pick(id) { const p = at(id); if (rows.get(id)?.classList.contains('q') || !p) { const r = rows.get(id); r?.classList.add('shake'); setTimeout(() => r?.classList.remove('shake'), 500); return; } hud.flash(p, 2.5); }
  function close() { if (!isOpen) return; isOpen = false; paper.hidden = true; hud.paper(false); S.listed = true; refresh(); pin.classList.add('drop'); setTimeout(() => pin.classList.remove('drop'), 450); const r = resolve; resolve = null; r?.(); }
  function open() { if (isOpen) return Promise.resolve(); isOpen = true; paper.hidden = false; pin.hidden = true; refresh(); hud.paper(true, close); paper.scrollTop = 0; return new Promise(r => { resolve = r; }); }
  x.addEventListener('click', e => { e.stopPropagation(); close(); });
  paper.addEventListener('pointerdown', e => { if (e.target === paper) close(); });
  pin.addEventListener('click', e => { e.stopPropagation(); open(); });
  addEventListener('keydown', e => { if (e.code === 'Escape' && isOpen) close(); });
  let card = null, cardT = 0;
  function marks(n, why = '') { // three flowers pop in (≤ 1.5 s), the reason under them; it goes by itself, no tap
    if (!card) { card = el('div', 'panel'); card.id = 'marks'; card.setAttribute('role', 'status'); document.body.append(card); }
    card.replaceChildren(flowers(n), el('p', '', why)); card.hidden = false; card.classList.remove('go'); void card.offsetWidth; card.classList.add('go');
    clearTimeout(cardT); cardT = setTimeout(() => { card.hidden = true; }, 3600); refresh();
  }
  refresh();
  return { open, close, refresh, marks, tick(id) { refresh(id); pin.classList.add('wiggle'); setTimeout(() => pin.classList.remove('wiggle'), 1000); }, pick, get isOpen() { return isOpen; }, el: { paper, pin } };
}
