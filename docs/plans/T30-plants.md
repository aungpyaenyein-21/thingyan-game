# T30 — small and medium plants for the ward (Blender parts)

Fable 5.2, 2026-12-30. The creator: *"the widened ward has room left over. Look up 30–40 plants that flower around April or all year
in Myanmar (Yangon, Mandalay), find photos on the web, make look-alikes in Blender, and put them beside the roads. Big trees are
there; I want small and medium ones."* The game is a Yangon township at Thingyan (mid April), so the list is Yangon's; the dry-zone
plants of Mandalay (crown flower, datura, castor, prickly pear, cactus hedges) are left for a Mandalay map.

The list was checked on the web (Si & Kyawphyo 2025 "Ornamental Plants in Urban Yangon"; Myanmar Forest Department plant pages;
Burmese Wikipedia; iNaturalist flower records by month). Corrections it made to my first list: ixora is ပုဏ္ဏရိပ် (ပုန်းညက် is a tree);
crepe myrtle (Dec–Mar) and gardenia (May–Aug) do not flower in April and are out; ဇလပ် takes gardenia's place.

## Run A (this run): the parts. Blender only; the game does not change.
- New file `art/props_plants.py` → `art/plants.glb` (+ `art/src/props_plants.blend`), written like `art/props_town.py`: its helpers and
  `props_day1.py`'s are imported (neither file is changed, neither glb is rewritten; clear `D.PROPS` after the imports as
  `props_town.py` does), same axes (1 unit = 1 m, origin = bottom centre, front = +z), same `@prop`, `BUDGET`, `drawn()`, `slim()`,
  `--preview` sheets. Part names below; none may repeat a name in `props.glb` or `town.glb`.
