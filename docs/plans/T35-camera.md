# T35 — The camera: a held direction keeps its way, free look, the map's cone, the rooms

Design (Fable 5.2, 2026-12-31) for issues #104 and #100. Built by Opus; nothing here is built yet. Base: main `8fb4433` (T32 and T33 are in; sw y66). This track takes **sw y70**; module `?v=` numbers go up from main's as usual and are renumbered at merge if another track lands first.

What the creator said: holding one direction, the view turns by itself and the way bends: "I do not want that". The view should be turned freely by a drag on a touch screen and by two fingers on a laptop, up, down, left and right, not by the buttons. The map's cone must show where the main character faces. In the tea shop he cannot be found on the screen. A camera that stays behind his back was asked about: **not built** (in 3 m lanes between 5 m houses it goes into walls, the view from above that the missions use is lost, and a sideways push becomes running in a circle).

Measured today (main's content): N-street, right held 12 s: two self-turns of 45°, 1.8 m/s instead of 2.6. Mango path, left held 10 s: a 90° self-turn after 1.6 s, 7 m covered instead of 26. Tea shop (14 × 10 m): the room camera is 6 m from the middle for every room; on entering the hero is outside the picture and 56 % of the floor is in it; from 14.5 m at elev .72 all of it is.

## Part 1 — the rooms (#104), first and small
1. **Each room carries its own view.** `room()` in `yangon/rooms.js` takes `dist` and `elev` in its options and returns them; `world.js` `setRoom` passes them in `orbit.context('room', true, { az, dist, elev })`; `camera.js` uses `d.dist ?? t.room` and `d.elev ?? ` what it uses today. Tea: **dist 14.5, elev .72**. Clothes, barber, home: unchanged unless the check below fails for them; then the smallest change that passes.
2. **The counter.** In the tea shop the counter and everything on it (the snack case, the kettle, what `W.swap` puts there) and its solid go **.45 m toward the room** and the counter is **.85 m high** (top; today 1.05). The owner (`TR.boss`) and the palata man stay where they are; the palata man's griddle goes with the counter. `TR.counter` (where the door boy walks to) moves with it. Wanted: the owner is seen from the chest up from the room's camera, at least .8 m between the wall and the counter's back, at least 1.0 m between its front and the first tables' solids.
3. No turning, no free look, no player zoom inside a room: as today.

## Part 2 — outdoors (#100)
### 2.1 The steering frame
Today `frame()` takes `orbit.right()` / `orbit.forward()` at the shown angle every frame. New: one number, **`steerAz`**, the angle the stick and the keys are read against.
- Nothing held: `steerAz` is the shown angle.
- **While a direction is held, `steerAz` does not follow a turn the game makes**: `swing()` from `unhide()`, the camera coming back to the player's side after a scene or a room (`back()`, `mine`), a context's glide.
- **It does follow a turn the player makes**, at once, as today: a drag in progress, the two-finger look, Z / C.
- It is taken afresh from the shown angle when: the hold ends (stick home, all direction keys up); the set of direction keys changes; the stick's direction moves more than 30° away from where it pointed when `steerAz` was last taken (he is steering by what he sees now).
- `W.frozen`, a scripted walk (`player.arrive`), a room: unchanged; on leaving any of them `steerAz` is taken afresh.

The look-ahead and the hero's facing use the direction he really moves, as today.

### 2.2 The view does not turn by itself while he moves
`unhide()`: the hidden time counts only while the hero stands (no `W.steer`, speed 0); it starts again from 0 when he moves. Standing hidden for 1 s it swings as today. While he moves, the building's fade (which exists) is what shows him. `clearTurn()` stays for Z / C only (one press may still step past a hidden side); it is not applied to a drag or to the two-finger look.

### 2.3 Free look
- **Touch**: one finger on the right half, moved more than 8 px: sideways turns the view (`.006` rad per px, as today), up and down tilt it (`.004` rad per px; finger up = look more from above). **No snapping on release**: the angle stays where the finger left it. A short tap still moves a dialogue on. Two fingers are still the pinch.
- **Tilt** is the player's offset on top of what the distance gives (`elevDefault`), like the zoom's offset: `elev = clamp(elevDefault(dist) + userEl, .18, 1.15)`. It is kept through contexts, not used in rooms or scenes, and saved with the zoom.
- **Trackpad and mouse**: the `wheel` listener becomes `{ passive: false }` and prevents the page's own scroll and zoom over the game. `ctrlKey` (a trackpad pinch) zooms, by `exp(deltaY · .01)`. A two-finger scroll looks: `deltaX` turns, `deltaY` tilts. A mouse wheel zooms in steps as today. Telling them apart: a trackpad event has `deltaMode === 0` and (`deltaX !== 0`, or `|deltaY| < 40`, or a `deltaY` that is not a whole number); once a gesture is taken for one kind it stays that kind until 200 ms pass without an event. The right mouse button dragged turns and tilts.
- **The two turn buttons leave the HUD** (they lie over the map). Z / C stay, 45° a press.
- Everything that adds whole steps to the goal angle (`swing`, `rotate`, the saved side `mine`, talk shots) must work from an angle that is no longer a multiple of 45°.
- A first-time hint, once per save, after 20 s outdoors without a look: `ညာဘက်ကို ဆွဲပြီး လှည့်ကြည့်ပါ` (touch) / `လက်နှစ်ချောင်းနဲ့ ပွတ်ပြီး လှည့်ကြည့်ပါ` (no touch). New wording: list it for the creator.

### 2.4 The map
The pale cone is drawn from the hero's facing, the same angle as the arrow. Nothing on the map shows the camera's angle any more.

## What must not change
Story scenes and talk shots (`focus`, `lock`, `talkShot`, `releaseTalk`, the saved side), the cut into and out of rooms, the `run` / `ride` / `war` / `talk` contexts, the zoom's limits and saving, the see-through of tall buildings, a tap moving a dialogue on. `docs/CAMERA.md` §၄ is rewritten to match (Burmese, the creator reads it).

## Checks
New `docs/camera/check.cjs` (one browser, Metal locally or swiftshader in the cloud, at the game's own pace where it holds keys):
- N-street from (-30, -15), right held 12 s: the way over the ground stays within 5° of its first second, mean speed ≥ 2.4 m/s, 0 self-turns while moving.
- Mango path from (6, -30.2), left held 10 s: ≥ 20 m covered.
- Standing behind a house for 2 s: the view swings (it still does when he stands).
- Up held, then Z pressed: the way turns 45° within .4 s. Up held while a scene's camera returns: the way does not turn.
- A touch drag of 100 px sideways on the right half: the angle changes by .6 ± .05 rad and stays there 1 s after release. 60 px up: the tilt changes and stops at its limits. A 5 px tap: a dialogue line moves on.
- Wheel events: `ctrlKey` zooms; `deltaX` 12 turns; `deltaY` 100 with `deltaMode` 0 and `deltaX` 0 zooms.
- The cone's angle equals the arrow's after turning the view twice.
- Rooms: in each of the four rooms, on entering and with the hero at the four corners of the floor he can reach, he is inside the picture (|x|, |y| < .9 of the screen) at 844 × 390 and at 1280 × 800; in the tea shop ≥ 95 % of the floor is in the picture; the owner's chest is above the counter's top in the picture.

Then the round: `talkcam`, `day1b`, `mood`, `crew`, `t26/a`, `first`, `map/plots.cjs`, `map/budget.cjs` (core and ward). `map/same.cjs` play may differ from main where a bot holds a key through a self-turn: say which scenes and why.

## Not in this task
A behind-the-back camera; free look in rooms; any change to the talk director.

## Blind review (a fresh Fable, 2026-12-31, on the problem, not on this design): what it changes
Where a point below differs from the text above, **the point below wins.**

- **C1. The self-turn.** `unhide()` swings only when there has been no stick or key for 1 s **and** the player has not turned the view himself for 4 s. (Above: "while he stands".)
- **C2. The steering frame is a basis angle, `W.moveAz`.** `camera.js` tags who set the goal angle: `rotate`, `drag`, `dragEnd` and the look are the player's; `swing`, `face`, `back`, `focus`, `lock`, `talkShot`, `releaseTalk` and `context` are the game's. Each frame, the step the shown angle made is added to `moveAz` only if it was the player's. `moveAz` is taken from the shown angle when input starts after .12 s without any, when `W.frozen` goes true, and on entering or leaving a room. When the stick is more than 30° from where it pointed when the two angles came apart, or a direction key is added, `moveAz` **eases** to the shown angle in .2 s (it does not jump). `W.moveAz` is public; the bots that steer from `zone.W.orbit.az` while holding keys (`docs/day1m/play.cjs` `steer()`, `docs/t26/bot.cjs`) read it instead. A case that bends a walk today: `yangon/talk.js`, where walking in a loose talk lets the shot go.
- **C3. Rooms are fitted, not tabled.** The room's distance is the smallest at which its floor rectangle, at y 0 and at y 1.4 m, lies inside the picture with a 6 % margin at the present aspect; the height goes from .4 (a small room) to .72 (the tea shop) with the room's size; worked out again when the window changes. This replaces the per-room numbers above (the tea shop must come out near 14.5 m). `t.room` and `.35` are written into `goal()`, `elev()`, `context()` and the room branch of `releaseTalk()`: all four take the fitted values.
- **C4. Tilt.** The player's offset lives in the free branch of `elev()`, not in `s.el` (`update()` clears that). The whole is kept within **.30–1.2** (lower shows the whole ward and puts the camera into walls). `eye()` uses the same tilt, or `hidden()`, `clearTurn` and `snapClear` probe a camera that is not there.
- **C5. Angles that are not multiples of 45°.** Z / C go to the next multiple of 45° the way they turn. The path a second finger takes (it calls `dragEnd()`) must not snap. `mine` gives back any angle. The tie-break `near()` in the talk plan must not flip a shot's side for such angles: `docs/talkcam` proves it.
- **C6. The wheel.** The listener sits on the canvas. A mouse wheel is: `deltaMode ≠ 0`, or `deltaX === 0` with `|deltaY|` a whole number ≥ 50 after at least 150 ms without a wheel event; it zooms by `exp(ΔY · .0012)` (as `CAMERA.md` §၂ says; the code does a flat 10 %). `ctrlKey` zooms. Everything else looks. Safari's desktop pinch (gesture events): add it if it takes under ten lines, else say it is missing.
- **C7. A view from behind, when the player asks.** A double tap on the right half (two taps within .3 s) turns the view round behind the hero's back in .3 s. It is the player's turn, so the way follows it. This is the answer to "show his back while he moves" without a camera that moves by itself.
- **C8. The pointer code.** `turn` is also the tap detector (`endTouch`), the guard in `unhide` and what cancels a pinch; `yangon/hud.js` reads `state.drag`. All three keep working.
- **C9. The check is frame-stepped** (the frozen clock of `docs/map/frozen.cjs`), so it means the same on a Mac and in a cloud container. Added to the list above: the way drifts ≤ 3° and the mango path gives ≥ 23 m; while a key is held, `orbit.swing(2)` and a talk shot with its release leave the way within 3°; a drag on the left half does not turn the view; the rooms at three window shapes (844 × 390, 1280 × 800, 1024 × 768), corners and hero inside ±.94 of the picture, the same view after a talk inside, and the outdoor angle, tilt and zoom back on leaving.

**Not taken:** tilting the camera up by itself while he is hidden and moving (the camera would move by itself again; the fade is there; to be looked at again if a hidden hero feels bad); looking with the left mouse button (a click is a tap; two fingers do it); keeping the two turn buttons (the creator asked for the view not to be turned by buttons).

**For the creator after the build:** the double tap (C7), the hint's wording, how far the view may tilt.

### Results (build)

Built by Fable 5.2 (2026-12-31) in a cloud container: no GPU (swiftshader), and `cdn.jsdelivr.net` is not reachable from it, so every check here ran with three@0.170.0 served to the page from the npm package by a Playwright route (the game's files are as they are; nothing of that is in the repo). The scripts that ask for `--use-angle=metal` were given swiftshader the same way.

Commits on `claude/camera`: part 1 `1729e30` (rooms, counter) · part 2 `c68b321` (the steering basis, no self-turn while there is input, free look), `81c744b` (the double tap), `ac18a12` (the map's cone), `ceb55a7` (the turn buttons out, the help card, the hint), `b7ea202` (the check, pictures, `?v=`), `7baed4d` (the tilt out of a story's shot, `docs/CAMERA.md` §၄), `5106d31` (two more lines in the check, `?v=`), then this file. `?v=` went up at each of the three pushes that were meant (so most chains stand three above main: `boot.js` v76, `world.js` v47, `camera.js` v11); `sw.js` is y70. **None of it is on GitHub: `git push` is refused for this session (403, no push access to the repository), for `claude/camera` and for the session's own branch alike.**

#### What stands

**Part 1 (#104)**
- `camera.js` `ROOM` + `roomView()`: a room's distance is the smallest from which the eight corners of its floor (the ground and 1.4 m) are inside ±.94 of the picture at the window's shape now; worked out again when the shape changes (then a cut). `goal()`, `elev()`, `context()` and the room branch of `releaseTalk()` take it. `world.js` `setRoom` passes `{ az, floor, at, dist, elev }` (`dist` / `elev` from `room()`'s options win over the fit; no room sets them).
- `rooms.js`: the tea shop's counter .45 m into the room, .85 m high, with the snack case, kettle, cups, thermoses and its solid; `TR.counter` with it; `TR.bar` = `{ z, top, x0, x1 }`. `main.js`: the palata man's griddle on `TR.bar`. The owner and the palata man stand where they stood.

**Part 2 (#100)**
- `W.moveAz` (C2) in `world.js` `frame()`: the stick and the keys are read against it. `camera.js` sums every change the player makes to the goal angle (`pGoal`: `rotate`, `drag`, `look`, `behind`) and eases that sum exactly as the shown angle is eased (`pAz`); `took()` hands out the player's part of each frame's step, `moveAz` adds it. Taken from the shown angle: input starting after .12 s without any, `W.frozen` going true, in and out of a room (and all the while nothing is held). Eases to the shown angle in .2 s: the stick over 30° from where it pointed when the two came apart, or one more direction key.
- `unhide()` (C1): a swing needs 1 s hidden, 1 s without stick or key, 4 s since the player's own last turn. `clearTurn()` only on Z / C.
- Free look: a finger on the right half past 8 px turns (.006 rad/px) and tilts (.004 rad/px, finger up = more from above); no snap, also not when a second finger makes it a pinch. The tilt is `userEl`, an offset in the free branch of `elev()`, eased like the angle, the whole within .30 … 1.2, saved as `thingyan.zoom.tilt`; `eye()` uses it. Z / C: the next multiple of 45° that way.
- The wheel (C6): on the canvas, not passive, `preventDefault`. `ctrlKey` → zoom `exp(ΔY · .01)`; a mouse wheel (`deltaMode ≠ 0`, or `deltaX === 0` and a whole `|ΔY| ≥ 50` after ≥ 150 ms without a wheel event) → zoom `exp(ΔY · .0012)`; all else looks (`ΔX` turns, `ΔY` tilts, the drag's rates). One gesture is one kind until 200 ms pass without an event. Safari's `gesturestart` / `gesturechange` zoom (2 lines; not while fingers are down, or a phone's pinch would zoom twice).
- The double tap (C7): two short taps on the right half within .3 s → `orbit.behind(yaw)`, there to 99 % in .3 s; the player's turn, so `moveAz` goes with it.
- The map: the cone's angle is the hero's facing.
- `#turn` is out of `yangon.html`; `world.js` no longer wires `#rotl` / `#rotr`.
- The hint, once per save (`S.lookHint`), after 20 s outdoors without a look.
- `docs/day1m/play.cjs` `steer()` (both places) and `docs/t26/bot.cjs` read `zone.W.moveAz ?? zone.W.orbit.az`.

#### The numbers

| | main (the design's measure) | built |
|---|---|---|
| N-street from (-30, -15), right held 12 s | 1.8 m/s, two self-turns | **31.30 m, 2.61 m/s, drift 0.0°, 0 self-turns** (hidden behind a building 6.9 s of the 12) |
| the mango path from (6, -30.2), left held 10 s | 7 m, a 90° self-turn | **26.06 m, 0 self-turns** (hidden 4.0 s) |
| standing behind a house | swings | swings 2 × 45° after .98 s |
| a key held through `swing(2)` / a talk shot and its release / a scene's `focus` and `release()` | the way bends | the view goes 90° / 141° / 69° round, **the way 0.0°** |

Rooms (distance in m at 844 × 390 / 1280 × 800 / 1024 × 768; height):

| room | floor | distance | height | was |
|---|---|---|---|---|
| tea | 14 × 10 | **14.24** / 17.11 / 19.66 | .72 | 6 m, .35 |
| clothes | 7 × 6 | 7.80 / 9.47 / 10.75 | .44 | 6 m, .35 |
| barber | 6 × 5.4 | 6.87 / 8.30 / 9.39 | .40 | 6 m, .35 |
| home | 6 × 5 | 6.69 / 8.11 / 9.21 | .40 | 6 m, .35 |

Tea shop: 100 % of the floor in the picture at all three shapes; the hero on entering at (0, −.74 … −.53) of the picture at 844 × 390; the owner's chest at .55, the counter's back edge at .49 (by the geometry he is seen from about .4 m up; before, from 1.05 m up: the shoulders); .80 m between the wall and the counter's back, 1.07 m from its front to the first tables' solids.

#### Checks

All in the cloud container, swiftshader, one browser at a time. "×n" = how often it was run on the final code.

| check | result | runs |
|---|---|---|
| `docs/camera/check.cjs` (new, frozen clock, 2 min 20 s here) | **97 ok, 0 fail**: rooms at 844 × 390, 1280 × 800, 1024 × 768 (60 lines) · a held direction (4) · whose turn (9) · free look by touch (13) · trackpad and mouse (7) · the map (3) · no page errors | ×2 whole on the final code (95 lines, then 97 with two lines added); each part several times more while it was written |
| `docs/day1b/check.cjs` | **79 ok, 0 fail** (918 s) | ×1 |
| `docs/mood/check.cjs` | **28 ok, 0 fail** (620 s) | ×1 |
| `docs/map/plots.cjs` | **ALL PASS**, 30 ok (704 s): the bot walks every new street; hidden at most 2.7 s on end | ×1 |
| `docs/map/budget.cjs` `PART=core,ward` | **16 ok, 0 fail** (2,326 s): high — ward calls p95 752 / max 1,060, tris p95 1.02 M / max 1.43 M; core calls p95 941 / max 1,098, tris p95 1.25 M / max 1.46 M; low the same to the triangle | ×1 |
| `docs/map/ward.cjs` (OLD main, NEW this) | data: **2 fail, both the tea shop's counter** (1 solid of 738; 558 of 296,585 mesh corners, all at x 128.85 … 133.95, the counter and what is on it) · life ok · play ok, all ten steps the same frames as main · day (the bot that walks every leg at a jog): played to the end, legs 197 m in 82 s **on both**, the gang 1 pop (main 1), 0 through a wall · look (pictures only): not finished, the two-hour limit of a background job here cut it | ×1 |
| `docs/map/same.cjs` (OLD main, NEW this) | see below | ×1, and ×1 against a control |
| `docs/talkcam/check.cjs` | **not a result.** It plays in real time, three pages at once; on swiftshader a page runs at a few per cent of that. Started twice (the first stopped by me after its first timeout to change the code; the second ran 50 min, then stopped by me): the six bot-played parts threw on their own waits (`waitForFunction` 20 s; "no E spot": the bot's time to walk there ran out), `desk:a` measured 7 lines in its 15 minutes (0 bad), `desk:b` 3 (1 bad: Auntie's line from the balcony, the fixed shot `balcony`, her face behind a white mesh 3.9 m up, at the balcony). What stands in for it: `day1b`'s own camera pass (**101 framed lines, speaker blocked 0, listener blocked 0, outside the middle 80 % 0**), `mood` (28 ok), the control below (the camera of every step of the day the same as main's to .0000 m, 1-4 with Auntie's line among them) and the new check's line on a talk's side | ×0 to the end |
| `docs/crew/check.cjs` | **5 ok, 13 fail (699 s); main here: 5 ok, 13 fail (713 s).** Real time at 2.5 frames a second with `dt=.2`: the friends step through walls and into each other in both. This build: the route walked 54 / 54 in 279 s, 67 steps through a wall, 32 frames too close, 1 teleport; main: 53 / 54 in 300 s (it gave up), 75, 45, 4. The legs fail alike (9 lines each) | ×1, and ×1 on main |
| `docs/first/check.cjs` | **4 ok, 7 fail (204 s); main here: the same 4 and the same 7 (212 s).** Real time, three pages at once: "walked 2.8 m" where 6 are asked in 4 s, the goal of 1-1 never read. The three lines that do not depend on the clock pass in both (the bowl on the screen when control comes) | ×1, and ×1 on main |
| `docs/t26/a.cjs` | **not run as a whole**: its bots play in real time (its own note: swiftshader runs at about 5 %), fifteen runs of them. One was tried, `ONLY=play:1-5 RUN=perfect:normal`: STUCK after 454 s, in phase `stand` at her second perch, the cat still walking; **main here: STUCK after 455 s**, still in `search` at her first. Neither says anything of the two known failures (1-5 easy's careless bot, 1-5 normal's careless bot at the lot's sign) | ×1 bot, and ×1 on main |

**`same.cjs`, main against this build** (1,915 s): 28 lines fail, of three kinds.
1. *data*: 2 numbers of 23,634, the counter's solid (`solid591.z0` −4.65 → −4.2, `z1` −3.85 → −3.4). The town's dice are the same.
2. *look*: the first 11 spots × 2 are the same to the pixel; from the 12th on (shed, stand, school, htoo, terrace, kitchen) people differ (a hat's rim, a head), and the minimap differs (the cone).
3. *play*: every step ends at the same step after the same number of frames, and the hero is where he is on main all the way. "The crowd" differs from frame 150 in every step; the pets and in 1-6:slow the four friends differ later; the camera differs in `pro` (frames 204–498, ≤ 1.22 m), `1-11` (18–342, ≤ 1.22 m) and `1-5:bolt` / `1-5:tiptoe` (3042–3168, ≤ .71 m).

**The control** (1,711 s): the same comparison with one thing put back, the tea shop's counter and the waiters' aisle where main has them (`rooms.js`, two numbers, on the way to the page; `ONLY=look,play`). Then:
- *look*: **18 spots × 2, worst mean 0.0000, largest single difference 0**: every picture the same as main to the pixel. Only the minimap differs (the cone).
- *play*: **13 of 15 steps "the same all the way (largest gap 0.0000)"**, cast, crowd, pets and camera, 1-5:bolt, 1-5:tiptoe, 1-6:slow and 1-7:slow among them. The two that differ: `pro` (camera, frames 204–498, ≤ 1.22 m) and `1-11` (camera, frames 18–342, ≤ 1.22 m): the home room, seen from 6.69 m at .40 instead of 6 m at .35.

So what part 2 changes in a day played by `zone.next()` is nothing but the map's cone; what part 1 changes is the rooms' view and, through the counter, the dice: the door boy walks a different way round his tables from frame 150 on, draws from the town's dice (`W.rnd`) at other moments, and from there the passers-by, the idlers' gestures, the pets and (1-6:slow) the friends' steps go another way. That is the whole of the 28 lines. **No scene differs because a bot holds a key through a self-turn**: `zone.next()` puts the hero in place, it holds no key. The bots that do hold keys (`plots.cjs` walk, `ward.cjs` day) pass, with the same metres and seconds as main.

#### Different from the design

1. **The room's camera aims at the middle of the floor** (`rooms.js` `camBounds`; it aimed .5 m left and .7 m back of it, "a little up the walls"). The design says nothing of the aim, but with the old one the fit gave the tea shop 16.12 m at 844 × 390; with the middle it gives 14.24 ("near 14.5"). The wall's top (3 m) is in the picture in the tea shop (.86 of the half-picture at 844 × 390) and just out of it in the three small rooms at 844 × 390 (1.02 … 1.10; 2.6 m is in), as it was at 6 m.
2. **"With the room's size"** is the floor's diagonal: 8 m and under → .40, 17.2 m (the tea shop) → .72, straight between (clothes 9.2 m → .44).
3. **No look-ahead in a room.** The follow camera leans up to 1.6 m the way he walks; in a fitted view that pushed the floor's edge out of the picture, so in a room the camera stands still.
4. **The fitted distance stops at 40 m** (`ROOM.max`): the tea shop on a phone held upright would want 40.3.
5. **The waiters' first aisle** (`TR.aisle.zs[0]`) went .3 m with the counter (z0 + 1.8 → z0 + 2.1): at 1.8 the door boy walked through the counter's edge. Not named in the design.
6. **C2's tag is kept per change, not per frame.** A frame's step is not "the player's" or "the game's" as a whole: the player's changes of the goal are summed and eased by themselves, so a Z in the middle of a swing gives the way exactly Z's 45°, not what was left of the swing as well.
7. **The tilt's limits apply once he has tilted.** Untilted, the height is what the distance gives, as before (it is under .30 only closer than 6.4 m, which the ward's zoom does not reach outdoors; `war.html`'s can). **In a story's shot that names no height the tilt eases out** (and back after): "not used in scenes".
8. **No double tap while a loose line is up**: there a tap moves the line on, and two lines read fast would spin the view.
9. **The hint** waits only for time spent outdoors, in his own hands (not in a room, not under a line or a menu, not while the first tutorial hints run), and is never shown if he has looked round by himself first.
10. **The wheel**: lines count as 33 px, pages as 300; one event zooms by at most exp(±.48) (a wheel) or exp(±.6) (a pinch). The listener is on the canvas (C6), so a wheel over the map panel or a dialogue no longer zooms.
11. **The steering basis and the free look are one commit** (`c68b321`): the same lines of `camera.js` carry both.
12. **`yangon.html`'s help card** (⚙ → ကစားနည်း) named the two buttons: its row is reworded (below). `war.html` keeps its two buttons in the markup, hidden (nothing shows them any more).
13. In the check, "the way" is the direction he steers (`W.steer`) for the whose-turn part, and his path over the ground for the N-street and mango-path part; Z's "45° within .4 s" is measured as "as far as the view turns" (walking, Z may step on past a side from which he would be hidden, T27 D3) and, standing in the open, as the angles themselves.

#### Cut

Nothing of the design. Not done because it is not mine to do: `docs/TASKS.md`; a pull request.

#### Nobody has verified

- **Any real device.** A phone (the drag, the tilt's feel, the double tap, that iOS does not zoom twice on a pinch now that `gesturechange` is listened to), a trackpad (**which way two fingers turn and tilt**: built so that with "natural" scrolling the picture goes with the fingers, like the drag; a pinch's speed), a mouse wheel's step, Safari's desktop pinch. Every event in the check is made by script.
- **Metal.** Everything here ran on swiftshader; `first`, `crew`, `talkcam` and `t26/a` are real-time checks that mean nothing at this speed (above): **they have to be run on the Mac.** Of the round, what ran to the end and means the same there: the new check, `day1b`, `mood`, `plots`, `budget`, `ward` (but its pictures), `same` and its control.
- How the tea shop reads at 14–20 m with the tilt-shift blur on (pictures `room-tea-*.jpg`: sharp round the hero, soft at the far tables).
- Walking hidden: on N-street he is behind a building for 6.9 of 12 s and only the fade shows him (the design's choice; "Not taken" above).
- A key held while a scene ends: the way is read against the shot's angle of that moment (C2), which the player never chose; it stays so until the stick moves 30° or a key is added.

#### Wording for the creator

| where | text |
|---|---|
| the hint, a phone | `ညာဘက်ကို ဆွဲပြီး လှည့်ကြည့်ပါ` |
| the hint, no touch | `လက်နှစ်ချောင်းနဲ့ ပွတ်ပြီး လှည့်ကြည့်ပါ` |
| the help card's row, its name (was 「🔄 ဘေးလှည့်ကြည့်」) | `🔄 လှည့်ကြည့်` |
| … for a phone (was 「⟲ ⟳ / ညာဘက်ကို ဘေးတိုက် ဆွဲ」) | `ညာဘက်ကို ဆွဲ (ဘယ်ညာ · အပေါ်အောက်) · နှစ်ချက် တို့ရင် နောက်ကျောဘက်ကနေ` |
| … for a keyboard (was 「Z C / ညာကလစ် ဆွဲ」) | `လက်နှစ်ချောင်းနဲ့ ပွတ် / ညာကလစ် ဆွဲ · Z C` |

Gone with the buttons: their labels 「ဘယ်ဘက် လှည့်」 「ညာဘက် လှည့်」. For the creator to try and say: the double tap (C7), the hint's wording, how far the view may tilt (.30 … 1.2; pictures `look-level.jpg`, `look-above.jpg`).

Pictures in `docs/camera/`: `room-tea-844.jpg`, `room-tea-1280.jpg`, `room-tea-1024.jpg`, `room-clothes-844.jpg`, `room-barber-844.jpg`, `room-home-844.jpg`, `look-level.jpg`, `look-above.jpg`, `look-turned.jpg`, `look-behind.jpg`, `map-cone.jpg`, `stand-swung.jpg`.
