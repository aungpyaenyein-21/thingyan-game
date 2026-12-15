# T21 — what still has to be verified (hand-off memo for a checking session)

Repo: thingyan-game. Branch `claude/motion`, worktree
`/Users/rd/Desktop/work space/thingyan-game/.claude/worktrees/agent-a6bd42db2d58c723f`.
Commits: a894f41 (plan), ccb5076 (phase 1: `motion.html` tuner + the tuning hook), then one commit with
everything below (phase 1b). Phase 1b was checked by eye in `motion.html` only (filmstrips + a few
measurements). No check script has been run on its final state.
Read `CLAUDE.md` first (`?v=` chain, no `//` inside one-line expressions, `art/private` never committed).

## Where things stand (end of 2026-12-13)
- Code: branch `claude/motion` (pushed; no PR yet). Everything in 5a–5v below is on it. Nothing has been run
  through the check scripts. `origin/main` has moved (see item I): merge first, then verify.
- The creator's status list: `docs/MOTIONS.md` on branch `claude/motions-day1-status`, PR #69 (docs only, open).
  Day 1, three kids: 34 done · 0 code-exists · 17 no code. Each motion was shown to the creator in
  `motion.html` and pushed after his OK, one at a time. `startle` (5v) is built and pushed but NOT yet OK'd.
- Still to build (day 1): two-person carry (speaker), ladder carry / climb / pick blossoms, the huddle,
  catch the towel, go to bed; Nga Zwe: put the bowl down by the road, bare-hand splash, pat himself down,
  eyes on the ground + clenched fist; May Thu: open / close the book, whisper. None of the new motions is
  wired into a scene yet.
- To look at the work: serve the worktree without caching (the files changed after the `?v=` bump) and open
  `motion.html`; default model `art/private/hero-face.glb` (not in git).

## What changed in phase 1b
Files: `chibi.js`, `gltfchibi.js`, `world.js`, `motion.js`, `motion.html`, `motion/hero-glb.json`.

1. Natural gait layer — `chibi.js` `_gait()`, `GAITS`, `legIK`. Used only when
   `ch.tuning.loops[<walk|jog|run|push|carry>].gait > 0` (so: the glb hero with `motion/hero-glb.json`).
   Ankles are placed and the leg is solved by 2-bone IK; the step length follows ground speed / cadence
   (`anim.slip` > 0 when the legs cannot cover it). jog / run have a flight phase.
   New tuning keys: `gait` (0..1), `width` (0..1), `roll` (×). With gait on, `_tune` skips `leg`, `knee`,
   `bounce` (the gait layer reads `knee` and `bounce` itself; `leg` is unused).
   The kid hop-skip (`_nimble`) is off when `run.gait > 0`.
2. Bucket grip — `gltfchibi.js` step 5b: `ch.grip` (grip point in the left hand's frame, from the hand's
   own skinned vertices), the handle torus turned 90°, the bucket scaled to clear the ground
   (≈ .65 for this model), `bucket.userData.pour = true`. `chibi.js` places the bucket at `ch.grip`.
3. Bucket throw for the glb hero — `chibi.js` `_heave()` + `HEAVE` keys: both arms reach the bucket by IK
   (left hand on the handle, right hand low on the wall, then on the base). `_splash` brings the arms back
   after t = .6 when `ch.grip` is set. The old path now uses warped time (`oneT / _dur()`).
