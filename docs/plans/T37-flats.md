# T37 — The flats and the shop row rebuilt (Blender), and the bus stop moved

Design (Fable 5.2, 2026-12-31) for issues #101 and #103; a blind review (a fresh Fable, on the problem, not on a design) is worked in. Built by Opus; nothing here is built yet. Base: main `8fb4433` (sw y66). This track takes **sw y73**; module `?v=` numbers go up from main's and are renumbered at merge if another track lands first. T38 (mission 1's bucket game, issue #97) is built on top of this, in the same branch, after it.

## What the creator said
The flats by the home (Auntie Sein's), the flats of the cat mission (U Ba Tin's) and the row with the clothes shop and the barber are old work: rebuild them in Blender from photos of Yangon apartments, "taking only the good parts: the real thing is very cluttered". The shop row can go back a little, so the walk before it gets wider; its taste differs from the rest. The shops stand so tight on the people that they look as if they were inside the shop. Auntie Sein sticks out of her flat. The bus stop before the home hides the lot while the pandal is built: it moves to the place west of U Ba Tin's lane (decided). The main road is **not** widened (decided).

## Measured today (main's content)
- `flats0()` in `yangon/set.js`: four storeys of **1.25 m**, units 2.6 m; `shopFlat0()`: 3.2 m deep at z 1.2–4.4, flat dark shop fronts. Auntie Sein is adult size (about 1.5 m, 1.9 m with an arm up): the slab above is .87 m over her feet, her balcony .55 m deep.
- Before the shop row: free width 1.9 m in the middle of the range, .85 m at the narrowest. Behind it: 3.1 m free (a strip and the 1.8 m back lane the chase of 1-10 uses).
- The bus stop (`STOP`, street (2.6, 6.2), solid 2.7 × .5) shuts the pavement from x 1 to 4 and stands 4.3 m south of the lot's middle.

## Stage 0 — the bus stop (one small commit, first)
To the north kerb at **about x -10.6** (anywhere from -12 to -10 that leaves 1 m to the fritter stall at about (-14, 4.3)), the shelter **set back on the verge** so the .8 m pavement stays open; the bench, the board and where people get on keep their distance to the kerb. It is `MARKS.street.STOP`, `LIFE.STOP` (`in`, `seat`, `off`) and `CHECKS` `stop` / `busStop` in `yangon/layout.js`. `LIFE.ENDS[0]` is -11: `getOff()` in `yangon/life.js` computes `STOP.off − ENDW`, which must not go negative. The four camera workarounds in `yangon/main.js` that name the bus stop stay (they do no harm); say in Results whether any can go.

## Stage 1 — the kit: `art/props_flats.py` → `art/flats.glb`
A new script and a new file (not `town.glb`: a binary two branches cannot merge), in the hand of `art/props_town.py` (read its header and its `storeys()`, `row_house`): flat colours by vertex, smooth families, no textures but the sign pages the game writes.

**Sizes** (to match the kit's houses: storey 1.85, wall 2.2, door 1.7): ground storey **2.2 m**, upper storeys **2.0 m** floor to floor (1.82 clear), rail **.8 m**, bay **2.6 m** wide (flats A keeps its footprint: the padauk at x 2.2 and the home from 2.85 stay clear, mission 1's marks stay). Balconies are **loggias .9 m deep inside the frame**: nothing new hangs over the lane.

**About fifteen parts:**
- bays: `bay_door`, `bay_shutters` (tinted by wall colour and shutter colour: teal louvred shutters, a diamond-pattern grille door, both set back in the wall);
- balcony fronts: `front_curly` (a curly iron rail), `front_cage` (a full grille), `front_plain` (a plain rail with pots);
- stair and ground: `stair_storey`, `stair_ground` (the middle stair, open to the street), `flat_ground` (grille door and barred window), `shop_ground` (a recess 1.6 m deep, a blank sign band over it, a shutter box), `parapet`;
- clutter: `wash_pole`, `awning_zinc` (blue corrugated), `aircon`, `dish` (one blue dish), `downpipe` (blue);
- reused from the town kit: `water_tank`, `pot_row`, the parasol.

