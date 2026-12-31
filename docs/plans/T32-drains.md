# T32 — the ward's drains (ရေမြောင်း): where they run, and the water in them (design)
Fable 5.2, 2026-12-30. Base: main `1e4742a` (T30 in; T29 run B is being built and lands first). Day 1 only; the knob for day 2 is built but not used.

**The creator's words (2026-12-30).** The township has no drains. In Myanmar there is one before the houses, a way for the water to run. On day 2, where they throw water at the big
pandals, that water should run on towards the township, and you should see it run. "Design where the drains go."

## 1. What is there today
- One kit part, `drain_slab` (`art/props_town.py`): 4 m of open drain lying ON the ground (kerbs .17, water at .05, no hole), a slab across its middle. It stands in two places only:
  20 m before the east frontage (x 42…62, z 13.6) and 12 m in the south-east pocket (x 44…56, z 58.4) with a pipe and a pond, the **outfall** (57.4, 58.5). Both have solids either side of each slab.
- Painted slabs along the flats in the home lane (`set.js:125`): a covered drain.
- T31's loose slabs (`PLAY.SLABS`): (48, 13.6), the south-east pocket, the west lane.
- Nothing runs: the water is a still strip. No street of the ward has a drain before its houses. `docs/MAP.md` §line 48 says the ward's drain "flows east, under the big road, into the creek".

## 2. The water's story (one rule the whole net follows)
- **The ground falls to the south-east.** East–west drains run east, north–south drains run south. The ward's low corner is the outfall that is already built; from its pond the water
  goes on south, off the map, to the creek's lower reach (the creek of day 4 flows south). So "all the ward's water ends in the creek" stays true.
