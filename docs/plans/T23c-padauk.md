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

## Results (Opus 5.5, 2026-12-27, overnight, on top of `59b48da` = the end of T23b A2)
Branch `claude/t23c-padauk`, one commit (this one). Scene 1-6 only; 1-7 / 1-8 not touched.

**What is in it** (§1–§2 as written, and the triage's "Taken" items):
- `yangon/padauk.js` (new, `createPadauk`): the whole of 1-6's mission. `main.js` loses `cutHouse` / `cutTree` and wires it in; `story.js`'s 1-6 rows get `shot: 'tree'` (row 1), `shot: 'swing'` (row 3), `shot: 'house'` (rows 4-5), the cue `followHtoo` (one of the `FREE` cues). No spoken line was added or changed: `docs/day1m` reads DAY1.md §၇ and compares all 10 rows as they come up.
- b, really walked: Htoo Htoo runs `HOME_WAY` (gate → round the school → the gap → the porch, every point .5 m off the walls: at .3 m he scraped along them), waits at the next corner when you are > 7 m behind; a fade after 40 s of game time or when you are > 25 m off.
- d/e: 「မ」 at the wall ladder lifts it with Nga Zwe (`pair.js`), a fade, then they stand inside the gate and carry it the last metres; 「ထောင်」 stands it up at the foot (Phoe Kyaw holds it), 「တက်」 climbs. The pair is ended before the fade and made again after it (`pair.js` undid a jump through a wall).
- On the ladder: `W.gait` holds `onladder`; the controls are off on the way up and down; nothing else takes E there. World.js's "find yourself" ring is hidden while he is off the ground (at his feet it floated round Phoe Kyaw's head).
- `hud.timing({ tighten, faster, widen })`, defaults unchanged elsewhere. Here band .32, tighten .85, faster 1.1, a miss widens the band 15 % (capped at .8). The cursor starts at the edge and presses in the first .3 s are ignored, so the E that opens it cannot score. Hit = `pluck` + petals; miss = cue `sway` (branch sways, petals, Cho Cho runs under them). No line, no losing.
- `camBounds` widened to the map's edge here: `{ x0: -4, x1: 31, z0: -5, z1: 35.5 }`.
- `?v=`: hud 11, story 10, stubs 5, acts 5, padauk 1, main 55, boot 56; `sw.js` `y48` with `padauk` precached.

**Found and fixed while checking** (each seen in a run, fixed, run again):
1. The phone carry stuck for good inside the gate: from the first cut spot, turning towards the tree swung Nga Zwe into the swing and `pair.js` held both. The cut now puts them .3 m further north.
2. Rows 4-5 showed U Myint's back (bald head to the camera) at both sizes. Re-staged: he sits facing the yard, Htoo Htoo at his east side, the five in an arc to the north-west, `shots.house` from the north-east. He is three-quarter on now.
3. Row 3 (Htoo Htoo 「ဟုတ်တယ်! အဖေ့ဟာ…」 on the swing) was bad in 4 of 6 played runs: the free framing glided round through the school building and stopped with the notice board on the yard wall over half his face (16–26 of 26 points; the director's re-check saw it, re-framed twice, and picked the same kind of place). A fixed `shots.swing` from inside the yard's north-west corner: 0 bad since.
4. The ladder camera: from the yard's west side, south of the swing (May Thu's head no longer fills the foreground).

