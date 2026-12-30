# T29 — the old core, made in the kit's hand (design only)

Fable 5.2, 2026-12-30. Asked by the creator after seeing the new plots (T27 D): *the new houses are very good; the market, the houses
near the main street, the kyaung, the tea shop, the trishaw stand and the school look a level lower next to them. Keep their designs
and their places. Fix the roofs, the door places, the windows ("the way they stand open") and the balance.* Design first; nothing is built yet.

## 1. What was looked at
The ward branch at `e987d91`, in the game, 844×390-like views and close views (`W.orbit.focus`) of every old building and of four kit
buildings; the builders in `yangon/set.js`, `art/buildings.py` (T2) and `art/props_town.py` (kit).

## 2. Why the old ones read as a lower level (measured)
People: the kid is 0.99 m, adults 1.6–1.76 m.

| | old core (`set.js`, `buildings.py`) | kit (`props_town.py`, e.g. `timber_house`) |
|---|---|---|
| storey | 1.3–1.4 m | 1.9 m (floor .6 → wall top 2.5) |
| door | .7–.9 × **1.0–1.15 m**, a flat dark box flush with the wall, no frame, no step | .84 × **1.6 m**, frame, leaves standing open, curtain, steps |
| window | .5 × .45 m flat dark box (two side by side make one black slab); `backs()`: .48 × .5 blue square | .66–.72 × .8–.85 m: dark opening, cream frame and sill, louvred shutters open 20–35°, bars on some |
| roof | one 3-sided prism (`gable()`), a 16-px stripe texture whose bands run **along the ridge** (real zinc and `zinc()` run ridge to eave), also across the gable end, no thickness, overhang 0–.15 m, no ridge, no fascia | corrugated geometry (`zinc()`, waves .167 m), overhang .4 m, ridge cap, carved fascia (`teeth()`), boarded gable with vent slats, a few newer sheets |
| wall | a box; timber = a plank texture on a box | lapped boards (`clap()`), corner posts, posts under the floor |
| life | washing on some backs | pots, slippers, a plant, a mat on the rail |

Per building:

| building | where (sheet coords) | what is wrong |
|---|---|---|
| compound houses (pink, teal) | `compound()` in block `yards` | **worst.** 2.6–3.2 m wide, 4.6 m deep, yet the ridge runs across the short side: the roof spans the 4.6 m and is **1.9 m tall on 2.5 m of wall** (ridge at 4.2 m). Door 1.0 m tall at the far left corner, 1.65–1.8 m off the gate's line. The upper plank box sticks out .1 m under a roof that does not cover it. |
| Htoo Htoo's house | after block `school` | same recipe (4.6 × 3.2); door 1.0 m; windows touching the storey line. |
| market sheds ×2 | block `sheds` | 19.4 × 3.0/3.2 m; the roof is one pale striped prism 20 m long, 1.33 m tall: from the street it is a grey slab, and faded (in the market) it is a grey veil. Round posts with nothing between them and the roof (no beam, no truss). |
| kyaung | block `monastery` | four arched doors (.5 × 1.05 m) at x −2.2, −.73, +.74, +2.21; the steps (1.4 m wide) are at the centre, i.e. **they lead to the wall between the two middle doors**. Upper windows .55 m flat boxes. The roof is the houses' prism in dark red; the comment says "hipped". The gate's roof is a squashed 4-sided cone. |
| trishaw stand | block `stand` | four poles and a prism roof .63 m tall floating on them; no beams. The name board hangs at 1.55–1.95 m over ground people walk on (adults are 1.6–1.76 m). |
| tea shop | `art/teashop.glb` (T2) | prism slab roof on a .14 m concrete slab, no overhang to speak of, columns .16 m; otherwise the best of the old ones. |
| school | block `school` | wall **1.6 m**, door 1.15 m (an adult is 1.7 m), six flat green boxes for shutters, roof a red untextured prism .67 m tall plus a flat slab for the front eave; the wall top shows .15 m through the roof; the name board (y 1.13–1.55) is cut by the window boxes (top 1.35) standing 1 cm in front of it. |
| home (no. 12) | `art/home.glb` (T2) | the least wrong: roof slab with stripe texture, overhang .15 m, the door's foot (y .14) is below the porch deck (top .32), so .97 m of door shows; shutters are flat boxes beside the hole. |

Not named by the creator and **not in this task**: the 4-storey flats and the shop row (another building type; their balconies are
already Blender parts). Their back windows come from the same `backs()` and are the same flat squares: a follow-up if the creator wants it.

## 3. Rules
- **R1 Places stay.** Same spot, same footprint, same `solid()` boxes, same occluder per building, same signs (wording untouched), same
  wall colours, every place in `layout.js` untouched. The only allowed moves: the compound houses' and Htoo Htoo's door (R5), the kyaung's
  doors (B5). No new spoken or written words.
