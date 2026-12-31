# T36 — Moving: the friends keep his pace and pass through each other, go and play when he stands, and what a kid can jump is jumped

Design (Fable 5.2, 2026-12-31) for issues #99 and #102. Built by Opus; nothing here is built yet. Base: main `8fb4433` (T32 and T33 are in; sw y66). This track takes **sw y71**; module `?v=` numbers go up from main's and are renumbered at merge if another track lands first.

What the creator said: when he is fast the friends cannot keep up and move stop-and-go: he runs, all run; he walks, all walk; he stops, they stop round him. When they gather they bump and run on the spot, "like a bug": let the five pass through each other. If he does nothing for about 30 s near something to play with, they should go and play there: they are kids, and the player learns it can be done. The blocks down the middle of the road must be jumpable, so must anything a kid can jump, and what can be climbed should be climbable.

Measured today (main's content): the hero's ordinary gait is `jog` (2.62 m/s); `yangon/crew.js` gives the friends only `walk` (1.59) or `run` (3.81 × body size). After 7 s of jogging they are 4.4–6.5 m back (designed 1.4–4.1); the smallest one's run (3.17) is slower than his (3.81). In the 3 m side lane one of them ran on the spot for 2.4 s of 3.5 s and was then teleported (the 3 s rescue); `apart()` keeps everybody .62 m apart while the lane queue is .63 m apart. Solids are flat boxes without a height and the jump is a pose (the root stays on the ground; the arc is about .44 m at his size). The median is one solid strip per run between four crossings 16–27 m apart. Of 738 solids, 30 are up to .35 m high, 26 are .35–.7 m, 161 are .7–1.1 m (mostly walls .96 m high, .18 m thick).

The work is five stages, one commit each, in this order. Each stage must leave the game playable.

## Stage 1 — the same pace
- **Gait.** While following and he moves, a friend's loop is **his loop** (`walk` / `jog` / `run`). One step faster (walk → jog → run) while the friend is more than 1.5 m behind its place on the trail; back to his loop when within .5 m.
- **Speed.** The friend's ground speed is **his current ground speed** × a catch-up factor: 1 at its place, rising to 1.25 at 2 m behind, .85 when nearer than its place. Body size no longer sets the speed while following. The step rate is scaled by the same ratio as the ground speed against that loop's natural speed for that body, so the stance foot stays planted (`chibi.js` ties them: find the one multiplier that scales both; do not add a second gait table).
- **The line.** `LAG` becomes 1.1, 1.8, 2.5, 3.2 m. When he starts from standing they start within .2 s (their place on the trail is ahead of them at once; no waiting until they are 2.5 m behind).
- **He stops.** After .3 s still (today .7) they go to their slots **at a jog** and stand within 1.5 s. Where the slots are not clear (a lane) they close up on the trail as today.

## Stage 2 — through each other, never on the spot
- `apart()` moves a pair only when **both stand** (neither has moved for .3 s): then they drift apart at no more than .6 m/s until .62 m. While either of the five walks, nothing pushes: they pass through each other and through the hero. A friend who is `paired` or in a one-shot or held is never moved, as today.
- **No running on the spot.** A friend who makes less than 20 % of its intended way for .4 s stops, stands (`idle`), and tries again after .6 s. The rescue jump to the trail happens only when the friend is outside the camera's picture or more than 16 m away; never in view.

## Stage 3 — heights, and a jump with a body
- **Data.** `solid(x, z, w, d, h)`: `h` is the top over the ground there; no `h` means as high as a house. `collide(p, feet = 0)` lets `p` through a solid whose `h ≤ feet + .04`. Every caller that does not pass `feet` behaves exactly as today (passers-by, pets, the checks).
- **Where heights come from.** Kit parts placed by `put()`: from the part's own box in `town.glb` at load, times its scale (no table by hand). Code-built solids in `set.js`: the median strips get .26; the others only where the builder is sure; the rest stay without `h`. Results list every solid with `h ≤ .75` and what it is. One that guards a way a scene counts on (the chase of 1-10, a mission's staging, the hidden marbles) keeps no `h`: say which.
- **The jump.** For the hero (and the friends in stage 4) the jump's arc moves from the pose to the body: the root rises and falls by the same curve the pose draws today (about .44 m at his size, .6 s in the air), and the pose no longer lifts him during it. While in the air `collide` is asked with `feet` = that height. Landing inside a solid's footprint is not possible: if the arc would end inside one, he is stopped at its edge as today.
- **What can be jumped:** `h ≤ .40`. The median is in. Higher things stop him in the air as they do on the ground.
- **A hop by itself.** If he keeps pushing against a solid with `h ≤ .40` for .25 s at a jog or a run, the jump starts by itself. The jump button and Space work as before.
- **The road.** Find out in `yangon/life.js` what the bus, the trishaws and the bikes do when a kid is in their lane. If they drive through him, they must brake for a kid within 3 m ahead in their lane (and sound what they have); the smallest change, reported.

