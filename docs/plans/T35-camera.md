# T35 — The camera: a held direction keeps its way, free look, the map's cone, the rooms

Design (Fable 5.2, 2026-12-31) for issues #104 and #100. Built by Opus; nothing here is built yet. Base: main `207a70c` (sw y64). This track takes **sw y70**; module `?v=` numbers go up from main's as usual and are renumbered at merge if another track lands first.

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
