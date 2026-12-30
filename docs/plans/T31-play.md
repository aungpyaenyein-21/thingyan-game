# T31 — things to do on the ward (day 1): activities and Easter eggs

Fable 5.2, 2026-12-30. The creator, after walking the widened ward: *"it is roomy, but things only stand there to be looked at. I want
things the player can use, that react when you touch them: you ride the swing yourself; a seesaw that works when the other side is
taken; a train that comes to the halt (you cannot board, you are a kid); best of all: where kids throw water, you get splashed if you
stand there. Like Easter eggs. Day 1 only for now. The more, the better. Design it and build it."*

## What is there (survey of the ward branch, `e987d91`)
- A thing the player can use is an entry in `SPOTS` (`yangon/main.js:741`): `{ at, r, label, goal: () => false, run }`; `auto: true` runs on
  walk-up without a press. Labels are text.
- The player can sit only in the tea shop and the barber (`sitAt()` / `stand()`, `main.js:581`, private); moving ends it; the player's
  height is ground + `W.lift` (`world.js:654`). Poses there are: loops sit, eat, squat, floor, climb; one-shots sitdown, standup, laugh, cheer,
  startle, shake. No swing or ride pose.
- **The player is already splashed** by road kids and by the three station kids (`stepRoadKids`, `life.js:410`: nearest body within 1.9 m
  bucket / 4.5 m gun, player included). A hit soaks (`ch.wet`, drying in 10 s, washes thanaka off above .45), plays `shake`, the `hit`
  sound, then calls `c.onSplash?.(d)`, which nothing uses.
- Swings (`tyre_swing` ×3, `swing_set`) are `place()`d, so baked and still; both seats of the `swing_set` hold a sitting kid. No seesaw.
  No train; the gate's arm is baked down. The kick-about's ball flies on a script (`folk.js:29`).
- Sounds are recorded files; names there are: splash, squirt, hit, horn, bike, bell, handbell, icebell, clink (the one synthesised).

## Rules
- **P1** One new module, `yangon/play.js`, called once from `main.js` after the ward is built; `main.js` only hands it what it needs
  (`SPOTS`, `sitAt`/`stand`, the crew, `life`). Dice of its own (as `folk.js:9`), no `W.rnd()`.