## Stage 4 — the friends hop where he hopped
A friend whose way along the trail crosses a solid with `h ≤ .40` plays the jump and passes it with the same arc. Nobody else jumps.

## Stage 5 — standing on things, and going to play
### 5a. Climbing onto what can be climbed
A solid with `.40 < h ≤ .75` whose top is at least .5 m across both ways is a **top**. Pushing against it and jumping (or pushing for .4 s) he climbs onto it: a short pull-up (the existing poses; no new art), then he stands on it, the ground there being `h` for him while he is on it; walking off the edge or jumping brings him down. From the ground it stays a solid. The 1 m walls and anything thinner than .5 m are not tops. The friends do not climb.
**This sub-stage may be cut** if it puts stages 1–4 at risk: hand back without it and say so plainly.

### 5b. Going to play
- **When.** The crew follows, he is outdoors, no scene, talk, menu or mission is running (`acts.running` empty: the roaming between missions), and he has neither moved nor acted for **30 s** (each friend 25–35 s, dice of its own). Something to play with lies within 10 m of him with a clear way to it.
- **Who and what.** The two friends nearest to it go; the others turn to watch and cheer now and then (`watch()`, `joy`). Reuse `yangon/play.js`: a swing or a tyre (`partner` / `take` / `put`, one rides), a seesaw (two ride), a bench (sit), a pump (one pumps, one stands at the spout), a water station (`gangFights`: two throws each way with its kids), a puddle (jump in), the football (join the ring), the pigeons (run at them), a water-pot stand (drink). 8–15 s each, then the next nearest thing not yet used in this stop, or back to their slot.
- **It ends at once** when he moves or acts, when anything takes the crew (`follow(false)`, `put`, `ring`, a cue), or when a scene starts: `release`, off the seat, back on the trail at a jog. A scene must never find a friend on a swing.
- A friend's play counts for none of the player's finds.
- Dice of its own; never the town's `W.rnd()`.

## What must not change
What a mission does with the friends (cues, `paired`, `anim.one`, `anim.hold`, `crew.ring`, `crew.put`, hiding them in rooms), the passers-by, the pets, every way `docs/map/plots.cjs` walks, the scenes' places. The 1 m walls stop everybody.