4. Water — `chibi.js` `bucketPour()` (exported); `_splash` sends `'splash'` once, then `'pour'` for a few
   frames (`bucket.userData.pourN`). `world.js` `emitFx`: a bucket with `userData.pour` pours from its mouth
   (16 drops with `'splash'`, the rest with `'pour'`, 64 in all); other characters are unchanged.
   `motion.js` has its own small drop renderer (a copy of the game's numbers) so the throw can be judged.
5. Sitting — new pose channels `legLy` / `legRy` (thigh twist) in `KEYS` and `_apply`; new loop `floor`
   (legs crossed on the ground; in `LOOPS`, `SEATED`, `GROUND`); `squat` uses IK for the glb only
   (`ch.glb`); `ch.groundK` fades out gltfchibi's stool lift (`raise`) on the ground loops.
5b. Balloon throw for the glb hero — `chibi.js` `_bigthrow` (new body pose when `ch.grip` is set: right
   shoulder back, step, hips then chest come round) + `_pitch()` / `PITCH` (right hand path by IK, called
   from `_apply`). Release still at t > .44 (`emit('throw', right hand)`), duration still .75.
5c. (after 84dfadf, uncommitted) The silver bowl for Nga Zwe — `chibi.js`: tool `'bowl'` (`ch.bowl`, built when
   `o.tools` has it; always shown full; rides on the right palm, forearm level: a carry layer in `update`),
   one-shot `bowl` (.85 s; `play('splash')` becomes `bowl` when `ch.tool === 'bowl'`): `_bowl` (body) +
   `_sling` / `SLING` (right hand by IK in arm lengths, so it works on the procedural kid too; the bowl's
   tilt). No scooping: the creator wants the bowl always full, like the bucket. Water: 8 drops with
   `'splash'` at t > .34, then `'pour'` at 200/s until t = .46 (about 30 drops); `bucketPour` now reads
   `userData.mouthY` / `mouthR`; `world.js` uses `userData.pour0`. No game character has `tools: ['bowl']`
   yet (cast.js `ngazwe` still has empty hands): tuner only.
5d. Jump for the glb hero — `chibi.js` `_jumpGlb` (called from `_jump` when `ch.glb`): feet planted by `legIK`
   in the crouch and the landing, push off the toes, lower (v 3.0, was 4.0; hips rise about a third of his
   height), one knee tucked, arms up and out, toes-first landing. Same length (`ONESHOT.jump`). `play()` skips
   the cross-fade for a standing glb jump (`blendT = 1`), and `groundK` is forced to 1 during it. Known: a
   jump started while walking still dips the feet about 1.4 cm during the cross-fade.
5e. Getting splashed, glb hero — `chibi.js`: `_flinch` (an upper-body layer in `update` while `hitT > 0` and
   `ch.glb`: forearms up, face turned away and down, lean back; the bucket arm only twitches; `soak()` now
   alternates `hitS`, the side he turns to) and `_shakeGlb` (called from `_shake` when `ch.glb`: flinch held
   ~.25 s, then a smaller, slower shake with feet planted by `legIK`, ending in a grin; drips from t .28).
   `play('shake')` on a glb starts with `blendT = .17`. In the game check: a hit while walking / running, a
   hit during another one-shot (layer only, no shake), many hits in a row, NPC kids are unchanged.
5f. Pick-up, glb hero — `chibi.js` `_pickGlb` (from `_pick` when `ch.glb`): the bend follows the height of
   `anim.reach.R / .L`'s target (root-local y: ≥ .3 = lean only, lower = hips and knees fold with the feet
   planted by `legIK`; no target = the ground). `groundK` forced to 1 and no cross-fade from standing, like
   the jump. Tuner: a box at ground / bench / chest height and `reachPick` copying carry.js's reach weights.
   In the game check real carry.js picks: the bowl from the bench (two hands, to the chest socket), an item on
   the ground, `deliver()` in yangon/main.js (plays `pick` with no reach target → ground bend).
5g. Handing over with both hands — new one-shots `offer` (1.5 s, small bow + held pause: 1-3 the bowl to Nga
   Zwe) and `handover` (1.15 s, head up, glad: 1-6 the blossom to grandma): `chibi.js` `_give` (body) +
   `_present` (both hands by IK, in arm lengths; not glb-gated because nothing played these names before).
   With tool `bowl` the bowl sits between both hands while it is offered. NOT wired into the game: carry.js
   `give()` still moves one hand and plays nothing; scenes 1-3 / 1-6 need to call these (and hand the prop to
   the taker at the hold). No blossom-branch prop yet.
