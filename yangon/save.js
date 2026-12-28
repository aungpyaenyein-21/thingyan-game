// yangon/save.js — the story save (SCENARIO v6): which day, which scene, what's up on the mandat, what you said at night.
// One key per story version: the v4 "nine favours" save (thingyan.day1.v2) is wiped the first time this loads.
import { LOOK0 } from './wardrobe.js?v=18';

const KEY = 'thingyan.v6', OLD = ['thingyan.day1.v2'];
// girl: the hero is a girl (lines say 「သမီး」 — ?girl) · v 70: T23a (day 1 rebuilt to docs/script/DAY1.md; older saves start fresh)
// day: 1–4 · step: the scene you're in, or for 1-4 … 1-8 the next activity (you're roaming) — 'pro' · '1-1' … '1-11' · 'done' (the day card is up)
// parts: what's up on the mandat (mandat.js PARTS) · got: today's mission items, delivered to the lot but not lifted yet
// night: what you answered each night ('yes' | 'dots') · name: {နာမည်} · listed: May Thu's list has been shown (1-2)
// T26: mode 'easy' | 'normal' (asked: the card has asked) · marks: { '1-4': 1..3, … } the best flowers per mission · marbles: the ids found (marbles.js) · photo: the finished pandal (a small jpeg data URL) · replay: the mission being tried again from the end card (A5)
export const fresh = () => ({ v: 70, day: 1, step: 'pro', girl: false, parts: [], got: [], night: [], name: 'မောင်မောင်', listed: false, look: { ...LOOK0 }, mode: 'normal', asked: false, marks: {}, marbles: [], photo: '', replay: null });
export function load() {
  let S = fresh();
  try {
    for (const k of OLD) localStorage.removeItem(k);
    const P = new URLSearchParams(location.search);
    if (P.has('new')) { localStorage.removeItem(KEY); P.delete('new'); history.replaceState(null, '', location.pathname + (P.size ? '?' + P : '')); } // so a reload doesn't wipe it again
    const old = JSON.parse(localStorage.getItem(KEY) || '{}');
    S = { ...fresh(), ...(old.v === 70 ? old : {}) }; S.look = { ...LOOK0, ...old.look };
    if (P.get('name')) S.name = P.get('name');
    if (P.has('girl')) S.girl = P.get('girl') !== '0'; // the hero's gender for 「သား / သမီး」 (no picker yet)
  } catch {}
  return S;
}
export const save = S => { try { localStorage.setItem(KEY, JSON.stringify(S.real ? { ...S, ...S.real, real: undefined } : S)); } catch {} }; // T26 A5: while a mission is tried again from the end card (S.real: the day as it ended), the save keeps the ended day
export const wipe = () => { try { localStorage.removeItem(KEY); } catch {} };