## Checks
New `docs/moving/check.cjs` (one browser, at the game's own pace where keys are held):
- Football ground, jog 7 s: every friend within 1 m of its place on the trail at the end, its loop the hero's for ≥ 80 % of the time; run 5 s: nobody more than 5 m back; he stops: all four stand in their slots within 1.5 s.
- Side lane, jog 3.5 s, stop, back 2 s, stop, four times over: 0 s on the spot, 0 jumps of more than 1.5 m in the picture.
- The median at three places between crossings: Space carries him over; pushing for .4 s carries him over; the four friends are across within 4 s; a passer-by's `collide` is still stopped; a 1 m wall still stops him in the air.
- Tops (if built): onto a crate and off again; not onto a wall.
- By the swings, standing 36 s: at least one friend rides; he moves: all four follow again within 3 s; a scene started while one rides: nobody is on a seat on its first frame.
- 12 s by the main road in a lane: the bus stops before him.

Then the round: `crew`, `play`, `day1b`, `mood`, `t26/a`, `first`, `map/plots.cjs`, `map/ward.cjs`, `map/budget.cjs`. `map/same.cjs`: data and dice must be the same as main but for the new `h`; play will differ where the friends walk: say which scenes.

## Open with the creator
- Should the friends go and play inside a mission too (for example while the cat is searched for)? Built: no.
- Are the 1 m walls to be climbed one day? Built: no.

## Blind review (a fresh Fable, 2026-12-31, on the problem, not on this design): what it changes
Where a point below differs from the text above, **the point below wins.**

- **M1. Solids are never removed or reordered.** Their indexes carry meaning: `set.js` (`L.blocks`, and near line 235), `green.js` near 110, `padauk.js` near 86. A height is added to a solid where it stands.
- **M2. A class, not metres.** A solid is either **hoppable** or not (`solid(x, z, w, d, { hop: true })`); `collide(p, up = false)` lets `p` through hoppable solids when `up` is true. Never read the height from `p.y` (it carries `W.lift`; probes pass 0). Hoppable are: the median strips, and the kit parts whose top is ≤ .40 m, as **a list by part name in `yangon/kit.js`**, made once by a script from `art/town.glb` and kept in the file (the glb arrives after the solid is made, so it cannot be asked at build time). Results list them all.
- **M3. The air window.** `frame()` passes `up` only while the jump is in the air. The glb hero's jump is lower and shorter than the procedural one (about .35 m, .46 s against .6 s): the class makes the height irrelevant, the time does not. A walking jump covers .73 m and the median's band with the body's .3 m either side is .94 m: so **while in the air over a hoppable solid he moves at 2.2 m/s at least**, and if he still ends inside one he is put out **the way he was going**, at no more than 3 m/s, never by the nearest face.
- **M4. The button only.** No hop by itself (it would fire in the chase of 1-10, where `main.js` reads `one !== 'jump'`). Stage 3's "a hop by itself" is dropped.
- **M5. The trail over a hop.** The friends' rule "his own path is safe" breaks: trail points over the median fail `free()` and `clear()` in `crew.js`. `record()` marks the points he passed in the air; on those a friend plays the jump and its `collide` and `clear` are asked with `up`.
- **M6. The follow rule, sharper.** Speed = his speed × (1 + .3 · clamp(err / 1.5 m, −1, 1)), err being the friend's distance behind its place along the trail. It is applied as **one pace factor in `gaitOf()`** (`chibi.js`), kept within .75–1.3, which scales step rate and ground speed together. The loop changes one gear only after the factor has sat at its limit for .5 s, and back with the same wait. The pace factor is put back to 1 whenever the crew is not driving the friend: `anim.one`, `hold`, `paired`, `follow(false)`, `busy()`. **Two abreast**, .45 m either side of the trail where that is free, the pairs 1.3 m and 2.3 m back, Cho Cho (the slowest) in the front pair; single file where it is not. They stop a little apart in time (.1–.25 s each).
- **M7. The lane queue** stands at explicit .8 m steps (today `LAG × .7` gives .63 m against a personal space of .62 m: that is the jam). The standing drift moves only two idle friends nearer than .45 m, at .4 m/s at most, and only onto a point `free()` accepts. The hero is never pushed.
- **M8. On the spot.** The loop comes from what he really moved after `collide`: under 30 % of the intended speed for .15 s is `idle`. `crew.js` returns early on `busy()` and leaves a run loop playing: set `idle` there.
- **M9. Going to play lives in `yangon/play.js`**, which owns `go`, `take`, `release`, `put`, `off`, `held` and already frees everything when its `ok()` goes false. Reused as they are: `sitOn`, `sitHere`, the bench's "beside" block, `scare`, `ringOf`, `soak`. `ride()` and the seesaw's step are closures over the hero and need opening; the station's fight aims at the hero throughout: the friends throw and the kids flinch (`kidHit`'s branch for others), nothing more. A friend takes the nearest thing within **12 m** to which **its own straight line** is clear (`go()` cannot find a way round). A third dice. `nearFriend` must skip `held` friends, or the hero's own partner, pump or ride could take one who is seated. It never starts when `ok()` is false, the crew does not follow, ambient is off, hands are full or `doing` is set; it ends on `W.steer`, any one-shot of the hero, `start()` and `W.onAction`. It calls neither `found()` nor `joy()`.
- **M10. A flag of its own.** `paired` already has three owners (`pair.js`, `m3.js`, `play.js`); a friend at play carries `playing`, and `release()` never clears a `paired` it did not set.
- **M11. Tops (5a)** use a height of their own, eased, not `W.lift` (`main.js`, `padauk.js` and `play.js` set that to 0); the camera's target follows it. Still the last sub-stage, still the one to cut.
- **M12. Checks.** `docs/crew/check.cjs` asserts pairs at least .45 m apart, .55 m at a stop, and no jumps of place: those lines are rewritten to the new rule and Results say so. The new check is frame-stepped (the frozen clock), and adds: each friend's speed against his and its gap after 7 s and 30 s at walk, jog and run; gear changes per minute; crossings of the median at walk, jog, run and from standing, at several places; the largest push in one frame; no crossing without a jump; `S.finds` unchanged by the friends' play; `map/same.cjs` data and `map/plots.cjs` the same as main.