- **R2 Scale.** Door .8 × 1.5–1.6 m standing on the floor it opens onto (1.45 m where that floor is a .2 m plinth or deck); its head at least .1 m under the storey line. Ground storey 1.75 m (1.85 m over a plinth). The upper storey of the timber houses stays low, 1.3 m to the eaves (the
  upper floor sits under the roof, its shutters near the floor, as in old Yangon timber houses). Roof pitch stays what each has now
  (27–33°). So no ridge rises more than **.4 m**, and the compound houses' ridges come down a little (4.2 → about 4.1 m). One-storey public buildings: wall 2.0–2.2 m; the one exception to the .4 m is the school, whose wall is 1.6 m today: its ridge goes from 2.1 to about 2.9 m (still the lowest roof around; it is an occluder since T27 D3).
- **R3 Roofs.** `zinc()` waves .167 m, amp .02; overhang .4 m at the eaves, .3 m at the gables; a ridge cap; under each slope the flat
  sheet `zinc()` already makes; the gable end is wall, with vent slats and bargeboards. One or two newer sheets per roof. Only rectangular slopes (`zinc()` fans its waves on a hip or a trapezoid). Carved
  fascia (`teeth()`) only on houses (cream) and the kyaung (the ochre of `dhamma_hall`: gold is for religious buildings); sheds, stand and school get a plain fascia board. Each keeps its colour family
  (home, tea: rust; compound houses, sheds, stand: grey zinc with rust patches; kyaung: dark red; school: red).
- **R4 Windows.** The kit's `window()`. At least .66 × .8 m, sill .7 m above the floor, frame and sill, shutters open 20–35° (one in
  three half shut, bars on ground-floor windows that face a lane, a curtain in one of three). Evenly spaced between posts; never two
  touching; none across a storey line. Backs and sides of these buildings too (not through `backs()`, which the flats keep).
- **R5 Doors.** On the line people arrive on: gate → path → step → door. A step wherever the floor is above the ground. Frame, a leaf
  standing open (the school: shut, see B8), threshold, slippers by a house door.
- **R6 Walls.** Timber parts are `clap()` boards with corner posts, not a plank texture. Brick and plaster parts stay plain, with a
  plinth band and the dado colour they have.
- **R7 Lived in.** Two to four small things per house from the parts we have (pot, plant in a tin, mat, washing), inside the
  building's own `solid()`; nothing new to bump into, nothing on a story path.
- **R8 Weight and fades.** One Blender part per building in `art/town.glb` (`art/props_town.py`, the helpers that are there), put down
  with `place()` so `bake()` merges it; the building stays one `W.occluder`. The market's roofs stay in `L.roofFade` (their own mesh,
  see B4). `art/home.glb` and `art/teashop.glb`, their stand-ins in `set.js` and their `sw.js` `CORE` entries go away (two fetches less).
- **R9 Head room.** Nothing lower than 1.9 m over ground people walk or stand on: veranda beams and brackets, door hoods, name boards.
- **R10 Dice and data.** A remake adds no `solid()` and draws no `rnd()`; where a removed builder drew `rnd()` (`backs()`), the same number of draws is burnt, so everything after it in the block stays where it was (`same.cjs` / `ward.cjs` `data` identical; `look` gets a new baseline).
  The budget gate (`docs/map/budget.cjs`, `LIMIT` unchanged) decides; the builder reports each part's triangles next to `timber_house`'s.