5h. Held low posture — `chibi.js`: `anim.droop` (0..1, kept until set back) and `anim.away` (-1..1), smoothed
   into `droopK` / `awayK` in `update`, applied by `_droop` (head hangs, shoulders round, arms limp and
   barely swinging; `away` turns the face aside). Not glb-gated: nothing sets these yet, so 0 = no change.
   With a droop the walk is slower: cadence × (1 - .2 k) in `update` and `_gait`, ground speed × (1 - .28 k)
   in `speed` (measured: 1.14 → .82 units/s, slip 0). For 1-10 (standing, then the walk home) and 1-11
   (sitting on the floor: `droop` for 「…」, `away` for 「ပျော်တယ်」). The old `bow` / `lift` one-shots (cast.js,
   used for day 4) are untouched and still look too deep on the glb. Scenes do not set droop / away yet.
5i. Gestures on the glb — `chibi.js`: `_ikHand(side, x, y, z, w, unit)` lets a pose ask for a hand place for one
   frame (stored in `anim.ik`, solved in `_apply`, then cleared). `cast.js`: `_shrug` and `_scratch` have a
   `ch.glb` branch (shrug: hands out to the sides by IK, no forced face; scratch: the hand goes to the back
   of the head). `nod` was looked at on the glb and left as it is. `cast.js` changed after the branch's
   `?v=` bump: check its importers. The non-glb branches are untouched.
5j. Glance back — new one-shot `glance` (1.4 s, not STILL; `anim.glanceDir` 1 = over his left shoulder, -1 =
   right): head most of the way round, shoulders follow, a held beat. For 1-3. Not wired into a scene. Check
   it does not fight `anim.gaze` (T16 talk gaze adds to `headRy` in `_apply`).
5k. Hand to the ear — new one-shot `hark` (1.7 s, STILL): Nga Zwe at 1-4. The right hand goes to the right ear
   by `_ikHand` (ear offsets are for the glb head; on the big-headed chibi the hand will sit inside the head).
   Cho Cho's `listen` loop (cast.js) is untouched.
5l. Jump and reach — new one-shot `leap` (.98 s): `_jumpGlb(p, t, true)`: one arm straight up (the left one
   when the bowl is in the right hand), body long, eyes up, no knee tuck. Nga Zwe at 1-6. On a non-glb
   character `leap` falls back to the old `_jump`. Same planting / no-cross-fade rules as `jump`.
5m. Pointing on the glb — `cast.js` `_point` has a `ch.glb` branch: `anim.pointDir` (rad from straight ahead, +
   = his left) and `anim.pointDown` (rad below level, default .28); the arm by `_ikHand`, chest and head turn
   part of the way. Nga Zwe at 1-10. `talk.js` plays `point` as a talk gesture: on the glb it now points
   forward-down (pointDir 0) instead of level — check it still reads in conversations.
5n. May Thu writing in her book, on the glb — `cast.js` `_note` has a `ch.glb` branch: the left hand under the
   book's left edge and the right hand on the page by `_ikHand` (the book still snaps from the hand to the
   chest at k > .5, as before). `cast.js` now also exports `notebook`; the tuner (`hands: book`) puts the
   book + pencil on its characters and moves the pencil to the glb's ear (tuner only: her own model will
   need its own pencil / cap placement).
   `notebook()` on a glb with `ch.grip`: the book is carried by its top edge, flat against the leg
   (`bookHome` follows); while writing a glb holds it at (.03, .16, .25) on the chest, tipped -1.2.
5o. May Thu shielding her book — new one-shot `shield` (1.8 s) in `cast.js`: turn away, round the back, the
   book hugged to the chest (moved onto the spine at k > .45, home near the end, like `_note`), hands on it by
   `_ikHand` on a glb. For 1-2 (the bucket on the huddle). The old `refuse` loop is untouched. A one-shot
   ends by itself: if the scene needs her to hold longer, it must replay or the length must be a parameter.