**Not taken:** tagging the median alone at first (the creator asked for everything a kid can jump; the list by part name costs one script).

**For the creator after the build:** whether the friends should go and play inside missions too; whether a hop should also start by itself on a phone.

### Results (build)

Built on `claude/moving` in the order of the stages, one commit each (1, 2, 3, 4, 5b), then small commits for what the checks found, by Fable 5.2 in a cloud container without a GPU. **Sub-stage 5a (climbing onto tops) is cut**: nothing of it is built. sw `y71`.

#### What stands

- **Stage 1, the same pace** (`chibi.js`, `yangon/crew.js`). `anim.pace` is one factor in `gaitOf()` on walk / jog / run (step rate and ground speed together, kept within .75–1.3 by the crew); `speedOf(loop)` gives a loop's speed for a body. A friend's loop is the hero's; its speed is his ground speed × (1 + .3 · min(1, err / 1.5 m)), never more than its own loop × 1.3. A gear up needs the pace at its limit for .5 s **and** more than 1.5 m behind its place; a gear down the pace under .75 for .5 s; back to his loop within .5 m of its place, with the same wait. When he changes loop they change at once. Two abreast (± .45 m, 1.3 and 2.3 m back; Cho Cho and Nga Zwe in front, May Thu and Phoe Kyaw behind) where the place beside the trail and the way to it are free, eased into single file (1.1 / 1.8 / 2.5 / 3.2 m) where not. After .3 s still (+ 0–.15 s each, dice of the crew's own) they go to their slots at a jog. `SLOT` is as on main. The pace is put back to 1 on `anim.one`, `hold`, `paired`, `playing`, `follow(false)`, `busy()`, in a room.
- **Stage 2, through each other** (`crew.js`). `apart()` is gone. `drift()` moves only friends who have stood for .3 s: two nearer than .45 m drift apart at .4 m/s at most, and one who stands on the standing hero steps off him; only onto a point `collide` does not move at all; the hero is never moved. The lane queue stands .8 / 1.6 / 2.4 / 3.2 m behind him. A friend that makes under 30 % of its way for .15 s (and three frames) stands, and tries again after .6 s. When he goes slower than a friend's slowest walk (he creeps along a wall, sneaks) it takes a few steps and waits until it is .3 m behind. A friend more than 16 m off is put on the trail at the first point the picture does not show (in its slot round him when all of the trail is in the picture). One that has been stuck for 3 s is moved the same way only when the camera shows neither it nor that point. **After a cut** (he is moved more than 3 m in a frame: a scene, a check's bot) a friend more than 16 m off, or with something between it and him, is put in its slot round him at once, as after a reload; main walked it over and put it on the trail after 3 s of making no way, in view. Nothing else moves a friend in view. A friend that cannot reach its place while he stands stays where it is until he moves. Two abreast looks 1.5 m ahead along the trail and is back in single file before the way narrows; a friend beside the trail that runs against something first goes back onto the trail. A target is never nearer to a wall than a body can stand (a scene may have stood him there). On `busy()` a friend the crew was moving stands. A friend's own idle splash or hop is dropped the moment he moves.
- **Stage 3, a class of solids and a jump over them** (`world.js`, `chibi.js`, `set.js`, `plots.js`, `play.js`). `solid(x, z, w, d, { hop: true })`; `collide(p, up = false)` skips hoppable solids when `up`; `W.hopAt(x, z)`. Nothing is removed or reordered: 738 solids as on main, 7 of them with `hop`. `anim.air` is true while the jump one-shot is off the ground (procedural .14–.755 s, glb .17–.63 s). `frame()` passes it to `collide`; once he is over a hoppable solid he keeps the way he took off (the stick is not read) at max(his speed, 2.2 m/s); if he is still in it when he lands he is carried on at 3 m/s; if its far edge is more than 1.3 m off his way (he went along it) or something holds him for .6 s, the nearest face after all. No hop by itself.
- **Stage 4, the friends hop where he hopped** (`crew.js`). `record()` keeps the hoppable solids he was over in the air (solid → the trail's arc). A friend whose way runs into one of those within 1.5 m of its own progress plays `jump` (.15 s of its speed + 8 cm before it); while that is in the air its `collide` is asked with `up`; over the block it keeps its way like him; then it goes on from the first trail point on its side. One hop takes it over one block. A place or queue place on a block is moved on to where the trail leaves it; when he stops just over a block the queue is squeezed between the block and him.
- **Stage 5b, going to play** (`play.js`, a little in `crew.js`). Toys: 3 tyres, the swing set's free seat, 2 seesaws, every bench seat of `PLAY.SEATS`, 2 pumps, the water stations, every puddle, the football ring, the pigeon flocks on the ground, 2 water-pot stands. A friend at play carries `playing`; `take(c, true)` sets that and not `paired`; `release()` clears `paired` only where this file set it (`ours`). `nearFriend` skips `held` friends. It never starts, and ends at once, on `!ok()`, `crew.following` false, ambient off, hands full, `doing`, `W.steer`, a one-shot of the hero other than `shake`, `W.frozen`, `hud.busy()`; it also ends on `start()`, `W.onAction`, and `crew.onTake` (called by `follow(false)`, `ring`, `put`). The watchers are turned by `m.look` (crew.js faces that instead of him) and cheer through `crew.idle()`, which he cancels by moving. No `found()`, no `joy()`. Dice of its own (`rnd3`); the toys' steps do not roll play.js's own dice.

#### The numbers (docs/moving/check.cjs, frozen clock, 60 frames a second, the procedural hero; 61 lines, all ok)

Round the football ground, the friends in the order Nga Zwe, May Thu, Phoe Kyaw, Cho Cho:

| | he makes | each friend makes (m/s) | its loop is his (%) | gear changes | gap to its place at the end (m) | after 7 s | farthest behind him (m) | all in their slots after he stops |
|---|---|---|---|---|---|---|---|---|
| walk 7 s | 1.58 | 1.65 1.62 1.70 1.88 | 92 89 92 36 | 0 0 0 2 | .13 .44 .15 .43 | the same | 3.19 | .93 s |
| jog 7 s | 2.60 | 2.79 2.78 2.85 3.01 | 98 95 98 100 | 0 | .13 .13 .13 .13 | the same | 2.99 | .97 s |
| run 5 s | 3.76 | 4.11 4.16 4.20 4.49 | 96 94 97 100 | 0 | .06 .06 .06 .06 | – | 2.93 | .88 s |
| walk 30 s | 1.59 | 1.54 1.64 1.55 1.70 | 93 96 92 85 | 0 0 0 2 (4 a minute) | .03 .32 .03 .28 | .13 .44 .15 .43 | 3.19 | .88 s |
| jog 30 s | 2.61 | 2.56 2.74 2.56 2.79 | 96 99 95 100 | 0 | .17 .28 .17 .27 | .13 .13 .13 .13 | 2.99 | .95 s |
| run 30 s | 3.80 | 3.73 4.01 3.75 4.05 | 97 99 97 100 | 0 | 0 .14 0 .12 | .19 .45 .19 .43 | 2.93 | .90 s |

They make more than he does in the short laps because they start from their slots, behind their places. Cho Cho's slot is the hindmost and her place is in the front pair: at a walk she is more than 1.5 m behind at the start and jogs up (M6's gear rule; 36 % of a 7 s walk in his loop), which is why the 80 % line is judged at a jog and a run only. Measured on main before: 4.4–6.5 m back after 7 s of jogging.

