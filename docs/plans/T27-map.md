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