5p. Tiptoe sneak — new loop `sneak` (`LOOPS.sneak`, f .87, speed from A .205; in the walk branch of
   `_loopPose` for the upper body; `GAITS.sneak` for the feet: `toe` = on the ball of the foot through the
   stance, `pHs` < 0 = toes land first, `crouch`). `_gait`'s `leg()` was generalised for this (`toe`, `land`):
   re-check walk / jog / run are unchanged (they have no `toe`; expected identical). `walking` in `update`
   now includes `sneak` (bucket arm rule, `_loadPose`). `motion/hero-glb.json` has `sneak: {gait 1, width .3}`.
   Measured on the glb: 1.0 Hz, .35 units/s, slide .9 cm. Without the gait (no tuning / procedural kid) it is
   the sine walk with the sneak upper body. Not wired to input or to 1-5 (the cat flees if the player runs).
5q. Shouting up — new one-shot `shout` (1.6 s, STILL): head back, hands cupped beside the mouth by `_ikArc`
   (a new helper: like `_ikHand` but the hand rises past the chest), only the free hand when the bucket or
   the bowl is held. For 1-4. The mouth offsets are for the glb head.
5r. For 1-5 (put the fish down, back off, wait): `anim.back` (the phase runs backwards in `update`: any gait
   loop steps backwards; the caller must move the root backwards by `anim.speed`) and, on a glb in the `squat`
   loop, the hands rest on the knees (an `auto` entry in `anim.reach`, set in `_apply` only when no one else
   holds that hand, cleared on leaving squat). Putting the fish down itself = `pick` with a ground target
   (5f). Check `anim.reach` is not left with a stale `auto` entry when carry.js starts a pick from a squat.
5s. Handing up — new one-shot `handup` (1.3 s, STILL): both hands up and a little forward by `_ikArc` (one hand
   with the bucket / bowl), eyes up; on a glb also up on the toes (legIK, same planting rules as `jump`). For
   1-7 (three cable coils to Ko Zaw on the ladder). No prop, not wired; the height is fixed (arm's reach).
5t. Fist in the air — new one-shot `cheer` (1.5 s, STILL): a dip, then up on the toes with one fist high by
   `_ikArc` (the left one when the bowl is held), the other fist at the waist unless it holds the bucket. For
   1-9. Same glb planting rules as `jump`.
5u. Freeze — `anim.hold` (in `update`: `dt` becomes 0 for the whole pose update while it is true, so loops,
   one-shots, blinks, the wet timer and `hitT` all stand still; `holdT` counts real time for a small jolt).
   For 1-9 (the whistle). Things outside the animator keep running: world.js water already in the air,
   carry.js timers. A hold that starts mid-pour sends the rest of that throw's water at once (`pourObj`,
   `pourEnd`, `pourRate`, set when a throw releases), so it does not come out in two halves (the creator saw
   that). Check a held one-shot resumes and ends cleanly, and the total stays 64 (bucket) / ~30 (bowl) drops.
5v. Startled step back — new one-shot `startle` (1.15 s, STILL, short cross-fade): the right foot steps back
   (per-leg `legIK` on a glb; plain angles otherwise), chest and head pull away, hands up by `_ikHand` (free
   hands only). For 1-10, all three kids. The root does not move: it reads as a step back in place.
5w. Catching the towel — new one-shot `catch` (1.5 s, STILL): hands up to the chest a beat late by `_ikHand`
   (free hands only), a small give when it lands at t = .45 (`emit('catch', right hand)`), held to the chest,
   head sinks. For 1-11. The towel in `motion.js` is a stand-in; no game code listens to `'catch'` yet.