- **Side lane**, jog 3.5 s, stop, back 2 s, stop, four times (2016 frames): no frame of a walking loop that makes under 30 % of its way, 0 times stopped by something, 0 jumps of place in the picture, the largest move of somebody who stands in one frame 0 cm (the drift allows .67), nobody in a solid, two friends .07 m apart while walking (they pass through each other), .47 m apart two seconds after the last stop. Main: 2.4 s of 3.5 on the spot and a rescue jump.
- **Median**, 14 crossings (x −12, 5, 26; walk, jog, run with Space .35 m before it, and from standing against it: Space, then the stick; two of them northwards): he is over 14 times; slowest over the block 2.2 m/s (the walk: lifted from 1.59); the four friends are over .4–2.0 s after him; nobody crosses without a jump; nobody stands in the block's band (3 frames in all a friend that came down on it was carried off, M3); no jump of place. Pushing against it 1.5 s without Space: nobody over. `collide(p)` at (5, 9.4) is put out, `collide(p, true)` is not. A compound wall (.96 m, at 14.5, −9.6): a run and a jump at it, 37 frames in the air, he stands before it.
- **Play**, he stands 1.5 m in front of the swing set's free seat: the first friend goes after 27.0 s (never before 25); at most 2 at play; Cho Cho rides the swing for 8.1 s of the 36, Nga Zwe sits on the playground bench; the others cheer once; he moves: all four are off their seats and following again in the next frame (.03 s) and within 1.5 m of their places .87 s later; `S.finds` unchanged (empty); `acts.start('1-4')` while Cho Cho rides: nobody at play or on a seat in the same tick, nor on the next frame.
- **Every kind of toy once** (their patience set to nothing, everything else marked as played): tyre, swing, seesaw (two friends), bench, pump (two), station, puddle, football, pigeons, water-pot stand: a friend is at it 1.0–4.1 s after it sets out; he moves: all follow again within .03–.82 s, and are within 1.5 m of their places after .7–1.7 s (3.6 s from the station, 5.0 s from the pump: they went 6–7 m away and come back at his loop, 1.3 × his speed at most); nobody ends in a solid; `S.finds` does not change while they play.
- **Road**: see below.

