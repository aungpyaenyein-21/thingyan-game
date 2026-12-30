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

### Review (P0) — Fable 5.2, 2026-12-29
**Accepted.** Read: `yangon/layout.js`, the `set.js` / `world.js` diffs, `same.cjs`, `move.cjs`, `frozen.cjs`, `literals.cjs`. Run by me, one browser, against a server on `claude/map-graybox` (its game files are ed5c0a8's):
- `same.cjs ONLY=data,look`: 20,229 numbers, 0 over 1 mm; dice equal; 18 spots × 2 with largest difference 0; minimap byte-equal; 0 page errors.
- A test of my own, because `move.cjs` compares solids, landmarks and people but no mesh: the whole ward shifted by (3, 5), 17 spots, people hidden, frame against frame: mean ≤ 0.021 / 255, no value over 24 anywhere. So every mesh goes with its district, the late `.glb` houses included. With `market:10,school:-6` the market and the school stand whole in their new places (looked at the pictures).
- Not run by me: the `play` parts, `move.cjs`, the usual checks (the builder's numbers above stand).

**Follow-ups, not in P0**
1. The four old bugs under "Left as they are" are real bugs on main. 2 and 3 show (you turn the wrong way at the bench in 1-3; Bwa Bwa glances over the lot in 1-1): fix all four when day 1 is put down in its new places (MAP.md §9 step 4), with before / after pictures.
2. `day1m` (4), `day1b` (1) and `talkcam` fail or flicker the same way on main ed5c0a8: not from this branch. Told to the T26 session.
3. At the merge: `layout.js` is new (`?v=1`); bump `world.js` and every `yangon/` importer of it up to `yangon.html`, and `sw.js` (add `yangon/layout.js` to its list). `docs/map/export.cjs` on `claude/map-graybox` reads `RECTS` out of `set.js`'s text: point it at `layout.js`.

---

## Part P1: the weight — a budget check, far people, lean geometry, signs on shared pictures
Base: `claude/map-layout` (P0). Design: `docs/MAP.md` §8 (Burmese) — in short: a ward several times bigger may not cost more per frame or more memory than today's. A test town 9 times the area added 160–300 draw calls and 0.5–1.2 M triangles per frame with nobody in it; and the blind review's numbers say the weight is **people** (about 28,800 triangles and up to 18 draws each; 56 in view gave 1,829 draws / 2.64 M triangles, the whole town is 0.9 M), **memory** (208 MB of geometry, 431 MB heap on a desktop) and **signs** (one texture and one draw each; 554 textured materials). Those numbers are the reviewer's, taken before today's main: **measure first**, and write the real ones down.

Nothing here depends on the size the creator picks. Each item is one commit; after each the game must run and the proofs named there must pass, so a stop at any point leaves working code. Rules: "Rules for both" above. `OLD` for `same.cjs` is a clean copy of this branch at the commit you start from.

1. **`docs/map/budget.cjs`, the budget check.** Frozen clock (`frozen.cjs`). Day 1 at `step=1-4` (the street is fullest), `q=high` and `q=low`, 844×390. Stand on every 8 m of ground the hero can stand on (`W.collide` leaves him there) × the 8 camera turns, default distance. Per frame, after the whole frame is drawn (the post pass too): draw calls, triangles, people and pets in view. Print min / median / p95 / max and the ten worst spots with their turn. Once per run: bytes of geometry (sum of the attribute arrays, shared ones once), textures (count, bytes at w × h × 4 × 1.33), materials with a map, meshes, and `performance.memory` where there is one. It **fails** over p95 800 draws or 1.2 M triangles, or max 1,572 draws or 2.33 M triangles (today's median and p90 by the review; if today's own numbers are already over, say so, and make the limit "not worse than the start commit" until item 2 is in). Counts only; no milliseconds. Record the start commit's table in the Results.
2. **Far people.** First a table: what one adult, one kid and one pet cost, by part (triangles, draws), with and without the outline.
   - Beyond 12 m: no outline hull. Beyond 15 m: a simple body, ≤ 4,000 triangles and ≤ 6 draws, the same colours and the same outline against the street (head, hair or hat, top, longyi or shorts, arms, legs; what they carry if it is big). Swap with a margin (in at 15, out at 13) so nobody flickers at the line. The five kids, anybody in a scene, anybody speaking and whoever the talk camera shows are always the full body. Motion stays as it is (the same bones or the same driver); if the simple body cannot take a motion, name it.
   - Asleep beyond 40 m from the hero: no tick, no screen projection, not drawn; awake again when the hero comes within 36 m. Never more than 60 awake; if more are near, the farthest sleep. People in a scene never sleep. On today's ward few are that far, so prove it from the corners (home door, school tree, the tea shop's kitchen yard) and with a debug-only `?debug&crowd=3` that puts each of the street's own people in three times (for the check only).
   - For the creator: `docs/map/people-far.jpg`, one sheet, the same three people full | simple at 10, 14, 16, 20 and 30 m at phone size, and two street views before | after. He has said simpler people far off are fine; he still has to see them.
   - Proof: `budget.cjs` before and after (and with `crowd=3`); `same.cjs play`: the cast and the camera as before at every step (the passers-by may differ once somebody has slept; say from where); `docs/perf/matrix.cjs` passes (nobody on screen with a stale matrix); `first`, `mood`, `crew`, `day1b`.
3. **Lean geometry.** In `W.bake` and wherever merged geometry is made: an index where it saves, no `uv` on what has no map, colours as normalised bytes, normals as normalised `Int8` if the picture holds. Proof: `same.cjs look` within its limits (mean ≤ 0.02 / 255, nothing over 8); geometry bytes before and after from `budget.cjs`.
4. **Signs on shared pictures.** Boards, awnings and painted texts (`textTex`, `stripeTex` and the like) go onto a few shared atlas pages (≤ 2048², with a gutter so mip levels do not bleed), one material per page (and its fading twin where furniture fades), merged by page into the 8 m squares like the flat colours. Repeating textures (the planks, the grille) stay as they are. Goal: materials with a map ≤ 60, and the draws that go with it. Proof: at `same.cjs`'s spots mean ≤ 0.3 / 255 against the item-3 commit, and a sheet of six boards at phone size, before | after, in which no letter is softer; `budget.cjs`.

**Not in this part:** far cells and shells of buildings (they come with the districts), fog, any position, new places, anything in `docs/TASKS.md`.

**Done when** `budget.cjs` passes on today's ward with room to spare, the four proofs hold, and the Results say plainly which numbers moved and what was not verified (no real phone: say so).

---

## Part K1: the town kit, a first batch for the creator's eye (new files, one small change in `props.js`)
Base: `claude/map-layout`. Design: `docs/MAP.md` §12–§13: what makes a Yangon ward look like one is made in Blender by Python, the way day 1's props were (`art/props_day1.py` → `art/props.glb`; read its header and follow its rules: three.js axes, one empty per prop, material names `#rrggbb` / `tint…` / `metal…` / `leaf…`, colours from `docs/PALETTE.md`, turquoise is water only). The creator had day 1's first code-built props redone because they were plain boxes: these must read as the real thing at phone size, in the game's soft pastel look. This batch is a sample: he looks at it before the other thirty are made.

- `art/props_town.py` → `art/town.glb` and `art/src/props_town.blend`; `--preview DIR` as in `props_day1.py`. Share its helpers in the least invasive way; `art/props.glb` must come out unchanged (do not commit a new one).
- `props.js`: also load `art/town.glb` into the same table, silently absent when the file is not there. No `?v=` bumps.
- Triangles: small ≤ 150, medium ≤ 600, a landmark ≤ 4,000. `art/town.glb` for this batch ≤ 400 kB.
- The parts (names are what `props.js` is asked for):
  1. `laundry_line`: a cord with five or six things drying (longyis, shirts, a towel), `tint` so each line differs; to hang between two balconies or two posts
  2. `water_tank`: the blue or black roof tank on its steel stand, with its pipe
  3. `pole_tangle`: a concrete power pole with a transformer, meter boxes and the knot of black cables every Yangon street has
  4. `generator`: a shop's generator in its steel cage on the pavement, exhaust pipe up
  5. `water_drums`: three blue plastic drums in a row with a dipper bowl, one lid off, water in it (where you fill up at Thingyan)
  6. `hand_pump`: a cast-iron hand pump on a concrete apron with a bucket under the spout
  7. `fritter_stall`: an a-kyaw seller's corner: wok on a charcoal stove, a tray of fritters, a low table, two stools, a faded umbrella
  8. `tyre_swing` and `pot_row`: an alley garden's things: a tyre on a rope, and a plank shelf of painted tins and pots with plants
  9. `banyan_shrine` (landmark): an old banyan with hanging roots, a small nat shrine house on the trunk, a water-pot stand in its shade
  10. `mini_pandal`: another lane's children's pandal: bamboo frame, tarpaulin roof, a drum of water, paper flags; `tint` for three colourways
- To see them in the game's light: a new page `kit.html` with `yangon/kit.js` (new files; `createWorld` as `yangon/graybox.js` on `claude/map-graybox` does it: read that file with `git show claude/map-graybox:yangon/graybox.js`), a plain yard, the parts in a row with the ordinary kid walking among them, each with its name on a board. Not linked from the game, not in `sw.js`.
- For the creator: `docs/town/sheet-1.jpg` … from `--preview` (each part from two sides, a 1 m post beside it), and `docs/town/in-game-*.jpg` from `kit.html` at 844×390, the kid beside each part. Look at every picture yourself and redo what reads as boxes.
- Results: the triangle count of each part, the file size, what you are not sure looks like Yangon (the creator is the judge; nothing here was checked against photographs unless you did so).

**Not in this part:** placing anything in the ward, the other parts of §12, landmarks beyond the banyan.

### Results (P1)

**1. The budget check: `docs/map/budget.cjs`.** 36 spots (the free spot nearest the middle of each 8 m square of the ward) × 8 turns = 288 frames, clock and dice held; it counts and never times. `Q=high,low`, `ARGS='crowd=3'`, `JSON=`/`BASE=` (not worse than a saved run), `SOFT=1` (print only), `FAR=0` (from item 2 on: everybody full and awake). The start commit (e0de803); `q=low` gives the same counts:

| | min | median | p95 | max | limit |
|---|---|---|---|---|---|
| draws | 298 | 1,233 | 2,131 | 2,485 | p95 800, max 1,572 |
| triangles | 304,200 | 1,356,518 | 2,825,033 | 3,094,337 | p95 1.2 M, max 2.33 M |
| … shadow draws | 123 | 400 | 637 | 689 | |
| … shadow triangles | 131,797 | 296,435 | 444,618 | 470,170 | |
| people seen | 1 | 26 | 68 | 77 | |

Geometry 208.0 MB (town 92.4, people 115.6), 411 textures 118.5 MB (town 17.7), 1,226 materials (with a map: town 106, people 463), heap 272 MB. The start commit fails all four limits: today's heaviest frame is 2,485 draws, not the 1,572 the limit was written from (worst: (9, 1) looking 180°).

**2. Far people.** What a person costs, by part (`docs/map/people.cjs table`):

| | full: draws + outline | full: triangles + outline | simple: draws | simple: triangles |
|---|---|---|---|---|
| adult | 7 + 3 | 15,080 + 13,736 | 4 | 3,312 |
| kid | 6 + 2 | 17,272 + 16,088 | 3 | 2,836 |
| dog | 2 + 1 | 5,514 + 4,240 | 2 | 1,138 |
| cat | 3 + 1 | 5,886 + 4,732 | 2 | 1,178 |

Hair is the dearest part (4,144 to 8,160, and the same again as outline), then legs and shoes, then arms and hands. The heaviest simple body of the 119 is 3,844 triangles (spiky hair, hoodie). Pets were about 50 meshes each; they are merged at every distance now.

- The simple body is one skinned mesh on the same bones (`chibi.js skin()` → `lite`), so every motion works on it as it is: there is none it cannot take. The shirt's print becomes colours, the skirt keeps its cloth, hat, bun, flower and goggles stay; an old man's glasses go. Sheet: `docs/map/people-far.jpg`.
- No outline beyond 13 m (back at 12), simple beyond 15 m (back at 13). The distance is the nearer of from you and from the lens, so nobody near the camera is ever simple. Full whatever the distance: you and the gang, whoever talks, and everybody during a story shot or a line. A street caller beyond 12 m does not count as talking (the bubble is not shown there either).
- Asleep beyond 40 m (back at 36), at most 60 awake, the farthest sleep first. **Differs from the brief:** a sleeper has no pose, projection, matrices or drawing, but the walk's sums and the clock of a one-shot go on, or the day would run differently. Named people, riders and the drum kids never sleep.
- **With 73 people outdoors at 1-4 the cap of 60 works long before 40 m:** the nearest sleeper seen was 19 m from you. `docs/map/nap.cjs` draws the same frame with and without the sleepers from the home door, the school's padauk and the kitchen yard, eight ways each: 18 of 24 views are the same to the pixel, the worst (kitchen yard, 315°) differs in 690 of 329,160 pixels, sleepers 22 to 32 m off. So a small figure far down the street can be missing. A higher cap ends that: `W.far.cap`.

| `budget.cjs` q=high | start: median / p95 / max | now: median / p95 / max | `crowd=3`, all full and awake | `crowd=3`, now |
|---|---|---|---|---|
| draws | 1,233 / 2,131 / 2,485 | 960 / 1,536 / 1,750 | 1,348 / 2,916 / 3,298 | 1,046 / 1,670 / 1,875 |
| triangles | 1.36 / 2.83 / 3.09 M | 1.06 / 1.72 / 1.96 M | 2.27 / 5.79 / 6.24 M | 1.27 / 2.13 / 2.27 M |
| people awake, max | 108 | 61 | 225 | 61 |

Three limits still fail after this item (draws p95 and max, triangles p95). The people's geometry goes up, 115.6 → 133.4 MB: the simple bodies are extra. `crowd=3` stands the street's people next to themselves (245 people in all).

Proofs:
- `same.cjs data`: 20,229 numbers, none apart (run on the first version of this item).
- `same.cjs play` with sleeping off (`NAP=0`): every run printed the same all the way, gap 0.0000, so the simple bodies change nothing in play.
- `same.cjs play` as shipped: 13 of 15 runs the same all the way. **1-6 and 1-6:slow FAIL.** The passers-by go apart at frame 582 (slow: 426), because a sleeper is not splashed and does not shake off water, so the shared dice go another way. **The gang then waits differently too** (up to 12.0 m apart for Cho Cho while they roam, together again by frame 1860; slow 2262), which is more than the brief allows. Same steps, same number of frames, camera within 5 mm.
- `docs/perf/matrix.cjs`, `docs/first`, `docs/crew`: all pass.
- `docs/mood`: 1 FAIL ("the camera never shows the speaker's back", 1.93 rad); the start commit fails the same check.
- `docs/day1b`: 23 FAIL. The bot gets stuck in 1-7 after 75 lines. The start commit gets stuck at the same place with the same 20 flow failures; the other 3 are the girl's run stopping there as well (that run was not repeated on the start commit). So **no check has played 1-7 to 1-11 through by `day1b` tonight, before or after**; `same.cjs play` does go through them.

**3. Lean geometry.** New `lean.js` puts the merged pieces together directly: an index is kept where a piece has one, uv only where the material has a map, 16- or 32-bit index as needed. The rounded boxes get their index back (900 → 216 vertices). A person's coat, hair and outline are three lists of triangles over one set of corners.

- **Differs from the brief:** colours are 16 bits a channel, not bytes. Bytes in linear space would miss the .02 mean (reckoned, not built and measured). Normals are Int8 where the material is flat-shaded, 16 bits where it is smooth.
- **Added:** plain colours of one model are merged as vertex colours too (`lump(…, { colours: true })`: the trishaws, Phoe Kyaw's bike, the bus, the hero houses). The trishaws alone were 68 draws each. People in the same shirt or skirt cloth share its picture.
- Merging changed which of two faces in one plane is drawn last (a pale line on two roofs, a strip on the home's address board, dots on the bus; all found by `same.cjs look`). A merged mesh now has the turn of its first piece (`renderer.setOpaqueSort` in `world.js`).

| q=high | item 2 | item 3 |
|---|---|---|
| geometry | 225.8 MB (town 92.4, people 133.4) | 88.3 MB (town 21.5, people 66.8) |
| draws, median / p95 / max | 960 / 1,536 / 1,750 | 675 / 1,027 / 1,115 |
| shadow draws, max | 579 | 309 |
| triangles, p95 / max | 1.72 / 1.96 M | 1.73 / 1.96 M |
| textures | 411, 118.5 MB | 272, 96.6 MB |
| heap | 289.5 MB | 135.8 MB |

Proofs, against the item 2 commit:
- `same.cjs look`, 36 views: worst mean .0022 / 255 (limit .02): holds. **"Nothing over 8" does not hold in 4 views**: 11 channel values in all, one or two edge pixels a view, the largest 27 (the rim of a trishaw wheel or a hat's edge on the other side of a rounding). The other 32 have none.
- `same.cjs data` and `play`: all 15 runs the same all the way, gap 0.0000.
- `docs/perf/matrix.cjs`, `docs/first`, `docs/crew`: all pass. `mood` and `day1b` were not run again on this item.

**4. Signs on shared pages.** New `atlas.js`; `world.js bake()` moves every still picture that does not tile onto one 2048² page (16 px border, places on multiples of 16, a building's boards kept together), one material a page and one more for each see-through building. Pictures that tile stay pictures of their own, but how often they repeat is in the uv now, so one material does for every size of a grille. The same stripes are drawn once.

| q=high (q=low counts the same) | item 3 | item 4 | limit |
|---|---|---|---|
| town materials with a map | 106 | **79** | goal 60: **missed** |
| draws, median / p95 / max | 675 / 1,027 / 1,115 | 672 / **1,022** / 1,115 | p95 800: **fails** · max 1,572: holds |
| triangles, p95 / max | 1.73 / 1.96 M | **1.73** / 1.96 M | p95 1.2 M: **fails** · max 2.33 M: holds |
| town textures | 17.7 MB | **30.6 MB** (the page is 22 MB with its mip levels) | |
| `crowd=3`: draws p95 / max, triangles p95 / max | | 1,166 / 1,247, 2.14 / 2.27 M | both p95 fail |

This item brings order, not speed: the draws hardly move and texture memory goes up. The 79 left are mostly one page material and one grille for each see-through building, their near-fading twins, the six night shutters, and things that move.

Proofs, against the item 3 commit:
- `same.cjs look`, 36 views: worst mean .13 / 255 (limit .3): holds. (The script prints FAIL: it still holds to item 3's .02 and 8. The largest single difference is 84.)
- `docs/map/signs.cjs` and `docs/map/signs.jpg`: six boards at 5 m within 1/255 of before, sharpness ratio 1.000. At 12 m the ratio is .997 to 1.003. No letter softer.
- `same.cjs data` and `play`: all 15 runs the same all the way, gap 0.0000.
- `matrix`, `first`, `crew`: all pass. `mood`: only the failure the start commit has too. `war`, `cast`, `camlab`, `index` load without errors; `motion` has the same 404 as before.
- `docs/day1b`: the 23 failures of item 2 **and a new one, in the boy's run, twice out of two**: in 1-4 Auntie Sein's first line from the balcony has her head at y .83 (the check allows .80). Played to that line alone, the director takes its other framing now and then in every build: start commit 2 of 12, item 3 1 of 8, item 4 1 of 8, her head inside the frame each time. So the choice was never steady, but **her head outside the .80 was seen only on the new build, and the cause is not found**.

**Where it stands.** From the start commit to here: draws p95 2,131 → 1,022 and max 2,485 → 1,115, triangles p95 2.83 → 1.73 M and max 3.09 → 1.96 M, geometry 208 → 88 MB, heap 272 → 136 MB. **`budget.cjs` does not pass: both p95 limits fail**, so "done when it passes with room to spare" is not met. What fills the heaviest frame, (−7, 24) looking 315°, 1,115 draws: the town about 390 and its shadows about 155; the passers-by about 325 (90 merged bodies, about 160 small flat things and faces with a picture or see-through, about 75 outlines). About 630,000 of its triangles are passers-by near enough to be full, with their outlines. Next to try: the loose pieces people carry and wear, a coarser full body between 8 and 15 m, and the far cells of the next part.

**Not verified:** no real phone (counts only, nothing timed). The glb hero (`art/private` is not in this worktree). The new bodies at night beyond what `matrix.cjs` covers. 1-7 to 1-11 by `day1b`, whose bot gets stuck in 1-7 on the start commit too.

**At the merge:** `lean.js` and `atlas.js` are new files for `sw.js`; `?v=` and `VERSION` are not bumped.

### Review (P1) — Fable 5.2, 2026-12-29
Read: the Results, both sheets, the whole diff (`lean.js`, `atlas.js`, `chibi.js`, `world.js`, `critters.js`, `life.js`, `main.js`, `talk.js`). Nothing run by me except the start commit's p90 from the builder's saved frames.

**Verdict: the four items are accepted as built; P1 is not done.** The work is good and honestly reported: draws p95 2,131 → 1,022, geometry 208 → 88 MB, heap 272 → 136 MB, and nothing in `data`. Not to be merged before P1b below.

1. **The limits were written from wrong numbers** (the blind review's "today's median" was 800 draws / 1.2 M triangles; measured on the start commit it is 1,233 / 1.36 M, p90 2,042 / 2.71 M). The rule stays (p95 no more than today's median, the heaviest frame no more than today's p90); with the measured numbers that is **p95 ≤ 1,233 draws and 1.36 M triangles, max ≤ 2,042 and 2.71 M**. Against it only one fails now: triangles p95, 1.73 M. The review's 800 / 1.2 M stays the goal for the finished ward, where the far cells give the room.
2. **Bug (read in the code, not run): the gang can sleep.** `nap()` spares `c.star` only; the five have `c.full`, not `c.star` (`main.js` 199). Beyond the sixtieth nearest, or 40 m off, one of the gang is taken off the scene. This may be part of what 1-6 shows.
3. **The cap hides people who are in the picture** (a sleeper 19 m off). Off-screen people cost nothing already, so the cap only ever removes somebody visible; on today's ward it should never bite.
4. **Auntie Sein's head at .83** came in with item 3 or item 4 (`day1b` was not run on item 3). Not acceptable unexplained.
5. **`day1b` stuck in 1-7 on the start commit**: P0's results had `day1b` at 1 failure, as on main. One of the two runs is wrong, or the machine was loaded (two builders ran at once). To settle first, on a quiet machine.
6. `sleep()` empties `c.g.children` while somebody sleeps. It works, but anything that removes a limb from a sleeper is lost on waking; keep it, with one line in the comment saying so.
7. The colours at 16 bits, the custom opaque order and the merged vehicles are fine as reasoned. 4 views with 11 edge values over 8: accepted.
8. The sheets: at 14 m and beyond I cannot tell the simple body from the full one; at 10 m I can (the print, the glasses). The signs are the same to the eye. Both go to the creator.

## Part P1b: what P1 left (the same branch, `claude/map-perf`)
One builder, one headless browser at a time, `nice -n 15`, nobody else is building tonight. One commit an item, the game runs after each. Counts, never milliseconds.

0. **Settle `day1b` first, on a quiet machine:** main (`ed5c0a8`), the start commit (`e0de803`) and this branch's head, the boy's run. If the start commit sticks in 1-7 where main does not, that is P0's: find it and fix it here, and say what it was. If all three stick, say what the bot waits for.
1. **The gang never sleeps**, nor anybody `farOf` calls full (talking, `W.talkWith`). `docs/map/nap.cjs` gets the proof: with `W.far.cap = 5` the five are awake and drawn wherever they are, at 1-4 and while they roam in 1-6.
2. **Auntie Sein's first balcony line.** Find which item brought the .83 (run `day1b` to that line on the item 3 commit) and why: the director's line of sight (`talk.js clear()`), `bodyBox`, or what a ray meets in the merged town (pages, tiles, the see-through buildings' materials, bounding boxes of welded pieces). Fix the cause. Proof: that line 12 times on the start commit and 12 times here: the same framings in about the same share, her head never over .80.
3. **The cap is a net, not a tool.** `cap: 90` (73 are outdoors today), so on today's ward nobody in the picture is ever missing; sleeping beyond 40 m stays. Then `same.cjs play` again: the cast and the gang must be the same at every step, 1-6 too; only passers-by may differ. If 1-6 still goes apart because a sleeper is not splashed, let the drops test sleepers by the old rule (on screen, `seen(c)`): a projection for a few people while water flies is nothing.
4. **Triangles: full people are too dear for what a phone shows** (15,080 + 13,736 for an adult).
   - The outline hull of a full body is made of the coarse parts (`coarse()`), not the full ones, for everybody but the hero, the gang and whoever talks or is in a story shot. Sheet for the creator and me: three people at 2.5, 4, 6 and 9 m, before | after, at phone size. If an edge shows facets at 2.5 or 4 m, keep the fine hull inside 5 m and say so.
   - The simple body from 12 m (back at 10.5), the outline gone at the same step. Add 12 m to `people-far.jpg` (full | simple).
   - Hair: try the full hair at 48 × 32 (cover, spiky) and 36 × 24. Keep it only if the sheet at 2.5 m shows no difference to the eye.
5. **Draws, for the room the bigger town needs:** every blob shadow of people and pets in one instanced mesh; the simple body's face as colours in the simple mesh (two dark eyes) if the 16 m and 20 m cells of the sheet hold, else leave the face.
6. `same.cjs`: `LOOK=mean,max` sets the limits of a run, so a pass prints PASS.

**Done when** `budget.cjs` holds p95 ≤ 1,233 draws and ≤ 1.36 M triangles, max ≤ 2,042 and ≤ 2.71 M (put these in `LIMIT`, with the rule in a comment), and prints how far the review's 800 / 1.2 M still is; `same.cjs data` and `play` hold as item 3 says; `matrix`, `first`, `crew`, `mood` (only the failure the start has) and `day1b` (only what item 0 found on main) pass; Results (P1b) at the end of this file say what moved, what differs from this brief and what was not verified.

**Not in this part:** far cells, any position, new places, `docs/TASKS.md`, `?v=` and `sw.js` (bumped at the merge).

### Results (P1b)

**`budget.cjs` passes.** (288 frames at step 1-4; `q=low` counts the same as `q=high`.)

| | start (e0de803): median / p95 / max | P1 (3b9a91b) | P1b | limit |
|---|---|---|---|---|
| draws | 1,233 / 2,131 / 2,485 | 672 / 1,022 / 1,115 | **625 / 957 / 1,067** | p95 1,233 · max 2,042 |
| triangles | 1.36 / 2.83 / 3.09 M | 1.06 / 1.73 / 1.96 M | **0.92 / 1.34 / 1.47 M** | p95 1.36 M · max 2.71 M |
| `crowd=3`, draws | 1,348 / 2,916 / 3,298 (all full and awake) | – / 1,166 / 1,247 | 749 / 1,276 / 1,403 | – |
| `crowd=3`, triangles | 2.27 / 5.79 / 6.24 M (all full and awake) | – / 2.14 / 2.27 M | 1.09 / 1.81 / 2.00 M | – |
| geometry | 208 MB | 88 MB | 94 MB | |
| heap | 272 MB | 136 MB | 144 MB | |

- Triangles p95 is 1,339,478 against 1,360,000: **1.5 % of room, no more.** The review's goal (800 draws, 1.2 M) is still 157 draws and 139,478 triangles away; the script prints that.
- `crowd=3` draws are higher than in P1 because 90 may be awake now, not 60.

**0. `day1b` in 1-7: neither P0 nor the game; the bot's patience.** Drawn with the graphics card, main, the start commit and P1's head all play the boy's day to the end. On the software renderer (2 frames a second here) main and the start commit both stick at the same place: Ko Zaw is still carrying the ladder to the next pole, `zone.next()` rightly has nothing to do, and the bot gave up after 40 polls, about 9 s of our time but 4 s of the game's. It now gives up only when 12 s of the game's own clock have passed as well. `ANGLE=metal` runs the check on the graphics card. Not run again: the whole day on the software renderer with the new bot.

**1. The gang could not sleep.** The review read `c.full` but not `c.star`; the five are in `PEOPLE` too, so they had both. The new `nap.cjs gang` finds none of the five asleep on P1's head either. The gap was the other half: somebody you talk to could sleep. Now `whole()` (you, the five, who talks, who is talked to) is the one rule for "always full" and "never asleep". Proof with `cap = 5`: corner to corner at 1-4 (one of the five up to 63 m off, 86 others asleep) and all 2,481 frames of 1-6: always awake, and drawn whenever on screen.

**2. Auntie Sein at .83 did not come in with P1.** The first `day1b` run on the start commit has her at .83 as well, and Phoe Kyaw at .83 in 1-10 (main: Phoe Kyaw .82, the one failure it has always had). The cause is in the director: at day1b's 800 × 520 the balcony shot shows her head 42 or 43 pixels high and the least allowed is 44, so that shot costs 8 points and some 140 other frames compete, close together; which wins hangs on how she breathes. The director let a head's middle go up to .85, the check allows .80. `talk.js` now holds the head itself to .79, as its own comment promised.
   - Her line 12 times on a frozen clock, 12 different phases: start, P1's head and now choose **the same frame in all 12** (the balcony shot 3 times, the close one 9), her head at .22 or .74.
   - 12 times more in real time, played from the prologue: start 8 × balcony shot, 4 × close; here 11 and 1. The same two framings, her head at .74 at most. The shares differ; with the frozen runs equal one for one I read that as chance, which 12 runs cannot prove.
   - .83 never came up in these 60 runs, on any build. That it is gone rests on the rule itself and on `day1b` below (both runs: no head outside).

**3. The cap is 90.** Up to 83 are awake, so it never bites. `nap.cjs look`: from all three corners, 24 views, **0 pixels** differ with and without the sleepers (P1: 6 of 24 views, up to 690). `same.cjs play` against the start commit (with this `talk.js` rule put into it, so the camera is compared too): `data` 20,229 numbers, none apart; 14 of 15 runs the same all the way, gap 0.0000. **1-6 still prints FAIL**, and it is what the brief allows: the crowd (up to 3.6 m) and the pets (1.9 m) go apart from frame 1998; the cast, the gang, the camera and the steps are the same throughout. With the cap alone 1-6 went apart at frame 1416, so water now meets a sleeper who is on screen; that moved it to 1998, it did not end it. What still turns the dice there was not found.

**4. Triangles.** An adult near by was 15,080 + 13,736 outline, now 11,804 + 3,190; a kid 17,272 + 16,088, now 11,300 + 2,874.
   - The coarse outline shows corners at 2.5 and 4 m (round the hands), so the fine one stays **within 5 m of the lens**. At 6 and 9 m I see no difference but the thin line round goggles, which goes. Sheet: `docs/map/people-near.jpg`.
   - Simple body from 12 m, back at 10.5, the outline gone at the same step. In the 12 m cell of `docs/map/people-far.jpg` the missing outline and the goggles' missing red rims can be found if you look for them.
   - Hair at 48 × 32 and 36 × 24 **failed at 2.5 m** (steps in the hairline, other spikes), so nobody has it near by. It is used from 5 m on, with the coarse outline. The painted face's patch has half the steps there too (not in the brief). Without these two p95 was 1.41 M and failed.

**5. Draws.** All soft shadows are one instanced draw (`scene.onBeforeRender` in `world.js` copies place, size and opacity from each blob). The face as colours does not hold up at 12 m, so it starts at 16 m (back at 14.5), and has the thanaka as well as two eyes. Against the commit before, `same.cjs look`: 36 views, worst mean .0033 / 255, largest single difference 8.

**6. `same.cjs`: `LOOK=mean,max`.**

**Checks on the last commit that touches the game**, on the graphics card: `matrix`, `first`, `crew`, `mood` and `day1b` with all its parts (boy, girl, lists, branches, steps, phone): ALL PASS, also the two failures known from the start (the speaker's back in `mood`, the head outside in `day1b`). `first` and `crew` failed once each first, on dropped connections (python's `http.server` keeps five callers waiting, `first` opens three pages at once); both passed with a longer queue. `war`, `cast`, `camlab`, `character-lab`, `index` load without errors; `motion` has the 404 it had before.

**Differs from the brief:** the fine outline inside 5 m, the lighter hair only beyond 5 m, the face as colours only beyond 16 m (all three as the sheets decided); the face patch; one commit more (water and sleepers).

**Seen on the way, not touched:** in `hairGeo()` a `//` comment swallows two `deleteAttribute` calls, so the hair keeps a seam in its normals. It is older than T27, and mending it changes the look of everybody's hair a little.

**Not verified:** no real phone, nothing timed. What a story shot costs: everybody is the full body with the fine outline there, and `budget.cjs` only measures roaming. The glb hero (`art/private` is not in this worktree). Pictures at night: only `matrix.cjs` goes there. The creator has not seen the sheets.

### Review (P1b)

**Accepted. P1 (with P1b) is done as built.** Not merged: that waits for the creator's OK, and the ward's size is still his to choose.

Checked by me: the Results above, the whole diff `3b9a91b..13015d5`, both sheets (`people-near.jpg`, `people-far.jpg`). Run by me, once each: `budget.cjs` with `Q=high` (957 / 1,067 draws, 1,339,478 / 1,474,007 triangles: the Results' numbers to the digit, ALL PASS) and `nap.cjs gang` (both parts pass). Everything else is the builder's run, not repeated.

1. **My P1 review was wrong about the gang.** The five are in `PEOPLE`, so they had `c.star` and could not sleep; I read `c.full` and missed that. The builder checked instead of believing me, found the real gap (somebody you talk to) and closed both with one rule, `whole()`. Good.
2. **The budget holds with 1.5 % of room on triangles.** That is a pass today and no room for tomorrow: every district that comes in has to bring its own saving, and `budget.cjs` must be run on each one. The goal for the finished ward (800 draws, 1.2 M) is 157 draws and 139,478 triangles off. Where I would look first, to be measured, not assumed:
   - the shadow pass is 290 draws and 437,430 triangles at p95, a third of the frame. Who is in it? If people cast from their full body, let everybody who is not `whole()` cast from the simple one;
   - a passer-by between 5 and 12 m is still 11,804 + 3,190, and that ring is where most of them are;
   - story shots put everybody in the full body with the fine outline and nothing counts them: add a part to `budget.cjs` that counts the day's shots (one frame per line is enough).
3. **The `talk.js` rule changes the talk camera everywhere, not only for Auntie Sein.** A head between .79 and .85 now loses its frame on every line of the day. `same.cjs play` gave OLD the same rule, so nobody has counted how many lines are framed differently from main. `mood` and `day1b` pass, and the rule only does what the check always asked, so it stays; when day 1 is re-staged (MAP.md §9 step 4) list the lines whose frame differs from main, with pictures of the largest changes for the creator.
4. **`same.cjs play` still prints FAIL on 1-6 for a state this review accepts** (passers-by up to 3.6 m and pets 1.9 m apart from frame 1998, the cast, the gang, the camera and the steps the same). Teach the script the rule: the named people, the camera and the steps must be equal; passers-by and pets are reported, not failed. What still turns the dice there is not known; find it when 1-6 is re-staged, not before.
5. **`hairGeo()`: the `//` that swallows two `deleteAttribute` calls** is the trap CLAUDE.md names. Older than T27 and it changes everybody's hair a little, so it is its own small change with a before/after sheet for the creator, not part of this branch.
6. Small things, fine as they are: the soft shadows stop at 512 (`crowd=3` has about 360 people, so far away); `sleep()` and what hangs on a sleeper has its warning in the comment; the `day1b` bot waits on the game's clock, which is right on any machine; `ANGLE=metal` belongs in CLAUDE.md's "Running it locally" at the merge.
7. Sheets: at 2.5 and 4 m before and after are the same to my eye, at 6 and 9 m too at this size. At 12 m the simple body can be told from the full one by the goggles' rims if you look for it; from 14 m I cannot tell them apart. The creator has not seen them.

**Still not verified by anybody:** a real phone (nothing here is timed), the glb hero, the cost of story shots, night beyond `matrix.cjs`, the whole day on the software renderer with the new bot.

**At the merge** (as before): bump the `?v=` chain and `sw.js`, add `lean.js`, `atlas.js` and `yangon/layout.js` to the `sw.js` list, correct the limits in `docs/MAP.md` §8 to the measured ones (p95 1,233 / 1.36 M, max 2,042 / 2.71 M; 800 / 1.2 M as the goal).

**Next** is MAP.md §9 step 4 (day 1 re-staged on the larger ward), which needs the creator's choice of size first. Nothing is being built until then.

---

## Part R: the ward at ×2.4 — its outline, and day 1 put down on it (branch `claude/map-ward`, base main e81798c)
**Why.** The creator walked the graybox and chose **×2.4 in length** (about 110 × 120 m, MAP.md §11). This part gives the ward its final outline and puts today's nine districts where they will stay. The ground between them is bare until Part D builds on it, one district at a time. At the end day 1 plays through on the big ward, every place still from `yangon/layout.js`. Nothing of this reaches players before the bare ground is built on.

Rules: "Rules for both" at the top of this file (one commit per item, trailer `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`, no push, no `?v=` / `sw.js` / `docs/TASKS.md`, **one headless browser at a time with `nice -n 15`**, counts not milliseconds, Results at the end of this file). Read first: `yangon/layout.js`, `docs/map/move.cjs`, MAP.md §3–§5 and §9, the Reviews above.

### The plan (world metres, x east, z south; the pandal stays at (2.6, 1.9))
- **The ward:** x −48…62, z −56…64.
- **The core does not move:** `home`, `yards`, `shops`, and everything on the main street (`street`) keep `at` = `sheet`.
- **The main street** keeps its z and its width and runs the whole ward, x −48…62: road, kerbs, pavements, the centre blocks, the poles, wires and pavement trees at the rhythm they have today. Nothing else new on it.
- **The south town moves 27 m south as one piece:** `market`, `tea`, `monastery`, `school`: `at` = `sheet` + (0, 27). The market street keeps its x and its width and runs from the main street to the ward's south edge, z 13…64.
- **Six new districts, boxes only, nothing built:** `north` [−11, −56, 34, −11] · `west` [−48, −56, −11, 5.8] · `east` [34, −56, 62, 5.8] · `band` [−48, 13, 62, 40] (between the main street and the south town; the market street crosses it) · `southwest` [−48, 40, −11, 64] · `southeast` [34, 40, 62, 64]. Their ground is the island's plain ground. No building, prop, person, name or sound of their own. Part D fills them.
- The ward's edge behaves as the island's edge does today.

If a number here cannot hold (two things would overlap, a way has no room), keep the idea, change the number, and say so in the Results.

### R1. The outline
Change the table, then make everything that leaned on the old island follow. What I know of; find the rest (`docs/map/literals.cjs` helps):
- `BOUNDS`, `CAM_BOUNDS` (the margins +7 / −3 / +6 / −1.5 were cut for the old island: say what each is for and what it should be now; stand in the four corners and look), `SURROUND`, the sky's town below the horizon, the fog (30…115 stays: the far end of a 110 m street may fade), the sun's shadow box, the camera's far plane.
- `AREAS`: a named area keeps to its own district; no name stretches over new ground (several reach "the island's edge" today). New ground has no name and no toast; on the minimap it is plain ground. No new on-screen words at all.
- The minimap draws the whole ward. Do not redesign it; put one phone-size picture of it in the Results (Part D decides).
- Ways that join two districts: `LIFE.TRIKE_OUT`, `TRIKE_BACK`, `FARE_IN`, `FARE_OFF`, `TO_KYAUNG`, `LOLLY`, `MARKET_IN`, `SIDEWALK`, `FROM_EAST`, `BIKES`, `BUNTING`'s line across the market street, `WIRES`, `TREES.ward`, the traffic and the bus (where they come in and go out), `M6.HOME_WAY` and the like. Nobody may teleport, stall, stand in the road or walk through a wall. The same number of people as today, not more: those on the street spread over its length.
- Proof, `docs/map/ward.cjs` (new): against main e81798c, every solid, landmark, person's start place and mission mark of a district is main's plus that district's shift, to 1 mm; nothing of a moved district is left behind; `zone.next()` plays the day through. And for my eye: one picture of the whole ward from above, and the 18 spots of `same.cjs` old | new on one sheet.

### R2. Day 1, step by step
Go through 1-1 … 1-11 (`docs/script/DAY1.md`, `yangon/main.js`, the mission files) and write a table into the Results: every move of a person, a vehicle or the camera that goes from one district to another or to the ward's edge, in metres and seconds, before → after. Then:
- **A leg the player walks** may be any length up to 60 s at a jog. That is what the bigger ward is for. Longest today → longest now, in the table.
- **A walk the player only watches** (control taken away, or the camera following somebody else) over 8 s: start the person nearer or cut with the fade the game already has. Say which, per case.
- **Friends who come along** (1-6 to the school, 1-7 to the market, and back) keep up at a jog and at a run over the new legs, never through a wall, never popping into view. Extend `docs/crew/check.cjs` to those legs.
- The gold arrows, the goal dots on the minimap and the list's flash point the right way over the long legs.
- Timers and patience that assumed a small ward (a scene that starts when someone "arrives", a bot's time-out, a hint that fires after N seconds): list them, fix those that now misfire.
- No new spoken line, no changed line. If a line no longer fits where it is said ("just over there"), list it for the creator; do not rewrite it.

### R3. The four old bugs (P0 Results, "Left as they are")
Fix all four, each its own commit, each with a before | after picture: the rider's place in `talk.js`, the turn to a picked-up thing in `carry.js` (1-3), Bwa Bwa's glance (1-1, `L.BENCH.at`), the ice-lolly cart's overshoot at the north end.

### R4. Checks that must mean something on the big ward
- `docs/map/budget.cjs`: its spots cover the whole ward (it reads the bounds: check the count and say it). `LIMIT` stays as it is. Print the table; I expect lower numbers than main's 957 / 1.34 M because less is in view. If a spot is over, say what is in the picture.
- Add a part to `budget.cjs`: the same counts during every story shot of day 1 (`orbit.shot`), frozen clock. No limit yet; print them.
- `docs/map/measure.cjs` (the camera acceptance of MAP.md §5): run it, print the four numbers. The core is unchanged, so they stay poor; that is Part D's work. Do not fix.
- `same.cjs play`: teach it what the P1b review says: the cast, the gang, the camera and the steps must be equal; passers-by and pets are reported, not failed.
- The usual: `day1b` (every part), `day1m`, `talkcam`, `t26/a`, `t26/b`, `crew`, `first`, `mood`, `landscape`, `matrix`. Pass, or fail exactly as main e81798c does (run main only for what fails).
- How long the day takes a bot that walks every leg at a jog (game seconds), main → now.

### R5. Two things the P1b review left, if R1–R4 are done
- **The talk camera's head rule** (`talk.js`, `> .79`): for every spoken line of day 1, frozen clock, the framing chosen on `b64f11a^` and on this branch's base; list the lines that differ, a picture pair for each.
- **Shadows from the simple body:** people who are not `whole()` cast from the simple body. Measure the shadow pass before | after in `budget.cjs`; a sheet at 3, 6 and 10 m. Keep it only if the sheet shows no difference to the eye.

**Done when** the day plays through on the big ward by the bots, `ward.cjs` and `budget.cjs` pass, the usual checks are as R4 says, and the Results (R) hold the R2 table, the pictures named above, what differs from this brief and what was not verified.

**Not in this part:** any new building, prop, person, sign, sound, word or line; widening a lane or a street (the home lane is Part D's first job); the town kit; the minimap's design; `chibi.js` `hairGeo()`'s comment bug.

### Results (R)
Base e81798c. Commits: e179109 (R1), 8c8720b (R2, and the coordinator's six extra points), 1a13ca8, 7af573b, 479d3cc, f6b929f (R3), then R4's scripts and this text. Pictures: `docs/map/ward/`. All checks ran on the creator's Mac, one headless browser at a time. No real phone, and nobody has played it by hand.

**R1. The outline**
- `layout.js`: bounds x −48…62, z −56…64; `street` and `cross` run the whole ward; `market`, `tea`, `monastery`, `school` have `at` = sheet + (0, 27); six new districts with `empty: true` (their boxes lie over the south town's *sheet* places, so a script that asks "whose box is this in" must skip them; `move.cjs` does).
- **`CAM_BOUNDS` is now the ward itself, no margins.** The +7 / −3 / +6 / −1.5 dated from the fixed view from the south-east. With a view that turns they only pushed the child out of the picture (looked at in the four corners). What they also did, keeping the outside houses from before the lens, `sky.js` does now: 8 m of open ground instead of 2.5, and no house near the edge taller than the line from the camera down to you.
- Outside town: 190 houses → as many as keep the old spacing round a longer edge. Outside streets go 150 m on, past where the fog ends (115). Fog, the sun's shadow box (it follows you) and the far plane (260) are unchanged.
- `AREAS` keep to their district. New ground has no name, no toast, and is plain on the minimap. The yard behind the tea kitchen keeps the name it had (the market's), Htoo Htoo's house the monastery's.
- **Minimap** (`minimap-small.jpg`, `minimap-open.jpg`): draws the whole ward, code untouched. For Part D: the names now crowd each other on the opened map, and the market's is covered. The strip to the right of the street's end is the canvas being wider than the ward; main has it too.
- Street: poles every 5–7 m and trees every 10–13 m carry on to both ends, moved a little so that none stands in front of a crossing. No new paper flags. The flags over the market street hung from the main street's corner; they now go from the market's sign to the monastery's gate (else 33 m long).
- The ice-lolly cart goes from the market's corner to the tea shop, not over the bare 27 m. The wandering dog keeps to the core.

**The coordinator's six points**
1. "In the market" now tests the market's own box (with the tea shop's side, as before): roofs and sound. Done in R1.
2. People and traffic no longer cross the whole street. Whoever comes in starts as many metres from their place as on main, at the first spot from there back that the camera does not see; on the way out they are gone after the same distance, once unseen (`life.js` `comeIn`, `leave`, `gate`, `gone`). Out on the street per minute, over 6 minutes: main 7.2–8.0, now 8.2–9.2; core and south town within 1.5 people of main.
3. No scripted walk got longer. All 28 ways in the table that a story walk uses lie inside one district (compared point by point with main); the ways that cross are the extras' own (trishaw, shoppers, pilgrims), which have no time-out.
4. Margins: above. Crossings added at x −22 and 40, with the gap in the centre blocks.
5. `budget.cjs` holds main's 36 spots, moved with their districts, to `LIMIT` by themselves.
6. Zoomed-in pass along the main street: table below. Far plane not changed.

**R2. Day 1, before → after** (`ward.cjs day`: a bot walks every leg, lines at reading time)

| Step | Move | Who | main | now |
|---|---|---|---|---|
| 1-5 | four legs inside the core | you | 4–9 m, 2–5 s | same |
| 1-6 | U Ba Tin → school | you, the gang | 42 m, 18.7 s | 69 m, 26.5 s (**the longest leg**; 18.2 s at a run) |
| 1-6 | after Htoo Htoo → his house | you, the gang | 24 m, 11.9 s | same |
| 1-6 | to the monastery, and back | a cut | – | same |
| 1-7 | monastery → the lights | you, the gang | 15 m, 6.0 s | same |
| 1-8 | the lights → grocer | you, the gang | 21 m, 8.1 s | 48 m, 18.4 s |
| 1-9 | grocer → the lot | you, the gang | 9 m, 3.6 s | same |
| all | shoppers, pilgrims, fare, waiter, bus, cars, bikes | extras | from the ward's edge | from near by, unseen (point 2) |
| all | trishaw to the market and back | extras | about 2 × 32 m | about 2 × 59 m, 16 s more each way |

- The whole day: **513 → 530 game seconds** at a jog, 499 → 511 at a run.
- Watched walks: none is longer than on main and none leaves its district, so nothing was cut or moved. One is over 8 s, as on main: Bwa Bwa in 1-2, 9.1 s.
- **The gang.** Smaller kids run slower than you, so on a long run they dropped back: 15.9 m at worst, and at 16 m they count as lost and pop. A friend more than 8 m behind now goes up to 35 % faster (`crew.js`). `crew` has the new legs, at a jog and at a run: farthest 10.5 m, no pop in the picture, nobody through a wall.
- Timers that know a distance or a time: Htoo Htoo's 40 s / 25 m, the cat's hint at 25 s, the 9 s of `walk()`. All inside one district; none misfires, none changed.
- Lines that no longer fit: I found none in `story.js`. Nothing says the market or the school is close by. For the creator to judge, not changed.

**R3. The four bugs** (`bug-carry.jpg`, `bug-glance.jpg`, `bug-lolly.jpg`)
- Turn to the thing picked up, Bwa Bwa's glance, the lolly cart: fixed, pictures before | after. On main the cart went on to z 10.0, out in the main street; now it turns at the market's corner. (At the new numbers the rounding happens not to overshoot; it counts its steps now, so it cannot.)
- **The rider's place in `talk.js`: fixed, but no picture.** With and without it the camera is the same on every compared frame of 1-2 … 1-11, so there is nothing to show.
- `move.cjs` no longer patches these, and finds the south town where it stands now. Two lines FAIL:
  - *whole*, 1-2: at frame 474 the camera takes another side when the ward is moved. Main does the same, same frame and same number, at a shift of (4, 8); it passes at the script's (3, 5). An old close call between two shots, not from this part. The other nine steps are the same to the millimetre.
  - *parts*: the lolly man counts as "wrong". He starts at the market's corner now, so he moves with the market though he stands on the market street. As meant; the script does not know it.

**R4. Checks**

| Check | Result |
|---|---|
| `ward.cjs` data | PASS. 195 solids and every other place where it was plus its district's shift, 0 wrong to 1 mm; 78,768 mesh corners, 0 lost (96 of the re-hung flags and 2 longer runs of the middle blocks are listed as exceptions); 7 new solids; the new districts bare |
| `ward.cjs` life, play | PASS. 6 minutes at the lot: 59.1 → 59.2 people out on average; 0 jumps, 0 came or went in the picture, 0 stood in the road; walls brushed 34 → 17. Every step plays through; 1-10 stops at the script's one-minute limit exactly as on main, the day bot plays it whole. (From the bus stop as well, earlier: bikes wait for you there, as on main. The market street's middle was only run before two exemptions went into the check, bus door and bikes held by you, and not again) |
| `ward.cjs` day | PASS, jog and run: nothing over 60 s, 1 pop in the picture each (main 2), 0 through a wall |
| `budget.cjs` | PASS, table below; `q=low` counts the same |
| `same.cjs play`, `WARD=1` | FAIL in 11 of 15 runs as it stands: see below |
| `crew` (with the new legs) | PASS |
| `day1b` (all parts), `t26/a`, `first`, `landscape`, `matrix` | PASS |
| `day1m` | FAIL, the same 4 lines as main (`cat:run` time-out, the ladder's band on desk and phone, one hand-driven run that sticks at the gate). A second run here had 3 of them |
| `talkcam` | FAIL, the same two parts as main (`play:phone`, `phone:b`): 4 and 5 bad lines in two runs, main 3 in its one run. Those I looked at are Auntie Sein's balcony and the cat's cart, in the core |
| `mood` | **FAIL in 3 of 10 runs, main in 0 of 6.** Too few runs to tell chance from a real change. Only at 375 × 667 upright, a size the game no longer lets you play in: the listener's head touches the speaker's (overlap .001–.021 in screen units, where the screen is 2 × 2). The shots differ from run to run on both builds. Not explained further |
| `t26/b` | **FAIL in 1 of 8 runs of part `d14`, main in 0 of 7:** one hard cut of 12.5 m on a lit picture in 1-4. I could not make it come back and do not know the cause. The other parts pass |

| `budget.cjs`, draws / triangles | median | p95 | max |
|---|---|---|---|
| limit | – | 1,233 / 1.36 M | 2,042 / 2.71 M |
| the whole ward, 210 spots × 8 | 254 / 0.35 M | 614 / 0.89 M | 922 / 1.32 M |
| main's 36 spots × 8 | 470 / 0.75 M | 819 / 1.12 M | 897 / 1.30 M |
| zoomed all the way in (6.6 m), main street, 28 frames | 450 / 0.71 M | 619 / 0.92 M | 709 / 0.99 M |
| every story shot of day 1, 176 frames | 366 / 0.61 M | 704 / 1.34 M | 868 / 1.62 M |

- **`same.cjs play`.** Steps and frame counts are equal in all 15 runs. The cast and the camera differ because of changes made on purpose: the camera's margins, three of R3's fixes, the friends' hurry. `PLAIN=1` takes those out of the new build, and the passers-by's heads out of the talk camera's sums in both. Then 8 of 15 are the same all the way and 7 still differ:
  - 1-7, 1-8: camera ≤ 0.03 m. 1-5 slow (both ways) and 1-7 slow: camera ≤ 1.5 m. 1-6 slow: the gang up to 6.1 m apart for 20 s. 1-9: Saya Gyi waits a second for somebody in his way on main, and not here.
  - **It is the passers-by, who are elsewhere now, not the story code.** Main against *itself* with only `?shift=` 27 m for the south town goes apart in the four of these I tried with it: 1-9 (Saya Gyi 1.5 m), 1-7 (camera .015), 1-5 tiptoe (camera 1.2 m), 1-6 slow (gang .18 m). With the passers-by standing still (`STILL=1`) 1-6 slow is the same all the way; 1-7 slow drops to .008 m; 1-7, 1-8, 1-9 and 1-5 tiptoe still differ, and for 1-8 and 1-7 slow I have no such control run.
- To compare at all, `frozen.cjs` now gives each file its own random numbers.
- **Camera acceptance** (MAP.md §5) had no script; `docs/map/camera.cjs` is new. My definitions may differ from the first reviewer's (15 / 31 / 7 / 2 %), so compare main with now:

| | limit | main | main's ground now | whole ward now |
|---|---|---|---|---|
| child hidden | ≤ 3 % | 15.6 | 13.6 | 2.1 |
| seen through a faded house | ≤ 15 % | 25.2 | 25.7 | 4.3 |
| places hidden in more than 4 of 8 turns | 0 | 3.3 % | 5.3 % | 0.7 % |
| places wider than 8 m | ≥ 25 % | 0.0 | 0.0 | 65.6 |

  The whole ward does well only because it is bare. Part D will change that.
- `measure.cjs`: 13,200 m², 12,050 m² can be walked to, 204 solids. It takes `PORT` now and writes `now.json` only when `OUT` is given.

**R5**
- **The talk camera's head rule:** 134 lines, with and without the rule, at three sizes. **At the phone's 844 × 390 none differs.** At the sizes of a computer window two do:
  - 1-5, U Ba Tin 「ညောင်သံတော့ ကြားနေရတယ်။ ရှာပေးကြပါဦး။」: 800 × 520 (1.0 m, 8°) and 1280 × 800 (1.7 m, 50° when played on from 1-2; 0.7 m, 29° from 1-4).
  - 1-4, Nga Zwe 「ဘာတဲ့… ဘာရွက်တဲ့လဲကွ။」: 800 × 520 (0.5 m, 9°) and 1280 × 800 (1.1 m, 27°).
  - Pairs: `lines-800x520.jpg`, `lines-1280x800.jpg` (labels there: the step the run began at, and the line's number in that run). To my eye the rule is better at 1280 × 800 from 1-2, where U Ba Tin was out of the picture without it. It is worse at 800 × 520, where your head now covers his mouth. The other pairs are even. Not changed: for the reviewer.
  - Compared by taking the rule out of this branch's base, not by running `b64f11a^` itself.
- **Shadows from the simple body: not built, there is nothing to save.** `world.js` already turns cast shadows off for everybody it makes; the blob under the feet is their shadow. I built the swap and counted: 0 pixels different at 3, 6 and 10 m, the same shadow triangles at the 95th percentile (323,344). Then I looked at who casts at all: of the 104 plain extras nobody does; only the hero, the cast and what they carry. Taken out again, and no sheet kept.

**Seen, not touched:** in `sky.js` `paintBand`, `band.material.map.needsUpdate = true` sits behind a `//` comment and never runs.

**Not done, not verified:** no `?v=` or `sw.js` bump (at the merge). Not tried on a phone. The bare ground is not for players yet.

### Review (R) — Fable 5.2, 2026-12-30
**Accepted.** Read: the whole diff of `layout.js`, `crew.js`, `talk.js`, `main.js`, `sky.js`, `carry.js`; Results; `ward-above.jpg`, `spots.jpg`, `minimap-open.jpg`. Ran myself: one load at 844 × 390, step 1-6, the kid put at the band's middle, the west end, the NW and SE corners and inside the market: no page error, the outside houses stand back, the market's roofs fade inside its own box only. Not run by me: `ward.cjs`, `budget.cjs`, `camera.cjs`, the usual checks.
- **Decided differently from the brief, all kept:** `CAM_BOUNDS` = the ward (the reason given is right: the margins belonged to the fixed view); the friends' hurry (+35 % beyond 8 m); the flags re-hung; the lolly cart's shorter way; the dog's `roam`; R5b dropped with its count.
- **R5a, the head rule:** stays as it is. The phone is the target and nothing differs there; at window sizes one line is better and one worse.
- **`mood` (3 of 10 against 0 of 6) and `t26/b` d14 (1 of 8 against 0 of 7): not accepted as explained, not blocking.** `mood` fails only at an upright size the game does not allow. Part D reruns both at its end; a rate that stays above main's gets one hour of looking for the line, no more.
- **`same.cjs play`:** the control (main against itself with only the south town moved also goes apart) is the right argument; accepted. From here on the base for `same.cjs` is a2e38fb, not main.
- **For Part D, from this part:** the opened minimap's names (two pairs overlap, the market's is covered); "hidden in more than 4 of 8 turns" is 5.3 % on main's ground against main's 3.3 % (D3 must bring it under main's); the street-life run from the market street's middle; `sky.js` `paintBand`'s dead `needsUpdate`.



## Part D: the six plots built (branch `claude/map-ward`, after Part R)
**Why.** Part R left the ward at its new size with bare ground between the districts. This part builds on that ground, so that the ward can go to players. The plan is a second blind review's (a fresh Fable 5.2 that had not seen MAP.md), triaged by me: MAP.md §17. Read §17 and §16's "fun spots" table (Burmese; what you need is repeated here).

**The one fact everything follows from** (camera.js `base 11`, `elevDefault` 27° at 11 m, vertical fov 40°): the picture ends about 35 m beyond the kid and shows no skyline; it shows 4.3 m of height at the kid, 1.8 m at 20 m. So: a place is known by its **floor, walls, colour and what people do there**, not by a far spire; something new to see must come every 25–30 m; a thing of height H on the lens side hides the kid's feet unless it stands 1.9 × (H − 0.25) m away. **Everything new is two storeys or lower**; tall blocks stay in the core.

Rules: as Part R (one commit per item, the Opus trailer, no push, no `?v=` / `sw.js` / `docs/TASKS.md`, one headless browser at a time under `nice -n 15`, counts not milliseconds). **No new spoken line, no new on-screen word, no new sign with text, no new game mechanic.** The kit (`art/town.glb`, Parts K1 + K2, `docs/plans/T27-kit.md`) is merged into this branch (from `claude/map-kit2`); its Results give each part's foot, origin and `tint` names.

### D1. Streets (layout.js `RECTS`, concrete `h .05`, `#cdc2b6`, unless said)
| street | rectangle | meets |
|---|---|---|
| N-street | x −24…42, z −15.5…−11.5 | the east lane by a stub x 9.0…11.4, z −11.5…−10.6; the chinlone court's open north side as a kids' way through |
| rail lane | x −24…42, z −48…−45 | W-street, E-street, station lane |
| W-street | x −24…−20, z −48…61.5 | the main street at the crossing x −22; the market's lane 1 and its back lane, both carried on west from x −9.6 (+27 in z) to x −20 |
| E-street | x 38…42, z −48…61.5 | the main street at the crossing x 40; the lane behind the shops carried on east to it; the way north of the school to the trishaw stand |
| station lane | x 8.4…12, z −45…−15.5 | carries the east lane's line on to the halt |
| F-street (the market's front) | x −24…42, z 36.5…40 | the market street, W-street, E-street |
| the market street in the band | as it is, plus 2 m of earth either side, z 13…36.5 | — |
| west loop (earth, `h .01`, a worn colour) | z −31.5…−28.5 from W-street to x −41; x −44…−41 from z −31.5 to 1.5; z −1.5…1.5 back to W-street | W-street twice |
| mango path (earth, 1.5 m) | x −20…8.4, z −31…−29.5 | W-street to station lane through the back gardens |

W-street and E-street end in a pocket at z 61.5, not at the island's edge. That is about 550 m of new walkable street: **do not add more**. Check every junction by walking it (kerbs, heights, no 14 cm step where the shops' apron or a pavement meets a new street).

### D2. What stands on each plot
Build the new fabric from kit parts through `place()` inside `W.occluder(...)` where a part is taller than 2 m and within twice its height of walkable ground, plus `wallSeg` walls (0.95 m) and fences (`fence_bamboo`, `fence_gap`). `compound0` and `shopFlat0` cannot be turned and cost more draws: use them only where they face the way they are built. Trees: canopy radius ≤ 2.2 × (canopy bottom − 1.1) over a walk.
| plot | what stands there |
|---|---|
| **north**, x −20…38, z −45…−15.5 | west block: three walled `timber_house` compounds on N-street's north side, facing south (z −23.5…−16); three more behind walls on the rail lane; between them 13 m of back gardens with five `mango_tree`s and the mango path. East block: the playground x 14…26, z −24…−16 (`swing_set`, `tyre_swing` on `swing_bough`, `bench_shade`) opposite the chinlone court; four or five `row_house` units along N-street and E-street; a water point at (34, −42): `hand_pump`, `water_drums`. `laundry_line`s between houses, a `water_tank` or two, `pot_row`s, one `mural_wall` on the alley behind the home row (z −11.5): this back lane is the kids' own place |
| **the halt**, north edge | `rail_track` end to end at z −53.5…−50.5 across the whole ward (carry it on in `SURROUND` so it does not stop at the edge), a fence, `rail_gate` where station lane meets it (shut; nobody crosses), `rail_halt` with its platform at x 0…20, z −50.5…−48; a forecourt x 2…18, z −45…−40: `fritter_stall`, `bench_shade`, two trishaws (the game has them), a `pole_tangle`. No train this time |
| **west**, x −48…−24, z −48…5.8 | the banyan square x −44…−36, z −31…−23: `banyan_shrine` (an occluder), `hand_pump`; six to eight `timber_house` compounds or `row_house` units along the west loop; **May Thu's house** about (−30, −5): a `timber_house` with a laundry yard (three `laundry_line`s, a drum): day 3's washing mission will happen here, so leave 6 × 5 m of open yard in front; `tyre_swing` on `swing_bough` at (−42, 0). The west edge x −48…−44: one unbroken 0.95 m back wall with trees |
| **the strip by the core**, x −20…−11, z −11.5…5.8 | four `row_house` units facing W-street, laundry towards the flats' backs; `fritter_stall` (or `ice_cart`) at the main street corner (−17, 4) |
| **band west**, x −18…10, z 16…34 | **the football ground**: 28 × 18 m of beaten earth, `goal_post` at x −17 and x 9, no wall towards the main street, `bench_shade` and `pot_row` at (−18, 35). Nothing over 1 m within 5 m of the main street's south pavement |
| **band far west**, x −46…−26, z 15…35 | two rows of `row_house` units round a court 5 m wide, laundry across |
| **band east**, x 16…36, z 15…35 | **the stupa's platform**: a white floor (`h .12`, a pale colour, a gold line round it), a 0.9 m `wallSeg` round it, `stupa` at (22, 25), `dhamma_hall` at x 28…36; its gate on the market street at z 25, facing the football ground. `flower_stall` outside the gate |
| **F-street** | the market's forecourt: `ice_cart`, `flower_stall`, `lottery_table`, `cycle_repair`, `tailor_table`, `rice_bins`, `book_rack` as small corners along its north side, set back, 25–30 m apart with gaps to the field |
| **band far east and east**, x 42…62 | frontage only, no lanes: shop corners behind a wide apron (z ≥ 17 in the band), `generator`, `row_house` units along E-street's east side, a `drain_slab` line along the main street's south kerb running east. The east edge x 58…62: a row of trees and `bamboo_barrier` across the main street's mouth (the island's edge works as today) |
| **south-west**, x −48…−24, z 40…61.5 | one pocket off W-street about (−32, 52): a frond and bamboo yard, a pickup's turning place; walls behind |
| **south-east**, x 42…62, z 40…61.5 | one pocket about (50, 52): mango and banana trees, `tyre_swing`, the drain's outfall |
Part R carried the main street's poles and trees on to both ends. Add paper flags across the market street at about z 16, 22, 28 and 34.

### D3. The core, cheaply (MAP.md §17 row 5)
1. The bus stop (set.js `block('stop')`): its panel and roof never fade. Into `W.occluder`.
2. The 2 m zinc fence by the east lane (set.js, the yards' fence near x 11.94) stands outside `compound()`: into `W.occluder`.
3. `occluder()` takes one box round everything it built: a whole compound ghosts when the kid walks by its wall. Let a compound's box be its house body. Look at the yards before | after.
4. When the kid has been hidden for the wait in `world.js` (`HID`), the camera swings; make the player's own 45° turn skip an angle from which the kid is hidden.
Then run Part R's `docs/map/camera.cjs` before | after (main's ground and the whole ward). "Hidden in more than 4 of 8 turns" on main's ground must come under main's 3.3 %. Do **not** widen the home lane; say what the numbers are, I decide.

### D4. Guards for the weight (before D2 puts much on the ground)
- `bake()` keys tiling textures (planks, zinc) and other materials without the 8 m square (`world.js` about lines 926 and 944–946): new timber and zinc outside an occluder would be drawn from anywhere. Add the square to those keys; `same.cjs look` against the commit before must hold.
- `budget.cjs` keeps Part R's four tables (all spots; main's 36 spots; zoomed in; the story shots). `LIMIT` stays. After every plot: run it; **each plot must fit**. If a plot does not fit, lighten it (fewer parts, parts merged, people fewer) and say what you took out.

### D5. People, sound, guidance, marbles
- **About 45 more people**, by the 40 m rule: the football ground 8 (a kick-about: reuse what the chinlone court or the lot's kids do; no new motion), the stupa 4 seated elders (`c.dry = true`: you cannot splash them; that is the rule without words), the west 8 (a knot at the pump, people at washing), the halt 8 (three waiting, the fritter seller and two eating, two on the swings if a sitting pose serves), the east corners 5, the south pockets 4, ring walkers 6 and 2 bicycles. At most 8 full bodies within 12 m of any new spot; knots at least 30 m apart; nobody appears in view; walkers keep off the quiet zones.
- **Three kids' water stations** (life.js `roadKids` pattern) with `mini_pandal` (three `tint`s) and `water_drums` at (−18, −17), (−26, 25) and (40, −13.5): they splash you, you splash back, you can refill there.
- **Pets:** a dog at the south-east pocket, a cat on a west wall (`W.addPet`).
- **Sound**, existing files only: `water` and `kyaung` become "the nearest of a list" (the stations; the stupa); the market's bed carries 15–20 m so it is heard from F-street and the field; a faint `traffic` bed east of x 50. No train, no playground sound.
- **Guidance:** when the gold cone over the goal is out of the picture, a gold arrow at the screen's edge points to it (no words). The small map shows about ±30 m round the kid with goal dots held at its edge; the opened map shows the whole ward; both draw every street, and the field, the stupa's platform, the halt and the banyan as plain colour patches without names. On the opened map no two names may overlap and none may be covered (Part R: home / lot, monastery / school, the market's).
- **Marbles: twelve.** The five stay; seven more on the new ground where the scenery hints (under a water-pot stand, between the sleepers by the halt, behind the west goal, on the mango path, by the banyan's roots, behind the mural, at the drain's outfall), each checked against `W.collide` and the camera as the five were. The count in the toast and on the end card comes from the list's length (the word does not change, only the number).

### D6. Checks and Results
- `ward.cjs` (its base is a2e38fb now, not main; `data` will list what Part D adds), `budget.cjs`, `camera.cjs` on the whole ward and per district, the usual checks as in R4, the street-life run from the market street's middle that Part R did not repeat, `mood` and `t26/b` d14 ten runs each (Review (R)), and a walk by the bot round every new street: nowhere stuck, no step, the kid never hidden for more than the swing's wait.
- Pictures for the creator and me, phone size: one from above of the whole ward; two of each plot from the player's own camera; the three stations; the small map and the opened map; each kit part once where it stands.
- **Results (D)**: what stands where (a table by plot with counts), the budget tables, the measure numbers, what differs from this brief and why, what is not done, what was not verified.

- `sky.js` `paintBand`: `band.material.map.needsUpdate = true` sits behind a `//` comment and never runs. Make it run; picture before | after; if the sky looks worse with it, take it out and say so.

**Two runs.** Da: D1–D4 with `budget.cjs`, `camera.cjs`, a play-through and pictures of each plot, and a short "Results (Da)". Db, after my review: D5, D6 and "Results (D)".

**Done when** day 1 plays through on the built ward, every check above passes or fails only as main does, and the pictures show six places that look different from each other.

**Not in this part:** the home lane's width; trains; anything for days 2–4 beyond May Thu's yard; new words, lines, signs or mechanics.

### Results (Da)
Base for comparison a2e38fb (served beside this tree); main is e81798c. Commits: D4 `d64e525` · D1 `c5a6cf4` · D2 `d030d11` … `8965b8e` (one per plot, its `budget.cjs` numbers in the message) and the fixes after the checks · D3 its own commit. Pictures in `docs/map/ward/`: `ward-above.jpg`, two of each plot (`north-1` … `southeast-2`), `band-street.jpg`, `junctions.jpg` (eleven junctions), `yards.jpg` (before | after D3, the view held at that turn). All on the creator's Mac, one headless browser at a time; no real phone, nobody has played it by hand.

**New files:** `yangon/plots.js` (the new ground, called by `set.js` at its end, one `block()` a plot) and `docs/map/plots.cjs` + `plots.json` (the pictures, the top view, a bot down every new street). At the merge `plots.js` and the changed `world.js`, `set.js`, `layout.js`, `main.js` need their `?v=`.

**D1.** `STREETS` in `layout.js`, all of the table. The pavement is split where W- and E-street cross and its kerb dropped to .09. The bot walks 15 ways both ways: nowhere stuck, largest step 4 cm, longest time behind a see-through house before the view swings 2.7 s (station lane into the east lane).

**D2. What stands where** (triangles as put down, before the shadow pass)

| plot (`block`) | houses and landmarks | small things | triangles | solids | see-through |
|---|---|---|---|---|---|
| `north` | 6 `timber_house` behind walls, 5 `row_house` | 7 mangoes, playground (swings, tyre on its bough, shelter), water point, mural, 6 washing lines, 15 fences, 6 pot rows, 2 tanks | 64,047 | 96 | 17 |
| `halt` | `rail_halt`, platform, `rail_gate`, 19 `rail_track` | 31 fences, fritters, shelter, `pole_tangle`, 2 trishaws | 20,773 | 43 | 1 |
| `west` | `banyan_shrine`, 4 `timber_house` (May Thu's among them), 3 `row_house` | pump, drums, 6 washing lines, tyre, back wall, trees | 47,840 | 66 | 8 |
| `strip` | 4 `row_house` | fritters, 2 washing lines, tank, drums | 5,627 | 12 | 2 |
| `ball` | the ground, 2 goals | 2 shelters, pots | 6,498 | 8 | 2 |
| `rows` | 8 `row_house` round the court | 4 washing lines, 2 mangoes, tank, drums | 12,452 | 26 | 6 |
| `stupa` | `stupa` on two steps, `dhamma_hall` | water-pot stand, flowers, pots | 17,320 | 15 | 2 |
| `front` | – | bicycle, tailor, ice, rice, lottery, flowers, books; 4 lines of flags | 4,394 | 15 | 0 |
| `eastend` | 9 `row_house` | rice, books, generator, barrier, trees | 15,602 | 28 | 6 |
| `fareast` | 7 `row_house` | 5 `drain_slab`, generator, ice, bicycle, barrier | 12,337 | 31 | 5 |
| `southwest` | the frond and bamboo yard | pickup, `bamboo_barrier`, drums, trees | 15,354 | 23 | 2 |
| `southeast` | the orchard | 2 mangoes, 5 bananas, tyre, 3 `drain_slab`, outfall | 7,676 | 26 | 2 |

Every plot fitted `LIMIT` when it was added; nothing had to be taken out.

**`budget.cjs`** (q=high; draws / triangles). q=low was not run this time.

| | median | p95 | max | before (a2e38fb) p95 · max |
|---|---|---|---|---|
| limit | – | 1,233 / 1.36 M | 2,042 / 2.71 M | |
| the whole ward, 210 spots × 8 | 376 / 0.43 M | 690 / 0.95 M | 1,049 / 1.41 M | 614 / 0.89 M · 922 / 1.32 M |
| main's 36 spots × 8 | 579 / 0.81 M | 897 / 1.19 M | 1,011 / 1.39 M | 819 / 1.12 M · 897 / 1.30 M |
| zoomed in, main street, 28 frames | 633 / 0.83 M | 881 / 1.10 M | 962 / 1.15 M | 619 / 0.92 M · 709 / 0.99 M |
| every story shot, 175 frames | 470 / 0.69 M | 869 / 1.40 M | 1,141 / 1.81 M | 704 / 1.34 M · 868 / 1.62 M |

What is left for D5's people on main's ground: about 0.17 M triangles at p95. The town's geometry went from 23.3 to 32.3 MB.

**D3 and `camera.cjs`.** Into `W.occluder`: the bus stop's panel and roof, the zinc fence, and (not in the brief) the school's classroom block, which hid you in five or six turns of eight along its front. A compound's box is its house, its tree a second one. The player's own turn (buttons, Z / C, a drag let go) goes on past a side that hides you, 90° further at most.

| | limit | main | a2e38fb | before D3 | now |
|---|---|---|---|---|---|
| **main's ground:** hidden | ≤ 3 % | 15.6 | 13.6 | 13.8 | 12.8 |
| seen through a faded house | ≤ 15 % | 25.2 | 25.7 | 26.3 | 28.0 |
| **places hidden in more than 4 of 8 turns** | 0 | 3.3 % | 5.3 % | 5.3 % | **4.1 %** |
| … the south town sampled at main's own places (`SAME=1`) | | 3.3 % | 3.0 % | – | **3.1 %** |
| … and with the market's roofs faded, as they are in the game | | 0.3 % | 1.2 % | – | **0.0 %** |
| places wider than 8 m | ≥ 25 % | 0.0 | 0.0 | 0.0 | 0.0 |
| **the whole ward:** hidden | ≤ 3 % | | 2.1 | 3.9 | 3.8 |
| seen through a faded house | ≤ 15 % | | 4.3 | 25.6 | 25.6 |
| places hidden in more than 4 turns | 0 | | 0.7 % | 0.9 % | 0.7 % |
| places wider than 8 m | ≥ 25 % | | 65.6 | 8.4 | 8.4 |

- **By the script as it was, the target (under 3.3 %) is not met: 4.1 %.** All 14 places left are in the market's sheds and lanes. Two things make that number: the south town moved 27 m, an odd number, so the 2 m grid now falls on other places there than on main; and the script does not know that the market's roofs, tarps and umbrellas fade while you are in the market. I added both as extra figures and left the old ones as they were. You decide which one counts.
- **The new ground misses two limits:** seen through a faded house 25.6 % (≤ 15) and wider than 8 m 8.4 % (≥ 25). Fixing either means fewer houses or more distance.
- **A price of the smaller boxes** (`yards.jpg`, fourth pair): the compounds' walls no longer ghost, so close behind one the wall covers you from the chest down until the view swings, about a second later.

**Checks**

| Check | Result |
|---|---|
| `same.cjs look` after D4 | the same picture, difference 0 at 18 spots × 2 |
| `ward.cjs` data | PASS: nothing of the old ward moved (204 solids, 84,403 corners); 391 new solids. The script measures shifts against its base now |
| `ward.cjs` life, 6 min at the lot | PASS, the same as the base in every number |
| `ward.cjs` play, day (jog) | PASS: every step plays through (1-10 stops at the script's one-minute limit, as the base does), the day to its end in 531.6 game seconds (base 529.1); longest leg 26.5 s; 1 pop in the picture, as in the base; 0 through a wall |
| `day1b`, all parts | PASS (before the last two small fixes; not run again) |
| `crew` | first FAIL twice: a friend stuck between a goal's post and net and popped 11 m. The goals are one block now: all legs clean. That run's only FAIL is 5 dropped connections of the local server |
| `talkcam` | FAIL in `play:desk`, `play:phone`, `play7:desk`, `desk:b`, `phone:a`, `phone:b`, 1–3 lines each, in one full run. The lines change from run to run: `desk:b` failed here in 2 of 5 runs and on the base in 2 of 4; `play7:desk` and `phone:a` here in 1 of 3, on the base in 0 of 1; `play:desk` once on each. Mostly Auntie Sein's balcony, as in Part R. `play:phone` and `phone:b` were not run on the base; Part R has them failing on main |

**Different from the brief**
- **The halt stands at x 13…27, not 0…20.** Station lane (8.4–12) would have run into the platform and the gate would have had no place. Now the lane ends on the shut gate, the keeper's hut left of it, the platform right.
- **The bamboo barriers frame the main street's mouth and do not close it:** cars, the bus and bicycles drive out there and would go through them.
- The tyre in the west hangs at (−42.2, 3.8), not (−42, 0): there it would block the loop. The banyan stands at (−37.6, −25.6). The fritter seller by the core is at (−14, 4.3), beside the four units.
- **You can stand on the platform and the stupa's floor, not in the hall:** it is one block.
- Nobody can walk north of z −50.5: the line is behind fences and one long solid.
- `empty: true` is now `over: true` (the box lies over the south town's place on the sheet), and `move.cjs` reads that.
- The flags over the band hang on bamboo posts of their own at the verges' outer edges.
- `SURROUND` takes plain colours too, for the ballast and the rails outside.

**Left free for D5:** the stations' places (−18, −17), (−26, 25), (40, −13.5); May Thu's yard 6 × 5 m (`MAYTHU_YARD`); in `layout.js` also `BANYAN`, `BALL`, `COURT`, `STUPA`, `STUPA_GATE`, `HALL`, `HALT`, `SWINGS`, `WATER_POINT`, `YARD`, `ORCHARD`.

**Not done:** D5 and the rest of D6 (`sky.js` `paintBand`, `mood`, `t26/b`, the minimap: it does not show the new streets yet). No `?v=` or `sw.js` bump.

**Not verified:** a real phone; q=low; `day1m`, `t26/a`, `t26/b`, `mood`, `first`, `landscape`, `matrix`; the evening and night looks of the new plots; whether any of it looks like Yangon (the creator judges). The middles of three plots are plain grass and look empty without people: the north's east half, the ground east of E-street's houses, and the strip west of the market.

### Review (Da) — Fable 5.2, 2026-12-30
**Accepted; Db may start.** Read: Results (Da); `ward-above.jpg`, `stupa-1`, `ball-1`, `halt-1`, `west-1`, `north-2`, `yards.jpg`. Ran myself: one load at 844 × 390, step 1-6, the kid put on the stupa's floor, the field, the halt's forecourt, the west, F-street, the orchard and the home lane: no page error. Not run by me: `budget.cjs`, `camera.cjs`, `ward.cjs`, `plots.cjs`, the usual checks.
- **The changes to the brief are all kept** (the halt at x 13…27, the barriers framing the road's mouth, the tyre's place, the hall solid, `over: true`, the school's block see-through).
- **Which camera number counts:** the one with the market's roofs faded, as the game shows them (0.0 %, main 0.3 %), and `SAME=1` for like against like (3.1 %, main 3.3 %). The target is met. Keep both figures in the script's output.
- **The new ground's two misses** (through a faded house 25.6 %, wider than 8 m 8.4 %): no worse than main's own 25.2 % and 0 %. Not blocking; goes to the creator with the pictures. No houses are taken out.
- **D3 item 3 has a price I do not accept as it is** (`yards.jpg`, pair 3: before the kid was seen through the whole compound; now a wall that never fades covers him from the chest down). Db: a compound's walls fade too, each side a thin box of its own, when the kid is behind that side; if that cannot be had within the budget, undo item 3 for the compounds and say so.
- **The three plain stretches** (the north's east half, behind E-street's houses, west of the market): Db gives them ground, not houses: vegetable beds and a worn path as plain rectangles, a banana clump or two, a fence line, washing; a few of D5's people. Within the budget.
- Not verified by anybody yet: q=low, evening and night on the new plots, `day1m`, `t26/a`, `t26/b`, `mood`, `first`, `landscape`, `matrix` on the built ward (Db), a real phone.

### Results (D)
Run Db: Review (Da)'s two points, D5, D6. Base for comparison 9c9217d (this branch before the run), served beside this tree. All on the creator's Mac, one headless browser at a time. No real phone, nobody has played it by hand, and the sound was not listened to.

**New file:** `yangon/folk.js` (the new ground's people; `life.js` calls it once). **At the merge, `?v=`:** `world.js`, `sky.js`, `yangon/layout.js`, `set.js`, `plots.js`, `life.js`, `folk.js` (new, `?v=1`), `marbles.js`, `hud.js`, `main.js` and their importers; `yangon.html` itself changed (the opened map's size, the arrow in two hide lists). `sw.js` must list `yangon/folk.js` and, from Da, `yangon/plots.js`. (`sound.js` is not changed.)

**1. The compounds' walls** (`walls.jpg`). Every yard's wall, the four old ones and the new, is four see-through things now, one a side. `W.occluder(f, { low: true })` is new: a low wall fades like a house, but the view never swings or turns on because of it, or walking along a wall would set the camera going all the time.

**2. The three bare stretches** (block `gardens`): 24 vegetable beds in eleven patches, worn paths through them, eight banana plants, two washing lines, two lengths of fence. The fence behind the playground got a gap and the wall behind E-street's houses a way through at z −36, so that the paths lead somewhere.

**3. People by place** (`people.jpg`, `ward-above.jpg`)

| place | people | after dark |
|---|---|---|
| the football ground: a kick-about of 6, 2 watching from the shelter | 8 | – |
| the stupa: two before its steps, two talking by the hall, all `dry` | 4 | 4 |
| the west: 3 at the pump, 2 washing in May Thu's yard (its middle is open), 1 behind the brick line, 1 under the banyan, 1 by the tyre | 8 | – |
| the halt: 3 waiting, the fritter seller and 2 eating; 2 on the playground's swings | 8 | 3 |
| the shop corners east: rice (2), bicycles, ices, one on her doorstep | 5 | – |
| the two south pockets | 4 | – |
| round the streets: 6 on foot, 2 on bicycles | 8 | 3 + 2 |
| the vegetable beds | 3 | – |
| F-street: the tailor, the lottery table | 2 | – |
| **the brief's 45, and 5 more** | **50** | **12** |
| the three stations, two kids each (bucket, water gun) | 6 | – |

Nobody had to be taken out for the budget. They have dice of their own: every one of the 119 who were there before starts where they did.

**4. The rest of D5**
- **Stations** (`stations.jpg`): `mini_pandal` in three colours, `water_drums`, two kids who splash you and whoever walks past. They run in `life.js`'s `roadKids`.
- **Pets:** a dog in the orchard; a cat on the west wall at (−45.4, −18.4) that stays up there, wet or not.
- **Sound:** `water` from the nearest of four places, `kyaung` from the nearer of monastery and stupa, the market heard from 18 m (6 before), `traffic` at a fifth of its strength east of x 50, growing to x 58.
- **The arrow** (`arrow.jpg`): when no goal's cone is in the picture, a gold arrow at the edge shows the way to the nearest one. It moves farther in where a panel or a button is in the way. Hidden while lines, menus or story shots are on, and indoors.
- **The maps** (`maps.jpg`): small, 30 m either side of the kid (25 m up and down: the panel is wider than high), goals held at the edge; opened, the whole ward with every street and seven plain patches. Names measured: 0 overlaps. Your arrow and a goal's dot are drawn over the names, so they can still cross one while you stand there.
- **Twelve marbles.** Count from the list's length in both places. Seen from the camera: every new one in the clear in at least 2 of 8 turns, the old five in 2–7.

**5. `sky.js` `paintBand`** (`sky.jpg`, before | after): it runs now. If the hour changes while you play, the halo round the far Shwedagon now brightens towards evening; nothing else in the band changes (5,070 pixels of 329,160 at dusk .6, 8,682 at 1, in one view of eight; the other seven are the same). A page opened at that hour was right before too. Kept.

**6. The budget** (`budget.cjs`, final tree, 175 people and 10 pets; the 210 / 36 / 14 spots and 181 story shots): ALL PASS. `q=low` gives the same counts as `q=high` in every line: it changes the picture's size, not what is drawn.

| table | draws median / p95 / max | triangles median / p95 / max | limit p95, max |
|---|---|---|---|
| ward | 436 / 735 / 1,067 | 469,770 / 971,766 / 1,382,070 | 1,233 · 2,042 and 1.36 M · 2.71 M |
| core | 618 / 927 / 1,067 | 841,524 / 1,201,822 / 1,408,170 | the same |
| zoom | 600 / 995 / 1,069 | 815,983 / 1,159,167 / 1,204,722 | none |
| story | 525 / 884 / 1,271 | 685,269 / 1,431,333 / 1,806,127 | none; 0 shots over the ward's max |

About 0.16 M triangles are left in the core at p95. The most people awake at any spot: 101. The story table was 1.40 M at p95 (Da).

**7. The camera** (`camera.cjs`)

| | limit | Da | now | now, `SAME=1` |
|---|---|---|---|---|
| **main's ground:** hidden | ≤ 3 % | 12.8 | 12.8 | 11.3 |
| seen through a faded house | ≤ 15 % | 28.0 | 28.5 | 26.0 |
| hidden in more than 4 of 8 turns | 0 | 4.1 % | 4.1 % | 3.1 % (main 3.3 %) |
| … market's roofs faded, as in the game | | 0.0 % | **0.0 %** (main 0.3 %) | 0.0 % |
| wider than 8 m | ≥ 25 % | 0.0 | 0.0 | 0.0 |
| **the whole ward:** hidden | ≤ 3 % | 3.8 | 3.8 | 3.6 |
| seen through a faded house | ≤ 15 % | 25.6 | 26.8 | 26.5 |
| hidden in more than 4 turns | 0 | 0.7 % | 0.7 % | 0.5 % |
| … market's roofs faded | | – | 0.1 % | 0.1 % |
| wider than 8 m | ≥ 25 % | 8.4 | 7.0 | 7.0 |

The script counts the yards' walls as fading things now, which probably makes the small rise; the 1.4 points of open ground go most likely to the stations, posts and fences. Neither was looked into further.

**8. The checks.** One tree for all, except: the four marked * ran before the `stand` marble moved 1.5 m, which touches only the marbles, and the marbles were run again.

| check | result |
|---|---|
| `ward.cjs` data | **FAIL, as it must:** it compares with the base. Of the base's 591 solids four are gone (three fence pieces at z −28.4 and the wall at x 49.4, which got the ways through) and 27 are new; the 62 missing mesh corners include that fence's; the script's other lines are lists shifted by those. A comparison by value: all 119 people of the base stand where they stood |
| `ward.cjs` life, 6 min each at the lot, in the market street's middle (13, 26), at the stalls | PASS, three times: 0 jumps, 0 stood in a road, 0 came or went in the picture |
| `ward.cjs` play, day at jog and run | PASS: 531.1 and 513.1 game seconds (base 531.6 and 513.1) |
| `budget.cjs` high, low | PASS |
| `plots.cjs` walk, every street both ways | PASS, 30 of 30; hidden at most 2.7 s on end |
| `day1b` *, `crew` *, `matrix` * | PASS |
| `first`, `landscape` | PASS on the second run. In the first run `first` could not open a page in 2 minutes and `landscape` had 10 dropped connections, most likely Python's plain server with its queue of 5. The second runs used one with a longer queue |
| `t26/a` * | first run FAIL twice. (1) The marble by the water-pot stand could not be picked up: moved, all twelve pass now, also after a reload. (2) `1-5` "careless" stuck at (0.1, 0.8): 1 of 4 runs here, 1 of 3 on the base, at the same place |
| `day1m` | FAIL, 3 lines in 3 of 3 runs (`cat:run` time-out, the ladder's band on desk and phone); the same 3 on the base in 2 of 2 |
| `talkcam` | FAIL in `play:phone`, 1–2 lines in 3 of 3 runs, base 2 lines in 2 of 2. In the one full run also `play:desk` (3 lines; not in 2 later runs, nor in 2 on the base), `phone:b` (2 lines; known from main, not run on the base) and one dropped connection |
| **`mood`, ten runs** | 9 PASS. One stopped because a page did not open within 3 minutes; no line of the check failed. Part R's overlap (3 of 10) did not come back |
| **`t26/b` d14, ten runs** | 10 PASS |

**One thing not explained:** three times in this run a page did not open in time (`mood` once, `first` once, a script of mine once). I opened the game 115 times on this tree and 115 times on the base, each with an empty cache: no hang on either, 1.9 s against 1.8 s on average. So I could not tie it to the game, nor rule it out.

**Different from the brief, and why**
- **"You can refill there" is not built.** The hero's bucket never runs empty, so there is nothing to refill, and a bucket that empties would be a new mechanic.
- The station at (40, −13.5) would have stood in the middle of the N-street / E-street crossing. It stands on its east side, at (43.5, −13.5).
- The marble "between the sleepers": nobody can walk on the line, so it lies at the end of the platform next to it.
- 50 people instead of about 45: three for the vegetable beds (Review (Da)) and two sellers, because F-street's tables stood there with nobody at them.
- The new people are drawn lean when far off in story shots too (`c.crowd`); the others stay full there, as before.
- **At most 110 people awake, not 90** (`world.js` `FAR.cap`). At 90 the new ones pushed somebody 32–40 m off out of the picture round the market.
- The opened map is taller than before (240 × 262 on a phone), as the ward is. While it is open it lies over one turn button, most of the bucket button and the top of the splash button.
- The marble by the water-pot stand lies on its open side, not under it; the one at the mural as near behind it as you can walk.
- The scripts: `docs/t26/a.cjs` expects twelve marbles; `plots.cjs` takes `STEP` and `Q`, does not count the low walls as hiding, and shows everybody in the view from above.
- `minimap-small.jpg` and `minimap-open.jpg` are Part R's pictures; today's maps are in `maps.jpg`.

**Evening, night, `q=low`** (`evening.jpg`, `night.jpg`, `low.jpg`; steps 1-9 and 1-11), looked at: nothing wrong in the evening or at low quality. At night the new ground is dark: no lamp stands on the new streets, light comes only from the main road, and the stupa is not lit. You can still see the kid and the streets. No lamps were added; that is a choice for you.

**Not done:** the refill at the stations (above); no `?v=` or `sw.js` bump, no push.

**Not verified:** a real phone (speed and touch); how anything sounds; a person playing it; whether it looks like Yangon (the creator judges); `docs/perf` other than `matrix`; `t26/b` other than d14.

### Review (D) — Fable 5.2, 2026-12-30
**Accepted; the ward goes to main.** Read: Results (D), the diff of `world.js`, `sky.js`, `life.js`, `set.js` (the rest by its stat),
the pictures `people`, `stations`, `maps`. One load of my own at step 1-6 (the app's browser pane, not a bot) with the kid put at a
station, the stupa, the halt, the market, May Thu's yard and the south-east pocket: 0 page errors, 175 people, 10 pets. I did not
rerun the checks.

- Budget: core p95 927 draws / 1.20 M triangles under the unchanged limits; 0.16 M left. That is what T29, T30 and T31 have to share.
- Fails kept, with the reason: `ward.cjs` data (it compares with the base, and four pieces of fence and wall made way for paths: meant);
  `day1m` and `talkcam` fail as the base does; `mood` 9 of 10 with one page that never opened.
- **Open, not blocking:** three page loads in this run did not open in time and 230 timed loads found nothing. If a hang shows on a
  phone, this is the first place to look. · The new ground is unlit at night (day 1's night walk stays on old ground): a choice for
  the creator. · The opened map lies over three buttons while it is open. · The camera's own limits on main's ground were never met
  by main either; the figure that counts (hidden in more than 4 of 8 turns, roofs faded) is 0.0 %. · A warning
  `THREE.Material: parameter 'map' has value of undefined` is printed many times at load (`world.js:897`, `map: src.map`): harmless,
  to be tidied.
- Not verified by anybody: a real phone, the sound by ear, a person playing the whole day on the big ward.
