# T27: a bigger ward. First night: the graybox (G) and the layout table (P0)

The creator (2026-12-28): day 1's map is too small and cramped; make the home ward a size that people who play games enjoy, with the feel of a Yangon township, a camera that can turn, and no heavier. The design is `docs/MAP.md` (Burmese; §9 is the order of work, §15 the blind review's findings). This file is the builders' brief for the first two pieces. They touch different files and run side by side.

Roles: Fable 5.2 designs and reviews; Opus builds. Base: `main` at ed5c0a8 (T26 is merged: walking from the start, the pandal by hand, levels and flowers, the chase). Do not change what it does.

## Rules for both
- One commit per item, trailer as in CLAUDE.md. No push, no `?v=` or `sw.js` bumps, no `docs/TASKS.md`: Opus/Fable do that at the merge.
- The creator is using this Mac: **one headless browser at a time**, started with `nice -n 15`; run only the parts your last change touches, one full pass at the end. Do not trust millisecond timings; count things.
- Phone pages are landscape (844×390); `&debug&upright` gives `window.zone` and lifts the turn-your-phone card.
- Write **Results** at the end of this file under your part: what was built, numbers, checks, what you could not verify. Say plainly what is not done.

---

## Part G: the graybox (new files only)
**Why.** The size is the one thing nobody can decide on paper (Fable says ×3 in length, the blind reviewer ×2.4). The creator walks three sizes on his phone for five minutes each and picks. Nothing here ships to players.

