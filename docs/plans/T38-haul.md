# T38 — Mission 1's delivery: the bucket goes up the real flat

Design (Fable 5.2, 2026-12-31) for issue #97; a blind review (a fresh Fable, on the problem) is worked in. Built by Opus **after T37** (the new flat and its hit boxes), in the same branch. This task takes **sw y74**.

## What the creator said
Ordering, listening, delivering is right as an idea; the play is weak. The delivery jumps from 3D to 2D; it is unclear what may be hit (closed windows are fine, two lines are unreadable, clothes break eggs); it is not hard at all. Wanted: **3D**; the way **narrower floor by floor**, to a tight last squeeze; **faster and slower** besides left and right. It always arrives; the eggs are the score.

Today (`yangon/pulley.js`): a 2D canvas over a paused world, seven fixed things, a constant rise, about 20 s; on a landscape phone the facade is 21 % of the screen's width.

## 1. Where it is played
In the world, un-paused, on Auntie Sein's own column of flats A (T37): the real bucket on the real rope, she at her rail on the fourth floor, the five below. `world.js` `frame()` returns before drawing when `W.paused`, so the haul must **not** pause the world: traffic, the crew, the fades stay alive. `acts.js` adds `extra: secs` to the mission's time: do not count the haul twice now.

## 2. The physics: one small module, no THREE, no DOM
`yangon/haul.js`: a fixed step of 1/60 s, dice of its own, the state in plain numbers. The bucket is a **pendulum from her wheel, in the plane of the facade** (x along the wall, y up). The player's pull moves the rope's tail sideways; the bucket follows with its swing. As the rope gets shorter the bucket reaches less far sideways: **the narrowing is physical**. `m1.js` only draws what the module says.

## 3. What the player does
- **Left half of the screen, a drag sideways:** pulls the tail (analog). Keys: A / D.
- **Right half, held:** she hauls fast. Let go: it creeps (it never stops). Keys: Space or W.
- It stands still until the first touch, as today; a lost focus lets go of everything.
- Fast swings more (less damping) and a hit costs double; slow is safe and costs time.

## 4. What hits
From `L.flatsA.course` (T37): the parts' own boxes, so what is seen is what is hit.
- **Inside the frame nothing hits**: windows, shutters, the loggias' depth.
- **Hard** (aircon, zinc awning, dish, down-pipe, a cage's corner): 1 egg when creeping, 2 when hauling fast, a knock away and a stall of 1.2 s.
- **Soft** (washing, plants, the one wire bundle): never an egg. It snags the bucket and sets it swinging; pulling the other way frees it.
- The bucket throws its shadow on the wall, so how far out it hangs reads.

## 5. The way up (four storeys)
| Stretch | Free room | What is there |
|---|---|---|
| ground → 1st | 2.2 m | one pot shelf, standing still: it teaches |
| 1st → 2nd | 1.4 m | washing that flaps in the ward's wind (`W.wind`), an aircon |
| 2nd → 3rd | .9 m | a gust announced by the washing a second before; a shutter that opens once, creaking first |
| 3rd → her rail | .75 m | past the zinc awning of the floor below (none hangs at her own bay, T37); calm at the end |

The bucket is about .45 m wide. A careful haul takes about 40 s, a bold one about 22 s. Easy level: the free room 30 % wider, no gust, a hit costs one egg. At most four things move, all in her column.

## 6. What it feels like
- The ten eggs lie in the basket and are seen; one cracks where it lies with each one lost.
- A near miss (under .15 m) ticks, and counts.
- The five below cheer and wince while they are in the picture; Auntie Sein leans over her rail, and reacts.
- **The camera** looks at the bucket from about 5 m, low (elev about .05), turned a little west (the pole, its wire and the padauk stand east of her bay), and rises with it. At 844 × 390 the two bays of the course fill at least 60 % of the width.
- It always arrives. The mark's rule is unchanged (T26 A2: 10 eggs and nothing taken back is 3). The time is shown beside the eggs.

## 7. Words on screen
Kept: `🥚 ×…`, `ဒုံး! ကြက်ဥ … လုံး ကွဲသွားပြီ 🥚`, `ကြက်ဥတွေ အကုန် ကွဲကုန်ပြီ… 😅`, `ရောက်ပြီ! ကြက်ဥတွေ မကွဲဘူး ✨`, `ရောက်ပြီ!`. New, for the creator to correct: the opening hint `ဘယ်ဘက်ကို ဆွဲပြီး ရှောင် · ညာဘက် ဖိထားရင် မြန်မြန်တက် — ကြက်ဥ မကွဲစေနဲ့ 🥚`; a snag `ငြိသွားပြီ! ဟိုဘက် ဆွဲ`. The wind's two lines go (the washing shows it). No spoken line changes: rows 7 and 8 of script §၅ play as today.

## 8. The old game and the checks
- `yangon/pulley.js` goes (git keeps it). `zone.m1.pulley` keeps its four calls: `auto()` (steers it perfectly), `state()`, `eggs()`, `done()`; `state()`'s fields are written down in the file's head.
- Six scripts look for `#pulley` or use those calls, and `docs/day1m/check.cjs` loads `pulley.js` by itself and asserts the 2D game's insides: all are brought to the new game, and Results name each.

New `docs/haul/check.cjs`, frame-stepped (the module can be stepped without a browser too: do the rule checks there):
- `auto()` arrives with 10 eggs on both levels, the same every run; no input at all arrives with fewer than 10; holding fast all the way loses eggs;
- every stretch's free room is at least 1.3 bucket widths on the normal level;
- a soft thing never costs an egg; a hard one costs 1 creeping and 2 fast;
- every box that hits lies within 3 cm of what is drawn (`?debug` draws them);
- at 844 × 390 the course is at least 60 % of the width, the bucket is in the picture on every frame, Auntie Sein's head is in the picture on arrival;
- the world moves during the haul (a bus passes; the mission's time is counted once).

Then the round: `day1b`, `day1m`, `t26/a`, `mood`, `map/budget.cjs`. Pictures: each stretch at 844 × 390, a hit, a snag, the arrival.

## Open with the creator
- A third mark for speed (10 eggs within a par time)? Built: no, the rule stays.
- Should the ordering part get harder too? Not in this task.