Pictures in `docs/moving/`: `pace`, `lane`, `median-he`, `median-friends`, `wall`, `play`, `play-scene`, `road` (drawn by swiftshader).

#### The hoppable solids (7 of 738) and what each is

| where (x, z) | size | what | made in |
|---|---|---|---|
| −35.65, 9.4 · −12.7, 9.4 · 4.8, 9.4 · 26.5, 9.4 · 51.65, 9.4 | 24.7 / 16 / 13.8 / 24.4 / 20.7 × .34 | the five runs of white blocks down the main road, top .31 m | `set.js` |
| −32.6, 56.6 | 4.2 × .6 | nine bamboo canes lying on the ground in the south-west yard, top .33 m | `plots.js` |
| −20.1, −16.3 | .62 × .44 | the crate of water balloons, .36 m with the balloons | `play.js` |

The last two are not in M2's list ("the median strips, and the kit parts"): I am sure of their height and the creator asked for everything a kid can jump; drop the two `{ hop: true }` if that is too much. Only the median was crossed in the check.

**The kit list** (`plots.js` `HOP`, made by `node docs/moving/tops.cjs`, top ≤ .40 m at scale 1): `tyre_swing laundry_line drain_slipper drain_grate drain_plank drain_cover_broken drain_cover drain_run paper_boat drain_sludge drain_end drain_slab rail_track`. `put()` marks a part's foot hoppable when the part is in the list, lies on the ground and is not scaled up. **Today that marks no solid**: none of the thirteen is put down with a foot (the drains' solids already stop nobody, T32; the tyre and the washing hang; `rail_track` lies under the one solid that keeps everybody off the line, which stays as it is). The script prints every part's top, width and depth.

Looked at and **not** marked (top ≤ .8 m, measured from the built town's meshes inside each solid's box): the two noodle tables by the mohinga stall (.39 m; people eat at them), the amplifier (.75; `L.AMP.solid` is the mission's own prop), the bamboo bench by the home door (.51), the thanaka stone (.56), baskets and crates in the market (.5–.62), the frond piles in the south-west yard (.61), the low green-topped walls (.78, .16 m thick), the water drums (.79). No hoppable solid stands on the way of the chase of 1-10 (the yards' lane, z ≈ −1.5), by a hidden marble, or where a mission stages anybody.

#### What the vehicles on the main road do when a kid is in their lane

Nothing was changed in `yangon/life.js`. They do not drive through him: `blockedAhead()` stops the bus and the cars for "you" within 1.9 m ahead in their lane (the bus at once, a car braking at 9 m/s²), the bikes and the trishaw within 1.4 m, and never start again while he is there ("never through you"); a car that has stood sounds its horn and says 「ပီ ပီ!」 every 4 s, a bike or the trishaw rings every 3 s; the bus has no sound of its own for this. Measured: he stands in the bus's lane at (11.6, 7.25); the bus comes after 11.4 s, stops 2.06 m before him and waits the 12 s he stands there; he is moved 0 cm. For anybody else in the lane (a friend too) they stop the same way but squeeze past after 12 s (cars, bus), as on main; the design asked for the kid, so that is left.

#### Different from the design

