# T23c · part 1 — the padauk blossom (scene 1-6)

Design: Opus 5.6. Build: Opus 5.5, after M2 (uses `yangon/pair.js`).
Sources: DAY1.md §၇ (verbatim), corrections 17, 28, 30, the old version `git show 2964f55:yangon/main.js` ~392-427. The monastery half (rows 6-9) already works: keep it.

## 1. What the player does
| | Player | Goal line | E label |
|---|---|---|---|
| a | (rows 1-3 at the tree) | – | – |
| b | runs after Htoo Htoo, out of the gate, round the school, to his house | ထူးထူးနောက် လိုက် — လှေကား ငှား | – |
| c | (rows 4-5) | – | – |
| d | lifts the ladder with Nga Zwe | လှေကား — ငဇွဲနဲ့ မ | မ |
| e | a cut to the school gate; carries it the last 5 m to the tree | ပိတောက်ပင်ဆီ သယ် | ထောင် |
| f | (they stand it up, Phoe Kyaw holds the foot) | – | – |
| g | climbs | လှေကား တက် | တက် |
| h | presses in the golden band, 3 times | လှေကား တက်ပြီး ခူး ၁/၃ | (any) |
| i | (row 6, then the monastery, rows 7-10 as today) | ပထမခက် — ဘွားဘွားဆီ | – |

## 2. Decisions
- **b is really walked** (≈ 35 m, ≈ 13 s), it is the fun of the scene. Cue `cutHouse` becomes `followHtoo`, one of story.js's `FREE` cues: it gives the player the controls and resolves when he reaches the house. Htoo Htoo runs `HOME_WAY` and waits at a corner when you are > 7 m behind. The goal marker is on him, then on the house. After 40 s, or if you wander > 25 m off, a fade takes you there.
- **e is cut short**: the same 35 m with a ladder at 1.2 m/s would be half a minute of nothing, through a 1.2 m gap between the wall and the house. They lift it, fade, and stand inside the gate.
- **The ladder at the tree**: on the open side of the trunk where the camera sees him from the side, his face and the blossom in the picture; feet on the rungs, body in front of the rails, rung spacing = `climb`'s step (Opus' T21 note). It stays there afterwards.
- **The timing game must be possible for a small child.** Today's third press leaves 117 ms. Give `hud.timing` two options, defaults unchanged: `tighten` (.75) and `faster` (1.25). Here: band .32, tighten .85, faster 1.1 → 400, 310, 240 ms. Each miss widens the band by 15 %. Title 「ရွှေရောင်ထဲ ရောက်တုန်း နှိပ်」 and the count.
- The E that opens the game must not score: the cursor starts at the edge, and presses in the first .3 s are ignored.
- On the ladder `W.gait` holds `onladder`, or `pluck` plays its on-the-ground form in the air.
- `done` begins with cue `cutTree`, a fade and a jump to the tree: they are already there, so it only brings Htoo Htoo beside them. The mission puts `W.lift` back to 0.
- Hit = `pluck`, a branch into his hand, petals. Miss = cue `sway`: the branch sways, petals fall, Cho Cho runs under them with open hands. No line, no losing.
- Row 1's camera (today a wall and a loudspeaker fill the picture) and rows 4-5: fixed `shots`, all five on marks. The follow camera cannot be used here as it is: `camBounds` (x ≤ 27, z ≤ 30) keeps it 5 m away from the tree and the house. Widen it to the map's edge there and check the other places near the edge still look right.
- Nothing else may use E on the ladder; on the way up and down the controls are off.

## 3. Files
`yangon/m3.js` → name it `yangon/padauk.js`; `yangon/story.js`, `yangon/hud.js` (the two options), `yangon/main.js`, `yangon/set.js` only if the ladder prop needs it; `?v=` chain, `sw.js`. Remove `cutHouse` if nothing uses it (it also put the hero on the map's very edge).

## 4. Checks — `docs/day1m/check.cjs`, part `padauk` (≤ 60 s, real keys)
1. the whole way by hand: rows 1-10 in order, `S.got` has `blossom`, step 1-7.
2. walk the other way in b: the fade brings you there.
3. three misses first: band wider each time, still finishes.
4. pair with the ladder from the gate to the tree, also straight at the swing: nobody inside a solid.
5. reload in the middle; the ladder is back at the house, the tree is bare.
6. Screenshots: row 1, the run, row 5, the carry, on the ladder from the side, a miss; 1280×800 and 390×780.

## 5. Blind review — triage
Taken: input delay and start of the cursor, `onladder` held, `cutTree` when already there, `W.lift`, `camBounds`. Already here: the cut to the gate, wider timing, no `story.play` for a miss. Not taken: nothing.