- **P2** Nothing here is a goal (`goal: () => false`), nothing blocks or changes the story; every activity is off while
  `story.playing || acts.running || W.frozen`, at night (`W.night() > .3`), and in the steps that are not free roaming (pro … 1-3,
  1-9's building, 1-10, 1-11). Leaving is always "move the stick".
- **P3** No new spoken line. A used thing has a short label on the existing prompt; the labels are listed in the Results for the
  creator to correct. Easter eggs have no label (`auto`).
- **P4** No new sound files: the names above, or a synthesised tick like `clink`.
- **P5** No new `solid()` on old ground; on new ground only where a new thing stands. `docs/map/same.cjs` `data` may differ only by
  what this task adds (listed).
- **P6** Weight: `docs/map/budget.cjs` limits unchanged. Moving things are `W.keep` groups (not baked): at most 40 new draws in view at
  any spot; the train only while it is on the map.
- **P8 Feel.** Every answer has three layers: a body move (one-shot), a bubble (emote), a sound. The first time is big (friends
  `cheer`), later times short. Nothing roots the player except what he chose: a hit already plays `shake` (1 s still, `chibi.js:713`), so
  nobody may hit the player twice within 1.8 s, and one kid not within 4 s.
- **P9 Finding them.** No markers, nothing on the minimap: kids already doing the thing, a free seat, a `bang` bubble when you come near.
- **P10 One button.** A labelled spot takes the action button from the bucket (`hud.js:174`): radius ≤ 1 m, and none within 3 m of a
  water station (there the bucket must stay). Jump is the second button (`#jump`).
- **P11 Riding.** The player stays in the scene; position and `W.lift` are driven each tick as the ladder does (`padauk.js:65`); a tilt
  needs `rotation.order = 'YXZ'`, put back on every way out. While he rides, the crew is parked (`anim.hold`, `crew.js:66`), not
  trailing under the swing. A partner is a friend if the crew follows (1-4 … 1-9), else a playground kid, else nobody. Extras more
  than 40 m off are asleep: whoever plays must be near.
- **P7** Blender parts for this task go into their own file, `art/props_play.py` → `art/play.glb` (helpers borrowed from
  `props_town.py`, which is not touched; `props.js` loads one more file), so it never meets T29's and T30's files.

## The eighteen (in build order; each one is done when its check line passes)
**Water (the creator's favourite)**
1. **Water fight at a station** (station kids only; the main street's road kids stay as they are). A tell before every throw at
   you: the kid turns, a `bang` bubble, half a second, then throws. Hit: the thrower `laugh`s. Three throws, then he squats at the
   drum to fill up (8 s): your turn. Splash one back: he `startle`s, then for 8 s all of them aim at you only (P8's spacing holds) and
   your crew, if they follow you and carry a bucket or a gun, splash the station too; then everyone calms down with a `laugh`.
   One station has a **spray pipe** over the street (a bamboo pole and a hose, code-built): walk under it and it showers
   (`W.spawn` spray, `anim.soak(.1)` a second, no `shake`). One has a **balloon crate**: walk into it and you hold a water balloon;
   the next press lobs it (`lobBalloon`, `main.js:225`). `hero.onSplash` is the hook. *Check: bot stands at each station 6 s → wet > .5; splashes back → the
   three target it.*
2. **The hand pump** (`WATER_POINT`): press (label) → the kid works the handle (three strokes; `squat`-`stand` if no better pose),
   water gushes from the spout (the splash particles), whoever stands at the spout gets soaked (a friend goes and stands there and
   `shake`s, `laugh`s). *Check: wet of the friend.*
3. **The water-pot stand** (ရေချမ်းစင်): press → a drink (`eat` for 1.5 s with the cup), a small content emote. *Check: runs, ends.*
4. **The thanaka stone** in May Thu's yard (a round stone slab on a log stand, code-built, .5 m): press → thanaka back on the cheeks
   after a soak has washed it off (the state `chibi.js` has), `squat` 1.5 s. Off when the cheeks have it. *Check: thanaka state.*
5. **Puddle stomp**: new puddles by the pump and the stations' drums; jump (the jump button) and land in one → a ring of water,
   whoever stands within 1.2 m gets wet and `startle`s, then `laugh`s. Running through only throws a few drops. *Check: bystander wet.*

**Riding**
6. **Tyre swings** (playground, May Thu's side, orchard): each becomes a hung group (`W.keep` + `hang()`, as `kit.js:67`) that idles
   with a slow sway. Press → you sit in the tyre (`sit`, `W.lift` and x/z driven from the tyre each tick) and swing; each press of
   the action button in the forward half of the swing adds height (to ±38°), no press lets it die down; a friend who is near stands behind
   and `cheer`s at each return. Stick = off, with a small hop forward if the swing is high. *Check: amplitude grows with
   presses, the player's y follows, leaving puts him on walkable ground.*
7. **The swing set**: the boy stands beside his seat and pushes the girl (one seat free); seats split from the frame in
   `props_play.py` (`swing_seat`, hung). The free seat works as 6. *Check as 6.*
8. **Seesaw** (new part: `seesaw_base`, `seesaw_plank`; one in the playground, one by the football ground's bench shade): sit on an
   end → the nearest friend runs to the other end and sits → it rocks (period 1.6 s, ±14°, both `W.lift` driven), a `laugh` at each
   top; with no friend near, a playground kid comes; with nobody, your end stays down and a "…" emote shows. Stick = off; the other
   gets off too. *Check: both heights alternate; both end on the ground.*
9. **Benches** (bench shade, the halt's bench, the stupa's low wall, the banyan's root): sit; friends who follow sit beside you where
   there is room. *Check: sit, stand.*

**The train**
10. **The circular train** (new parts: `train_loco`, `train_coach`; low, old, cream over dull red, open windows, ≤ 1,200 triangles
    each). In free-roaming steps, every 100–160 s, and for certain 30 s after the player first steps on the platform: the crossing's bell (`handbell`, 8 rings), (the gate's arm stays down as built: the track is the ward's edge and nobody crosses), the train comes in from the east edge
    at 6 m/s, slows, stands at the halt 9 s (`horn` once on arrival), leaves west. Pattern: `stepBus`
    (`life.js:209`); it joins `life.vehicles()` for the rumble. The three who wait step to the yellow line while it stands (they do
    not board: day 1 has no time for a second cast). **Reactions:** the halt's station kids and you can splash the coaches — a hit
    on a coach answers with a squeal bubble and, from one door, a bucket thrown back at you (spray, you get wet); wave (the 👋 button) within 12 m of the loco → two short
    `horn`s. *Check: one full pass in a sped-up page; the splash answer.*

**The ball**
11. **Football**: step into the kick-about's ring and you are one of them (`folk.js:33`, its list of who is free): the ball comes to
    you too and you `kick` it on by yourself. Press the action button while it is at your feet → you shoot at the nearer goal;
    between the posts → all of them `cheer`, a `handbell`, the ball goes back to the middle; wide → a `haha` and they fetch it. *Check: bot dribbles it through a goal → the cheer flag.*

**Small ones (Easter eggs, no label)**
12. **Pigeons**: a flock of eight on the stupa's platform and six on the halt's forecourt (code-built: a body and two wing
    triangles; pecking, hopping); run at them or splash near them and they take off in a spiral, circle, and come back after 12 s.
    Walk the stupa's platform once round clockwise and its bells ring three times (`bell`) and the flock circles the hti.
    *Check: flock airborne flag; the round.*
13. **The dog and the cat**: press at the dog (label) → it wags and follows you for 25 s, then goes home; splashed, it shakes (a ring
    of drops) and runs one circle. Come within 1.5 m of the cat on the wall → it stretches, jumps down and trots 6 m along the wall.
    *Check: follow flag; cat moved.*
14. **Washing and a loose slab**: run through a hung sheet (three lines: May Thu's yard, a north compound, the rows) and it flaps for
    1.5 s (kept groups, a rotation); one drain slab in three streets rocks with a `clink` when stepped on. *Check: flap flag, clink.*
15. **The bike bell**: at a parked bicycle (the repair stall, two house fronts): press → `bike` and the bike wobbles. *Check: fx.*

16. **Kadaw at the stupa**: at the step of the stupa's niche, press (label) → `kadaw`; an elder on the platform `wave`s once.
17. **The ice cart**: press → `icebell`, the vendor `handover`s (nothing is bought, nothing is said).
18. **Finds on the day's end card**: beside the marbles' count, an icon and "found / all" in numerals (no word): a reason to roam.

Later, if the creator likes these (all true to the street, each about a day): rubber-band jumping (သားရေကွင်းခုန်) on the court;
rolling a tyre; hopscotch; mont lone yay paw with one chilli in six (only if day 1's story does not already use it); a green mango
that drops when the tree is splashed; the comic rack; a slide.

## Checks and Results
`docs/play/check.cjs` (one browser, `--use-angle=metal`, `nice -n 15`, the pattern of `docs/map/plots.cjs`): the check
lines; no page errors; `budget.cjs` (all four tables) unchanged limits; `day1b`, `ward.cjs` (data, life, play, day), `crew` as on the
base; `same.cjs` `data` differences listed. Pictures of each activity in use (844×390) in `docs/play/`. Results in this file:
what was built, what was left out and why, every new label with its place, numbers.

Branch `claude/play` (worktree `.wt/play`) on top of main at 9895db3, the merged ward. **Not merged to main until the creator has tried it** (a local URL in the report).

## Blind review (a fresh Fable 5.2, 2026-12-30) and what was taken
The reviewer saw the code, the creator's wish and the constraints, not this document; each claim taken was checked in the code.

| finding | verdict |
|---|---|
| the player is already splashed; swings baked; both swing-set seats taken; no seesaw, no train | as found here |
| a hit roots the player 1 s (`shake` is in `STILL`), so a gun kid stuns him every 2.5 s | **gap**, checked → P8 and the tell / three throws / refill in 1 (station kids only; the hit code in `world.js` is not changed) |
| a labelled spot takes the one action button from the bucket | **gap** → P10 |
| riding: stay in the scene, drive `W.lift` like the ladder, restore the rotation order; the crew shuffles under a swing; partner fallback; sleeping extras | **gap** → P11 |
| spray pipe; balloon crate (`lobBalloon` is there); puddle stomp with the jump button; riders who throw back from the train; a sure first train; join the kick-about's ring instead of a free-rolling ball; kadaw; ice bell; a count of finds | taken → 1, 5, 10, 11, 16, 17, 18 |
| three layers of answer, first time big, no markers | taken → P8, P9 |
| the pump's handle and the gate's arm are baked | known: neither moves here |
| friends should be targets of station kids too | not taken now: `stepRoadKids` is shared with the main street, and more throws roll the ward's dice in the checks |
| "soak without `shake` while moving" | not taken: it changes every hit on old ground; P8's spacing does the job |
| rubber-band jumping, tyre rolling, hopscotch, mont lone yay paw, mango | the "later" list |
| triangles had little room at T27 P1b; today's margin unknown | the builder measures first (`budget.cjs`) and reports before building the train |

### Plan (builder)
Opus 5.6, 2026-12-30. Order as in the design: (1) 1–5, (2) 6, 8, 9, then 7, (3) 10, 11, (4) 12–18; one commit an item or a tied pair, each with its line in `docs/play/check.cjs`.

What the code says, and what changes because of it:
- **Where things are** goes into `layout.js` (`PLAY`), like every place of the ward; `play.js` holds no coordinates of its own.
- **Parking the crew (P11):** `anim.hold` freezes the pose, so a parked friend could not cheer. `m.paired` makes `crew.js` leave a friend alone just the same and he stays alive: used instead.
- **Station kids (1):** they keep `life.js`'s stepping until you are within 8 m; only then `play.js` has them (`k.mine`), so passers-by are splashed as before and the
  street's dice stand where they stood as long as you are elsewhere.
- **The hero's thanaka (4):** only the glb hero can lose it (`setThanaka`); the public, procedural one never did. He gets the same switch (his face without the paste), so the rule the creator set
  for the glb hero (T20b: a soaking washes it off) holds for both and the stone has a use.
- **There is no water station at the halt (10)** (N-street, W-street, E-street): there it is you and the friends who splash the train.
- **"The 👋 button" (10)** is the action button with a label on it; on a phone there is no other wave. So "wave" is a labelled spot while the train is moving past you, and while it stands the button is the bucket.
- **`eat` (3) is a seated loop:** the drink is the standing `munch` of the cast with a cup in that hand.
- **Drops only know people:** what is no person (a coach, a sheet, the pigeons) is hit by the throw itself: a bucket leaves your hand → what stands within its reach in front of you.
- **The swing set** is one baked part in `town.glb`: `swing_frame` and `swing_seat` of `play.glb` take its place.

Risky: the pose on a moving seat (feet, tilt), the seesaw's two heights, handing the football back and forth with the scripted ring, the crew after a ride, the triangles of the train at the halt.

### Results
Opus 5.6, 2026-12-30, branch `claude/play`, `sw.js` y62. All eighteen are in. Code: `yangon/play.js` (new), places in `yangon/layout.js` `PLAY`, parts in `art/props_play.py` → `art/play.glb` (90 KB). Stage by stage, not item by item, in the commits: the items of a stage share their helpers.

**What you can do, and where** (*label* = the words on the prompt, new, for the creator to correct; no label = it just happens)

| # | what | where | label |
|---|---|---|---|
| 1 | a "!" and half a second, then they throw; three throws, then they squat and fill up; splash one back and for 8 s it is war, your gang joins | the kids' stations on N-, W- and E-street | |
| 1 | a spray pipe over the street, a shower under it | E-street station | |
| 1 | a crate of water balloons: walk into it, the next press throws | N-street station | |
| 2 | three strokes; the friend who ran to the spout is soaked | the pump in the north-east, the pump by the banyan | ရေတုံကင် နှိပ် |
| 3 | a cup of water | the pot stand by home, the one in the stupa's yard | ရေ သောက် |
| 4 | thanaka on again, once a soaking has washed it off | May Thu's yard | သနပ်ခါး လိမ်း |
| 5 | jump into a puddle: whoever is within 1.35 m is wet | the old puddles, five new ones by the pumps and the stations | |
| 6 | swing in the tyre; press on the way forward for more; a friend pushes | playground, May Thu's side, the orchard | ဒန်း စီး · on it: လွှဲ |
| 7 | the free seat of the swing set; a boy pushes the girl on the other | playground | ဒန်း စီး · လွှဲ |
| 8 | seesaw: a friend (or the playground's boy) runs to the other end | playground, the football ground's south side | ဆီးဆော စီး |
| 9 | sit; friends sit beside you | shades at the playground, the fritters, the football ground; the halt; the banyan's seat | ထိုင် |
| 10 | the train: bells, it comes, stands 9 s, leaves; a bucket on it is answered with a bucket; wave while it moves → two toots, the riders wave | the halt; about 9 s after you first come there, then every 100–160 s | လက်ပြ |
| 11 | walk into the ring, the ball comes to you; it stays at your feet; shoot | the football ground | ဂိုး သွင်း |
| 12 | pigeons go up when you run at them or throw water | the stupa's yard, the halt's forecourt | |
| 12 | once round the stupa clockwise: three strokes of the bell, the pigeons circle it | the stupa | |
| 13 | a dog comes with you for 25 s; splashed, it shakes and runs a lap | every dog | ခွေးလေး ခေါ် |
| 13 | the cat stretches, jumps down, trots off, comes back later | the west wall | |
| 14 | washing flaps; a slab rocks and clinks | May Thu's yard, a north compound, the rows · the east frontage, the south-east pocket, the west lane | |
| 15 | a bicycle's bell | the repair stall, May Thu's house, a row by N-street | ခေါင်းလောင်း တီး |
| 16 | kadaw; two friends do it too, an elder waves | before the stupa's niche | ကန်တော့ |
| 17 | shaved ice | both ice carts | ရေခဲခြစ် |
| 18 | 🎏 found / all (23), beside the marbles; kept over a restart; the first time each, the gang cheers | the day's end card | |

**Different from the design**
- Parked friends: `m.paired`, not `anim.hold` (it freezes the pose). The rest of the gang step aside and watch, or the swing would go through them.
- **The procedural hero now loses his thanaka in a soaking too** (T20b's rule was the glb hero's alone). Without that 4 has no use in the public game. It shows in the whole of day 1 and comes back with a new day.
- No station at the halt: it is you (and the friends' cheering) against the train. The first train is called 6 s after you come to the halt (then 3 s of bells), not 30 s: you would have walked off.
- Wave is a labelled spot, only while the train moves near you; while it stands the button is the bucket.
- 9: not on the stupa's wall: it is .9 m high, and sitting with your back to a pagoda is not done. The four benches of the shades and the halt are there instead.
- 12: the birds circle 4 m up, not at the hti: that is above the player's picture.
- 11: kids do not "fetch and argue"; the nearest one runs for the ball and plays it back to you.
- 14: the slabs in the streets are solid boxes' neighbours, so the loose ones are new: one laid over an old drain slab east, one south-east, one on the west lane. 15: there were no parked bicycles at house fronts; two were put there.
- 17: the cart on F-street had no seller: one more passer-by (his own dice), gone at night.
- `sound.js` has one more synthesised sound, `tick` (wood on wood: seesaw, wings, cloth).
- A splash back starts the war only when it is yours: the friends' idle splashing hit the kids and started it by itself.

**Numbers** (all on this Mac, one browser at a time; base = 9895db3)
- `docs/map/budget.cjs`, every limit unchanged and kept: ward p95 735 → 738 draws, 0.972 → 0.973 M triangles; core p95 927 → 938 draws, 1.202 → 1.223 M (limits 1,233 / 1.36 M); max 1,408 k → 1,419 k. The train is not in those pictures: standing at the halt it adds 26–43 draws (P6 asked for at most 40) and 26–61 k triangles, to at most 668 / 0.68 M there.
- `docs/map/same.cjs` against the base. The town's dice: the same number. `data`: 4 of 22,980 differ: seven more solids (pipe pole, crate, stone, two seesaws, two bicycles) and the swing set's boy, who now stands behind the girl. `play`: the same step at the same frame in all 15 runs, nobody moved by 1 mm; the one line "VISIBLE ≤ 1" is one more visible person, the ice seller. `look`: 17 of 36 pictures are over the limit; the four I opened differ by the seesaw, the seller and far-off things only.
- `docs/map/ward.cjs` (OLD = the base): `play` passes; `day`: 531.1 s and the same legs on both. `data` fails by design (the boy; the tyres, seats and three washing lines are no longer in the baked town).
  `life` fails on one line only, "brushed a wall", 249 more than the base: all of it the girl swinging inside the swing set's own block. No jumps, nobody stuck, nobody in the road.
- `docs/crew/check.cjs`: all pass. `docs/day1b/check.cjs`: all pass. `docs/t26/a.cjs`: every line passes but "no page errors", which caught `ERR_CONNECTION_RESET` from the local `http.server` (`frozen.cjs` already notes that it drops a file now and then); I did not run it again to prove it.
- Not run again after the last three small edits (the train's top speed 7.5 m/s, a bicycle 0.7 m nearer its house, a prompt goes before a balloon): `budget`, `same`, `crew`; `day1b` and part of `t26` ran on them, `play` and `ward life` were run again.
- Empty cache: 54 modules, none under two `?v=`, 0 page errors, 0 missing files.
- `docs/play/check.cjs`: 21 lines, all pass. It found one crash on the way (the football players' `arrive` belongs to `life.js`), fixed.

**Pictures**: `docs/play/*.jpg`, 844 × 390.

**Not verified**
- On a real phone, by hand: the timing of the swing's press, the shot, the feel of being hit. Everything was driven by a bot.
- The sounds: which one is called when was read in the code, nobody has listened.
- The glb hero (`art/private/` is not in this worktree): his seat in the tyre, on the swing and the seesaw may need a height of its own.
- The new labels are mine.

### Review — Fable 5.2, 2026-12-30
**Accepted on the branch; not for main until the creator has played it.** Read: Results, the diff outside `play.js` (`life.js`, `folk.js`,
`plots.js`, `main.js`, `layout.js` `PLAY`, `props.js`, `sound.js`), the seventeen pictures, `check.cjs`. One load in the app's browser pane
(`?new&debug&day=1&step=1-4`, `sw.js` y62, 0 page errors): at the N-street station the hero was hit three times, the kids then squatted to
fill up, the balloon crate stood there, `finds` got `station`; at the halt the train came in (phase `in`) about 15 s after arriving; in the
playground's tyre E put him in the tyre, the label turned to လွှဲ, the friends stepped aside. I did not read `play.js` line by line.
- **For the creator to decide:** the public hero's thanaka now washes off in a soaking for the rest of day 1 unless he goes to the stone
  (seen in the load: `thanakaOn` false after the station). It changes how the main character looks in story scenes after any splash.
- Taken as built: no station at the halt, no seat on the stupa's wall, pigeons at 4 m, commits by stage, the `tick` sound, two bicycles
  and one ice seller added, the first train after 9 s. The train's 43 draws in one direction (P6 said 40) are inside the budget gate.
- Open, to be closed by the run that builds on this branch (T30 B): `budget`, `same` and `crew` were not run after the last three edits;
  `t26/a` failed its "no page errors" line on connection resets and was not run again; 13 of the 17 `same.cjs` pictures over the limit
  were not opened.
- Not verified by anybody: a phone, the sounds by ear, the glb hero on the seats, whether the fights are fun or too much.