**Checks** (local Mac, Metal):
- `docs/day1m` parts `padauk` (desk, keys, 3 misses), `padauk:phone` (390×780, touch stick, 1 miss), `padauk:away`: **ALL PASS, 14 ok**, 0 console errors (last run). Rows 1-10 in order and verbatim, step 1-7 with `blossom`; ran after him by hand in 18 s (desk) / 14 s (phone), no fade; the carry 0 frames inside a solid, gap .55–.85 m (`pair.js`'s ± .15); bands .32 → .368 → .423 → .487 after 3 misses, still 3 hits; walking off the other way → the fade to the porch; a reload mid-carry → the ladder back on the house wall, the tree bare.
- 5. ("reload in the middle") and 6. (screenshots) of §4 are in the same parts.
- `docs/talkcam` `play6:desk` / `play6:phone` (new parts: 1-6 played the same way as `play`, every line measured to the A2 criteria): **0 of 10 / 0 of 10** on the final code, 0 console errors. Worst ms per call: score 35–39, refine 95–105, live re-check 22–29. Before the `swing` shot: that line bad in 4 of 6 runs (item 3 above).
- Regressions on the final code: `docs/day1m` all 14 parts **70 ok, 1 FAIL** in the run before the last check fix (the desk follow faded at 40 s: keys steering drifted into a corner on the long leg; the check now steers in 2 m steps and the 3 padauk parts pass, above); the 11 other parts all ok. `docs/day1b` **ALL PASS, 79 ok** (both flows 104 lines, 0 differ; speaker blocked 0, listener blocked 1 / 0). `docs/mood` **ALL PASS, 28 ok**. `docs/crew` not run.
- `zone.fast` skips the blossom game (`docs/day1b` drives the day with `zone.next()`, which cannot play it: without this the flow hung at 1-6). `docs/day1m` plays it with `zone.fast` off.

**Pictures looked at** (`docs/day1m/padauk-{desk,phone}-{row1,run,row5,carry,ladder,miss}.jpg` and the 1-6 contact sheets; procedural models only, nothing from `art/private`):
- Row 1: the five, the swing and the tree from the west; fine.
- The run: the gate and Htoo Htoo ahead, the goal marker on him; fine.
- Rows 4-5: U Myint's face three-quarter on; on the phone two of the kids' heads are big at the bottom of the frame (fg .06 / .11, under the .2 limit).
- The carry: the two with the ladder inside the gate; fine.
- The ladder: him from the side on the rungs, Phoe Kyaw crouched at the foot (big at the bottom on the phone), the others behind. **His face is mostly behind the near rail and the canopy is dithered by the near-lens fade**, so "his face and the blossom in the picture" (§2) is only half true. I did not find a place that gives both without the tree or a kid in front; yours to judge.
- A miss: the branch sways, petals fall; fine.
- 1-6 talk sheets: every speaker's face in the free part of the frame. May Thu's last line (「ပိတောက်ပန်း — ရပြီ။」) is from above and a little behind her (not measured, as in A2).

**Not verified / unsure**
- With the ladder pushed against the swing, steering towards the tree holds the pair (`pair.js` will not swing Nga Zwe through it); steering away first frees them. The desk check does that the way a player would (it tries a few ways out till one moves them). A small child may not think of it: a design question, not changed.
- `padauk:away`'s fade comes after 61–77 s of wall-clock time with three browsers running at once; the limit is 40 s of game time, which runs slower than the clock when frames are slow.
- Phones: all numbers are from this Mac.
- `docs/talkcam/check.cjs` now also prints, for a bad line only, what the blocking ray hit and the director's tries / last plans (diagnostics; the measurement itself is unchanged and still reads nothing from talk.js).

## Results — fixes after review (2026-12-27, morning)
**a. The ladder picture.** While he climbs and picks, the near-lens fade is pulled in to 0.2 / 0.4 m (`W.near` uniforms), so the padauk is drawn solid; `solidTree(false)` puts 2.5 / 5 back when he is down and in `cleanup()` on every way out. The camera is a little higher and further (target 1.75 m, dist 4.0, elev .2) so the solid canopy and the blossoms are above him. On each hit, 1.4 s later (after the pluck), he looks round over his right shoulder with the `joy` face (existing `glance` + `anim.face`), only if he is still picking and no new hit came in between.
**b. The swing.** While the two carry the ladder in the yard the swing's solid is lifted out of `W.solids` (`swingSolid`), and put back when the ladder is stood up and in `cleanup()`. The check now steers straight at the swing and from against it straight at the tree, at both sizes, with no other way out tried (the escape loop is gone): no hold-up, 0 frames inside a solid. Also: life.js's girl on the swing sat where Htoo Htoo sits (the "seated extra" in front of his face in row 3 in A2's whole-day run); she is hidden from row 1 on and put back in `cleanup()`.
**c. `docs/crew`:** 9 ok, ALL PASS with Metal (`GPU=1`). (A first run without `GPU=1`, on swiftshader at a few frames a second, failed 3 frame-based items — 23 of 237 frames through a block, two people 0.07 m apart, 0.50 m at the stop; the same script on the A2 commit with Metal passes too, 9 ok.)
**Optional, done:** fixed shots for the two desk 1-5 lines: `stall` for the vendor's 「ဦးဘတင့် ရွှေဝါအတွက်လား…」 (from the lane's south side, three-quarter on) and `slow` for Cho Cho's 「ပြေးမလိုက်နဲ့နော်…」 (from the east, a getter: the target is wherever she stands, she follows).

**Checks on this code:** `docs/day1m` padauk parts (N=1, alone on the machine): ALL PASS (desk follow 10.9 s, phone 11.1 s, no fade; both carries 0 of ~275 frames inside a solid). One earlier run with a probe running beside it faded the desk follow at 40.7 s (load). `docs/talkcam` `play6`: 0 of 10 / 0 of 10. `play` (1-4 and 1-5): desk 0 of 18, phone 2 of 18 — neither is one of the two new shots (both measured fine): U Ba Tin's row 2 behind his own awning's white board at 5.6 m (a free ots framing), and Cho Cho's perch line with a passing bicycle 0.7 m from the lens; both are A2 residuals I did not touch.

**Pictures:** `padauk-*-ladder.jpg`: the canopy solid with the blossoms over him, his face side-on by the rail; `padauk-*-hit.jpg` (new): he looks round to the camera laughing, petals falling; `padauk-*-swing.jpg` (new): the pair against the swing just before turning to the tree. Row 3 in the play6 sheet: Htoo Htoo alone on the swing, face clear.
