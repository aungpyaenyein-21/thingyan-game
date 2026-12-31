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