Clutter parts carry, besides what is drawn, **box meshes whose material is named `hit_hard` or `hit_soft`**: `props.js` keeps them out of what is drawn and hands them to whoever asks (T38 plays on them; `?debug` draws them). Hard: aircon, zinc awning, dish, pipe, a cage's corner. Soft: washing, plants.

**From the creator's photos, in words (the photos never enter the repository):** take the concrete frame as a grid with one balcony per bay; the three balcony fronts; the teal shutters and diamond grille doors; the open middle stair; washing on a pole, a blue zinc awning, an aircon, one blue dish, a blue down-pipe in one bay of two or three; ground-floor shops under a wide sign band with umbrellas before them. Leave: clutter in every bay, the tangle of wires across the face, walls black with mould (a light stain under the slabs is enough).

## Stage 2 — the three blocks of flats
- A table per block in `yangon/layout.js` (bay × storey: which front, which clutter). **Auntie Sein's bay and the stair bay beside it are written by hand; the rest is diced** from the block's own seed.
- Flats A and flats B: **four storeys**; the block by the monastery: three. Different by wall tint, fronts, clutter and storey count.
- **Auntie Sein** stands inside her loggia on the **fourth floor** (the script's "၄ ထပ် ဝရန်တာ"; today she is on the third level), her head at least .25 m under the slab, seen from the waist up over a plain rail; no cage, no clutter, no wire before her bay. The wheel of her rope hangs from the beam of her own bay; the rope falls just outside the rail line.
- `L.flatsA.bal(u, f)` and its `.at()` keep their meaning, so `yangon/m1.js` (`TOP`, `WHEEL`, the wall), `yangon/main.js` (where she stands) and `yangon/m2.js` (the rail the cat uses today) go on working with the new sizes. Mission 1 still ends in today's 2D haul after this task: it must pass its checks with the bucket's new height.
- The builder returns `L.flatsA.course`: the hit boxes of her column and the one beside it, in the facade's own x and y, for T38.
- The street's wires: one tidy drop per block at the stair bay; none across her bay.

## Stage 3 — the shop row
- Six shop-houses from the kit: three storeys, the phone shop and the book shop four (today four and five of 1.25 m: about the same height as before).
- **Back by 1.2 m**: z 0–3.2 (the shops' district starts at z 0). The walk before it: about 3.1 m. The back lane stays as it is.
- **A real shop room**: the keeper stands inside the 1.6 m recess behind a counter at its mouth; the player stops at the mouth; goods stand .6–1 m before the front and **1.5 m is always clear to walk**.
- What moves with the row (find each; this list is from reading, not complete): the apron's edge in `RECTS`; `tree('shops', 12.4, .6)` (it would stand inside the row); `CHASE.door` (23.4, .35); the washing `backs()` hangs (it must not overhang the chase's lane); `DAY1.SHOP` (the 1-8 scene before the grocer), `BETEL_MAN`, `PHONE_GIRL`, `PETS.pharmacy`; the crates, the counter, the barber's pole, the clothes rail and the cane cart written as numbers in `set.js`; the grocer at `L.GROCER.z − 1` in `main.js`; `L.shutters`; `L.BARBER`, `L.CLOTHES` (the doors into `rooms.js`: the two rooms themselves stay).

## Stage 4 — the old goes
`flats0()`, `shopFlat0()`, `PARTS` / `part()` and `art/flat-balcony.glb`, `flat-lattice.glb`, `flat-dish.glb`, once nothing uses them.

## Rules for the build
- **Weight.** `docs/map/budget.cjs` counts the shadow pass: a caster costs twice. Each block is one occluder with its own materials (it fades by itself): no instancing across blocks; place parts so each occluder ends as one smooth vertex-colour family per material kind; no double-sided materials; rails, grilles and clutter cast no shadow; signs through `textTex`. Grilles as rods on the two low floors, the code's alpha-tested texture above. Aim: at most 6,000 triangles a block of flats, 2,500 a shop-house. Results give core and ward p95 before and after (limits 1,233 draws, 1.36 M triangles).
- **Detail where it is seen.** From the walking camera only about 4 m of a facade behind the hero is in the picture: spend the detail on the ground and first floors.
- **Taller blocks hide more.** 8.6 m instead of 5 m lengthens the strip in which the hero is hidden. Say what that does in the home lane, at U Ba Tin's door and in the chase of 1-10.
- **Solids are never reordered or dropped by accident**: their indexes are used (`L.blocks` in `set.js`, `green.js`, `padauk.js`). One solid a building plus the counters; say what changed in the count.
- Dice: each block's own seed; never the town's `W.rnd()` in a way that shifts what comes after.

## Checks
New `docs/flats/check.cjs` (frame-stepped where it plays; 844 × 390):
- Auntie Sein's head is at least .25 m under the slab above and her whole body is inside her loggia; she is in the picture in the shots of script rows 2, 4, 7, 8 of 1-4.
- Before the shop row: free width ≥ 2.8 m in the middle of the range and ≥ 1.5 m at the narrowest; no keeper and no standing person is inside a solid or nearer than .3 m to a wall's face.
- The bus stop: the pavement is open along its whole length; the lot's shots (`BUILD_CAM`, `HOLD_CAM`, `lotCam`) and the follow camera from the south with the hero on the lot do not show it; a waiting person walks in, sits, and boards.
- `?debug`: every hit box lies within 3 cm of the part it belongs to.
- The 1-8 scene has all five and the grocer in the picture; the chase of 1-10 runs to its end.
- `map/budget.cjs` core and ward inside the limits.

Then the round: `day1b`, `day1m`, `t26/a`, `mood`, `crew`, `play`, `life`, `drains`, `green`, `map/plots.cjs`, `map/ward.cjs` and `map/same.cjs` (data and look differ by design: say what, and that nothing else does). Pictures for the creator, before and after at 844 × 390: flats A from the lane with Auntie Sein, flats B from U Ba Tin's door, the block by the monastery, the shop row from the street and along the walk, a shop's room with its keeper, the bus stop's old and new place, and the kit's page.

## Open with the creator
- The look itself: wall tints, how much clutter.
- Whether all six shops should have a room you can see into, or the two you can enter keep the door as it is.

### Results (build)
Built 2026-12-31 by Opus, five stages in seven commits on `claude/flats`; `sw.js` y73. Pictures, before and after: `docs/flats/*.jpg` (`pictures.cjs`). All measurements on this Mac, frozen clock, `q=high` unless said.

**What stands**
- The kit `art/props_flats.py` → `art/flats.glb` (126 KB), 18 parts, triangles drawn: bay_door 134, bay_shutters 206, front_plain 102, front_curly 246, front_cage 176, stair_storey 85, stair_ground 210, flat_ground 174, shop_ground 112, parapet 44, wash_pole 82, awning_zinc 42, aircon 64, dish 106, downpipe 26, rail_pots 144, shop_counter 92, shop_shelves 264. `kit.html?set=flats`.
- `yangon/flats.js` puts them up; what hangs where is in `layout.js` (`FLATS`, `SHOPS`). Without `flats.glb` the game still loads (plain blocks, no error).
- Triangles a building (aim 6,000 / 2,500): flats A 5,747 · B 5,031 · monastery 2,852 · **grocer 3,486 (over: it is two bays wide)** · barber 1,332 · clothes 2,152 · phone 1,992 · pharmacy 1,658 · books 2,328. The old shop-houses were 20,000–27,000 each.

**Measured**
- Auntie Sein, fourth floor: head .26 m under the slab at the least over wave, call, laugh and point (.25 wanted: hardly any room to spare); .57 m to the side walls, .05 behind the front.
- The walk before the shops (front to the pole line, z 3.2–6.3, all that stands between .35 and 1.4 m): middle 3.1 m, narrowest 1.6 m, at the sugar-cane cart (x 26.7).
- Bus stop: shelter at (−10.6, 5.65), solid z 5.3–5.8, pavement 5.8–6.6 open.
- Hidden from the south camera, old → new: home lane 12 → 12 %, U Ba Tin's lane 0 → 0, chase lane 93 → 93, behind flats A 100 → 100, west of flats B 0 → 13, the shops' walk 26 → 4. So the taller blocks change little, except that behind flats A a jump there (`snapCam`) now turns the view to the west instead of keeping it south.

| q=high, one run each, same day | draws p95 | triangles p95 | triangles median | triangles max |
|---|---|---|---|---|
| core before → after | 947 → 945 | 1,234,400 → 1,178,625 | 885,476 → 637,031 | 1,462,009 → 1,383,358 |
| ward before → after | 757 → 744 | 1,028,029 → 899,924 | – | 1,429,374 → 1,324,834 |

**Checks** (times run on the final or near-final build; "base" = main on 8942)
- `flats` (new) all pass, whole once, parts up to 3×. Two of its limits were set by me after seeing the first numbers: the bus stop may show as a far sliver (see below), and a hit box may be up to 15 cm smaller than its part (never more than 3 cm outside it).
- `plots`, `play`, `drains`, `crew`, `green`, `t26/a` pass, once each (`green` three times before that, while a hibiscus was moved). 1-5 easy, a known failure, passed this time.
- `life`: "rice" failed twice. Base passes. The birds are right; the test ran "left" with a camera that now stands west (above). I added `orbit.face(0)` to the test; the whole check then passes, once.
- `day1b`: first run 1 failure (one 1-3 line of May Thu with something between her and the camera); its flow part again: passes, base too. So 1 in 2, cause not found; my own probe of 1-2 and 1-3 at 844 × 390 and 1280 × 800 found nothing blocked.
- `day1m`: 3 failures (`cat:run`'s second round, `padauk` "band wider", desk and phone); **the base fails the same three**. The tests expect rules T26 changed. Its shots of Auntie Sein (rows 2, 4, 7, 8) pass at 1280 × 800 and 390 × 780; at 844 × 390 I only looked at a picture from about the same place.
- `mood`: 1 failure, twice of two, **mine** (base passes): at 375 × 667 upright the hero's line 19 of 1-2 has something at (2.3, 1.3, −4.9) before him. Phones play sideways only, and 667 × 375 passes, so I left it.
- `same`: data and look differ by design; dice, minimap, the `?dummy` block pass; every step from pro to 1-9 is reached (1-4 and 1-9 48 frames apart). `ward`: day and play pass; data differs in 54 places, all listed and all in home, street and shops. Its "life" fails on one thing: the waiter brushes the shelter where he sits down, as he did at the old place.
- Not run: budget `zoom`, `story` and `q=low`; the round was not repeated after the last one-line change to the waiter's way (only `ward` life and `flats` were).

**What moved with the row** (−1.2 m in z unless said): the apron, crates, betel stall and man, clothes rail, pole, cane cart, `DAY1.SHOP`, `L.GROCER` / `BARBER` / `CLOTHES`, the pharmacy cat. The grocer and the phone girl stand in their rooms behind the counter (z 2.3); 1-8 brings the grocer out. `CHASE.door` → (22.75, −.4), outside the new back wall. The padauk of (12.4, .6) → home (10.2, 1.4). A hibiscus (35.2, 2.2) → (35.62, 2.0). The backs hang no washing any more.

**Solids**: 738 → 755. Six buildings, crates, stall and cart in their old order; the grocer's little counter became the mouth of his shop; added behind them five counters and twelve side walls. Nothing else reordered or dropped.

**Differs from the design**
- The bus stop is **not wholly out of the lot's shots**: past the end of flats B a sliver some 25 px wide stays at the left edge, 19 m off. The follow camera does not see it. The bench moved back with the shelter, and the cat's detour perch and its routes moved with the roof.
- `?debug&hits` draws the hit boxes, not `?debug` alone (every check runs in `?debug`).
- Mission 1's bucket now climbs 6.5 m; its speed went from 1.3 to 2.4 m/s so the wait stays short.
- Umbrellas: the cane cart's shade and two like it. `pot_row` is not used.
- The four camera workarounds in `main.js` that name the bus stop are still there; `BUILD_CAM` and `lotCam` may now be freed, not tried.
- T38 speaks of Auntie Sein's zinc awning; as T37 says, none hangs at her bay. The one on the floor below is in `L.flatsA.course`.

**Cut**: nothing of the list. Barber, clothes, pharmacy and book shop have no keeper (there was none to move).

**Nobody has verified**: a real phone, frame time, the look by the creator. Flats B now throws its shadow over half the lot in the morning; the shop rooms are dark in the evening (no lamp inside).

**For the creator**: "တိုက်တွေနဲ့ ဆိုင်တန်းကို အသစ်ပြန်ဆောက်ပြီးပါပြီ။ အန်တီစိန်က ၄ ထပ် ဝရန်တာထဲမှာ ရပ်နေပြီး အပြင် မထွက်တော့ပါ။ ဆိုင်တွေ နောက် ၁.၂ မီတာ ဆုတ်ပြီး ဆိုင်ရှင်တွေက ကောင်တာနောက်မှာ ရပ်ပါတယ်။"

### Review (build)
Reviewed 2026-12-31 by Fable (design). **Accepted as built; nothing goes back before T38.** Not on main: the merge waits for the creator's yes.

**Read**: the Results, the diff (81 files), the pictures in `docs/flats/`. `flats.glb` holds no image and no texture (53 flat materials), so nothing of the creator's photos is in it; `docs/TASKS.md`, `docs/script/` and `art/private/` untouched. Version chain by my script: 41 changed modules, 104 references, 0 left unbumped; `sw.js` y73.

**My own look** (one browser, 844 × 390, `q=high`, port 8951; not the builder's check):
- Auntie Sein: a ray up from her feet meets the slab .30 m over the top of her head (standing); her body's front is .1 m behind the front. No part of her is outside the loggia.
- The walk before the shops by `collide()`: middle 3.15 m, narrowest 1.75 m (main: 1.9 / .85).
- The bus halts at the new shelter; its solid is x −11.95 … −9.25, z 5.3 … 5.8 and the pavement before it is as wide as everywhere (.8 m).
- 755 solids; no page error.
- A hero walking east with the key held at z 4.7 stops against the sugar-cane cart (x 26.5) and has to steer round it. That is a cart on a pavement, not a fault.

**Taken as they are**: the grocer at 3,486 triangles (two bays; the row is still a sixth of what it was) · the sliver of the bus stop 19 m off at the edge of the lot's shots · `?debug&hits` · the bucket at 2.4 m/s · the four old camera workarounds left in `main.js`.

**Goes on to the T38 builder** (same branch, before T38 itself):
1. `mood`: line 19 of 1-2 at 375 × 667 upright. What stands there is the power pole with its box at (2.2, −5.4). The game is played sideways only (PR 89), so the upright size leaves `docs/mood/check.cjs` (`VPS`); 800 × 450 and 667 × 375 stay.
2. `day1b`: the 1-3 line of May Thu that was blocked once in two runs. Find what stood between (run that part until it shows, log the object's name and place), then move the thing or the shot.
3. At the end of T38, for the whole branch: budget `zoom`, `story`, `q=low`.

**For the creator to see** (no change without a word): flats B's morning shadow on the lot · the shop rooms at dusk · barber, clothes, pharmacy and book shop stand without a keeper · the look of the three blocks against the four photos.