- `props.js`: one more file in the `Promise.all` (`art/plants.glb?v=1`, missing = `{}`), merged into `SRC`. `yangon/kit.js`: the
  plants as a second row behind `kit.html?set=plants` (the kit's own row stays as it is), each with its Burmese name on the board
  (the names below; where the name is "—" the board shows the English one).
- **Look.** The kit's hand: foliage as `ball()` lumps with noise or as `blade()` / `leaf()` leaves, stems as `tube()` / `rod()`, flowers
  as small `lathe()` / `face()` / `nugget()` shapes. The camera is 11 m away and the kid is 1 m tall: **flowers are drawn 1.5–2× their
  real size and fewer**, so each reads as a dot of its colour; leaves likewise bigger and fewer. Greens from `LEAF`, `LEAF_L`,
  `LEAF_D` and the tones named in the table; nothing neon. No textures. Smooth shading as the kit's leaves have.
- **Photos.** For each plant look at one or two photos before modelling and again beside your render: the Wikimedia Commons category
  in the table (`https://commons.wikimedia.org/wiki/Category:<name>`). Fetch them into the session scratchpad only (never into the
  repo; generic User-Agent) and look at them with the image reader. Judge the silhouette, the leaf shape, where the flowers sit and
  their colour. Do not copy a photo into anything.
- **Triangles**, counted as the game draws them (`drawn()`; "leaf…" materials count twice): weed ≤ 60 · pot plant ≤ 150 (pot
  included) · shrub ≤ 300 · climber ≤ 300 · small tree and bamboo ≤ 600. They will be placed by the hundred.
- **Tints.** `tintflower` on every flowering part (the table's second and third colours are what the game will pass);
  `tintpot` on pot plants. A pot plant comes in its container: a clay pot, an oil tin, a cut plastic drum or a paint bucket
  (vary them; `pot_row` in `props_town.py` shows the hand).
- **Results** (in this file, "**Blind review (a fresh Fable 5.2, 2026-12-30; it did not see this plan) and what was taken.** Each point was checked in the code first.
| finding | where | taken as |
|---|---|---|
| `art/plants.glb` is not in `sw.js` `CORE`; a failed load is swallowed, so offline the plants and the bananas would vanish | `sw.js:10`, `props.js:34` | G7: glb and new module in `CORE`; `banana()` stays as the fallback behind `has('pl_banana')` |
| the bake merges by family (shading, side, cast/receive, near) × 8 m square, not by tint; `near`, `cast:false`, `hang()`, `model()` and a `keep()`ed parent each make draws of their own | `world.js:937`, `props.js:42,50` | G8: `place()` only, default cast, never `near` |
| two-sided leaves are doubled (10,193 triangles in game for the forty), nothing is culled by distance, the shadow pass counts too | `props.js:15,26`, `budget.cjs:19` | G5 stands; G8: the light parts in bulk, the 290–590 ones sparse |
| every `tall()` is an occluder of its own (+1 draw, +1 in shadow, the view swings after 1 s hidden, `plots.cjs` counts it); a plant inside a house's `tall()` widens the house's fade box | `world.js:824-852`, `plots.cjs:8,24` | G4 changed: one `W.occluder(…, { low: true })` round a clump of tall plants, none per plant, none inside a house's |
| a shrub of 1.9 m hides the kid within about 1.8 m behind it, with no fade; the talk director raycasts baked meshes | `camera.js:18`, `talk.js:56` | G9: by a walking line nothing over 1.2 m unless it stands against a wall or fence or 2 m back; 3 m clear round story spots for anything over .5 m |
| `same.cjs` names solids and occluders by index and checks the town's dice; `petSpot` rolls the town's dice until it finds open ground | `same.cjs:22-28`, `world.js:343` | G10: everything of this task is built last, with its own dice; no solid on the old core; `banana()`'s solids stay where they are in `plots.js`, the plant itself comes from `green.js` |
| walkers and bicycles go in straight lines and ignore solids; the crew follows the hero's trail | `life.js:55-64`, `layout.js:227-260` | G3 widened: nothing on `ROUNDS`, `RIDES` or the market street's verge lines (x 10.6–11.8, 14.2–15.4); what the crew may wade through is under .5 m |
| `put()` sets y .01, pavements and floors are up to .4 higher; it adds its solid even if the part is missing | `plots.js:18`, `layout.js:69-86` | G8: y from `W.ground(x, z)`; `has()` first |
| a string tint paints every `tint*` material, the pot too | `props.js:38` | G8: tints as objects |
| the climbers stand 1.6–2.2 m, the compound walls .9 m; they are open behind | `plots.js:21` | G2 changed: climbers on house walls and on fences of their height (scale `s` to fit), looked at from behind in a picture |
| white and yellow flowers may catch the bloom (suspected) | `world.js:138` | one of the pictures is a frangipani or jasmine in full sun; tone the tint down if it glows |
| not taken: "leave `props.js` alone, 14 importers" | | this branch already changed `props.js` (the fourth glb), so its `?v=` goes up the chain anyway; the bump script does it |

- **G7** `sw.js` `CORE` gets `art/plants.glb` and `yangon/green.js`; `banana()` keeps its code-built leaves when `pl_banana` is missing.
- **G8** `place()` only, default shadows, y = `W.ground(x, z)`, `has()` before a part, tints as `{ flower, flowerb, flowerc, leaf, leafb, pod, podb, pot }`.
  In bulk: grass, weeds, pots, the small shrubs. Sparse: banana, bamboo, papaya, moringa, frangipani, ngu.
- **G9** Beside a street, lane or path: nothing over 1.2 m unless against a wall or fence, or 2 m back from the lane's edge.
- **G10** `buildGreen` runs after everything else that builds scenery (solids and occluders are counted by index), never calls `W.rnd()`,
  and puts no solid on the old core.

Hints from the reviewer, to be checked in `layout.js` before use. Seen most on day 1's routes: the market street's outer verge strips
(x 9.8–10.4, 15.6–16.4, z 13–36.5), the outside of the stupa's west wall and its gate posts, the football ground's east edge and shade,
F-street's north side, the main street's ends behind the pavements, the N-street mouth by the mural wall, the yard fronts on W-, E- and
N-street, both pumps, May Thu's yard walls, the halt's forecourt edges, the orchard and the gardens. To stay empty besides G3: the
platform's edge and the crossing gate, the sight lines of people who sit and watch (bench → ball), the dog's and the cat's places.

### Results (A)"): a table of part · triangles · height; the sheets in `docs/plants/` (three parts a
  sheet, front and back, with the 1 m post); what you changed from the table and why; anything that would not read at 11 m.
  Commit on `claude/plants` (one commit for the file and glb, one for the sheets and Results); trailer
  `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`. Do not push. Do not edit `docs/TASKS.md`.
- One Blender at a time, `nice -n 15`. One short headless load of `kit.html?set=plants` at the end (0 page errors, every part
  found), not while another check runs if you can see one (`pgrep -f "node docs/"`): wait for it.

## The forty
H × S in metres as modelled. Colours: flower first, then the tints. "C:" = Commons category.

### Shrubs and small trees (house fronts, hedges, kyaung, roadside)
| part | Burmese | H × S | the look | colours | C: |
|---|---|---|---|---|---|
| `pl_hibiscus` | ခေါင်ရမ်း | 1.8 × 1.4 | dense round shrub, toothed oval leaves; 7–9 big 5-petal flowers facing out, a long stamen column with a yellow tip | `#d8323a` · pink `#f08aa8` · yellow `#f2c84a` | Hibiscus_rosa-sinensis |
| `pl_bougainvillea` | စက္ကူပန်း | 2.0 × 2.2 | arching thorny canes spilling over (made to lean on a wall or fence: flat at the back), masses of papery bracts in threes over few leaves | `#d6399a` · orange `#f08a3c` · white `#fbf4e6` | Bougainvillea_glabra |
| `pl_ixora` | ပုဏ္ဏရိပ် | 1.1 × 1.0 | tight dome, leathery dark leaves; a dozen ball clusters of tiny stars on top | `#e0392f` · orange `#f08a3c` · yellow `#f2c84a` | Ixora_coccinea |
| `pl_jasmine` | စံပယ် | 0.9 × 0.9 | loose bush, glossy oval leaves; small white flowers in threes at the tips | `#fbf7ee` | Jasminum_sambac |
| `pl_frangipani` | တရုတ်စကား | 3.2 × 2.6 | fat grey branches forking in twos and threes, leaves only at the tips (long, 30 cm), clusters of 5-petal pinwheels; a few fallen flowers on the ground | white `#fbf7ee` with yellow hearts `#f2c84a` · pink `#f08aa8` | Plumeria_rubra |
| `pl_oleander` | နွယ်သာကီ | 2.4 × 1.8 | many upright stems from the ground, narrow strap leaves in threes, flower clusters at the tops | `#f08aa8` · white · red `#d8323a` | Nerium_oleander |
| `pl_peacock` | စိန်ပန်းကလေး (ဒေါင်းဆုပ်) | 2.2 × 1.6 | open airy shrub, ferny twice-feathered leaves, upright spikes of orange-red flowers edged yellow with long red stamens | `#f0602c` + `#f2c84a` | Caesalpinia_pulcherrima |
| `pl_zalat` | ဇလပ် | 1.6 × 1.5 | dome shrub, glossy long leaves, white pinwheels scattered over it | `#fbf7ee` | Tabernaemontana_divaricata |
| `pl_lantana` | စိန်နားကပ် | 0.9 × 1.3 | low tangled shrub, rough leaves, flat little heads mixing yellow, orange and pink | `#f2c84a` + `#f08a3c` + `#f08aa8` | Lantana_camara |
| `pl_thabyay` | သပြေ | 2.4 × 1.1 | clipped column, small glossy leaves, coppery-red new tips all over (the Thingyan leaf) | leaf `#3f7a3a`, tips `#b8653d` | Syzygium_cumini |
| `pl_ngu` | ငုဝါ | 3.8 × 2.6 | a young tree: thin trunk, few leaves in April, long hanging chains of yellow flowers (20–40 cm), a few long dark pods | `#f6d23a` | Cassia_fistula |
| `pl_canna` | ဗုဒ္ဓသရဏ | 1.5 × 0.7 | clump of stems with big paddle leaves, a ragged flower spike on each | `#e0392f` · yellow `#f2c84a` | Canna_indica |
| `pl_crinum` | ကိုယ်ရံကြီး | 1.0 × 1.3 | fountain of 20 long broad strap leaves, one stalk with a head of white spidery flowers | `#fbf7ee` | Crinum_asiaticum |
| `pl_ruellia` | စင်ဒရဲလားပန်း | 0.8 × 0.5 | dark upright stems, narrow strap leaves, violet trumpets near the top | `#7a5ac8` | Ruellia_simplex |

### Pot plants (house fronts, steps, wall tops)
| part | Burmese | H × S | the look | colours | C: |
|---|---|---|---|---|---|
| `pl_periwinkle` | သင်္ဘောမညိုး | 0.5 × 0.4 | mound, glossy oval leaves with a pale midrib, flat 5-petal flowers with a red eye | `#f08aa8` · white | Catharanthus_roseus |
| `pl_marigold` | ထပ်တရာ | 0.6 × 0.35 | upright, feathery leaves, three or four ball flowers | `#f29a2e` · lemon `#f2d84a` | Tagetes_erecta |
| `pl_cockscomb` | ကြက်မောက် | 0.6 × 0.3 | one stem, narrow leaves, a crimson velvet crest on top | `#c8284a` · pink plume `#f08aa8` | Celosia_argentea_var._cristata |
| `pl_portulaca` | ဆယ်နာရီပန်း | 0.18 × 0.4 | a trailing mat of fleshy needle leaves spilling over the rim of a tin, small bright flowers | magenta `#d6399a` + orange + yellow | Portulaca_grandiflora |
| `pl_adenium` | မလေးစကား | 0.7 × 0.5 | swollen grey bottle base, few branches, leaves at the tips, pink-red trumpets with a pale throat | `#e0507a` | Adenium_obesum |
| `pl_croton` | ရွက်လှ | 1.0 × 0.6 | upright, leathery leaves splashed green, yellow, orange and red (no flower) | `#5f9a4a` `#f2c84a` `#f08a3c` `#c8553d` | Codiaeum_variegatum |
| `pl_ti` | ဇော်ဂျီတောင်ဝှေး | 1.3 × 0.6 | a cane with a top tuft of long leaves, maroon-pink | `#a8436a` · green | Cordyline_fruticosa |
| `pl_snake` | နဂါးစက် | 0.7 × 0.3 | stiff upright swords, grey-green with a yellow edge | `#6f8f6a` + `#d8c85a` | Dracaena_trifasciata |
| `pl_chilli` | ငရုတ်ပင် | 0.5 × 0.4 | small bush in an oil tin, green and red pods hanging | pods `#e0392f`, `#5f9a4a` | Capsicum_annuum |

### Climbers (made to hang on a fence or wall: flat at the back, 2 m long)
| part | Burmese | H × S | the look | colours | C: |
|---|---|---|---|---|---|
| `pl_rangoon_creeper` | ထားဝယ်မှိုင်း | 1.6 × 2.0 | woody climber over the top of a fence, hanging bunches of long-tubed stars, white, pink and red in the same bunch | `#fbf7ee` + `#f08aa8` + `#d8323a` | Combretum_indicum |
| `pl_butterfly_pea` | အောင်မဲညို | 1.5 × 2.0 | thin twiner, small oval leaflets, deep blue flowers with a pale heart, spaced along it | `#3a4ac8` | Clitoria_ternatea |
| `pl_ivy_gourd` | ကင်းပုံ | 1.5 × 2.0 | five-angled leaves like small ivy, white bells, a few small red fruits | fruit `#e0392f`, flower `#fbf7ee` | Coccinia_grandis |

### Weeds and grass (verges, wall feet, pavement cracks)
| part | Burmese | H × S | the look | colours | C: |
|---|---|---|---|---|---|
| `pl_creeping_daisy` | ပန်းဗိဇပ် | 0.2 × 1.0 | a glossy mat of three-lobed leaves with yellow daisies standing over it | `#f6d23a` | Sphagneticola_trilobata |
| `pl_mimosa` | ထိကရုံး | 0.2 × 0.7 | low reddish stems, tiny feather leaves, pink pompoms | `#f08ac0` | Mimosa_pudica |
| `pl_tridax` | — (tridax daisy) | 0.3 × 0.4 | sprawling leaves, five or six bare stalks each with a small cream daisy with a yellow middle | `#fbf4d8` + `#f2c84a` | Tridax_procumbens |
| `pl_grass` | မြေဇာမြက် | 0.2 × 0.5 | a tuft of fine blades with a few finger seed-heads; the base ground tuft, the lightest part of all (≤ 30) | `#8cae5e` | Cynodon_dactylon |
| `pl_cogon` | သက်ကယ် | 1.0 × 0.7 | a clump of stiff upright blades, straw-tipped in the hot season, a few silky white plumes | `#8cae5e`, tips `#c8b070`, plume `#f3f1ea` | Imperata_cylindrica |

### Wet places (drains, the creek, tanks and big jars)
| part | Burmese | H × S | the look | colours | C: |
|---|---|---|---|---|---|
| `pl_taro` | ပိန်း | 1.0 × 1.0 | arrow-heart leaves on long stalks, the blades hanging down | `#5f9a4a` | Colocasia_esculenta |
| `pl_elephant_ear` | ဆင်နားရွက်ပိန်း | 1.9 × 1.5 | a thick stem, huge glossy leaves pointing up | `#3f7a3a` | Alocasia_macrorrhizos |
| `pl_hyacinth` | ဗေဒါ | 0.35 × 0.9 | a floating mat: rosettes of round glossy leaves on swollen stalks, two lilac spikes (lies on water, y 0 = the water) | `#a890e0` | Pontederia_crassipes |
| `pl_lotus` | ပဒုမ္မာကြာ | 0.9 × 1.0 | round matt leaves on stalks above the water, one open pink flower, one bud, one cone seed head (y 0 = the water; goes into a tank or a big glazed jar) | `#f08aa8` · white | Nelumbo_nucifera |

### Yards and kitchen gardens
| part | Burmese | H × S | the look | colours | C: |
|---|---|---|---|---|---|
| `pl_banana` | ငှက်ပျော | 3.2 × 2.6 | three trunks of different ages, big torn leaves, one hanging maroon bud with a hand of green fruit | bud `#7a2f4a` | Musa_×_paradisiaca |
| `pl_papaya` | သင်္ဘော | 3.4 × 1.8 | one bare scarred trunk, a top crown of deeply lobed leaves on long stalks, green and yellowing fruit against the trunk | fruit `#8cae5e`, `#f2b84a` | Carica_papaya |
| `pl_moringa` | ဒန့်သလွန် | 3.6 × 2.2 | pale thin trunk, lacy clouds of tiny round leaflets, long thin pods hanging | pods `#8a9a5a` | Moringa_oleifera |
| `pl_lemongrass` | စပါးလင် | 0.9 × 0.8 | a fountain of blue-green blades, pale at the base | `#8fb58a` | Cymbopogon_citratus |
| `pl_bamboo` | ဝါး | 4.0 × 2.0 | a young clump: eight to ten yellow-green canes with joints, leaning out, tufts of narrow leaves | cane `#c8b85a` | Bambusa_vulgaris |

Names the research could not confirm in Burmese script are shown as "—"; the creator corrects the names on the kit page.

## Run B: putting them down (design, Fable 5.2, 2026-12-30)
Branch `claude/green`, on top of `claude/play` (T31, `efc1eb6`): one budget, one local URL for the creator. The creator's words: the
widened ward has room left over that only shows itself; fill it, beside the roads above all, with small and medium plants. Day 1 only.

**Rules**
- **G1 One table, one placer.** A new `yangon/green.js` (`buildGreen`, called at the end of `buildPlots`), driven by a table of places
  (in it or in `layout.js`). Parts go down through the same `place()` path as the kit, so they bake into the town's meshes. A private
  dice (`W.seed` saved and restored, as `folk.js` does): nobody and nothing else may move.
- **G2 Where** (new ground first; on old ground only the kyaung, the stupa, the drains and a few wall feet):
  | place | what | how |
  |---|---|---|
  | road and lane sides of the new streets (the green verges) | `pl_ngu` young trees, `pl_oleander`, `pl_peacock`, `pl_hibiscus`, `pl_lantana`, `pl_cogon`; `pl_grass`, `pl_creeping_daisy`, `pl_mimosa`, `pl_tridax` | in clusters at corners, gate posts and fence ends, with gaps; never an even row; the small weeds in groups of three to five |
  | house fronts, steps, wall tops of the new houses and rows | the nine pot plants; one shrub by the gate (`pl_hibiscus`, `pl_ixora`, `pl_jasmine`, `pl_zalat`, `pl_ruellia`, `pl_ti`) | one to three pots a house, not at every house; never on the door's arrival line |
  | bamboo fences, compound walls | the three climbers; `pl_bougainvillea` over a wall corner | only where one side is seen (fence against a yard, wall with the street outside); on a fence seen from both sides one on each side |
  | drains, pumps, T31's puddles' edges, low corners | `pl_taro`, `pl_elephant_ear`, `pl_canna`, `pl_crinum`; `pl_hyacinth` on water only | beside, not in, where the kid stands |
  | kyaung, stupa yard | `pl_frangipani`, `pl_ixora` as a low hedge, a pair of `pl_thabyay` at a gate, `pl_crinum`, one `pl_lotus` in a big glazed jar (the kit has jars; else a `cyl`) | outside the stupa's round (T31 `ROUND` r0–r1) and the pigeons' floor |
  | yards, the vegetable beds, the orchard | `pl_banana` (T27's code-built `banana()` gives way, same places, same solids), `pl_papaya`, `pl_moringa`, `pl_lemongrass`, `pl_chilli` | |
  | the rail lane, the ward's edges, empty lots | `pl_bamboo` clumps, `pl_cogon`, `pl_lantana`, `pl_banana` groves | the leftover lawns: clumps at their edges and corners, the middle stays open |
  Flower colours by the private dice from each plant's listed tints (`{ flower }`, lotus and cock's comb also `flowerb`).
- **G3 Keep clear.** Nothing on a road, lane, path, the football ground, the chinlone court, the playground's earth; nothing within 1.2 m of
  any `PLAY` place, `SPOTS`, `MARKS`, a mission's place, a marble, a station, where `LIFE.FOLK` people stand or walk; on old ground at
  least 1 m from the old buildings' walls (T29 swaps them, with wider eaves and steps).
- **G4 Solids and the camera.** Under .5 m: no `solid()`. From .9 m up: a solid the size of the stem or clump (≤ .3), and it stands where
  no walk passes. Taller than 2 m by a walk: see-through, the way `mango()` does it (`tall()`).
- **G5 How many.** As many as the gate lets through with this left over for T29: `budget.cjs` limits unchanged, and against `efc1eb6`
  core p95 at most +50 k triangles and +10 draws, ward p95 at most +60 k triangles. Expect 400–700 plants. If the gate says fewer,
  thin the weeds first, the roadside clusters last.
- **G6 It is a Yangon ward in April, not a garden show.** Dusty verges with tufts, a hibiscus by a gate, bougainvillea over one wall in
  five, a banana clump behind the house. If a picture looks planted by a park department, take a third out.

**Checks (one browser at a time, `nice -n 15`)**: `docs/map/budget.cjs` at both qualities; `docs/map/same.cjs` against `efc1eb6` (`data`:
only the new solids; `play`: the same step at the same frame, nobody moved); `docs/map/ward.cjs` `life`, `play`, `day`; `docs/map/plots.cjs`
walk; `docs/play/check.cjs` (21 lines); `docs/day1b/check.cjs`; `docs/crew/check.cjs`; `docs/t26/a.cjs` (T31 left its "no page errors" line
open: say whether it passes here, twice if it does not). Pictures `docs/green/*.jpg`, 844 × 390: twelve places, each before (`efc1eb6`) and
after, plus two at dusk. `?v=` up the chain, `sw.js` y63, `art/plants.glb` and `art/play.glb` in `CORE`. Then `### Results (B)` here:
how many of each, the numbers, what differs from this design and why, what was not verified. Nothing is pushed.

### Results (A)"): a table of part · triangles · height; the sheets in `docs/plants/` (three parts a
  sheet, front and back, with the 1 m post); what you changed from the table and why; anything that would not read at 11 m.
  Commit on `claude/plants` (one commit for the file and glb, one for the sheets and Results); trailer
  `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`. Do not push. Do not edit `docs/TASKS.md`.
- One Blender at a time, `nice -n 15`. One short headless load of `kit.html?set=plants` at the end (0 page errors, every part
  found), not while another check runs if you can see one (`pgrep -f "node docs/"`): wait for it.

## The forty
H × S in metres as modelled. Colours: flower first, then the tints. "C:" = Commons category.

### Shrubs and small trees (house fronts, hedges, kyaung, roadside)
| part | Burmese | H × S | the look | colours | C: |
|---|---|---|---|---|---|
| `pl_hibiscus` | ခေါင်ရမ်း | 1.8 × 1.4 | dense round shrub, toothed oval leaves; 7–9 big 5-petal flowers facing out, a long stamen column with a yellow tip | `#d8323a` · pink `#f08aa8` · yellow `#f2c84a` | Hibiscus_rosa-sinensis |
| `pl_bougainvillea` | စက္ကူပန်း | 2.0 × 2.2 | arching thorny canes spilling over (made to lean on a wall or fence: flat at the back), masses of papery bracts in threes over few leaves | `#d6399a` · orange `#f08a3c` · white `#fbf4e6` | Bougainvillea_glabra |
| `pl_ixora` | ပုဏ္ဏရိပ် | 1.1 × 1.0 | tight dome, leathery dark leaves; a dozen ball clusters of tiny stars on top | `#e0392f` · orange `#f08a3c` · yellow `#f2c84a` | Ixora_coccinea |
| `pl_jasmine` | စံပယ် | 0.9 × 0.9 | loose bush, glossy oval leaves; small white flowers in threes at the tips | `#fbf7ee` | Jasminum_sambac |
| `pl_frangipani` | တရုတ်စကား | 3.2 × 2.6 | fat grey branches forking in twos and threes, leaves only at the tips (long, 30 cm), clusters of 5-petal pinwheels; a few fallen flowers on the ground | white `#fbf7ee` with yellow hearts `#f2c84a` · pink `#f08aa8` | Plumeria_rubra |
| `pl_oleander` | နွယ်သာကီ | 2.4 × 1.8 | many upright stems from the ground, narrow strap leaves in threes, flower clusters at the tops | `#f08aa8` · white · red `#d8323a` | Nerium_oleander |
| `pl_peacock` | စိန်ပန်းကလေး (ဒေါင်းဆုပ်) | 2.2 × 1.6 | open airy shrub, ferny twice-feathered leaves, upright spikes of orange-red flowers edged yellow with long red stamens | `#f0602c` + `#f2c84a` | Caesalpinia_pulcherrima |
| `pl_zalat` | ဇလပ် | 1.6 × 1.5 | dome shrub, glossy long leaves, white pinwheels scattered over it | `#fbf7ee` | Tabernaemontana_divaricata |
| `pl_lantana` | စိန်နားကပ် | 0.9 × 1.3 | low tangled shrub, rough leaves, flat little heads mixing yellow, orange and pink | `#f2c84a` + `#f08a3c` + `#f08aa8` | Lantana_camara |
| `pl_thabyay` | သပြေ | 2.4 × 1.1 | clipped column, small glossy leaves, coppery-red new tips all over (the Thingyan leaf) | leaf `#3f7a3a`, tips `#b8653d` | Syzygium_cumini |
| `pl_ngu` | ငုဝါ | 3.8 × 2.6 | a young tree: thin trunk, few leaves in April, long hanging chains of yellow flowers (20–40 cm), a few long dark pods | `#f6d23a` | Cassia_fistula |
| `pl_canna` | ဗုဒ္ဓသရဏ | 1.5 × 0.7 | clump of stems with big paddle leaves, a ragged flower spike on each | `#e0392f` · yellow `#f2c84a` | Canna_indica |
| `pl_crinum` | ကိုယ်ရံကြီး | 1.0 × 1.3 | fountain of 20 long broad strap leaves, one stalk with a head of white spidery flowers | `#fbf7ee` | Crinum_asiaticum |
| `pl_ruellia` | စင်ဒရဲလားပန်း | 0.8 × 0.5 | dark upright stems, narrow strap leaves, violet trumpets near the top | `#7a5ac8` | Ruellia_simplex |

### Pot plants (house fronts, steps, wall tops)
| part | Burmese | H × S | the look | colours | C: |
|---|---|---|---|---|---|
| `pl_periwinkle` | သင်္ဘောမညိုး | 0.5 × 0.4 | mound, glossy oval leaves with a pale midrib, flat 5-petal flowers with a red eye | `#f08aa8` · white | Catharanthus_roseus |
| `pl_marigold` | ထပ်တရာ | 0.6 × 0.35 | upright, feathery leaves, three or four ball flowers | `#f29a2e` · lemon `#f2d84a` | Tagetes_erecta |
| `pl_cockscomb` | ကြက်မောက် | 0.6 × 0.3 | one stem, narrow leaves, a crimson velvet crest on top | `#c8284a` · pink plume `#f08aa8` | Celosia_argentea_var._cristata |
| `pl_portulaca` | ဆယ်နာရီပန်း | 0.18 × 0.4 | a trailing mat of fleshy needle leaves spilling over the rim of a tin, small bright flowers | magenta `#d6399a` + orange + yellow | Portulaca_grandiflora |
| `pl_adenium` | မလေးစကား | 0.7 × 0.5 | swollen grey bottle base, few branches, leaves at the tips, pink-red trumpets with a pale throat | `#e0507a` | Adenium_obesum |
| `pl_croton` | ရွက်လှ | 1.0 × 0.6 | upright, leathery leaves splashed green, yellow, orange and red (no flower) | `#5f9a4a` `#f2c84a` `#f08a3c` `#c8553d` | Codiaeum_variegatum |
| `pl_ti` | ဇော်ဂျီတောင်ဝှေး | 1.3 × 0.6 | a cane with a top tuft of long leaves, maroon-pink | `#a8436a` · green | Cordyline_fruticosa |
| `pl_snake` | နဂါးစက် | 0.7 × 0.3 | stiff upright swords, grey-green with a yellow edge | `#6f8f6a` + `#d8c85a` | Dracaena_trifasciata |
| `pl_chilli` | ငရုတ်ပင် | 0.5 × 0.4 | small bush in an oil tin, green and red pods hanging | pods `#e0392f`, `#5f9a4a` | Capsicum_annuum |

### Climbers (made to hang on a fence or wall: flat at the back, 2 m long)
| part | Burmese | H × S | the look | colours | C: |
|---|---|---|---|---|---|
| `pl_rangoon_creeper` | ထားဝယ်မှိုင်း | 1.6 × 2.0 | woody climber over the top of a fence, hanging bunches of long-tubed stars, white, pink and red in the same bunch | `#fbf7ee` + `#f08aa8` + `#d8323a` | Combretum_indicum |
| `pl_butterfly_pea` | အောင်မဲညို | 1.5 × 2.0 | thin twiner, small oval leaflets, deep blue flowers with a pale heart, spaced along it | `#3a4ac8` | Clitoria_ternatea |
| `pl_ivy_gourd` | ကင်းပုံ | 1.5 × 2.0 | five-angled leaves like small ivy, white bells, a few small red fruits | fruit `#e0392f`, flower `#fbf7ee` | Coccinia_grandis |

### Weeds and grass (verges, wall feet, pavement cracks)
| part | Burmese | H × S | the look | colours | C: |
|---|---|---|---|---|---|
| `pl_creeping_daisy` | ပန်းဗိဇပ် | 0.2 × 1.0 | a glossy mat of three-lobed leaves with yellow daisies standing over it | `#f6d23a` | Sphagneticola_trilobata |
| `pl_mimosa` | ထိကရုံး | 0.2 × 0.7 | low reddish stems, tiny feather leaves, pink pompoms | `#f08ac0` | Mimosa_pudica |
| `pl_tridax` | — (tridax daisy) | 0.3 × 0.4 | sprawling leaves, five or six bare stalks each with a small cream daisy with a yellow middle | `#fbf4d8` + `#f2c84a` | Tridax_procumbens |
| `pl_grass` | မြေဇာမြက် | 0.2 × 0.5 | a tuft of fine blades with a few finger seed-heads; the base ground tuft, the lightest part of all (≤ 30) | `#8cae5e` | Cynodon_dactylon |
| `pl_cogon` | သက်ကယ် | 1.0 × 0.7 | a clump of stiff upright blades, straw-tipped in the hot season, a few silky white plumes | `#8cae5e`, tips `#c8b070`, plume `#f3f1ea` | Imperata_cylindrica |

### Wet places (drains, the creek, tanks and big jars)
| part | Burmese | H × S | the look | colours | C: |
|---|---|---|---|---|---|
| `pl_taro` | ပိန်း | 1.0 × 1.0 | arrow-heart leaves on long stalks, the blades hanging down | `#5f9a4a` | Colocasia_esculenta |
| `pl_elephant_ear` | ဆင်နားရွက်ပိန်း | 1.9 × 1.5 | a thick stem, huge glossy leaves pointing up | `#3f7a3a` | Alocasia_macrorrhizos |
| `pl_hyacinth` | ဗေဒါ | 0.35 × 0.9 | a floating mat: rosettes of round glossy leaves on swollen stalks, two lilac spikes (lies on water, y 0 = the water) | `#a890e0` | Pontederia_crassipes |
| `pl_lotus` | ပဒုမ္မာကြာ | 0.9 × 1.0 | round matt leaves on stalks above the water, one open pink flower, one bud, one cone seed head (y 0 = the water; goes into a tank or a big glazed jar) | `#f08aa8` · white | Nelumbo_nucifera |

### Yards and kitchen gardens
| part | Burmese | H × S | the look | colours | C: |
|---|---|---|---|---|---|
| `pl_banana` | ငှက်ပျော | 3.2 × 2.6 | three trunks of different ages, big torn leaves, one hanging maroon bud with a hand of green fruit | bud `#7a2f4a` | Musa_×_paradisiaca |
| `pl_papaya` | သင်္ဘော | 3.4 × 1.8 | one bare scarred trunk, a top crown of deeply lobed leaves on long stalks, green and yellowing fruit against the trunk | fruit `#8cae5e`, `#f2b84a` | Carica_papaya |
| `pl_moringa` | ဒန့်သလွန် | 3.6 × 2.2 | pale thin trunk, lacy clouds of tiny round leaflets, long thin pods hanging | pods `#8a9a5a` | Moringa_oleifera |
| `pl_lemongrass` | စပါးလင် | 0.9 × 0.8 | a fountain of blue-green blades, pale at the base | `#8fb58a` | Cymbopogon_citratus |
| `pl_bamboo` | ဝါး | 4.0 × 2.0 | a young clump: eight to ten yellow-green canes with joints, leaning out, tufts of narrow leaves | cane `#c8b85a` | Bambusa_vulgaris |

Names the research could not confirm in Burmese script are shown as "—"; the creator corrects the names on the kit page.

## Run B (later, after T27 is on main): putting them down
`yangon/plots.js` (new ground) and a few on old ground: pots and shrubs at house fronts, climbers on the bamboo fences and compound
walls, weeds and grass along verges and wall feet, taro, canna and hyacinth at the drains, frangipani, ixora, thabyay, crinum and a
lotus jar at the kyaung and the stupa, banana, papaya and moringa in the yards (the code-built bananas of T27 Db give way), bamboo by
the creek side. A private dice; nothing under .5 m gets a `solid()`; `budget.cjs` limits unchanged decide how many.

### Plan (builder, run B)
Opus 5.6, 2026-12-30.
- **Shape.** `yangon/green.js`, `buildGreen(W)`, called by `main.js` behind `createPlay()` and just before `W.start()` (G10 wins over "at the end of
  `buildPlots`": the drum, the vegetable cart and `play.js` add solids after `buildSet`, and the checks count by index). A row is `[part, x, z, turn, size, 'w']` in the
  world, or `[house, part, dx, dz, …]` told from a house of `plots.js` (the ten timber houses, the eleven brick lines) in the house's own directions. One table a
  stage: `YARDS`, `FRONTS`, `WALLS`, `VERGES`, `CLUSTERS`, `WET`, `HOLY`, `EDGES`; `WEEDS` are lines along which groups of three to five fall by the private dice;
  `CLUMPS` are what stands over 2 m, one `W.occluder(…, { low: true })` a clump, last.
- **Keeping clear** is code, not care: `why()` looks at each place before it goes down (roads and lanes, courts, `PLAY`, `FOLK`, the marbles, the pets' homes, the rounds and
  rides, the market street's walking lines, 3 m round `DAY1` and `M1`, `M2`, `M6` for what is over .5 m, the stupa's round, 2 m from a road for what is over 1.2 m unless it is marked `w`, the
  solids). A row that fails is not built and is listed in `W.green.skip`; `docs/green/check.cjs` wants that list empty and measures the distances again by itself.
- **Where.** Yards of the ten compounds and May Thu's (`MAYTHU_HOME`); bananas where T27 has them (`plots.js` hands over their places, `BANANAS`); the eave side of about half of the brick
  units; the brick lines' end walls and the bamboo fences for climbers; verges of W-, E-, N- and F-street, the station lane and the rail lane; the drains at (44…60, 13.6) and
  (44…52, 58.4), the outfall, both pumps, the station drums; the kyaung yard (x 15…25.6, z 41…51.8) and the corners of the stupa's floor outside `ROUND` (8.5 m); bamboo
  and tall grass along the west wall, the rail fence, the south edge and the corners of the empty lots north-west, north-east, south-west and east.
- **How many.** About 550: 60 pots, 90 shrubs, 25 climbers, 45 tall ones in 30 clumps, 300 weeds, 25 at the water.

### Results (A)
Opus 5.6, 2026-12-30. Forty parts, 10,193 triangles as drawn (8,495 in the file), `art/plants.glb` 354 KB. All within their caps; two runs give
the same glb, byte for byte. Sheets: `docs/plants/sheet-1.jpg` … `sheet-14.jpg` (they cull back faces, as the game does).

| part | triangles drawn / cap | height | width × depth | brief (H × S) |
|---|---|---|---|---|
| `pl_hibiscus` | 284 / 300 | 1.82 | 1.91 × 1.67 | 1.8 × 1.4 |
| `pl_bougainvillea` | 299 / 300 | 2.08 | 2.46 × 0.68 | 2.0 × 2.2 |
| `pl_ixora` | 289 / 300 | 1.11 | 1.21 × 1.15 | 1.1 × 1.0 |
| `pl_jasmine` | 277 / 300 | 0.91 | 1.19 × 0.98 | 0.9 × 0.9 |
| `pl_frangipani` | 560 / 600 | 3.14 | 2.88 × 2.76 | 3.2 × 2.6 |
| `pl_oleander` | 289 / 300 | 2.30 | 2.11 × 1.74 | 2.4 × 1.8 |
| `pl_peacock` | 287 / 300 | 2.37 | 2.17 × 2.07 | 2.2 × 1.6 |
| `pl_zalat` | 285 / 300 | 1.56 | 1.73 × 1.53 | 1.6 × 1.5 |
| `pl_lantana` | 299 / 300 | 0.89 | 1.52 × 1.08 | 0.9 × 1.3 |
| `pl_thabyay` | 289 / 300 | 2.57 | 1.11 × 1.12 | 2.4 × 1.1 |
| `pl_ngu` | 588 / 600 | 3.76 | 2.52 × 2.26 | 3.8 × 2.6 |
| `pl_canna` | 220 / 300 | 1.62 | 0.96 × 1.02 | 1.5 × 0.7 |
| `pl_crinum` | 260 / 300 | 1.13 | 1.50 × 1.38 | 1.0 × 1.3 |
| `pl_ruellia` | 285 / 300 | 0.89 | 0.72 × 0.69 | 0.8 × 0.5 |
| `pl_periwinkle` | 141 / 150 | 0.52 | 0.43 × 0.45 | 0.5 × 0.4 |
| `pl_marigold` | 144 / 150 | 0.61 | 0.41 × 0.40 | 0.6 × 0.35 |
| `pl_cockscomb` | 118 / 150 | 0.60 | 0.36 × 0.33 | 0.6 × 0.3 |
| `pl_portulaca` | 134 / 150 | 0.19 | 0.53 × 0.44 | 0.18 × 0.4 |
| `pl_adenium` | 148 / 150 | 0.68 | 0.50 × 0.47 | 0.7 × 0.5 |
| `pl_croton` | 135 / 150 | 1.08 | 0.64 × 0.62 | 1.0 × 0.6 |
| `pl_ti` | 107 / 150 | 1.24 | 0.83 × 0.82 | 1.3 × 0.6 |
| `pl_snake` | 100 / 150 | 0.66 | 0.29 × 0.28 | 0.7 × 0.3 |
| `pl_chilli` | 131 / 150 | 0.57 | 0.43 × 0.43 | 0.5 × 0.4 |
| `pl_rangoon_creeper` | 299 / 300 | 1.64 | 2.39 × 0.57 | 1.6 × 2.0 |
| `pl_butterfly_pea` | 267 / 300 | 1.48 | 2.14 × 0.18 | 1.5 × 2.0 |
| `pl_ivy_gourd` | 251 / 300 | 1.56 | 2.03 × 0.18 | 1.5 × 2.0 |
| `pl_creeping_daisy` | 58 / 60 | 0.20 | 1.00 × 0.92 | 0.2 × 1.0 |
| `pl_mimosa` | 60 / 60 | 0.22 | 0.70 × 0.70 | 0.2 × 0.7 |
| `pl_tridax` | 56 / 60 | 0.30 | 0.43 × 0.42 | 0.3 × 0.4 |
| `pl_grass` | 30 / 30 | 0.22 | 0.45 × 0.54 | 0.2 × 0.5 |
| `pl_cogon` | 60 / 60 | 1.00 | 0.66 × 0.73 | 1.0 × 0.7 |
| `pl_taro` | 240 / 300 | 1.02 | 1.00 × 0.89 | 1.0 × 1.0 |
| `pl_elephant_ear` | 216 / 300 | 1.82 | 1.42 × 1.67 | 1.9 × 1.5 |
| `pl_hyacinth` | 266 / 300 | 0.39 | 0.88 × 0.78 | 0.35 × 0.9 |
| `pl_lotus` | 213 / 300 | 0.88 | 1.09 × 1.02 | 0.9 × 1.0 |
| `pl_banana` | 498 / 600 | 2.97 | 2.43 × 2.37 | 3.2 × 2.6 |
| `pl_papaya` | 590 / 600 | 3.44 | 1.86 × 1.84 | 3.4 × 1.8 |
| `pl_moringa` | 562 / 600 | 3.45 | 2.19 × 2.08 | 3.6 × 2.2 |
| `pl_lemongrass` | 264 / 300 | 0.91 | 1.09 × 1.13 | 0.9 × 0.8 |
| `pl_bamboo` | 594 / 600 | 3.75 | 2.27 × 2.14 | 4.0 × 2.0 |

**How they are built.** A few lumps in a middle green with their hidden faces left out, and over them leaves of two triangles that look
outwards and are drawn once. "leaf…" (drawn twice) only where both sides are seen: straps, palms, pot-plant leaves.

**Tints.** Pass them by name: `{ flower: '#…' }`. A single string paints every tint material, the pot with the flowers.
- `flower` on every flowering part; `flowerb` / `flowerc` where one plant has several colours (lantana, portulaca, rangoon creeper) or two
  tones (ngu, cockscomb, lotus). To make a cockscomb pink or a lotus white, pass `flower` and `flowerb`.
- `pot` on pot plants; `leaf`, `leafb` on `pl_ti`; `pod`, `podb` on the chilli, `pod` on the moringa. Hearts and yellow edges are plain.

**Changed from the brief**
- *Greens.* `LEAF_D` is not used: in the game's low sun it went nearly black on the round shrubs. `#4b8a44`, `#569650` and, inside a bush,
  `#417a3a` stand in for it (also on thabyay and elephant ear, which asked for `#3f7a3a`).
- *Sizes.* Leaf tips and flowers make some parts wider than asked: hibiscus, bougainvillea, oleander, peacock, crinum, canna, ruellia, ti,
  lemongrass (see the table). Banana, moringa and bamboo are 5–7 % lower. `place()`'s `s` corrects any of them.
- *Shapes made simpler for the cap.* Hibiscus leaves are not toothed; creeping daisy leaves are plain, not three-lobed; mimosa feathers are
  single slivers; ngu's flowers are loose square petals in chains; marigold leaves are narrow, not feathery; the hibiscus column is all
  yellow; the ngu's pods are plain sticks.
- *Two canes on `pl_ti`*, a tall and a short one: one cane alone looked bare.
- *Containers:* clay pot (periwinkle, cockscomb, adenium's low bowl, snake), oil tin (marigold, chilli, a shallow one for portulaca), paint
  bucket (croton), half a plastic drum (ti).
- *`kit.html?set=plants`* also shows the second and third colours, a bamboo fence behind the climbers, a wall behind the bougainvillea and a
  disc of water under the hyacinth and the lotus. The page's warning now names the set it shows.

**For run B**
- The climbers and the bougainvillea are open behind: from the back only stems show. On a fence seen from both sides, put one on each side.
- `art/plants.glb` is now fetched by the game too (354 KB), though nothing uses it yet. No `?v=` or `sw.js` `VERSION` was bumped, as this
  run's file list leaves them out and T27/T31 are moving them: bump `props.js` in its importers when this is merged.

**At 11 m.** Checked at the kit page's play distance. Weak: `pl_grass` (a faint tuft; it needs numbers), `pl_mimosa` (pink dots, the feathers
do not read), `pl_portulaca` (dots of colour in a tin), `pl_snake` (reads as yellow-green swords; the green middle is lost), `pl_tridax` (from
behind and low, its daisies are seen edge-on). The rest read by silhouette and colour.

**Photos.** Two per plant from its Commons category, all forty fetched, kept outside the repo. The two for ixora (a far hedge, a stem close
up) showed little, so its flower heads follow the brief and general knowledge.

**Checked.** One headless load each of `kit.html?set=plants` (40 parts, 0 missing, 0 page errors) and `kit.html` (the old 35, 0 missing, 0 page
errors), repeated after the last colour change. The only console warning, `THREE.Material: parameter 'map'…`, comes on both. `art/props.glb` and
`art/town.glb` are unchanged. Not checked: the game itself (`yangon.html`), a phone, frame rate with hundreds of them.

### Review (A) — Fable 5.2, 2026-12-30
**Accepted.** Looked at: sheets 1 and 4 (hibiscus, bougainvillea, ixora, thabyay, ngu, canna) and, in the game's own light on
`kit.html?set=plants` (the app's browser pane), hibiscus, bougainvillea, frangipani, oleander, marigold, cock's comb, butterfly pea,
ivy gourd, papaya, moringa: 40 parts, 0 missing. At the game's distance each reads as its plant by silhouette and flower colour
(papaya, frangipani with its fallen flowers and the climbers best). Close up the leaves are plain quads (hibiscus, ngu): fine at
11 m, not to be shown in a close story shot. I did not open the other 30 one by one, nor the photos the builder used.
- Taken as built: the lighter greens (the game's light crushes `LEAF_D`), the wider shrubs, two canes on the ti plant.
- For run B: tints by name (`{ flower }`, lotus and cock's comb also `flowerb`); climbers and bougainvillea only against a fence or
  wall seen from one side; grass, mimosa, tridax, portulaca and the snake plant are weak alone: put them in groups of three to five
  and near where the kid walks. `?v=` and `sw.js` at the merge (`props.js` up its importers, `art/plants.glb` in `CORE`).
- Run B is built on top of T31's branch when that is done, so the two share one budget measurement and one local URL for the creator.

### Results (B)
Opus 5.6, 2026-12-30. 937 plants of all forty parts: 651 weeds and tufts of grass, 286 others (13 of them T27's bananas). `yangon/green.js` (new), `banana()` in
`plots.js`, one line in `main.js`, `sw.js` y63, `?v=` up the chain. Check of its own: `docs/green/check.cjs`. Pictures: `docs/green/`.

**What stands where** (N: north of the main street, between W- and E-street · W: west of W-street · E: east of E-street · B: the band · S: the south town's sides)

| parts | how many | where |
|---|---|---|
| grass · tridax · cogon · creeping daisy · mimosa | 370 · 97 · 90 · 62 · 32 | along the new streets, the mango path, the west loop, the rail fence, the ward's edges; thinly in the lots |
| lantana · hibiscus · ixora · jasmine · zalat | 29 · 15 · 14 · 10 · 7 | corners and wall feet of the streets, the compounds' front yards; ixora: 3 in the kyaung, 4 on the stupa's floor |
| peacock · oleander · ruellia · crinum | 3 · 4 · 6 · 6 | street corners, yards, one crinum in the kyaung and one at the stupa |
| periwinkle · marigold · chilli · croton · cock's comb · ti · snake · adenium · portulaca | 14 · 14 · 8 · 7 · 6 · 5 · 4 · 3 · 2 | under the eaves of the brick lines (about half of the units), by the steps of the timber houses |
| ivy gourd · butterfly pea · rangoon creeper · bougainvillea | 12 · 10 · 7 · 5 | end walls of the brick lines (11 of 22), the bamboo fences (both sides where both are seen), the railway's fence |
| taro · canna · hyacinth · elephant ear · lotus | 12 · 7 · 7 · 3 · 1 | drains, outfall, both pumps, tanks; the lotus in a glazed jar at the stupa |
| banana · bamboo · papaya · moringa · lemongrass | 22 · 10 · 7 · 5 · 9 | bananas: 13 in T27's places, 9 new at the edges; bamboo at the far corners; papaya and moringa in the yards; lemongrass by the beds |
| frangipani · thabyay · ngu | 4 · 4 · 4 | frangipani: 2 at the stupa, 1 kyaung, 1 south-west · thabyay: a pair at the stupa's gate and at the kyaung's · ngu: three street sides and a lot in the south-east |

**Numbers** (before = `efc1eb6`; both qualities gave the same counts)

| check | before | after | |
|---|---|---|---|
| `budget.cjs` core p95 | 943 draws, 1,220,094 triangles | 945, 1,240,383 | +2, +20 k (allowed +10, +50 k) |
| `budget.cjs` ward p95 | 753, 979,230 | 761, 1,017,525 | +8, +38 k (allowed +60 k) |
| … max, core · ward | 1,104 / 1.45 M · 1,078 / 1.43 M | 1,110 / 1.47 M · 1,096 / 1.44 M | all limits hold |
| … zoomed in p95 · story p95 | 1,070 / 1.18 M · 895 / 1.44 M | 1,110 / 1.24 M · 909 / 1.49 M | no limit; no story shot over the ward's max |
| town geometry | 33.4 MB | 40.0 MB | |
| `same.cjs` data | 621 solids | 738 | the only number of 23,650 that differs; the dice too are the same |
| `same.cjs` play | | same step, same frame, nobody moved: 0.0000 | all steps |
| `ward.cjs` life, play, day | | same as before (day: 531.1 game seconds in both) | pass |
| `plots.cjs` walk · `play/check.cjs` · `day1b/check.cjs` | | all pass | |
| `crew/check.cjs` | 2 runs: 1 all pass, 1 with the server's resets only | after the fix below 2 runs: 1 all pass, 1 with one frame through a corner (Phoe Kyaw, 0.7, 49.1, in the market, no plant near) | see below |
| `t26/a.cjs`, whole, twice | | run 1: all but "no page errors" (`ERR_CONNECTION_RESET`). Run 2, from a server with a longer waiting line: **that line passes**, but the careless bot of 1-5 got stuck on normal and was 17 % slower, not 20, on easy | see below |
| … `play:1-5` again | careless: finished 2 of 2 on normal; easy 1 pass, 1 FAIL (17 %) | finished 1 of 2; easy 1 pass, 1 FAIL (2 flowers) | |
| `green/check.cjs` | | every row stands, nothing in the way, 40 of 40 parts | pass |
| empty cache, `yangon.html?new` | | 0 page errors, no failed request, 45 modules, none under two `?v=`, none missing from `CORE` | |
| without `plants.glb` (blocked) | | 0 page errors, no plants, T27's code-built bananas | |

**What a check found.** With the first tables the crew check failed twice: May Thu brushed the kids' drum on the main street for one frame. On a frozen clock the cause was mine:
an ixora's solid at (1.6, 14.5) made the check's route from the school to the lot bend by a metre. That ixora is now `'soft'` (nothing to bump into), and on the frozen clock the route
and all four friends are at the same place in every frame as before, six runs of about 3,300 frames; so
are the check's three other walks (32 runs in all). The one frame left in the table is therefore the real-time run's own, not the plants'.

**`t26/a.cjs`.** The resets are Python's `http.server` (it keeps five connections waiting); with 256 there is no page error. The careless bot of 1-5 stuck at (0.1, 0.6) is known from T27 (`T27-map.md`: 1 of 4, and 1 of 3
on the base, same place). Here 2 of 4 with the plants, 0 of 2 on `efc1eb6`: too few runs to call it equal by counting. Against the plants as a cause: none stands near the lot, the solids there are the
same, and `same.cjs` plays 1-5 (bolt, tiptoe) frame by frame the same.

**Differs from the design**
- *Not through `bake()`* (G8). `bake()`'s 8 m squares cost 41 more draws at core p95: a plant or two in each. Everything still goes down through `place()`, but `green.js` collects what has no
  see-through box and merges it itself: weeds in 40 m squares, the rest in 37 m ones.
- *Culled by distance* (new): a weed square is drawn while one of its plants is within 32 m of the camera (the kid is 11 m away), the others within 45 m, farther when zoomed out. Weeds throw no shadow. Measured
  walking W- and E-street both ways at a run: 52 changes, 12 of them in the picture, the largest changing .1 % of its pixels (specks near the fog).
- *Called from `main.js`* just before `W.start()`, not at the end of `buildPlots` (G10 against G1: solids are added after it).
- *See-through boxes*: 25 new ones, and 8 round T27's bananas. None for bamboo at the ward's corners (no way goes by) and none for peacock, oleander, thabyay and the kyaung's frangipani, which are
  scaled to just under 2 m instead: each box is a draw of its own, two in the shadow.
- *Solids*: none for cogon, lemongrass, lantana, pots and climbers over .9 m (you walk through or they lean on a wall); none in the south town's old part.
- *Bougainvillea and climbers not on the compound walls*: those are .9 m high and the open backs would show. They are on end walls and fences.
- *More plants than the 400–700 expected*: the weeds are nearly free (50 triangles, no shadow).
- *Stages*: seven commits, but I looked at the pictures of all stages together (about fifty views), not after each one. Taken out then: weeds on the swept earth before the brick lines.
- The doc itself: a stretch of "Run B" stands twice near its top, inside Run A's text (it was so before). I left it.

**Order of the runs.** `budget`, `same` play, `ward`, `plots` walk, `play` and `day1b` ran before the one ixora lost its solid (nothing drawn changed), `day1b` and part of `play` also before the squares were looked
at every frame instead of every .15 s. After the last code change: `green/check`, the empty-cache load; after the ixora: `same` data, `crew`, `t26/a`.

**Not verified**: a phone (speed); the Burmese look of each corner, which is the creator's; plants beside every one of day 1's shots by eye (only counted); a house gone
see-through leaves the climber on its end wall solid; offline from the service worker's cache (only that `CORE` names every file).
To try: `http://localhost:8911/yangon.html?new&debug&day=1&step=1-4`.

### Review (B) — Fable 5.2, 2026-12-30
**Accepted on the branch** (`9fc431e`); not on main, the creator has not seen it. Looked at: Results (B), the twelve before/after pairs and the two dusk pictures, the diff outside `docs/`
(`green.js` read in its rules — `why()`, the tables' shape, the squares and their culling — not row by row), one load in the browser pane of
`yangon.html?new&debug&day=1&step=1-4`: `sw.js` y63, 937 plants, `W.green.skip` empty, no page error.

- The look holds G6: weeds and a few shrubs at corners and wall feet, colour in single spots (bougainvillea on end walls, ixora, the frangipani in its whitewashed ring), the swept earth
  before the brick lines left bare. Nothing stands in a way or hides the kids in the pictures.
- Taken as built, against the design: merged in `green.js` and not by `bake()` (41 draws saved), distance culling (largest pop .1 % of the picture), `buildGreen` from `main.js`,
  937 plants instead of 400–700 (the weeds cost 50 triangles each and no shadow), climbers on end walls and fences only.
- Budget: core p95 +2 draws / +20 k triangles, ward p95 +8 / +38 k; all limits hold. T29 run B comes on top of main, so the sum must be measured again when the two meet.
- Open, not the plants' by the evidence (frozen-clock walks identical to the base): `crew`'s one-frame corner in a real-time run; `t26/a`'s careless 1-5 bot stuck 2 of 4 against 0 of 2
  on the base — too few runs either way, to be counted again after the rebase onto main.
- Before a merge: rebase onto main (T31 went in as a squash, `6299c38`), `?v=` and `sw.js` above whatever T29 run B takes, checks once more.
- For the creator: the Burmese names of the plants, whether each corner looks like Yangon, the Mandalay set (left out). Not verified by anybody: a phone, offline from the cache.