5x. Sleeping — new loop `sleep` (in `SEATED` and `GROUND`) and a new pose channel `lie` (in `KEYS`; `_apply`
   sets `body.rotation.z = lie * π/2`: the body goes over onto its right side, head to his right, and `p.x` /
   `p.y` put it on the ground centred on the root). For 1-11 and every night on `home.mat`. No lie-down /
   get-up one-shots: it cross-fades (the body swings over in .25 s). `body.rotation` was never set before:
   check nothing assumed it stays 0 (bucket / hang placement use world positions; the shadow blob stays put).
   The loop sets `p.face = SLEEP_FACE` (eyes 'blink' = closed); `anim.face()` and the wet face still win over
   it, `anim.mood()` does not. Hands are placed by `_ikHand` (under hand by the cheek, upper hand on the mat).
5y. Nga Zwe sets the bowl down — new one-shot `setdown` (1.3 s, STILL): a dip and a lean to his right, the bowl
   hand goes to the ground beside his right foot (an `auto` `anim.reach.R` world target set in `_apply`), the
   head already turned away; at t > .56 `ch.bowlAt` = the bowl's world position and `emit('setdown', bowl)`.
   While `ch.bowlAt` is set the bowl stays there (short fall to the ground), the carry layer and the bowl throw
   are off; set it back to null to put the bowl in his hand again. For 1-9. Game side still to do: who picks
   it up (Thura), hiding it, the 2 s camera hold; `ch.tool` stays 'bowl' while it lies there.