- **E-street's east side is the trunk** (the valley line): from the rail lane down to the south-east pocket, then the 12 m that exist, into the pond.
- **The big road is built up** (Yangon's main roads are; the wards beside them lie lower). So the 20 m of drain that exist at the east end of the main street run WEST, down from the big road
  to the trunk. That is the creator's picture: on day 2 the big drain of the big road (T28: x 70…72) cannot take the pandals' water, it comes over at the main street and runs **into the
  ward**, against you as you walk east to the big road, then down the trunk past the brick lines. This replaces MAP.md's "①'s drain flows east under the big road" — **the creator decides** (§8).
- Day 1: a thin, slow run everywhere (the ward's own pump, wash water, the kids' stations). Day 2: the east stretch and the trunk full and fast, with petals and foam; the rest as day 1.

## 3. Where (world metres; x east, z south). P1 first; cut from the bottom if the budget says so
Strips are .8 m wide. "Free" = no solid in the strip today (measured in the running game, 738 solids); the builder measures again after T29.

| # | line | strip | runs | flows | crossings that get a slab or a grate | P |
|---|---|---|---|---|---|---|
| D1 | main street, south side, behind the pavement | z 13.2…14.0, x −48…38 (free) | 86 m | east → trunk | W-street's mouth (x −24…−20, culvert), the zebra's landing at x −3.4, the market street's mouth with its earth strips (x 9.8…16.2, one culvert, a grate each side), the stupa's gate, every worn path | 1 |
| D2 | the stretch that exists | z 13.6, x 42…62 | 20 m | **west** → trunk | as built (five slabs) | 1 |
| D3 | trunk: E-street, east side | x 42.0…42.8, z −45…5.8 and z 14.2…58 (two small things in the way, a 4 m thing at z 19…22) | 95 m | south → the pocket's drain → pond | a slab at every door of brick lines H and I (their fronts look on to it), N-street's mouth, the lane behind the shops, culvert under the main street (two grates on the pavements), the lane north of the school | 1 |
| D4 | N-street, north edge, at the foot of the compound walls | z −15.5…−14.7 (the lane's own edge: the walls stand at z −16) , x −20…38 | 58 m | east → trunk | a slab at each gate of n1–n3 (dx 1.4) and each door of brick line A, the station lane's mouth (x 8.4…12), the kids' way at x 19…21 | 1 |
| D5 | market street in the band, east side | x 14.4…15.2, z 14.2…36.5 (free) | 22 m | south → D7 | the stupa platform's west steps, F-street's mouth | 1 |
| D6 | W-street, west side north of the main street, east side south of it | x −24.8…−24, z −45…5.8 (free) · x −20…−19.2, z 14.2…40 (free) | 51 + 26 m | south | the west loop's two mouths, the mango path opposite, culvert under the main street → joins D1 | 2 |
| D7 | F-street, south side, before the market's front | z 40…40.8, x −20…38 (four things in the way: covered there) | 58 m | east → trunk | every shed mouth, the market street (culvert), the trishaw stand | 2 |
| D8 | the market street past the market, and the home lane | — | — | — | **covered** only (flush slabs like the flats'), because people walk those verges; one slab missing by the market's wet corner so the water shows | 2 |
| D9 | the railway's ditch | north side of the rail lane, at the fence's foot | ~60 m | east → trunk's head | earth, no kerb: weeds, a plank at the halt's steps | 3 |
| D10 | earth ditches before brick lines C, D, F, G (west) | along each apron's outer edge | ~40 m | to D6 | a plank per door | 3 |

P1 is 281 m with what exists, P2 135 m more, P3 about 100 m.

## 4. Rules
- **R1 Never a wall.** New drains have NO solids: you step over or into them (the eight slabs that exist keep theirs). Walkers, friends and the check bots keep their lines; `same.cjs` must show no new solid.
- **R2 A crossing wherever feet or wheels go**: every gate and door, lane mouth, worn path, zebra landing, `ROUNDS`/`RIDES` line, story mark within 1.5 m gets a slab (doors, paths), a grate (pavements) or a culvert (roads: nothing drawn on the asphalt). A bike or a walker's line that runs ALONG an open strip closer than .3 m: that stretch is covered.
- **R3 Before the houses, not through things.** A strip gives way to what stands there (T30's plants excepted: a weed or a pot in the strip moves to its bank, `green.js`'s table, and `W.green.skip` stays empty); where it cannot run open it runs covered. Nothing on the stupa's floor, the football ground, the playground, the kyaung's yard.
- **R4 One height.** As `drain_slab`: on the ground, kerb .17, water .05. No holes in the ground, no change to `W.ground` except that standing in the strip is the water's height.
- **R5 The net is one table** in `yangon/layout.js` (`DRAINS`: polylines in flow order, with `cover` stretches and crossings), built by one function after the plants' rules are known; the direction of flow is the order of the points and nothing else.
- **R6 It reads as Yangon**: concrete, mossy at the water line, slabs a little askew, one or two broken; a tuft of grass from a crack, a sandal, a paper boat. Not a clean canal.

## 5. Parts (lean: the triangle budget is nearly spent)
New in `art/props_town.py` (kit page: `kit.html` gets them): `drain_run` (4 m, two kerbs and the moss line, no water, no slab; ≤ 40 triangles), `drain_cover` (one slab, three variants by `ry`/tint; ≤ 20),
`drain_grate` (iron, for pavements; ≤ 40), `drain_end` (a culvert's mouth under a road; ≤ 40), `drain_plank` (for earth ditches), `ditch_run` (P3: earth, no kerb). `drain_slab` stays as it is.
The water is NOT in the parts: one mesh for the whole net (§6).

## 6. The water that runs
- One mesh, one material, one draw: a ribbon along every open stretch, u along the flow. The run is drawn by the shader from `uTime`: paler streaks sliding downstream, the trunk a little faster. No texture file.
- `W.drains.set({ level, speed, where })`: day 1 = level .05, slow. `where: 'festival'` (D2 + the trunk south of the main street) takes level .12, three times the speed, foam at the slabs and petals: built, shown by `?debug&drain=2`, not switched on in day 1.
- Things that ride it (one instanced mesh, ≤ 24): leaves, padauk petals, a sandal, paper boats. They follow the polylines, duck under slabs, and are taken out at the pond.
- **Stepping in**: a small splash at the feet and the wet-step sound that exists; no new wording. A find for the end card (`drain`), counted with T31's.
- **The paper boat** (MAP.md already lists "စက္ကူလှေ မျှော"): at two places a folded boat lies on a slab; E puts it in, and it sails to the next grate, where a kid of the ward fishes it out. Needs one new label → the creator writes or corrects it.
- Sound: a quiet run of water within 3 m, from the sounds that exist (the pump's), lower.

## 7. Checks and budget
- `budget.cjs`: limits unchanged; against the base, core p95 ≤ +12 k triangles and +6 draws, ward p95 the same. Merge the parts in squares of their own as `green.js` does if `bake()` costs draws.
- `same.cjs`: no solid added, nobody moves, dice the same. `ward.cjs`, `plots.cjs`, `play/check.cjs`, `green/check.cjs`, `day1b`, `crew`, `mood`, `t26/a`.
- A check of its own (`docs/drains/check.cjs`): every strip of the table stands or is listed as covered with its reason; R2 for every gate, door, mouth, `ROUNDS`/`RIDES` line; flow order ends at the pond for every line; nothing of the net inside a solid.
- Pictures before/after from the game for each line, one at dusk, one with `?drain=2`.

## 8. For the creator
1. The direction: the ward falls to the south-east, the big road's water comes INTO the ward on day 2 (this design), instead of MAP.md's "the ward's water runs east under the big road". **Decided 2026-12-30: yes ("လက်ခံတယ်").** `docs/MAP.md`'s line is corrected in the build's PR.
2. P1 only, or P1 + P2, or all three? Not answered; the designer's call until then: **P1 + P2**, P3 only if the budget has room.
3. The paper boat's label, and whether stepping into the drain should dirty the longyi (no: recommended).

## 9. Not in this task
Day 2 itself (M4's wallet, the big drain, the grates), rain, flooding lanes, frogs and tadpoles, anything on the old core beyond covered slabs.

## 10. Blind review (a fresh Fable 5.2, 2026-12-30) and what was taken
It did not see this document: it got the goal, the decisions of §2–§6 and the code. Each finding was checked in the code by the designer before it was taken. **Where §3–§6 differ from the rules below, the rules below win.**

| finding | checked | taken as |
|---|---|---|
| a slab or culvert with a height of its own breaks `plots.cjs` (a step over .125 on a checked way), `same.cjs` (it samples `ground` over x −12…36, z −12…39) and the camera's height | `set.js:17` (first RECT wins), `plots.cjs:11`, `same.cjs:24` | **R7** |
| three strips lie on people's lines: N-street's walkers at z −14.8 and −15.0 and the puddle (−16.6, −15.2); the pilgrims at x 14.8 on the market street; station 3's kids at x 42.1 and the pipe's pole (42.3, −11.7) on the trunk; a man of the corner knot at about (23.7, 13.6) | `layout.js:235, 256–259, 262–271, 276` | **R8** |
| `green.js` has weed rows on every strip (z 13.4, x 42.4/42.5, −24.5, −19.5, z 40.4, −15.8); deleting a row re-rolls every later plant; a strip in `RECTS` trips `green/check.cjs` | `green.js:83–93`, its dice in sequence | **R9** |
| `place()` + `bake()` cost a draw per 8 m square, twice with shadows: about fifty squares | `world.js:932–936`; T30's own Results (41 draws) | **R10** |
| F-street's south side is the market's front: trishaws at z 40.8, the stall's poles at 40.6 | `set.js:478, 493` (+27 m) | **R8**: D7 covered from x −11 to 11.8 |
| two aprons lie over the trunk (x 42…58, z 2.6…5.8 and z 14.2…17.6); the old part at x 42…44 has kerbs across the trunk's line | `layout.js:86`, `plots.js:123` | **R11** |
| a raw `ShaderMaterial` gets no fog, no dusk, the wrong colour space; thin streaks do not survive the last blur; time and dice must be the world's | `world.js:135, 161` | **R12** |
| the old `drain_slab` part has still water, a leaf and a paper boat of its own; its 16 solids contradict "step in anywhere" | `art/props_town.py:1561–1581`, `plots.js:123, 135` | **R13** |
| `plots.js` is imported by `set.js` and `green.js`: bump one only and the browser loads two copies; a new module must be in `sw.js`; the table belongs in `layout.js` | grep | **R14** |
| real wards: a PVC pipe dripping from each house, slabs broken or replaced by planks, sludge heaped beside a dredged drain, a lone slipper; drains nearly dry in April until Thingyan | reviewer's knowledge, fits §2 | six drip pipes at the brick lines, two heaps of sludge, one plank bridge: in R6's spirit, if the budget allows |
| a main road's drain is usually UNDER the pavement's slabs | — | **not taken**: the creator wants to see the water run; D1 stays open behind the pavement |
| play: sail the boat all the way to the pond and run beside it; a jump into the drain splashes friends (`stepPuddles`); day 2's water as a front that travels down the trunk; blue lines on the minimap | `play.js:165` | taken: the boat sails to the pond; the splash reuses `stepPuddles`; the knob is `W.drains.flood()` — a front from (62, 13.6) down the trunk; minimap lines only if `same.cjs`'s minimap picture is the only thing that changes |
| three grates on the trunk now for M4's purse | — | **not taken**: M4 is day 2's and stands at the big road (SCENARIO.md) |

- **R7 No height anywhere.** No RECT for any part of the net; `W.ground` is untouched. A crossing is flush: a cover whose top is ≤ .06 over the ground it lies on (dropped kerbs under it), or, at a street's or lane's mouth, the channel stops at a headwall and starts again on the other side — the lane is the cover. Replaces R2's "slab" for new work and R4's "standing in the strip is the water's height".
- **R8 The strips, corrected.** D4 (N-street): a .5 m channel in the verge z −16.0…−15.5 at the walls' foot, covered before the three gates, station 1's kids, the bike row and the puddle. D5 (market street): covered for its whole length at x 15.0…15.8, the pilgrims stay where they are; open only where 3 m are free of the bunting posts and the flower stall (none: then none). D3 (trunk): covered from z −15.5 to −11.5 (station 3, the pole, N-street's mouth), at grandma's doorstep (42.9, −23.9), the nine doors, the two garden paths, the orchard's fence at z 45.8. D1: a cover under the corner knot at x 22.5…25. D7: covered x −11…11.8.
- **R9 The plants give way by coordinates.** Weed rows on a strip are moved to its bank by changing their numbers in place; no row is deleted or added before another; `W.green.skip` stays empty and `green/check.cjs` passes. The hyacinth mats on the old water ride at the water's level.
- **R10 Four draws for the whole net, not through `bake()`.** One kept merged mesh for kerbs, covers, grates and headwalls (`W.keep`, receives shadow, casts none), one for the water, one instanced for what floats, one spare. Built with `new THREE.Mesh`, not `W.mesh`. The kit page still shows the parts.
- **R11 The trunk is seen where it turns.** The two aprons are cut back to x 42.9 (say so in Results: `RECTS` changes there); a cover on every junction hides the kerbs' joints and the streaks' turn.
- **R12 The water is the town's Lambert material with `onBeforeCompile`** (fog, dusk, night for free), opaque, its colours below the bloom's threshold, streaks at least 8 cm wide; time from `W.time()`, dice of its own, the phase wrapped on the CPU per speed group so the day-2 knob never makes a streak jump.
- **R13 The eight old slabs join the net.** `drain_slab` loses its still water, discs, leaf and boat (kerbs and slab byte-identical; `town.glb`'s `?v=` up, above T29's). Their 16 solids become zero-size in place, so indices stay and you can step in there too — unless `same.cjs` play or `crew` then differ: in that case they stay as they are, and Results says so.
- **R14** The table (`DRAINS`) lives in `layout.js`; the new module is in `sw.js`'s list; `plots.js`'s `?v=` is bumped in both importers; `docs/MAP.md`'s line about the ward's drain running east under the big road is corrected in the same PR.

### Results (build)
Opus 5.6, 2026-12-30/31, on main `207a70c`, `sw.js` y65, `town.glb?v=3`. P1 + P2 with all the extras of §3, §6 and §10; P3 (D9, D10) not in this run. Nothing had to be cut for the budget.

**What stands.** `DRAINS` in `layout.js` (11 straight lines, the order of the points is the flow), `yangon/drains.js` (all of it: kerbs, covers, water, what floats, the boats, the knob), ten new parts in `props_town.py` (`drain_run` 36 triangles as drawn, `drain_cover` 16, `drain_cover_broken` 35, `drain_grate` 38, `drain_end` 16, `drain_plank` 36, `drain_pipe` 33, `drain_sludge` 58, `drain_slipper` 36, `paper_boat` 14), in `kit.html` too. 290 m of open water (30 m of it the old drains, their eight slabs counted in); covered: slabs 112 m, grates 10, lids 11, a plank bridge 1; 82 m under streets, lanes and one house.
`W.drains.set({ level, speed, where })`, `W.drains.flood()` (2.6 m/s from (62, 13.6)), `?debug&drain=2`.

**Budget** (`budget.cjs`, high, both builds on this Mac)

| | base | branch | allowed |
|---|---|---|---|
| core p95 draws | 947 | 947 | 953 (limit 1,233) |
| core p95 triangles | 1,255,092 | 1,262,290 (+7,198) | +12,000 (limit 1.36 M) |
| ward p95 draws | 754 | 750 | 760 (limit 1,233) |
| ward p95 triangles | 1,025,186 | 1,030,791 (+5,605) | +12,000 (limit 1.36 M) |
| ward max draws · triangles | 1,094 · 1.441 M | 1,131 · 1.453 M | 2,042 · 2.71 M |

The net is 4 draws: 5,708 triangles of concrete, about 600 of water, 42 of leaves, 56 of boats; no shadow thrown. `zoom` and `story` of `budget.cjs` and `q=low` were not run.

**Checks**

| check | result |
|---|---|
| `drains/check.cjs` (new) | ALL PASS: flow of every line to the pond; every covered stretch has a reason; 15 gates and doors; 16 walking and riding lines (1.6 km) at least .3 m clear; no solid, person, plant or marble in open water; covers ≤ .064 m high; stepping in, the splash on a friend, both boats to the pond (58 s and 95 s), the flood |
| `same.cjs` data | 64 numbers differ: exactly the 16 old solids × 4 (R13); dice the same, 738 solids |
| `same.cjs` play | 15 of 15 the same all the way, largest gap 0.0000 |
| `ward.cjs` data, life, play | life and play pass. data fails as the design asks: the 16 solids, and 4,749 corners of town meshes "not found". Checked apart (at q=low 5,017 missing): 4,996 are the moved weeds, 19 the old drains' water, 2 the cut aprons, 0 anything else |
| `plots.cjs` walk · `green/check.cjs` · `play/check.cjs` | ALL PASS · ALL PASS, `skip` empty · ALL PASS |
| `day1b` · `mood` · `crew` | ALL PASS · ALL PASS · ALL PASS |
| `t26/a` | **1 fail of 76, not on the base's known list:** 1-5 normal, the careless bot got stuck by the lot's sign. Repeated alone, that one bot: branch stuck in 3 of 13 runs (the full run counted; one of the three was cut off at 130 s), base in 1 of 11 (also cut off at 130 s). The bot pushes in a straight line and steps aside only when it walks, not when it runs. Both builds draw 60 fps there and `same.cjs` play of 1-5 (bolt, tiptoe) is identical, no drain is nearer than 9 m. So it happens on the base too; whether it is really more frequent here, these numbers do not say. The known 1-5 easy failure passed this time |
| empty cache, three URLs | 58 modules, 0 errors, 0 failed requests, no module under two `?v=` |

**Different from the design, and why**
1. D3 also runs covered under the end house of brick line K (z 17.8…22.4): the house stands across the strip (the "4 m thing" of §3).
2. D4's channel is z −16.0…−15.5 as R8 says, but its back kerb lies inside the compounds' walls: there is no room for both.
3. D5 is .5 m wide at x 15.0…15.5 (not .8): the flower stall stands at 15.55.
4. D8 stands on the EAST verge of the market street (x 14.5, z 41…55.4), its missing slab across from the market's first lane, not at the market's own corner: that verge has the sign's posts and everybody's way in. It reaches the trunk under the lane north of the school. The home lane keeps T27's painted slabs.
5. The first `drain_slab` of each old row is cut at x 42.9 (its kerbs lay across the trunk). Its kerbs and slab in the file are byte-identical; only its 4 meshes of water, discs, leaf and boat are gone.
6. "Zero-size" solids are −.6 m wide: `W.collide` adds .3 m all round, so a box of 0 would still push.
7. In the flood the water also goes over the flush covers of `east` + trunk as a thin sheet: at .12 it is higher than they are.
8. Weeds: rows on a strip moved by their numbers, none added or dropped. 942 plants (937 before): more of the moved tufts find room. Every plant that is not a weed stands where it stood.
9. Stepping in plays the existing `hit` splash: there is no wet-step sample. The running water is the `splash` sample, low and slow (`run` in `sound.js`).
10. The minimap has thin blue lines (R's option); `same.cjs`'s `look` part, which compares it, was not run.

**New wording for the creator:** the button 「စက္ကူလှေ မျှော」 (from MAP.md). In `kit.html` only: ရေမြောင်း (အဖုံးမပါ), မြောင်းဖုံး, မြောင်းဖုံး (ကျိုး), သံဇကာ, မြောင်းဝ, ပျဉ်တံတား, ရေဆိုးပိုက်, မြောင်းနုန်း, ဖိနပ်တစ်ဖက်, စက္ကူလှေ. The end card counts 24 finds, not 23.

**Not verified:** a phone (speed, how the streaks read there); the sounds by ear; night (the dusk picture is there); the look of the motion by eye (the check measures it).

### Review (build)
Fable 5.2, 2026-12-31, on head `c42db88`. Read: Results above, the 18 picture sets on contact sheets, the diff of `yangon/drains.js`, `layout.js`, `play.js`, `plots.js`, `green.js`, `kit.js`, `sound.js`, `main.js`, `docs/MAP.md`, `docs/drains/check.cjs`; no file from `art/private`; the server on 8941 is bound to 127.0.0.1.

**Run by me (one browser, Metal):** `docs/drains/check.cjs` ALL PASS, 27 lines, exit 0. A look of my own at phone size (844×390, q=high) by the trunk at z 27.5: 60.2 frames a second over 10 s, 21 leaves afloat, 0 page errors; the minimap small and opened (the blue lines are thin and sit beside the streets, nothing is covered); the flood 12 s and 25 s after `flood()`. Every changed module is imported under a higher `?v=` than on main in every importer (35 modules, 0 left behind); `sw.js` y65; `town.glb?v=3`.

**Accepted as built** (the ten differences in Results): the trunk closed under K's end house, N-street's back kerb inside the walls, D5 at .5 m, D8 on the east verge with its slab missing across from the first lane, the first old slab cut at x 42.9, the 16 old solids kept in the list at no size (every test on them is `x > x0 − m && x < x1 + m`: with x0 > x1 none can be true; `world.js:253, 343`, `life.js:448`), the sheet of water over flush covers in the flood, 942 plants, `hit` for a wet foot, covers up to .064.

**The careless bot of 1-5 normal (`t26/a`): not T32's.** 3 stuck of 13 here against 1 of 11 on main is no difference (Fisher two-sided p = .60), and nothing of T32 can hold a body: the net has no solid, the only solids that changed lie at x ≥ 42.75 on the big road's side, and `W.drains.at()` only makes a splash. The bot picks its side with `Math.random()` (`docs/t26/a.cjs:61`). It is a fault of main: a runner who pushes straight at the lot's sign can stay there. To be looked at apart from this task.

**To the creator's eye, not settled here**
- The flood's foam is rows of round flecks; close up it reads as a pattern. It shows only with `?debug&drain=2` until day 2 is built: to be tuned then, moving, on a phone.
- The water is grey-teal with pale streaks (the old drains and the pond were olive). It reads as running water at the game's blur; whether a ward drain should be that clean is the creator's call.
- Leaves and petals are small (.2 m): seen when you stand by the drain, hardly from the street camera.
- N-street's wall foot lost its flowers to the channel.
- `play.js` now takes one number from its own dice every .7–1.5 s for the running-water sound, so the free-play dice (pigeons, train, football) fall differently from main's. `play/check.cjs` passes; no check compares them with main.

**Not verified by anybody:** a phone; the sounds by ear; full night; the motion by eye over minutes; `budget.cjs` zoom / story / q=low; `same.cjs` look; `day1m`, `talkcam`, `first`, `landscape`.

**Stays on the branch.** Not on main until the creator says so. T33 is stacked on this branch.
