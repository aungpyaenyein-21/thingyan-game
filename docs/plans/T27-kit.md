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