1. **The arc stays in the pose.** Stage 3's text moves the jump's arc to the root; M2 and M3 made the height irrelevant (a class, and the air window), so the root stays on the ground and the pose draws the arc as before (the blob shadow, the bubbles and what reads `position.y` are untouched). `anim.air` is the window.
2. **The list of hoppable parts is in `yangon/plots.js`, not `yangon/kit.js`.** `kit.js` is the kit page of `kit.html` and builds a world when it is imported; `put()` lives in `plots.js`.
3. **A gear up also needs 1.5 m behind its place** (stage 1's text) besides .5 s at the limit (M6), and the ground speed is held to the loop's 1.3: without both, Cho Cho changed gear at every start at a jog.
4. **A jump under way survives the start of a walk** (`world.js`): `setLoop()` dropped the one-shot when the loop changed from idle, so Space and then the stick did nothing at the blocks.
5. **Slower than the slowest walk** the friends go in short steps (they did before T36 too); the pace factor has no room for it.
6. **A friend further than 8 m from him goes 1.3 × faster still** (inside its loop's limit), as T27 R's `hurry` did.
7. **5b:** who goes is each friend's own patience and its own nearest thing (M9), not "the two nearest to one thing"; things for two (seesaw, pump) are taken only when nobody is at play yet. A friend at the station only throws (M9). **`shake` on the hero neither resets the 30 s nor ends their play**: the friends' own idle splashing wets him every few seconds where they stand close, and with "any one-shot" nobody ever went. The seesaw's plank now turns with its riders (`stepRides`): on main it stayed at its first tilt while the riders went up and down; the friends' ride needed it and yours gets it too.
8. **Checks:** "pushing for .4 s carries him over" became "pushing without Space carries nobody over" (M4). "0 s on the spot" is judged as: no stretch over .17 s (M8 needs .15 s to see it); it measured 0. "All four follow again within 3 s" is judged as: off the thing, on their feet, in their place or in a walking loop on the way to it; when within 1.5 m of the place is printed. The 80 % loop line is judged at a jog and a run (see the table).

`docs/crew/check.cjs`, the lines rewritten (M12): "two people closer than 0.45 m in under 2 % of the frames" → printed, not judged, and instead "nobody who stands is moved faster than the drift (.45 m/s)"; "teleports ≤ 1" → "no jump of place in the picture" (one out of it is how a lost friend comes back); "stop: nearest ≥ .55 m" → "≥ .44 m" (what the drift keeps).

#### Cut

- **5a, tops: all of it.** Nothing climbs. (A crate to try it on, when it is built: the stacked plastic crates of the loading yard, solid 150, 1.2 × .9 m, top .62.)
- Nothing else of the design.

#### The round (cloud container, 4 cores, swiftshader; one browser at a time)

The three.js CDN is not reachable from this container: the pages got the same three@0.170.0 from npm through a Playwright route, and `--use-angle=metal` was swapped for swiftshader the same way. No check file was changed for that. `main` (`8fb4433`) was served on a second port as the base.

| check | result on the final build | runs |
|---|---|---|
| `docs/moving/check.cjs` (new; frozen clock) | **61 ok, 0 fail** | 9 full runs while building, the last three on the final code |
| `docs/play/check.cjs` (frozen clock) | **ALL PASS, 21 of 21** | 4 (the first two found what is listed below) |
| `docs/day1b/check.cjs` | **79 ok, 0 fail, exit 0** | 2 (the last two builds) |
| `docs/mood/check.cjs` | **ALL PASS** | 1 |
| `docs/map/plots.cjs` | **ALL PASS**, 30 ways (it walks with `collide(p)`: the blocks stop it as before) | 1, at stage 5b |
| `docs/map/same.cjs` `ONLY=data,dice,play` against main | data: **0 of 23 634 numbers differ**; the town's dice the same; dice: 22 656 numbers, 0 changed; play: see below | 4, the last on the final code |
| `docs/map/same.cjs` `look` | **not run** (the pictures of every district at high quality; nothing T36 draws stands still in them) | 0 |
| `docs/first/check.cjs` | FAILED 10; **main here: FAILED 9**, the same lines but one (its bot walks 1–3 m in its time at 2–3 frames a second) | 1 each |
| `docs/crew/check.cjs` `LEGS=0` | 4 FAIL; **main here: 4 FAIL** (see below) | 2 + 1 on main |
| `docs/map/budget.cjs` `PART=core Q=low` | **ALL PASS**: calls p95 940 ≤ 1,233, max 1,088 ≤ 2,042; triangles p95 1.24 M ≤ 1.36 M, max 1.48 M ≤ 2.71 M. The whole of it (every square of the ward, both qualities) was stopped after 17 minutes without a line: swiftshader | 1 |
| `docs/map/ward.cjs` `ONLY=data,life,play,day` against main | data **ok** (738 solids each where it was, 0 new; 296 585 mesh corners, 0 moved), life **ok** (6 min of the street: 0 jumps, nobody stood 8 s in a road), play **ok** (all ten steps to their ends in main's frame counts), day jog: played to the end in 530 game seconds (main 532), the gang at most 7 m off on any leg, 1 pop in view (main 1, the same one). **1 FAIL: "1 step through a wall (main 0)"**: Nga Zwe at (4.5, .9) in 1-9, by the mandat's floor, a solid that is put down during the scene. Not looked into. `look` not run | 1 |
| `docs/t26/a.cjs` `ANGLE=swiftshader` | **not judged**: stopped after 15 minutes at 4 ok, 2 FAIL, both in its first part (`mode`: "then the prologue goes on (the title lifts)" and a `page.tap` that timed out after 30 s), still before the first mission. It plays in real time; here that is 2–3 frames a second. Not run on main | 1, not to its end |

**What the round found, and was fixed:** (1) with "never in view" and my own "nor at a place in view", friends more than 16 m off after a cut were never brought back: `play/check.cjs` failed the pump and the bench, and `same.cjs` showed them up to 65 m from where main has them. Now a cut puts them round him (above). (2) After a cut into a small yard no slot was clear and the five stood on one spot, where a friend's idle splash wet him at once (`play/check.cjs`, the thanaka): each now takes a free spot of its own. (3) A friend's own idle splash kept the 30 s from ever running out (5b).

**`same.cjs`, play.** All 15 runs end at the same step after the same number of frames as main. The same frame by frame: `pro`, `1-3`, `1-10`, `1-11`. `1-2 → 1-4` differs in its last 24 frames only (the four start to follow: ≤ 5 cm). The others differ from frame 6 in where the friends are, and with them the passers-by (the town's dice are rolled by whom the water meets), sometimes the talk camera and the pets: `1-4`, `1-5` (also bolt, tiptoe), `1-6` (also slow), `1-7` (also slow), `1-8`, `1-9`. The friends are up to 10–18 m from where main has them in the runs where the check's bot cuts him to the next spot: main leaves them behind there (up to 15 m from him for seconds), now they are round him (5–6 m at most). The hero differs by ≤ .42 m in `1-4` (frames 234–276) and `1-9` (894–1230), by ≤ 1.8 m in `1-5:bolt` and `:tiptoe` (2502–3258); I did not find out why (the bot steers by the camera, which differs there).

**`crew/check.cjs` on this machine** runs at about 2.4 frames a second with `dt=.2`, and its hero does not finish the route in its 300 s on either build (45 and 48 of 54 waypoints). Main: route, "through a wall" 59 of 724 frames, "closer than 0.45 m", "teleports 2" fail; the stop passes. New: route, "through a wall" 76 of 706 frames (half-metre steps past corners; at 60 frames a second the new check finds nobody in a solid), and both lines of the stop fail: three friends were 4.4–4.7 m from him with something between, two of them on one spot, 8 frames after he stopped. **That stop needs a run at a real frame rate on the Mac before it is believed either way.**

#### What nobody has verified

- **Anything at a real frame rate or on a GPU.** Every number above is from the frozen clock (60 frames a second, not drawn) or from swiftshader at 2–3 frames a second. `crew/check.cjs` and `first/check.cjs` could not judge here; **`t26/a.cjs` did not get to a mission, so the missions' timing with the new following (1-5's cat above all, where he sneaks and the friends now go in short steps) is unverified.**
- **The glb hero** (`art/private/` is not here): his shorter jump (.46 s in the air) over the blocks, and the friends behind him.
- **A phone:** the stick's walk band, the jump button, 30 frames a second.
- **By eye:** the friends' gait at pace .75–1.3, two abreast turning into single file, the hop, and every toy but the swing and a bench (the seesaw, pump, station, puddle, football, pigeons and water-pot stand ran without an error and ended clean; nobody looked at them).
- **The bamboo canes and the balloon crate** are marked hoppable but were not hopped in a check.
- **A friend that is stuck in view** (something between it and him, he stands) now stays where it is; main moved it after 3 s. Where a scene hands the crew back with a wall between a friend and him (no cut), that friend waits until he walks or it is out of the picture. I found no such scene in day 1's runs of `same.cjs`, but did not look at every one.
- `same.cjs` `look`, and `map/ward.cjs`' pictures.
- **The push.** This session's GitHub identity has no push access to the repository (fetch works): the commits are local to the container. See the hand-off message.