**What.** A page `graybox.html` with `yangon/graybox.js`: today's town as plain boxes, spread out by a factor, with the real hero, the real camera and the real controls.
- `?f=1.8 | 2.4 | 3` (default 2.4; `f=1` is today's size, for comparison). Three big buttons on the screen switch the factor (a reload is fine).
- The town comes from data exported once from the real game by a script you write, `docs/map/export.cjs` → `docs/map/town.json`: every `W.solids` box with its height (a ray down at its middle against the built town is enough; walls and fences keep their real height), the ground rectangles and their colours (`set.js` `RECTS`), `AREAS`, and the places of day 1 from `L` and the mission modules (home door, bench, the lot, Auntie Sein's bucket spot, U Ba Tin, the vegetable cart, Ko Zaw's lights stall, the school's padauk, the monastery gate, the grocer, the tea shop, the bus stop).
- Spreading: scale the **plan** (x, z of every box and rectangle, sizes too) by `f` about the lot's middle; heights stay. Streets and lanes get `f` times wider, walks `f` times longer. So that a 3-times-wider flat does not read as one giant house, draw a thin darker line down the faces every 6 m or so. Boxes in the tint of their area (`AREAS` colours, greyed), roads and sidewalks in their own colours, the same sky and fog as the game.
- Use `createWorld` exactly as `yangon/main.js` does (orbit camera, the stick and the round buttons, zoom, 45° turns, jog by default and run on Shift / full stick), bounds and camera bounds from the scaled map, collisions from the scaled boxes. The hero is the ordinary procedural kid. No townspeople, no story, no missions, no save.
- The places are tall coloured posts with their Burmese names on a board that faces the camera. A strip at the top: the factor, the map's size in metres, and a list of the places; tap one to make it the goal: an arrow at the screen's edge and the metres left. When the hero reaches a place, show how many seconds the walk from the previous place took and how far it was, and keep the last eight legs on the screen.
- A second switch, **camera test**: boxes on the camera's side of the hero are ghosted the way the game ghosts occluders (use the game's occluder fade if `createWorld` gives it to you cheaply; if not, say so and leave it out).
- Not linked from the game, not in `sw.js`.

**Checks.** `docs/map/graybox.cjs`: for each factor, at 844×390 with touch: no page errors; the hero walks home → lot → cart → school tree → monastery → lights stall → grocer → lot along way-points you scale from the real map, at jog and at run; print the seconds per leg and the totals; a picture at each place and one from above. Look at the pictures yourself.

**Done when** the three sizes can be walked on a phone-size screen, the leg times print, and the pictures look like a town you could find your way in.

---

## Part P0: every position from one layout table (nothing looks or plays different)
**Why.** Positions are literal numbers all over the game (about 130 outside `set.js`: `yangon/main.js` ~53, `yangon/life.js` ~44, the mission files, `mandat.js`; and in `set.js` itself; also `camBounds` and the sky's surround rectangles in `main.js`, `CHASE_POLY`, the home range, and the spots inside the check scripts). The ward cannot be re-spaced while that is so. T12 once moved rows with three constants (`OX`, `OZ`, `EX` in `set.js`); this finishes that idea.

**What.**
1. `yangon/layout.js`, data only: the districts (home lanes with the lot, shop row, compounds / chinlone court, market, monastery, school, tea shop, the main street and the cross street) each with an origin; every named place as district + offset; the road, lane and area rectangles; the polygons; the camera bounds; the surround rectangles; the spots the checks stand on. `set.js` builds each district at its origin; `L`, `AREAS`, `RECTS`, `LANES`, `BOUNDS`, `ROAD`, `CROSSINGS` come from the table.
2. No literal world position left in `main.js`, `life.js`, `m1.js`, `m2.js`, `m3.js`, `padauk.js`, `pulley.js`, `mandat.js`, `crew.js`, `talk.js`, `marbles.js`: a place from the table, plus a small offset where the code means "0.7 m beside it". Rooms (`rooms.js`) are their own little worlds: leave them.
3. The checks under `docs/` read their spots from `zone` (add what they need to the debug object), not from numbers of their own.
4. Each block of buildings gets **its own dice**. Today the look of every balcony hangs on one `rnd()` sequence, so a block added in the middle re-rolls everything after it. Record the generator's state where each block starts (as that block's seed in the table) and give the block a generator started from it: the same numbers come out, and blocks stop depending on each other.

**Proof.**
- `docs/map/same.cjs`: old build (main ed5c0a8, a clean copy: `git worktree add --detach <scratch folder> ed5c0a8`) and new build side by side, a frozen frame at 12 spots × 2 directions (see how `docs/perf/look.cjs` freezes a frame): mean difference ≤ 0.02 / 255 and no pixel over 8 per channel. Also `W.solids`, `L` and the people's start places equal to 1 mm.
- `docs/map/move.cjs`: with a debug-only flag `?shift=market:10,school:-6` the named districts move by that many metres along z; then everything of theirs has moved with them (solids, landmarks, people, mission marks, minimap areas, camera bounds if they reach the edge), nothing else has moved, and `zone.next()` still plays 1-7 and 1-6 through. This is the point of the whole refactor: it must pass.
- The usual checks as far as they are touched (`docs/first`, `day1b`, `mood`, `talkcam`, `day1m`, `crew`, `landscape`, `t26`), compared with main ed5c0a8.

**Not in this part:** making anything wider, new places, people at a distance, culling. If you find a place that cannot be made relative without changing how it looks, leave it, list it in the Results, and go on.

**Size.** This is a long job. Commit after each file is clean (the `same.cjs` check passing), so that a stop at any point leaves working code.

### Results (P0)

**Done: all four points, both proofs pass.** The game looks and plays as before; a district moves by changing its `at` in `yangon/layout.js`.

**How it works**
- `yangon/layout.js` (data only) keeps the ward on one sheet: every number is where the thing was drawn. A district has `sheet` (its middle there) and `at` (where that middle goes in the world); today they are equal. **So offsets are not measured from the district's middle: they are today's coordinates, moved by `at − sheet`.** That kept every float exact and the diff readable.
- Nine districts: home (lanes + lot), yards (compounds, court, condo), shops, street, cross, market, monastery, tea, school. The island (`BOUNDS`) is the union of their boxes, the camera's bounds follow it, and lanes that join two districts stretch.
- `set.js` builds in 18 blocks: `block('tea')` sets the block's own dice (`BLOCKS.tea.seed`, recorded from the old single sequence) and the next `block()` puts what was added (meshes, solids, see-through boxes, blossoms) down with its district. The numbers inside a block are still literals, on the sheet, on purpose. Poles, wires, puddles, street trees and flags stand between districts and are placed from the table.
- `world.js`: `W.seed()` (read / set the dice) and an optional `turn` for `padauk()`.
- Debug only: `?debug&shift=market:10,school:-6` (z, or `x/z`), `?debug&dummy` (one more block of flats in the middle of the build order), `zone.at` (the places the checks stand on, `CHECKS`).

**Literals** (`node docs/map/literals.cjs [ref] [-v]`): 416 at ed5c0a8, 4 now. Of the 4, three are the hills on the painted sky (`shwedagon`) and one is a number inside a mesh. It is a pattern count; the "whole" test below is the stronger evidence. `rooms.js` untouched; `mandat, crew, talk, pulley` had none.

**same.cjs** (ed5c0a8 against this branch, frozen clock): 20,229 numbers, 0 differ by over 1 mm · 18 spots × 2 directions, mean 0.0000 / 255, largest difference 0 · minimap byte-equal · 15 plays (pro … 1-11, and 1-5, 1-6, 1-7 without the short cuts) the same at every 6th frame, gap 0.0000 · dummy block: 20,114 other numbers and 5 pictures unchanged.
- Started by itself, 1-3 stands still under the bot and 1-10 stops before 1-11, in both builds; 1-3 is also played through from 1-2, 1-11 on its own.

**move.cjs**
- `market:10,school:-6`: everything of the two moves by its amount, the rest by 0 (87 solids moved, 89 stayed; 0 wrong); areas, island (z1 37 → 40.1) and camera (35.5 → 38.6) follow; 1-7 → 1-9 and 1-6 → 1-7 play through, 1-7 also without the short cuts.
- Each of the other seven districts moved alone (street and cross once more together): 0 wrong in positions; only the start places were compared there, not played.
- Whole ward moved by (3, 5): 2,026 numbers all moved; the day pro … 1-11 plays the same, cast and camera within 0.0000 m. It found what the count could not: the trees' turn, the chase camera's start and Bwa Bwa's glance (now from the table), and 1 and 2 below.
- market +10 lands on the tea shop: the test proves the wiring, not that the place is usable.

**Left as they are (fixing them changes today's picture)**
1. `talk.js` measures distance by `g.position`; for a rider (trishaw fare, Phoe Kyaw on the bike) that is the seat, so he counts as standing near (0, 0). It decides one camera shot in 1-2.
2. `carry.js` turns you to a picked-up thing by its `g.position`; the bowl on the bench gives (0, 0), so in 1-3 you turn the wrong way.
   For the "whole" test both are patched on the way to the page, on both sides.
3. Bwa Bwa's glance "at the bowl" (1-1) looks over the lot: `V(x, 0, z)` has the arguments the wrong way round. Now `DAY1.GLANCE`, same picture; `L.BENCH.at` would be right.
4. The ice-lolly cart overshoots into the main street at the north end, from float rounding (13.600000000000005). In the "whole" test it does not, so the passers-by part there after frame 2670 (1-10) and 2976 (1-11).

**Checks' spots**: `day1b, day1m, t26/b, talkcam, landscape, perf, camera, ward, map/big, map/same` read them from the table. `docs/water/*` drive the war page, not the ward, and are unchanged.

**The usual checks** (one browser, Metal, each run on this branch; what failed was run again on ed5c0a8)

| check | this branch | ed5c0a8 |
|---|---|---|
| first · crew · mood · landscape | pass | first: pass, others not run |
| t26/b first, meet, build, chase · t26/a marbles, cat8 | pass | not run |
| day1m right, cat, padauk, lights | 4 fail | the same 4 (`cat:run` times out, padauk desk ×2, padauk phone) |
| day1b, all parts | 1 fail (one speaker outside the middle 80 %) | the same 1 (`flow` only) |
| talkcam desk:b, desk:c, phone:a | 1st run: 2 lines of desk:b and 1 of phone:a (head 43 px, limit 44); 2nd run (desk:b, phone:a): pass | 2 lines of desk:b |

- On the first pass `first` and t26/b `build` stopped because python's `http.server` reset connections; they passed with the same server given a longer queue.
- talkcam runs in real time and its result varies from run to run.
- Also run: `ward` widths and `perf/matrix`, pass.

**Not verified:** talkcam desk:a, phone:b, phone:c and the played parts; t26/a's other parts, t26/b d14–d19, day1m's other parts. `docs/camera/*`, `perf/bench`, `perf/look`, `map/big` and `ward`'s lane part were changed to read the table but not run (their place names were checked to exist). No real phone. `?v=` and `sw.js` are not bumped, and `yangon/layout.js` is new: every importer uses `?v=1`.