## 4. Building by building
- **B1 home** `home_house`: 5.2 × 3.2 + the .9 m porch, as now. Cream ground storey 1.75 m with the teal dado; boarded upper storey
  1.3 m; rust zinc roof at the present pitch with overhang and ridge; the deck .2 m with the door standing on it (.84 × 1.45), ground storey 1.85, upper 1.2 (eaves 3.05); the porch lean-to becomes part of the house (posts, brackets,
  carved fascia) at 2.1 m; the door where it is (x −1.2; the story's door), a leaf open, a curtain; two ground windows
  (blue shutters) and three upper ones (wooden shutters), evenly spaced; the "အမှတ် ၁၂" board, the bench and the pots stay in `set.js`.
- **B2 compound houses** `yard_house(w, d)` → `yard_house_pink` (3.2 × 4.6), `yard_house_teal` (2.6 × 4.6): **the ridge turns to run
  along the long side**, the gable faces the gate (the narrow Yangon timber house). Ground 1.75 m plaster in its colour, upper 1.3 m
  boards. The door moves into the gable front on the gate's line (pink: gate line; teal: within .3 m of it), two steps, a small zinc
  hood over it. One window beside the door, two above, two per long side. `solid()` unchanged.
- **B3 Htoo Htoo's house** `htoo_house` (4.6 × 3.2, ridge along the front as now): same family, mint; door 1.55 m at x −.9 as now
  (`DAD` sits on its step: the porch and step keep their size); the ladder's resting height is checked against the new eave.
- **B4 market sheds** `market_shed_a` (19.4 × 3.0), `market_shed_b` (19.4 × 3.2): square concrete posts .2 m at the present places
  (solids unchanged) with a beam along each row and a timber truss at each end and every third post; grey zinc roof with rust
  patches, overhang .5 m, and a raised ridge vent along the top (the ဈေးရုံ look; top at about 3.9 m, .25 m above today's ridge); open gable ends (truss, no wall). The roof is a
  second part (`…_roof`) built with `model()` (not `place()`: `bake()` merges every plain colour into the town's vertex-colour mesh, `world.js:919`, and it would never fade) with a clone of its vertex-colour material in `L.roofFade`, so it fades in the market as now; posts,
  beams and trusses do not fade. Counters, goods, sellers' seats, the "ရပ်ကွက် ဈေး" board: untouched.
- **B5 kyaung** `kyaung`: 6.2 × 4.0, two storeys as now. A plinth .42 m (the three steps there are). Whitewashed brick ground storey to 2.1 m with five arched bays: **the middle
  one is the door (1.1 × 1.55 m to the arch's spring, two leaves open) at the head of the steps**, the other four arched windows with shutters. Teak upper storey 1.2 m (eaves 3.3) with
  five shuttered windows over the bays. Pitch 30° (36° now), so the ridge is at about 4.7 m (4.34 now). Roof: the present plain gable in dark red zinc, properly made (overhang, ridge, carved eave
  boards in the ochre of `dhamma_hall`), the one small tiered finial as now. Ridge up by at most .4 m (R2). The gate's little roof: a
  small zinc gable with carved boards (`kyaung_gate_roof`); walls, bell, well, tank untouched.
- **B6 trishaw stand** `trike_stand`: timber posts at the four present places, beams, two braces, the low gable in grey zinc with a
  plain fascia, the name board between the two front posts under the beam, its foot at 1.85 m or more (plane stays in `set.js`). Bench and pot untouched.
- **B7 tea shop** `tea_hall`: the shell as now (7.4 × 5.6, H 2.7): walls with the green dado, columns .22 m with a cap, no concrete slab under the roof (a wall plate and the rafters' ends), rust zinc
  roof at the present pitch with overhang .5 m and a ridge cap, blank boards where the name boards hang. The two name boards become
  what the stand-in already draws (`sign()` planes in `set.js`, same wording). Tables, terrace, awning untouched.
- **B8 school** `school_block`: 9.0 × 2.4, wall **2.1 m**, white over the green dado; the front eave becomes a veranda roof on seven
  slim posts (the present .9 m), same roof plane; red zinc roof with ridge and overhang; six windows .7 × .8 with green louvred
  shutters, **shut for Thingyan** (one ajar); one door in the middle as now, 1.0 × 1.6, two leaves shut, a padlock. The veranda beam's underside at 1.9 m or more (R9). The name board
  plane stays in `set.js`, on the wall above the window heads (1.6–2.0 m), in front of everything on that wall. Wall, gate, swing, slide, padauk untouched.

## 5. Two runs
- **Run A (Blender only).** The eleven parts above in `art/props_town.py` → `art/town.glb`; each one in `kit.html` (a row entry) and
  on a sheet (`sheets()`), front and back. Nothing in the game changes. **The creator looks at `kit.html` before run B.**
- **Run B (the game).** `set.js`: each building's boxes replaced by its part (R8); the T2 files and stand-ins removed; `?v=` and
  `sw.js` at the merge. Checks: `budget.cjs` (limits unchanged, all four tables, q=low too); the solids of blocks `home`, `yards`,
  `sheds`, `monastery`, `stand`, `tea`, `school` dumped before and after: identical; `camera.cjs`: main's ground hidden in > 4 of 8
  turns not worse by more than .5 points; `ward.cjs`, `day1b`, `mood`, `crew`, `day1m` as on the base; before/after pictures of the
  twelve views in §1 at step 1-4 and one evening step; in 1-7 the bowl still clears the pink compound's fence; the ladder scene (1-6).
- Order if the budget runs short: B2, B4, B8, B5, B3, B6, B7, B1 (worst first).

## 6. Decided by the creator (2026-12-30: "all as recommended")
1. Doors 1.0 → 1.55 m, ground storeys 1.3 → 1.75 m, ridges up by at most .4 m (the school: about .8 m). **Yes.**
2. The kyaung's roof: **the plain gable, properly made.** No tiers.
3. The school: **shut for the holiday**, shutters closed (one ajar), a padlock on the door.
4. The flats and the shop row: **not in this task.** A task of their own later (creator, same day: "これは別でやろうか"). Idea to start from: only the ground storey goes to people scale (shop fronts and stair doors 1.55 m, ground storey 1.75 m, the three upper storeys as they are, +.5 m in all).

Run A: branch `claude/core-look` (worktree `.wt/core`) on main at 9895db3. In `kit.html` the new parts are a set of their own, `kit.html?set=core` (the old row untouched): `claude/plants` adds `?set=plants` to the same file and the two must merge easily. The school block is shown twice there: one door (decided) and three doors (the reviewer's variant) side by side.

## 7. Blind review (a fresh Fable 5.2, 2026-12-30) and what was taken
The reviewer saw the code, fourteen pictures, the complaint and the constraints, not this document. Each point was checked in the code before it was taken.

| finding | verdict |
|---|---|
| two scales in one town; prism roofs, bands along the ridge, no eaves; wall tops through the roofs; compound ridge across the short side; kyaung steps to a blank pier; compound doors off the gate line | already here (§2); the bands' direction and the school's wall top added |
| the home's door foot is under the porch deck | **gap** → R2 (door stands on its floor; plinth numbers), B1 |
| a kyaung door 1.5–1.7 m on a .42 m plinth does not fit under a 1.75 m storey | **gap** → B5 (storey line 2.1, eaves 3.3, pitch 30°, ridge +.35) |
| school board cut by the windows; stand board at head height; verandas' beams too low in the kit's `timber_house` (1.26–1.52 m above its own floor) | **gap** → R9, B6, B8 |
| a roof put down by `place()`, or a plain-colour clone in `L.roofFade`, is merged by `bake()` and never fades (`world.js:919`) | **gap**, checked → B4. By the same rule the market's plain-colour tarps do not fade today (one picture agrees: tarps opaque, shed roofs faded). Run B confirms it with a picture and, if so, adds `W.fades` to the `plain()` test (one line); told to the creator. |
| removing `backs()` shifts the dice of everything after it in the block | **gap** → R10 |
| tea shop roof sits on a concrete slab | **gap** → B7 |
| gold teeth only on religious buildings; `zinc()` fans on hips | taken → R3 |
| `sw.js` `CORE` lists `home.glb`, `teashop.glb`; lacks `art/town.glb`, `yangon/plots.js`, `folk.js` | first half → R8; the second half is the ward merge's list (T27), `folk.js` added to it |
| kyaung roof hipped | **not taken**: the creator chose the plain gable (§6.2) |
| school: three doors, one per classroom | **not taken** for now: the creator took "one door as now" (§6.3). Shown as a variant in `kit.html` in run A so the creator can pick. |
| keep the finial outside the occluder | **not taken**: it is inside today; outside it would float when the kyaung goes see-through. `camera.cjs` is the gate. |
| `timber_house` steps .42 m off its door, door sizes differ in the kit, `kit.js` imports `props.js?v=1` | the kit is accepted work; not this task |
| the flats and shop row stay at 1.25 m storeys, so the mismatch remains there | known (§6.4); said to the creator |
| a mixed occluder (smooth kit materials + flat code boxes) costs one more draw and its shadow; +20–30 k triangles guessed | for run B's numbers; `budget.cjs` decides |

### Results (A)

Built by Opus 5.6, 2026-12-30: fourteen parts in `art/props_town.py` → `art/town.glb`. Sheets (front and back, a 1 m post): `docs/core/<part>.jpg`; the two
sheds are shown with their roofs on, the roofs also alone. Row: `kit.html?set=core`.

| part | triangles drawn (cap) | width × depth × height over all, m | eaves edge / ridge (ridge today) | door (w × h, where) |
|---|---|---|---|---|
| *`timber_house`, the yardstick* | *2,034 (2,500)* | *5.1 × 4.2 × 4.0* | *2.5 / 3.7* | *.84 × 1.6* |
| `yard_house_pink` | 2,232 (2,600) | 4.2 × 5.7 × 4.4 | 2.87 / 4.13 (4.23) | .8 × 1.5, x 1.0: on the gate's line, two steps, hood |
| `yard_house_teal` | 2,162 (2,600) | 3.6 × 5.7 × 4.2 | 2.87 / 3.95 (4.23) | .8 × 1.5, x .72: .28 off the gate's line, two steps, hood |
| `htoo_house` | 2,428 (2,600) | 5.5 × 4.9 × 4.3 | 2.90 / 4.01 (3.84) | .8 × 1.5, x −.9 as now, on the porch, hood |
| `home_house` | 2,508 (2,600) | 6.2 × 5.0 × 4.2 | 2.91 / 3.96 (3.78) | .84 × 1.45, x −1.2 as now, on the .2 porch |
| `market_shed_a` / `_roof` | 1,136 (1,800) / 1,162 (1,200) | 20.0 × 4.0 × 4.17 | 2.75 / 3.77, vent 4.17 (4.09) | – |
| `market_shed_b` / `_roof` | 1,136 (1,800) / 1,174 (1,200) | 20.0 × 4.2 × 4.22 | 2.75 / 3.82, vent 4.22 (4.15) | – |
| `kyaung` | 3,200 (3,500) | 7.1 × 5.6 × 5.3 | 3.13 / 4.57 (4.34), finial 5.32 (4.90) | 1.1 × 1.56 arched, x 0, at the head of the steps |
| `kyaung_gate_roof` | 223 (300) | 3.0 × .9 × .8 | on the lintel (y 2.5) | – |
| `trike_stand` | 522 (700) | 3.6 × 2.6 × 3.1 | 2.41 / 3.09 (2.82) | – |
| `tea_hall` | 1,977 (2,500) | 8.0 × 6.7 × 4.3 | 2.62 / 4.20 (4.32) | open hall; kitchen door .84 × 1.6 in the west wall |
| `school_block` | 2,104 (3,000) | 9.6 × 3.7 × 3.0 | veranda 1.98, back 2.20 / 2.95 (2.10) | 1.0 × 1.6, x 0, shut, padlock |
| `school_block_3` | 2,396 (3,000) | the same | the same | three, x −3, 0, 3 |

All but `school_block_3`: 21,964 triangles before what the old builders cost is taken off (that was not measured here). `art/town.glb` grows from 854 to 1,663 KB;
`home.glb` and `teashop.glb` go in run B. The 35 older parts are unchanged: positions, normals, indices and materials compared byte for byte.

**Where run B puts them.** Each docstring has it. y .02, ry 0, front +z, at the old builder's X / Z, except: `tea_hall` ry π (its front is the market's side, three −z);
`kyaung_gate_roof` at (15, 2.5, 18.8) with ry −π/2; the shed roofs with `model()` at the frames' place.

**Different from the design**
- *Home, porch.* The .9 × .3 number board no longer fits between the door and the first window. The part has a bare board for it on the porch's edge over the step (middle x −1.2, y 2.11, z 2.795).
  The upper front windows are .72 tall, not .8, so that they clear the porch roof. The deck drops from .32 to .2 (pots and whatever stands on the porch: y .2) and the porch bench is in the part (seat .5).
- *Htoo Htoo's door* is 1.5, not 1.55: on a .2 porch under a 1.85 storey line, as R2 asks. The upper wall's +x face is where it was and bare around z .4 for the ladder; the ladder's top is at y 2.57, below the eave (by the numbers; not seen in the game).
- *Sheds.* The posts stand at today's places, counted as the code counts them: today there is none at the east end (the loop stops one short), so the roof hung free there. One pair is added
  at x 8.69 inside the end of the counters' own `solid()` (.1 m sticks out to the side); no new solid is needed. "Top at 3.9, .25 above today's ridge" does not hold: today's ridges are 4.09 and 4.15. The eaves stay at 2.75 as today,
  so the vent's top is .08 above today's ridge.
- *Kyaung door.* 1.55 to the spring plus an arch does not fit under a storey line of 2.1: it is 1.3 to the spring, 1.56 to the crown. The bays are at 0, ±1.35, ±2.5.
- *School.* Eight veranda posts, not seven: with seven the middle one stands in front of the door. The roof is 25°: with the ridge at 2.95 and a beam at 1.9 over the veranda it cannot be steeper. The front wall runs up to the slope, and
  the name board goes at y 1.77–2.19 (not 1.6–2.0), because the door's frame ends at 1.76.
- *Tea hall.* Two name boards (.62 and .34) do not fit between 1.9 m and an eave at 2.62 with the overhang in front of them. On the two long sides they hang on the eaves' edge (.56 m further out than now), on the street side on the gable. The lower
  board is .3 tall; on the street side the planes are 4.8 and 4.6 long. The kitchen door is in the part, so the dark box "the back door into the shop" in `set.js` can go.
- *Trishaw stand.* The name plane: middle y 2.08, z .925.

**For run B to look at.** The market's name board (y 2.58) is behind the shed's eave, as today; from a high camera the eave covers part of it. **The school's board cannot be seen on the wall**: in none of the four
`kit.html` pictures (camera .16 and .30 rad up) does any of it show from under the veranda roof. Hung on the veranda's edge it would (as the tea shop's now do); that is a choice for the design.
Steps, hoods and open door leaves stand outside the `solid()` boxes (compound houses: up to .63 m), as steps do today.

**Checked.** Every part is within its cap (the run stops if one is not). `art/props.glb` is untouched. `kit.html?set=core` and `kit.html`, one headless load each: 0 page errors, no missing part (12 and 35 stops); pictures from the first in
`docs/core/kit-1.jpg`, `kit-2.jpg`, with a grown-up by each door. The console's "map … undefined" warnings come from the people (three a head, the old row has them too).

**Not checked.** Nothing was seen in the ward itself: neighbours of the wider eaves, the ladder on Htoo Htoo's wall, story cameras, the roofs' fade in the market, the budget, phones. The comparison with `timber_house` was by eye, on the sheets.

### Review (A) — Fable 5.2, 2026-12-30
**Accepted as parts; run B waits for the creator's look at `kit.html?set=core`.** Looked at: Results (A), `docs/core/kit-1.jpg` and `kit-2.jpg`
(all twelve stops, each from two heights, a grown-up and the kid at every door), and one load of `kit.html?set=core` in the app's browser
pane (the first stop, 0 page errors). Not opened: the fourteen single sheets, the `.blend`, the script line by line.
- What the creator asked for is there: zinc roofs with eaves and a ridge, carved fascia on the houses, open shutters, a door a grown-up
  fits and that stands where the steps and the gate lead; the buildings' kinds, colours and footprints are today's.
- **Decided here:** the school's name board hangs on the veranda's edge (the wall place cannot be seen from the game's camera). A small
  Blender change at the start of run B, with the sheet redone.
- Taken as built: home's number board on the porch edge and the .2 deck; Htoo Htoo's 1.5 m door; the sheds' extra pair of posts at the
  east end and tops .08 over today's ridges; the kyaung's door 1.3 to the spring; eight veranda posts and 25° at the school; the tea
  hall's boards on the eaves and its kitchen door in the part.
- For the creator: one door or three at the school (both are in the row); whether the school's roof should be the same weathered zinc as
  the others (it reads as new red sheet now).
- Run B must show in the ward itself what nobody has seen: the wider eaves against neighbours, the ladder on Htoo Htoo's wall, the story
  cameras at home and the tea shop, the market roofs' fade, the budget (about 22 k triangles come in, the old builders' go out).

### Plan (builder, run B) — Opus 5.6, 2026-12-30
Base for every before/after: `6299c38`. Files: `art/props_town.py` → `art/town.glb`; `yangon/set.js`; `world.js` (one line, the tarps' fade); `props.js`; `sw.js`;
`art/buildings.py`, `art/home.glb`, `art/teashop.glb` and their signs (out); the `?v=` chain.
1. **The school's board**: a bare board standing on the veranda's edge (nothing under 1.9), `town.glb` again, every other part compared byte for byte; the two school sheets.
2. **One commit a building**, worst first (§5's order): yards · sheds (roofs with `model()` + a clone of the material in `L.roofFade`, then a picture of the tarps) · school + Htoo Htoo's · kyaung + gate · stand · tea · home.
   Each part goes down with `place()` inside the block's one `W.occluder`; every `solid()` line stays as it is. Without the part: the ground and the solids, no error.
3. Dice: `backs()` is the last to draw in the blocks `home`, `yards` and `monastery`, so nothing needs burning if `same.cjs` says so (each block has its own seed).
4. `?v=`, `sw.js` y63, `CORE` without the two T2 files.
5. Pictures from the game with one camera list, before and after, looked at pair by pair; then the checks, one browser at a time.

What the checks should show: `same.cjs` / `ward.cjs` data: solids, dice, people, marks equal; only `occ…` boxes and `look` differ · `budget.cjs` core p95 ≤ 1.30 M, draws no higher · the play parts frame for frame as before,
except where a camera steers clear of an occluder's box · an empty-cache load clean, `home.glb` / `teashop.glb` never asked for · `town.glb` blocked: 0 page errors.

### Results (B) — Opus 5.6, 2026-12-30
Run B is in the game. **One core check fails that did not before: `mood` (below).** Rebased in the middle of the run onto `1e4742a` (T30); every number and picture below is `1e4742a` against this branch. `sw.js` y64.
Pictures (one camera each, `docs/core/ward.cjs`): `docs/core/ward-<name>-before.jpg` / `-after.jpg`, 27 pairs, all looked at.

| | before | after | limit |
|---|---|---|---|
| core p95 / max, draws | 945 / 1,110 | 947 / 1,111 | 1,233 / 2,042 |
| core p95 / max, triangles | 1.240 / 1.467 M | **1.255 / 1.472 M** (+15 k) | 1.36 / 2.71 M (aim 1.30) |
| ward p95 / max, draws | 761 / 1,096 | 754 / 1,094 | 1,233 / 2,042 |
| ward p95 / max, triangles | 1.018 / 1.439 M | 1.025 / 1.441 M (+8 k) | 1.36 / 2.71 M |
| q=low | the same counts as q=high in both builds | | |
| `camera.cjs`, main's ground: hidden · in more than 4 turns of 8 · seen through a faded house | 12.9 · 4.1 · 29.4 % | 12.9 · 3.2 · 30.7 % | not worse by .5 |
| … with the market's roofs faded | 7.4 · 0.0 % | 7.2 · 0.0 % | |
| solids, dice, people, pets, marks (`same.cjs` numbers without the see-through boxes) | 22,656 | 0 differ | 0 |
| see-through boxes | 165 | 163 (the home's three are one) | |
| page errors, empty cache | | 0; 78 requests, none failed, no module under two `?v=`, nothing missing from `CORE` | 0 |

**Solids: none changed.** 738 before, 738 after, each to 1 mm, so nothing to list for the plants; `docs/green/check.cjs` passes, `W.green.skip` is empty, 937 plants in both.
What now reaches *past* the solids (you walk through or under it), in world coordinates, roof edges included:

| | solid | all of the part |
|---|---|---|
| home | x 2.85 … 8.35, z −9.25 … −5.00 | x 2.49 … 8.71, z −9.66 … −4.65 |
| pink house | x 12.5 … 15.7, z −8.7 … −4.1 | x 11.99 … 16.21, z −9.15 … −3.47 (steps at x 15.1) |
| teal house | x 23.4 … 26.0, z −8.7 … −4.1 | x 22.89 … 26.51, z −9.16 … −3.47 (steps at x 25.4) |
| kyaung | x 18.0 … 24.4, z 43.5 … 47.7 | x 17.64 … 24.76, z 43.09 … 48.65 (steps as before) |
| tea hall | x 2.4 … 9.3, z 57.2 … 62.8 | x 2.08 … 10.12, z 56.63 … 63.38 |
| school | x 15.6 … 24.6, z 57.3 … 59.7 | x 15.28 … 24.92, z 56.89 … 60.63; **eight thin veranda posts at z 60.42, not solid** |

Of the 937 plants none stands inside any of these, nor inside Htoo Htoo's house, the sheds or the stand; the nearest is a crinum .19 m from the kyaung's box. No person stood in one at the start of 1-4 (Htoo Htoo's house and the sheds not checked for people).

**Different from the design, and why**
- *The market's tarps*: confirmed opaque in the market (`ward-market-in-before.jpg`: the kid is under a green sheet and cannot be seen). One line in `world.js` `plain()`; they fade now with the roofs.
- *Nothing burnt for `backs()`* (R10): in the blocks that lost it nobody rolls after it, and each block has its own seed. The dice stand at the same number.
- *The school's board* stands on the veranda's edge (y 1.93–2.43, on three short irons), in both school parts, because they share a function. The other 47 parts are byte for byte what run A made.
- *Porch pots* belong to the house's see-through box now: when the house faded they stayed hanging in the air.
- *Without `art/town.glb`* there are no code-built houses to fall back on (R8): the game loads with 0 page errors and shows bare ground, counters and walls where the core's buildings were; you still bump into them. T27's new plots are gone too then, as before.
- *`art/buildings.py`* keeps only the stalls; the three signs only the T2 files used are deleted. The part `porch` in `art/props.glb` has no user now; that file was left alone.
- *`kit.js`*: merged with T30's `?set=plants`; the three sets share one line.

**Seen, not changed: for the designer**
1. **The ochre house east of the kyaung** (`compound()` in block `east`, x 26.4 … 33.6) is the old recipe too: prism roof, 1 m door. The design names only pink and teal, so it is as it was, and it now stands out (`ward-east-after.jpg`). It is 5.0 × 3.2, a size no part has.
2. **Lit windows**: the old home, tea shop, kyaung and compound houses had blue panes that glow at dusk on their sides and backs; the kit's dark openings do not (nor do T27's houses). See `ward-home-dusk`.
3. **Beams and trusses in the market** stay when the roof fades, as B4 asks. From some angles a brown beam crosses the kid (`ward-tea-market-after.jpg`).
4. The tea hall's name on the market's side hangs .3 m from the south shed's eave: readable only once the roofs fade, as before.
5. The stand's name is under its eave: easy to read from the road, half covered from a high camera.

**Story scenes** (every camera shot of pro … 1-11 at reading time: 163 before, 156 after, the seven fewer all in 1-2). About a third of the new ones were looked at on a sheet, from every scene that stands at these buildings (home door, school yard, Htoo Htoo's
step, kyaung yard, the lights stall): the cast stands in front of the doors, nobody in a wall. Everybody's place is frame for frame the old one (below). The camera itself stands more than 5 cm elsewhere in 13 shots, all but one of 1-2 round the home: the talk camera steers by what is
in the way and by the see-through boxes, and the porch is part of the home's box now. Those 13 pairs were all looked at:
the speaker is in each, but a few are weaker than before (in “ကဲ ပြီးပြီ။ …” the new one looks down on the backs of heads).

**Checks** (one browser at a time; base = `1e4742a`)

| | this branch | base |
|---|---|---|
| `mood` at its own step (`DT=.2`) | **FAIL 6 of 6**: “never shows the speaker's back”, 1.93 rad (limit 1.85), 1-2's line 22, May Thu → Cho Cho | pass 5 of 5 (1.66) |
| … at `DT=.15` and `.1` | pass, 1 run each | pass, 1 run each |
| `mood`, a phone's over-the-shoulder shots (375×667) | **FAIL in 2 of 3** full runs | pass 2 of 2 |
| `talkcam` `play:phone` + `phone:b`, bad lines of 44 | 9 · 5 · 8 | 4 · 3 · 5 |
| `talkcam`, the other parts (1 full run) | `play:desk` 1 of 17, `desk:b` 1 of 27, the rest 0 | `play:desk` 0, `desk:b` 1 (1 run; the rest not run) |
| `same.cjs` | numbers, dice, cast the same in every step; the see-through boxes differ, and the camera in 1-2 (≤ 2.7 m) and 1-6 (≤ 16.7 m, the crowd and pets then differ too) | |
| `docs/map/ward.cjs` | 1 FAIL, expected: corners of the old buildings are gone (3,085; all but 2 inside the replaced footprints, those 2 on the kyaung gate's old roof) | |
| `t26/a` | 1 FAIL: 1-5 easy, careless 17 % longer, not 20 (known) | not run whole |
| careless 1-5 bot stuck near (0.1, 0.6) | **0 of 8 runs** (4 normal, 4 easy) | 0 of 6 |
| `day1m` | FAIL, 3 lines: `cat:run` time-out, the ladder's band on desk and phone; the same 3 T27 lists for main | not run |
| `day1b`, `play`, `plots`, `green`, `crew`, `budget` | pass, 1 run each | `green` pass; `budget` ward + core only |
| `kit.html`, three sets | 0 errors, nothing missing | |

*What is known about `mood`*: in a dump of that line, no part of the house stood between the base's camera spot and the face. Cho Cho had stopped 10 cm from their place in the base (x 3.23, not 3.33), and with the frozen clock everybody is in the same place in both builds. So it looks
like the pace of the frames tipping a close choice in `talk.js`, not the house in the way; that is a reading, **not proven**. (Letting the camera stand over the porch roof was tried and changed nothing; taken out.) `talk.js` was left alone: its yaw cost, `score0`, is soft beyond 1.5 rad, and changing it moves shots all through day 1.

**Not verified by anybody:** a real phone; the other checks (`first`, `landscape`, `matrix`, `t26/b`); the glb hero at the new door; day 1 played by hand; whether it looks like Yangon (the creator judges).

### Review (B) — Fable 5.2, 2026-12-30
**Accepted; goes to main.** Read: Results (B), all 27 pairs, the diff outside `docs/`, the builder's logs (`mood` ×6, `talkcam` ×3 a build) and its 13 story-shot pairs.

- **Pictures.** Every replaced building reads as the kit's hand; the names can be read; nobody stands in a wall. Nothing to send back.
- **`mood` is the check's step, not the game.** Played 1-1 + 1-2 once in each build at the game's own pace (Metal, 60 fps, 25,150 frames, no `dt`): line 22 is `two` at 1.09 rad in both, Cho Cho at (3.13, −2.4) in both, the worst line 1.66 rad in both. Four lines choose another shot: 14 (free 1.38 → free .88), 19 (free .85 → free 1.13), 24 and 26 (free .86 → ots .51). None shows a back.
  `docs/mood/check.cjs` now steps `.1` by default (it was `.2`, the cloud container's). One full run on this branch at `.1`: ALL PASS, 28 lines, the phone's over-the-shoulder shots too (worst overlap 0).
- **`talkcam`.** The bad lines are Aunt Sein's three balcony lines, hidden by her own rail 2.8 m from the lens: bad on main in every run too. The others (Cho Cho behind the cart, U Ba Tin behind the hero) come and go in both builds. Not T29's.
- **Taken as built:** the tarps fade; no dice burnt for `backs()`; the board on both school parts; the pots in the house's box; no stand-ins without `town.glb`.
- **Later, not this task:** the ochre house in block `east` (with the flats and the shop row); lit windows at dusk for the kit's parts, T27's houses too; the market's beams across the kid from low cameras; `porch` in `props.glb` has no user.
- **Not verified by anybody:** a real phone; the glb hero at the new door; day 1 by hand; `first`, `landscape`, `matrix`, `t26/b`.
