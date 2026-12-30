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
- **Results** (in this file, "### Results (A)"): a table of part · triangles · height; the sheets in `docs/plants/` (three parts a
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
