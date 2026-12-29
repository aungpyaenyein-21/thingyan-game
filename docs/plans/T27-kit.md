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

### Results (K1)

**Made: all eleven parts, inside their budgets.** `art/props_town.py` → `art/town.glb` (319,596 bytes, 312 kB; limit 400) and `art/src/props_town.blend`. It imports `props_day1.py` for its helpers; that file and `art/props.glb` are untouched. 8,811 triangles in the file.

Pictures: `docs/town/sheet-1.jpg` … `sheet-4.jpg` (two sides, a 1 m post with a band every 25 cm), `docs/town/in-game-01…11-*.jpg` (near, the kid beside it), `docs/town/in-game-play-*.jpg` (four from the player's own camera). In-game pictures are an 844×390 page at pixel ratio 2, `q=high`. To walk among them: `kit.html` (◀ ▶ from part to part, `?at=pole_tangle`).

"Drawn" is what the game draws: a two-sided material counts twice (`props.js` `plain()`). The budget is held on that number, and the export stops if a part is over.

| part | in the file | drawn / budget | made of | `tint` names |
|---|---|---|---|---|
| `laundry_line` | 440 | 440 / 600 | sagging cord ±1.25, a checked longyi and a htamein with its black waistband folded over it, a towel, two pegged shirts | longyi, htamein, shirt, towel |
| `water_tank` | 594 | 594 / 600 | ribbed plastic tank, black lid, braced steel stand with plank deck, pipe out with a red tap, pipe in | tank |
| `pole_tangle` | 566 | 566 / 600 | concrete pole 4.3 high, cross-arm, transformer with fins and bushings, two meter boxes, three bundles, loops, two coils of spare cable | – |
| `generator` | 573 | 593 / 600 | engine, fuel tank, alternator, silencer and pipe up, barred cage with a padlock, zinc lid held by a brick | engine |
| `water_drums` | 586 | 586 / 600 | three hooped drums, one open with water, its lid leaning, a dipper | bowl |
| `hand_pump` | 593 | 593 / 600 | cast-iron pump with a curved lever, kerbed apron with a drain gap, bucket, running water | bucket |
| `fritter_stall` | 531 | 571 / 600 | wok on a clay stove, tray of fritters, a gourd, chilli dip, low table, two plastic stools, faded umbrella | stool |
| `tyre_swing` | 150 | 150 / 150 | tyre, rope, knot; origin = where the rope is tied, so it can swing | – |
| `pot_row` | 525 | 600 / 600 | two planks on bricks, four painted tins, an oil tin, a clay pot, six different plants | – |
| `banyan_shrine` | 3,701 | 3,801 / 4,000 | trunk of eleven grown-together stems, root flare, limbs, crown, hanging roots, four roots that reached the ground, whitewashed seat, red and white cloth, nat house with a pyatthat roof (coconut, flowers, curtain), water-pot stand | – |
| `mini_pandal` | 552 | 584 / 600 | bamboo frame and rail, striped tarpaulin, blank name board, paper flags, fronds and padauk, a drum with a bowl | tarp, tarpb, board |

The brief gives no size class per part: I took the tyre as small, the banyan as the landmark, the rest as medium.

**Redone after looking**
- `pole_tangle`: the cables were thin and the knot vanished at play distance; thicker, wider, more loops, and a bigger transformer.
- `banyan_shrine`: the crown hid the shrine: raised, broken into more lumps, opened at the front, thicker hanging roots. The shrine had a red roof with turned-up corners and looked Chinese: now a gilded pyatthat with leaf-shaped gables and a spire.
- `laundry_line`: the longyi was striped like a blanket: a real check now.
- `mini_pandal`: beams came through the roof, the board was hidden, the rail hung in the air.
- `fritter_stall`: bigger fritters and tray, smaller umbrella, a fire door. `pot_row`: flowers floated. Drums, tank and pump were too dark in the game's light: lighter.

**`props.js`** loads both files side by side into one table; without `town.glb` it says nothing (the browser logs its own 404).

**Checks**
- `docs/town/shots.cjs`: every part found, no page errors; with `town.glb` answered 404 the page still opens and the day-1 props are there.
- `docs/map/same.cjs ONLY=data,look` against e0de803: 20,229 numbers, 0 differ; 18 spots × 2, largest difference 0; minimap byte-equal; 0 page errors. The new `props.js` changes nothing in the ward.
- The script run twice gives the same `.glb`, byte for byte.

**Not sure it is Yangon** (nothing here was checked against photographs; it is from general knowledge, the creator judges)
- The transformer hangs on the one pole; many stand on a platform between two. The meter boxes on the pole may belong on the house wall.
- The nat house: its size, the gilding, and what stands in it.
- The pump's shape (a village cast-iron one) and its green paint; the stove, a two-part clay one.
- The pole is 4.3 m, the ward's present poles 3.6 m.

**At the merge**
- `props.js` changed: bump its `?v=` in every importer (`world.js`, `chibi.js`, `cast.js`, `carry.js`, `yangon/*`) and on up; put `art/town.glb` into `sw.js`'s list, and a preload in `yangon.html` if wanted. From then on the game downloads 312 kB more at the start although nothing in the ward uses it yet.
- `place()` lays a part in flat town colours: something thin near the lens (pole, laundry, hanging roots) wants `near: true`.

**Not done:** nothing is placed in the ward; no real phone; the usual play-through checks were not run (only `same.cjs` data and look); the pandal's board is blank for the game to write on. The banyan's collision in `kit.js` is a square and its pot stand has none.

### Review (K1) — Fable 5.2, 2026-12-29
**Accepted as the sample; the creator judges whether it is Yangon.** Looked at the four sheets and three in-game pictures; read the `props.js` diff. Not run by me: `kit.html`, any check (the builder's `same.cjs` data + look stands).
- Every part reads as the thing it is at phone size; none is a box. Turquoise is on water only.
- For the next batches: (1) ten parts are 312 kB, so forty would be about 1.2 MB of the 1.5 MB allowed: aim at half the triangles for the small street things (most of these sit at 590 of 600). (2) `pole_tangle` is 4.3 m, the ward's poles are 3.6 m and carry the wires: one height, decided when it is placed. (3) `banyan_shrine`'s crown is a roof over the walk: it must be registered as an occluder when placed (MAP.md §5). (4) `tyre_swing` needs something to hang from; the frame in `kit.js` is not in the part.
- At the merge: the game would fetch `art/town.glb` at the start although nothing in the ward uses it. Merge this branch together with the first district that places these parts, not before.
- Open, for the creator: the transformer on one pole or on a platform between two; meter boxes on the pole or on house walls; the nat house's size, gilding and what stands in it; the pump's shape and green paint.

---

## Part K2: the town kit, second batch — what the ×2.4 ward needs (branch `claude/map-kit2`, base main e81798c + K1)
The creator chose the size (×2.4) and asked for the ward to be built and merged. The new ground (Part D, another builder, on `claude/map-ward`) gets: a football field and a banyan to the west, a ward stupa on a mound at the west end of the main street, house rows and a back-lane garden to the north with the circular railway along the north edge, a market square and a longer market south of the main street, a school field, and a longer shop row to the east. These are the parts for it. Rules, pipeline and budgets: Part K1 above and `art/props_town.py`'s own header. You do not place anything in the ward.

- Same file: `art/props_town.py` → `art/town.glb`, `art/src/props_town.blend`. **`art/town.glb` whole ≤ 900 kB** (K1 is 312 kB). K1's review asked for lighter small things: aim at half the budget where the shape allows; the export still stops a part that is over.
- No text on any part (boards and signs stay blank: on-screen words are the creator's). Colours from `docs/PALETTE.md`; turquoise is water only.
- Landmarks (drawn ≤ 4,000 each unless a number is given):
  1. `stupa`: a ward stupa (စေတီ): square whitewashed plinth with a low wall, bell dome, ringed spire, gilded hti, four small corner stupas, one niche for a Buddha image, a pair of flower vases. About 5.5 m high on a 4 × 4 m foot. It will stand on a mound made in code.
  2. `dhamma_hall` (ဓမ္မာရုံ): the ward's one-storey prayer hall: open front on pillars, a low stage inside, a stepped zinc roof with carved-looking eaves. 7 × 5 m, ≤ 4.5 m high.
  3. `rail_halt`: a halt of the Yangon circular railway: a low platform 8 × 1.6 m, a zinc roof on steel posts over half of it, a bench, a blank name board, a bell.
  4. `timber_house` (≤ 2,500): a timber house on short posts with a veranda and steps, zinc roof, shutters; `tint` for the walls; 5 × 4 m. Not a copy of `art/home.glb`.
  5. `mango_tree` (≤ 1,200): an old mango with a dense round crown about 5 m high, green fruit hanging.
  6. `row_house` (≤ 500): one unit of a single-storey brick line (တန်းလျား), 4 m wide: door, a barred window, zinc roof with a deep eave, a step; `tint` for the wall. Units stand side by side.
- Medium and small (drawn ≤ 600; the number is the aim):
  7. `rail_track` (300): 6 m of track on ballast, two rails on sleepers; ends meet when laid end to end.
  8. `rail_gate` (500): a level-crossing arm in red and white with its counterweight, and the keeper's small hut.
  9. `goal_post` (250): a goal for a dirt field, 3 m wide, of welded pipe with a sagging net.
  10. `swing_set` (350): a school swing: steel A-frames, two plank seats on chains.
  11. `bench_shade` (400): a small rest shelter (ဇရပ်): a concrete bench under a zinc roof on four posts.
  12. `cycle_repair` (600): a bicycle turned upside down, a floor pump, inner tubes on a board, a tool box, a basin of water.
  13. `tailor_table` (400): a treadle sewing machine on its iron stand, a stool, folded cloth.
  14. `lottery_table` (350): a small table with rows of tickets under a wire frame, an umbrella (`tint`).
  15. `flower_stall` (500): buckets and a low stand of flowers: jasmine strings, roses, sprigs of eugenia (သပြေ).
  16. `ice_cart` (600): a shaved-ice push-cart: the ice block and hand shaver, bottles of coloured syrup, a glass case, an awning.
  17. `book_rack` (250): a book-rental shop's slanted rack of thin booklets (blank covers in many colours) and a low stool.
  18. `rice_bins` (350): a rice shop's open sacks and wooden bins with scoops.
  19. `drain_slab` (200): 4 m of open roadside drain, grey-green water low in it, one concrete slab across; ends meet.
  20. `mural_wall` (400): a 4 × 1.6 m wall children have painted: a sun, flowers, hand prints, in flat palette colours (geometry, no picture file).
  21. `bamboo_barrier` (400): what closes a road while a festival stage is being built: a trestle of bamboo poles, a stack of poles and palm fronds beside it, a folded tarpaulin.
  22. `fence_bamboo` and `fence_gap` (200 each): 3 m of woven bamboo fence; and the same with a child-sized gap at the bottom.
- From K1's review: `tyre_swing` hangs from nothing: add `swing_bough`, a leaning tree bough or bamboo tripod it can hang from (300).
- `kit.html` shows all parts (K1's and these). Pictures as in K1: `docs/town/sheet-5.jpg` … and `docs/town/in-game-*.jpg` for each new part, the kid beside it. Look at every picture; redo what reads as boxes or as a temple from another country (the stupa and the hall are Burmese: look at how K1's `banyan_shrine` roof was corrected).
- `docs/map/same.cjs data` is not needed (nothing in the ward changes); `kit.html` must load with no page error.
- **Results (K2)** at the end of this file: per part triangles in the file / drawn / budget, its foot (w × d × h in metres, and where its origin is), its `tint` names, the file's size, what you are not sure looks like Yangon.

**Not in this part:** placing anything in the ward, animals, people, `yangon/` files other than `kit.js`, `?v=` and `sw.js`.

### Results (K2)

**Made: all 24 parts (the 22 of the list, `fence_gap`, `swing_bough`), inside their budgets.** `art/town.glb` with K1's eleven: 873,288 bytes (853 kB; limit 900), 25,527 triangles, 35 parts. K1's parts are the same geometry and colours, number for number (compared in the file); `art/props.glb` and `art/props_day1.py` are untouched. The script run twice gives the same `.glb`, byte for byte.

Pictures: `docs/town/sheet-5.jpg` … `sheet-12.jpg`; `docs/town/in-game-12…35-*.jpg` (near, the kid beside it); `docs/town/in-game-play-{stupa,dhamma_hall,rail_halt,timber_house,row_house,ice_cart}.jpg` (the player's own camera). `kit.html` shows all 35 (`?at=stupa`). K1's pictures are the old ones.

"Drawn" counts two-sided materials twice, as in K1. Size = the whole part, w (x) × d (z) × h (y). Origin y = the ground, unless said.

| part | in the file | drawn / budget | aim | size, m | origin and which way | `tint` names |
|---|---|---|---|---|---|---|
| `stupa` | 3276 | 3276 / 4000 | – | 3.8 × 4.0 × 5.6 | middle; steps and niche look at +z | band, bell |
| `dhamma_hall` | 2475 | 2491 / 4000 | – | 7.1 × 5.1 × 4.5 | middle of the roof; open side +z; floor .36 | roof, wall |
| `rail_halt` | 1185 | 1273 / 4000 | – | 8.0 × 1.8 × 3.0 | middle; ramp at −x (−4 … −3), track side −z (yellow line), top .42 | board |
| `timber_house` | 1972 | 2034 / 2500 | – | 5.1 × 4.2 × 4.0 | middle of the roof; veranda +z, steps at x 1.4 | shut, wall |
| `mango_tree` | 783 | 800 / 1200 | – | 4.2 × 4.3 × 5.1 | trunk's foot | – |
| `row_house` | 488 | 500 / 500 | – | 4.0 × 4.2 × 3.0 | unit's middle in x (±2 exactly); wall front z 1.0, back −1.9; units join | door, wall |
| `rail_track` | 300 | 300 / 600 | 300 | 6.0 × 2.2 × 0.3 | middle of the length; along x, ends join; rail tops .30 | – |
| `rail_gate` | 394 | 398 / 600 | 500 | 6.6 × 1.8 × 2.3 | **foot of the arm's post**; arm down along +x to 4.1; hut x −2.35 … −.95 | hut |
| `goal_post` | 198 | 306 / 600 | 250 | 3.1 × 1.1 × 1.8 | middle of the goal line; net behind (−z) | – |
| `swing_set` | 424 | 424 / 600 | 350 | 2.9 × 1.6 × 2.1 | middle | frame |
| `bench_shade` | 477 | 477 / 600 | 400 | 2.7 × 1.9 × 2.7 | middle; open to +z | roof |
| `cycle_repair` | 597 | 597 / 600 | 600 | 2.4 × 1.3 × 1.3 | middle | bike |
| `tailor_table` | 427 | 427 / 600 | 400 | 1.1 × 1.0 × 1.1 | middle of the table; tailor sits at −z | cloth |
| `lottery_table` | 291 | 291 / 600 | 350 | 1.7 × 1.7 × 2.2 | middle of the table; seller at −z | shade, shadeb |
| `flower_stall` | 576 | 597 / 600 | 500 | 1.6 × 1.0 × 1.3 | middle | – |
| `ice_cart` | 591 | 597 / 600 | 600 | 1.8 × 0.9 × 2.0 | middle; handle at −x, seller at −z | awn, cart |
| `book_rack` | 234 | 234 / 600 | 250 | 1.5 × 1.1 × 1.5 | middle; covers to +z, stool in front | – |
| `rice_bins` | 587 | 587 / 600 | 350 | 1.8 × 1.4 × 1.2 | middle | – |
| `drain_slab` | 158 | 182 / 600 | 200 | 4.0 × 1.0 × 0.3 | middle; along x, ends join; lies on the ground (kerbs .17), water .05, slab x ±.5 top .25 | – |
| `mural_wall` | 235 | 235 / 600 | 400 | 4.0 × 0.2 × 1.6 | middle; painted on +z only; walls join | – |
| `bamboo_barrier` | 488 | 598 / 600 | 400 | 3.2 × 1.6 × 1.2 | middle; trestle at z .3, heap behind | tarp |
| `fence_bamboo` | 180 | 180 / 600 | 200 | 3.0 × 0.1 × 1.3 | middle; rails on +z; lengths join | – |
| `fence_gap` | 156 | 162 / 600 | 200 | 3.0 × 0.3 × 1.3 | same; hole x ±.45 to y .72 | – |
| `swing_bough` | 224 | 224 / 600 | 300 | 4.0 × 1.6 × 3.8 | **ground under the knot**; hang `tyre_swing` at (0, 2.3, 0) | – |

**Over the aim, under the budget:** `goal_post` 306 (250), `swing_set` 424 (350), `bench_shade` 477 (400), `tailor_table` 427 (400), `flower_stall` 597 (500), `rice_bins` 587 (350), `bamboo_barrier` 598 (400). Half the budget was reached only by the book rack, lottery table, drain, mural, fences, track and bough.

**How the file stayed under 900 kB:** a third of it was the table of contents (three buffer views and long names for every mesh). `slim()` in `props_town.py` packs that after `squeeze()`; no position, normal or colour is touched. About 27 kB are left: a third batch needs a higher limit or lighter parts.

**For whoever places them**
- `drain_slab` lies on the ground and needs no hole; it stands .17 up (the slab .25), so it is a small step.
- `rail_gate`'s arm is down and part of the one mesh: it cannot be raised without splitting the part.
- `swing_set`'s seats and `rail_halt`'s bell do not move either.
- `rail_halt` faces the player at +z with the track behind it (−z), as for a railway along the north edge; turn it by π if the track is to the south.
- You can walk into `dhamma_hall` (floor .36, two steps) and onto `rail_halt` (.42, ramp) and the veranda (.6), if the ground function says so; in `kit.js` they are plain boxes to bump into.
- Occluders: `dhamma_hall`, `timber_house`, `row_house`, `mango_tree`, `bench_shade` hide a kid behind or under them. `stupa` tint `bell` gilds or whitewashes everything from the bell up, `band` the lighter bands.
- `near: true` for the thin ones: `goal_post`, `swing_set`, `rail_gate`, `bamboo_barrier`.

**Redone after looking**
- `dhamma_hall`: two plain hipped tiers looked East Asian: a small pyatthat on the ridge, a leaf-edged gable over the steps, no turned-up corners.
- `mango_tree`: a copper-red lump, then tufts, for the young leaves read as a rock and as birds: left out; greener, bigger fruit.
- `row_house`: the rust patch did not sit on the waves, the open door floated, the back was a blank box (now a door and a window).
- `fence_*`: read as a chessboard, then too dark: finer and paler. `flower_stall`: the eugenia pail looked empty. Gold is lighter than on the sheets' first version: the evening light turns it orange.
- `lottery_table`, `ice_cart`: their cloth ignored `tint` (a two-sided material hides the name); fixed.

**Checks:** `docs/town/shots.cjs`: every part found, no page errors; with `town.glb` answered 404 the page opens and day 1's props are there.

**Not sure it is Yangon** (no photographs were used; the creator judges)
- `stupa`: gilded from the bell up on whitewashed terraces; many ward stupas are gold or white all over. The pink coping. The image's niche on the front.
- `dhamma_hall`: painted red-brown zinc and gilded eaves may be grander than a ward's hall; the pyatthat on a one-storey hall; the monk's chair and fan beside the image.
- `rail_halt`: the toothed eave board, green posts, back-to-back benches, the hanging bell. `rail_gate`: the yellow hut, the hanging chains.
- `flower_stall`: eugenia (သပြေ) is a bushy bunch with copper tips; it can be taken for a pot plant. Jasmine strings are plain white rods up close.
- `ice_cart`: the iron shaver's shape. `cycle_repair`: the board of tubes. `bench_shade`: gilded eaves on a small ဇရပ်.
- `fence_bamboo`: the weave is much bigger than a real one. `rail_track`: the ballast is pale and reads as sand in the evening light.

**Not done:** nothing is placed in the ward; no `?v=`, no `sw.js`; no real phone; `docs/map/same.cjs` not run (the brief says it is not needed).

### Review (K2) — Fable 5.2, 2026-12-29
**Accepted as built; the creator judges whether it is Yangon.** Looked at `sheet-5`, `sheet-6`, `sheet-9` (stupa, hall, halt, timber house, mango, row house, tailor, lottery, flowers) and the two in-game pictures of the stupa and the hall; read the Results. Not run by me: `kit.html`, `shots.cjs`, the export.
- The stupa and the hall read as Burmese at phone size (gilded bell and hti on white terraces; tiered roof with the leaf-edged gable and a small pyatthat). The timber house and the row unit are the two the ward leans on most, and both read at once; the row unit's mixed zinc sheets are the right kind of detail.
- 853 kB of 900: the file is full. A third batch means lighter parts or a higher limit (the whole download added stays under MAP.md §8's 1.5 MB).
- Seven small parts are over the aim and inside the budget: left as they are; Part D counts triangles per plot with `budget.cjs` and takes parts out there if a plot does not fit.
- For Part D (from the Results): occluders for `dhamma_hall`, `timber_house`, `row_house`, `mango_tree`, `bench_shade`, `banyan_shrine`; `near: true` for `goal_post`, `swing_set`, `rail_gate`, `bamboo_barrier`; `rail_halt` expects the track on its −z side; `tyre_swing` hangs at (0, 2.3, 0) of `swing_bough`; `drain_slab` is a 25 cm step; walking onto the hall's floor (.36) or the halt (.42) needs `RECTS` heights.
- Open, for the creator: the stupa's pink coping and how much of it is gold; whether the hall is too grand for a ward; the halt's eave board and yellow hut; the coarse bamboo weave.