5z. Nga Zwe's bare-hand splash — new one-shot `handsplash` (1 s, STILL): both hands dip together at hip height
   in front (IK), then flick up and forward; at t > .41 `emit('flick', hand)` once per hand. `world.js emitFx`
   handles `'flick'` as `splash(w, f, 6, root)` (a handful). `play('splash')` with tool 'bowl' goes to
   `handsplash` while `ch.bowlAt` is set. The scene must stand him by a water source (a friend's bucket);
   check `splash()` with n = 6 looks and wets right in the game (only seen in the tuner's stand-in).
5za. Nga Zwe pats himself down — new one-shot `patdown` (2.3 s, STILL): both hands by IK slap the pockets twice
   (head side to side), then the chest, then held out empty with the head down. Sets `p.face = 'lie'`
   (red ears; `anim.face()` still wins). For 1-10 before 「…ဟိုမှာ ချထားခဲ့တာ။」.
   Check the glb face shows `extra: 'redEar'` at all (not seen in the tuner screenshots).
5zb. Nga Zwe's fist — new one-shot `fist` (2.4 s, STILL): head down, right fist up in front of the chest by IK
   with a small shake, left arm stiff; at 1.05 s the chin comes up and the fist pumps once. Sets
   `p.face = 'lie'`. For 1-10 line 10. (Line 5's "looks at the ground" is `anim.droop`.) No finger bones: the
   "fist" is the arm pose only.
5zc. Huddle — new loop `huddle` (standing, bent forward .62 rad, knees a little bent by leg IK, hands on the
   knees through the same auto `anim.reach` as the squat, head nodding with a per-character phase, mouth
   flapping). For 1-2 (five kids in a ring; the scene places them facing in). Only seen alone in the tuner:
   check five in a ring do not cross heads, and that `anim.away` reads as "head out of the ring" (line 32).
5zd. May Thu's book — `cast.js notebook()` now adds a hinged cover (`ch.bookCover`, rotation.y 0 = shut,
   `BOOK_OPEN` = folded back to her left); `note` opens it while she writes and shuts it when the book goes
   home. New one-shots `showbook` (2.8 s: book up in both hands, cover opens, page held out upright to the
   others, two small pushes, shut, back) and `closebook` (1.6 s: open book in front, right hand brings the
   cover over, snap, chin up, back). The procedural May Thu gets the cover too: check her book in the game
   (cast.html, 1-2) still looks right carried, and that `shield` (book hugged, cover shut) is unchanged.
5ze. Whisper — new one-shot `whisper` (1.9 s, STILL): lean and head turn to the listener's side, the far hand by
   IK beside the mouth. `anim.whisperDir` 1 = listener on her left (default), -1 = right. For 1-5 (May Thu
   line 8; Cho Cho's two whispered lines can use it once her model exists). Pose only, the mouth is the talk's.
5zf. Two-person carry — new held state `anim.share = 'L' | 'R' | null` (eased `shareK`, layer `_share`): the
   hand on that side hangs to the handle by IK, the body bends to it while easing in (standing: knees by leg
   IK), then leans away, free arm out; the same in reverse when it is set to null. Walk with
   `setLoop('carry')`. For 1-5 (hero + Phoe Kyaw, U Ba Tin's speaker). Game side to do: the speaker object
   between the two gripping hands, both kids walking in step side by side; Phoe Kyaw's side waits for his
   model. Only one kid with a box stand-in was seen in the tuner.
   `motion/hero-glb.json` now has a `carry` entry (the walk's numbers) so the carry loop uses the natural
   gait: this also changes every other glb use of `setLoop('carry')` (carry.js loads) — check those.
5zg. Ladder carry and raise (1-6, hero and Nga Zwe) — the carry is the same `anim.share` state: each holds the
   top rail at arm's length down, one behind the other, the ladder on edge beside them (a shoulder carry was
   tried and dropped: the ladder goes through these big heads). New one-shot `raise` (2.4 s, STILL): only the
   last part of standing it up — the scene must have the ladder already upright, its feet about .26 world
   units in front of him; both hands on the rails, gather, shove, `emit('raise', hand)` at t = 1.25 (the scene
   tips the ladder onto the trunk from there), arms up a beat, head back. Game side to do: the ladder object
   in the two hands during the carry, the cut from carry to upright, the tip onto the tree.
5zh. Ladder climb and pluck (1-6) — new loops `climb` (hand over hand; `anim.back` = down) and `onladder`
   (standing still on it), feet by leg IK from the hips and hands by `_ikHand` on the rails (`CLIMB` const:
   1.1 cycles/s, body rises .2 over each foot). The root is the rung under the low foot: the scene moves it
   along the ladder at `anim.climbV` (world units/s, 0 on `onladder`); the tuner does that itself (and
   wraps). New one-shot `pluck` (1.8 s, STILL): right hand off the rail, up and out to his right, takes the
   branch at t = .6 (`emit('pluck', hand)`), tug, down to the chest, back; left hand stays on the rail.
   Known: the feet are not matched to real rungs (rung spacing vs these short legs); the reach is only about
   head height (arms). Game side to do: `hud.timing` press → `pluck`, the miss (branch sways, petals), the
   ladder object and the root motion.
6. Tuner (`motion.js`): bucket / empty-hands switch, 3 new sliders (gait, width, roll), slip in the HUD,
   the `floor` loop, the water, the thrown balloon (one big drop). `motion.html` loads `motion.js?v=5`.
7. `motion/hero-glb.json`: walk = the creator's numbers; jog / run = proposed numbers.

## To verify (nothing here has been run on the final state)
A. Scripts, one at a time, server on a port with no stale cache (the files changed after the `?v=` bump):
   `docs/motion/check.cjs`, `docs/glb/check.cjs` (needs `BASE=`), `docs/glb/local.cjs`, `docs/glb/face.cjs`,
   `docs/day1b/check.cjs`, `docs/mood/check.cjs`. Known before this work: mood fails one line on this Mac on
   a clean main too (`phone-375x667: ... off the speaker's head box`). Restore overwritten `docs/**.jpg`.
   - `docs/motion/check.cjs` failed `phone 375: no horizontal overflow (507 <= 375)` on an earlier state:
     likely the long hints of the new sliders or the new button row. Fix the layout, not the check.
   - `docs/glb/check.cjs` reported `FAILURES: 1` on an earlier state (which line was not read). It loads the
     glb hero, which now gets `motion/hero-glb.json`: expect asserts on speed / feet / bucket to need a look.
   - That earlier run overlapped edits, so treat all its results as unknown.
B. No-glb game is unchanged: without `?glb=` nothing may differ (`ch.tuning` undefined, `ch.grip` undefined,
   `userData.pour` unset, `ch.glb` falsy). Risk points: the new `legLy/legRy` keys (default 0), `groundK` on
   every character, `emitFx` (the non-pour branch must behave exactly as before), `floor` in `SEATED`.
   `docs/motion/check.cjs` asserts "no tuning / {} / all-ones = bit-identical bones": re-run it.
C. `?v=` chain and `sw.js`: `chibi.js`, `gltfchibi.js`, `world.js`, `motion.js` changed after the branch's
   bump. The branch already bumps them over main once; check every importer still points at the bumped
   numbers and that `world.js` (now importing `bucketPour`) is bumped in its importers. `sw.js` VERSION and
   precache list: is `motion/hero-glb.json` fetched when offline? (`gltfchibi.js` fails silently — confirm.)
D. In the game (`yangon.html?glb=art/private/hero-face.glb&new&debug`): walk / jog / run speeds are about
   half of before (walk 1.14, jog 1.71, run 2.24 units/s; were 2.08 / 3.43 / 4.98). Check: scripted walks
   (`day.walkTo`) still arrive and their waits still fit; camera follow; NPCs that walk beside the hero;
   the splash hits a target in front (aim = 65 % facing + 35 % bucket axis); `W.onFx('splash')` fires once
   per throw; hit / soak logic still triggers from poured drops; thanaka washes off as before.
E. `carry.js` `THROW_REL` / `THROW_T` × `bigthrow` dur (from ccb5076) has never been exercised. The new
   overarm throw was only seen in the tuner: in the game check the balloon leaves from the raised right hand
   (`onThrowFx`, `yangon/main.js`), and what the left hand does when it still holds the bucket.
F. One-shots while on the ground (`floor` / `squat` + splash or wave): `groundK` drops to 0 during a
   one-shot, so the body may pop. `sitdown` / `standup` are for the stool only; `floor` just cross-fades.
G. Other models: grip, bucket scale and gait read the model's own bones / vertices — untested on any glb
   but `hero-face.glb` / `hero-rig.glb`. Procedural kid with the tuning (tuner without a glb): gait + floor
   only looked at once.
H. Performance: `_gait` and `_heave` allocate nothing per frame except `bucketPour` (allocates per drop,
   64 per throw). `gltfchibi` 5b loops all vertices once per attach (40-hero perf page: attach time).
I. `origin/main` has moved since the branch was cut (#66 story v7, #67 T22 removed `downtown.js` and v4 save
   bits, #68 `docs/MOTIONS.md`): the branch needs a merge / rebase, then the `?v=` numbers and `sw.js` VERSION
   above both sides (CLAUDE.md), and the checks again after that.
J. `docs/plans/T21.md` has no Results for any of this yet; `docs/TASKS.md` is design-owned (do not edit).

## Decisions from the creator (2026-12-13)
- 1-7: no bucket-shield motion. The hero only splashes the kids first; if he misses, they get in and splash.
- 1-11 (talking with grandma at night): the hero sits on the floor (`floor` loop).
- Nga Zwe splashes differently from the hero because he holds the borrowed bowl (5c). His bare-hand splash
  at 1-9 is still to do.
- Build the hero's, May Thu's and Nga Zwe's motions on the hero's model now (same body size); Cho Cho later
  (smaller), Phoe Kyaw after his model exists.

## Not done / known limits
- Walk with the creator's numbers slips ~10 % (cycle .6 with speed .55); cycle .65 removes it.
- No finger bones: the hand intersects the handle a little.
- Squat arms still reach forward (not resting on the knees).
- Story code still uses `'sit'` (stool) where the hero sits on the mat at home (`yangon/main.js` ~386).
