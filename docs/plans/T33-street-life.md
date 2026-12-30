# T33 — the ward moves: pigeons that perch, sparrows at the rice, wind, leaves, dust (design)
Fable 5.2, 2026-12-30. Base: main `1e4742a`. Lands after T29 run B and T32 (the drains): the same files. Day 1 only.

**The creator's words (2026-12-30).** Pigeons do not fly all the time: when somebody comes they go up, sit on a roof or on the electric wires, and gather again. Sparrows: Myanmar has many,
they are very fast, not many at a time — except where there is rice: people throw rice before the house to feed them, and then they come in great numbers. When the wind blows the plants move,
fallen leaves move, the washing moves. On the football ground, which is earth and dust, dust moves round your feet when you run, and when the wind blows now and then. "Design this too and build it."

## 1. What is there today (read in the code)
- `yangon/play.js` §12: two flocks (`PLAY.PIGEONS`: the stupa's floor 8, the halt's forecourt 6), two `InstancedMesh` (body, wings). They peck and walk; a run within 1.7 m or thrown
  water sends them up: 12 s round a circle 2.9 m up, then down to the same floor. They never sit anywhere but the ground.
- No sparrows. `critters.js` has dogs and cats only.
- Nothing moves in the wind: `green.js`'s 937 plants are merged into about 20 squares of one `MeshLambertMaterial({ vertexColors })`; trees, washing and bunting are baked into the town by `bake()`.
- `world.js` §particles: a pool of water drops, rings, and falling padauk petals. `fx.js`: three.quarks effects for water. No dust.
- Web (2026-12-30): in Yangon rice sellers hold up bunches of grain for the sparrows and sell plates of seed for the pigeons on the pavement; bundles of rice ears are hung for birds as merit.
  Throwing rice before one's own house is the creator's own knowledge.

## 2. Wind (the clock everything else listens to)
- **W1 One wind for the ward**: `W.wind = { dir, at(x, z) → 0…1 }`. Mostly calm (a shimmer of .12); a gust every 25–50 s (dice of its own, from the game's clock so a frozen clock repeats it),
  4–6 s long, that crosses the ward as a front at 9 m/s along `dir` — a thing 40 m downwind moves 4 s later. `dir`: from the south-west (assumed for April; the creator may say otherwise).
- **W2 Plants** (`green.js`): its one material gets the sway in the vertex shader: sideways along `dir`, ∝ (height over the ground)² × `at`, a phase from the place. Weeds and shrubs both. No work per frame on the CPU, no new draw.
- **W3 Trees**: crowns only (nothing below 1.6 m moves, a trunk never). They are baked: leaf materials get a `sway` mark that is part of `bake()`'s key, so a wall sharing a colour does not move. Budget for it in §7; if it does not fit, the kit's mango trees and the padauks only.
- **W4 Washing, the Thingyan bunting, paper flags, the pandal's cloth**: hang from their line — the top edge stays, the hem swings; in a gust the cloth lifts to about 35°. T31's washing you can run through keeps doing what it does.
- **W5 Petals**: the padauk drops three times as many in a gust (the pool that exists).
- **W6 Sound**: a soft swell of air with each gust, synthesised in `sound.js`, quiet; leaves rustle when a tree is within 8 m.
- **W7 `?calm`** switches the wind off (`at` = 0): the picture checks run with it, so `same.cjs` compares like with like.

## 3. Fallen leaves
- One `InstancedMesh`, ≤ 60 leaves (two shapes by tint: mango brown, padauk yellow), lying where leaves gather: under the big trees, along kerbs and wall feet, in the lanes' corners (a table of areas in `layout.js`).
- When the front passes, the leaves in it skitter 1–3 m downwind in two or three hops, turning, and lie again; they stop at walls and kerbs (`W.solids`) and are put back to their area when they leave it.
- Running through them kicks the ones within .6 m aside. Only those within 30 m of the camera are moved or drawn.

## 4. Dust
- **Where**: the bare earth — the football ground (`D.BALL` ± 14 × 9), the playground's floor, the worn earth paths (`WORN` in `layout.js`), the orchard and the yard in the south. Never on asphalt, concrete, tiles, the stupa's floor; never where it is wet (puddles, 2.5 m round a water station that has thrown, the pump's apron).
- **Feet**: jogging or running there — the hero, the friends, the football kids — raises a small tan puff at each footfall (2–3 soft discs, .5 s, rising .2 m, drifting with the wind). Walking raises none. A kicked ball: one puff where it starts and where it lands.
- **Gust**: when the front crosses bare earth, a low sheet of dust travels with it over that floor (8–12 puffs), gone in 2 s. Not every gust: two in three.
- One pool, one draw, ≤ 60 puffs; `?q=low`: half, and no gust dust.

## 5. Pigeons that perch
- **B1 Up, sit, come back.** Scared, a flock goes up as now but only one round (about 4 s), then each bird flies to a **perch** of that flock's list and sits: shuffles, looks about, preens. They come down again one or two at a time, 15–40 s later, once nobody runs within 6 m of their floor; the first lands, the rest follow. Water thrown at perched birds (within 3.2 m of where it lands) sends them to another perch.
- **B2 Perches** (`PLAY.PERCHES`, per flock, lines of [x, z] with a few metres of room): roof ridges, the eaves' edge, the wires between poles (`sag()`), the stupa hall's ridge, the halt shelter's roof. The height is read at build time by looking down on the scene at that place, so T29's new roofs need no numbers. On a wire they sit in a row, evenly, facing across it.
- **B3 Always some up there**: three rows of 3–5 pigeons that live on a wire or ridge (main street, market street, N-street) and never come down; water sends them round once and back. This is the picture of a Yangon street.
- **B4 Two more floors**: the market's front on F-street (8) and the tea shop's corner (6): four flocks, at most 28 on the ground, 14 up.
- The find `pigeons` and the stupa's bell round stay as they are.

## 6. Sparrows, and the rice
- **S1 The bird**: စာကလေး, a third of a pigeon's length, brown cap, pale cheek with a dark spot, short tail. Body and wings as the pigeons' (two `InstancedMesh`, vertex colours).
- **S2 How they move**: in threes to fives; they HOP (two-footed, 6–8 hops a second in bursts, then stock-still), never walk; at 3 m from a running child or 1.5 m from a walking one they are gone — straight and low at 9 m/s into the nearest bush, hedge or eave of their list — and back within 6–10 s. Faster and shyer than the pigeons in every number.
- **S3 Where** (`PLAY.SPARROWS`): four places of 3–5 — a timber house's front on N-street, the kyaung's yard, the market's back lane, the tea shop's terrace (crumbs). Few, as the creator says.
- **S4 The rice ears**: a bundle of paddy ears (`paddy_sheaf`, a new small part) hangs under the stupa hall's eave and at one timber house: 4–6 sparrows cling to it and peck, flying off and returning.
- **S5 Throwing rice** (the creator's picture, and a find, `rice`): a tin bowl of rice on a stool before the timber house on N-street (n2) and at the stupa's gate. E there: the hero throws a handful on the ground (the throw motion that exists, no water). In 2–3 s the sparrows of the ward pour in — 24–30 from the roofs and bushes round about — and the nearest pigeons walk in from the side; they eat for about 20 s, then leave in threes. Run into them and all go up at once (the `tick` sound, many). Once every 60 s per bowl.
  New on-screen word: the label of E (builder's proposal "ဆန် ကြဲ"; the creator corrects it).
- An auntie already standing near (a `folk` of the place, if one is) throws rice by herself once in a while, so the crowd of sparrows is seen without pressing anything.
- At night (`W.night() ≥ .3`) no birds, as now.

## 7. Budget, checks
- Draws: wind in the plants 0; trees' marked leaves ≤ +15 at core p95; birds 4 (two exist); leaves 1; dust 1; sheaf baked. Triangles ≤ +8 k at core p95. Limits unchanged (`budget.cjs`), measured on top of T29 and T32.
- CPU: birds stepped only within 48 m (as now); leaves within 30 m; nothing per plant.
- `same.cjs` (with `?calm`): no solid added, nobody moves, dice the same; the birds' and the wind's dice are their own. `ward.cjs`, `plots.cjs`, `play/check.cjs` (its pigeon lines must still pass: say which numbers changed and why), `green/check.cjs`, `day1b`, `crew`, `mood`, `t26/a`.
- A check of its own (`docs/life/check.cjs`): a gust reaches a plant 40 m downwind later than one upwind and both come to rest; a scared flock is on perches within 8 s and on its floor again within 60 s with nobody near; perched birds sit ON something (height over what is under them < .1); sparrows are gone within .5 s of a run at 3 m; after the rice ≥ 24 sparrows within 2 m of it inside 4 s and none after 40 s; dust puffs only on bare earth and only when jogging or running; `?calm` and `?q=low` do what §2 and §4 say; 0 page errors.
- Pictures and four short clips' worth of frame rows (gust through a street, the rice, pigeons on a wire, dust on the football ground), day and dusk.

## 8. Stages (one commit each, the game sound after every one)
1 wind clock + plants · 2 washing, bunting, flags, petals · 3 trees · 4 leaves · 5 dust · 6 pigeons perch + the rows on wires · 7 sparrows · 8 the rice · 9 sound, `?calm`, `?q=low`, the check.

## 9. For the creator
The E label for the rice; where the wind comes from; how often a gust (now every 25–50 s); whether the bowl of rice stands at the right two places.

## 10. Not in this task
Crows, mynas, kites in the sky; rain; birds that react to the drains; days 2–4; anything spoken.

## 11. Blind review (a fresh Fable 5.2, 2026-12-30) and what was taken
It did not see this document: it got the creator's words, the decisions of §2–§6 and the code. The designer checked each claim it leans on in the code (`budget.cjs:19`, `world.js:150, 163–168, 680, 711, 830, 868`,
`same.cjs:28`, `play/check.cjs:39`, `green.js:101–103, 141–143`, `set.js:679`, `chibi.js:991`, `world.js:636`, `plots.js:91, 114, 118`, `play.js:68`). **Where §2–§8 differ from the rules below, the rules below win.**

| finding | taken as |
|---|---|
| flocks as built today (two instanced meshes each, shadows on, never culled) would cost about 60 draws and 18 k triangles for the planned birds; the budget counts the shadow pass | **L1** |
| a `sway` mark on leaf materials cannot go through `M()`/`nearM()` (three warns on unknown properties and two checks fail on warnings; the caches are keyed by colour, so pot plants and stacked fronds would move); `furniture()` overwrites `onBeforeCompile`; clones and the prewarm lose hooks; branches and fruit are other colours and would stand still | **L2** |
| "height²" from world y is wrong for wall plants, the lotus on its jar and the hyacinth; bananas and the clumps are not in `green.js`'s material at all | **L3** |
| the town's dice roll at run time (every drop that lands, every petal that respawns) and `same.cjs` compares them; a one-shot on an existing person shifts folk's dice; a new solid shifts every later index | **L4** |
| every number pair under `PLAY` is swept by `green.js` into "in use": a listed bush is removed, a perch `[x, y, z]` is read as a place | **L5** |
| `docs/play/check.cjs`'s pigeon line wants the flock on its floor 14 s after the scare; `flocks[0]` and `f.up` are relied on by the stupa's bell round; distances are flat, so a runner under a wire would scare the row | **L6** |
| the shadow pass uses three's own depth material: a crown would slide under its frozen shadow; `normalize(vec2(0))` is NaN in calm | **L7** |
| the one padauk in flower (1-6) has its flowers, petals, ladder and solid fixed to a still crown | **L8** |
| looking down on the scene for perch heights walks every triangle after the bake (seconds), hits invisible meshes, reads stand-ins before a glb arrives; wires are not recorded; roofs fade | **L9** |
| `emit('dust')` fires only in `run` and nobody listens; the default gait is `jog`; editing `chibi.js` bumps nearly every module; the football earth is not in `RECTS`; a basic material glows at dusk; `Q` is not on `W` | **L10** |
| where cloth is: about 20 baked lines, three T31 lines that already wobble on the clock, balcony washing inside each building's family, bunting merged with poles, the mandat's 16 flags waving on the CPU | **L11** |
| leaves pile at walls after ten minutes; `W.collide` stops 30 cm short; they fight the football lines | **L12** |
| `?calm` reaches no check: URLs are built in `frozen.cjs:27`; under `blind()` nothing renders | **L13** |
| unknown sound names are dropped silently; no audio context before the first tap; a missing file in `sw.js` CORE fails the whole install | **L14** |
| no motion fits throwing rice (the others throw water and scare the birds); a find must be in `FINDS` | **L15** |
| flocks pop out at night | **L16** |
| a real street: rice at the rice shops that already stand (`rice_bins` at (17.8, 35.65) and (48, 3)); crows (heard, never seen); the hti's bells in a gust; a dust devil on the football ground; birds on a wire face the wind; sparrows to one tree at dusk; a soaked kid raises no dust; little wind in the morning, more in the afternoon | **L17** |
| balcony washing should sway too | **not taken**: it is inside every building's own see-through family; it stays still |

- **L1 Birds are three draws.** One body and one wing mesh for ALL pigeons (crows are the same mesh, darker and 1.3× by instance colour and scale), one sparrow mesh of ≤ 25 triangles that casts no shadow. `count` = the birds within 35 m; pigeons cast a shadow only within 19 m of where the camera looks; `frustumCulled = false`; instance colours made before the first frame; no `new` per bird per frame. The birds end at or under today's 8 draws.
- **L2 Sway is a weight per vertex, not a material.** A mesh says how it moves (`userData.sway = { up | down, y0 }`); `bake()` hands that to `weld()`, which writes the weight (0 for trunks and posts, a curve of height for everything of a tree above its trunk — branches and fruit go with the crown —, distance below the cord for cloth). ONE composed hook (lens fade + sway, cache key from both flags) for the vertex-colour families; clones, the prewarm and `hero()` re-apply the composed hook; alpha stays 1. No new draw. This is stage 3 and may be cut whole if `same.cjs`, the prewarm or the budget say no: then trees and baked cloth stand still and Results says so.
- **L3 `green.js`** writes its own weight from each plant's base (`into().mesh` has it): wall rows move along the wall only, half as much; the lotus and the hyacinth from their own level. Bananas and the clumps follow L2 or stand still with it.
- **L4 Nobody's dice, nobody's body.** Own dice everywhere, never `W.rnd()`; dust and gust petals in pools of their own, never `W.spawn`; no one-shot, emote or turn on any existing person because of wind or birds; no new solid, no new see-through box, no new person; `Math.random` only in new files. Birds also give way to walkers and bikes within .8 m (a hop or a short flight; no find, the people do nothing).
- **L5 New tables outside `PLAY`**: `BIRDS` (flocks 3 and 4, rows, sparrows, perches with their heights, roost), `WIND`, `LEAVES`, `DUSTY` (floors with their colour) as exports of their own in `layout.js`. `PLAY.PIGEONS` keeps its two entries, the stupa's first.
- **L6 The pigeon states**: floor → up (one round; the bell round still circles a point) → perched → floor. `f.up > 0` keeps meaning "not on the floor". Distances to perched birds are in 3-D: a runner below does not scare them, water thrown within 3.2 m does. `land()` tests solids. `docs/play/check.cjs`'s line is rewritten to: scared within 1 s, a bird above 2.5 m at 3.8 s, all on perches within 8 s, all on the floor within 60 s with the hero 6 m off — say so in Results.
- **L7** Swaying meshes that cast get a `customDepthMaterial` with the same hook. Calm is exactly zero and the shader never normalises a zero vector.
- **L8** The padauk in flower at (20.6, 35.3) and everything on it stand still.
- **L9 Perch heights are numbers in `BIRDS`**, checked by a ray in the check script only. `sag()` records its curves (`W.cables`) and wire-sitters take y from the curve. Birds use the lens-fade material; when the roof they sit on starts to go see-through they fly to another perch.
- **L10 Dust**: footfalls are read in the task's own tick from the sign change of `cos(anim.phi)` for the hero, the friends and the kick-about kids while jogging or running (`chibi.js` is not edited); a kid whose `wet` is over .3 raises none; floors and their colours come from `DUSTY`; a Lambert material, drawn after faded walls and puddles; `W.quality()` is added for `?q=low`. Once every 3–5 minutes of game time the gust on the football ground is a small dust devil (လေပွေ) that crosses it, lifting leaves.
- **L11 Cloth**: T31's three lines keep their wobble and take its size from the wind (the check's .25 rad on a run-through stays); the mandat's flags and cloth are scaled by the wind on the CPU; baked washing lines and the bunting move by L2's weights or stand still with it; nothing baked becomes a kept mesh (`ward.cjs` counts corners).
- **L12 Leaves** go home when out of sight, test walls themselves, and lie at `W.ground` with a polygon offset.
- **L13** `frozen.cjs` adds `calm` to every check's URL unless a check asks for `wind`; everything that moves is stepped in `W.tick`.
- **L14 Sound**: every new name is registered in `sound.js`; the wind's bed is made in `start()` and is silent inside rooms; chirps at most 3 a second; the sparrow samples that exist are used; a new file goes into `sw.js` CORE.
- **L15 The rice** is thrown at the rice shop on F-street (17.8, 35.65) — its bins are there — and from a bowl before the timber house n2 (the creator's picture of the home). A one-shot of its own with an empty hand; `rice` goes into `FINDS` (the end card's total goes up by one; with T32's `drain`, by two). At the east end's rice shop (48, 3) a dozen sparrows come down by themselves every minute or two: nobody is animated for it.
- **L16** At dusk the pigeons fly up to their ridges and stay; the sparrows gather, loud, in one tree (the mango nearest the kyaung) and fall silent at night.
- **L17 Also in**: two crows on a ridge that hop down to steal rice; the hti's bells in a gust that reaches the stupa (a sound that exists, higher); birds on a wire turn to face the wind; gusts rare in the morning scenes and more frequent in the afternoon, always from the south-west ± 20°.

### Results (build)
Opus 5.6, 2026-12-31, on T32 `b2e05b2`, `sw.js` y66. All nine stages, one commit each. Stage 3 (trees and baked cloth) stands: it cost no draw, so nothing was cut.

**What stands**
- `wind.js` (`W.wind`): one front, 9 m/s from the south-west ±20°, 4–6 s long, every 25–50 s (× 1.7 in the morning, × .75 at five). `at(x, z)` on the CPU and the shader read the same four numbers. `?calm`: exactly 0, and then no baked mesh carries weights at all.
- Sway is four 16-bit numbers per corner, written by `weld()`; `W.dress()` is the one composed hook (lens fade + sway). Plants, bananas, mangoes, plain padauks, palms, baked washing, bunting. On the CPU: T31's three lines, the mandat's flags and back cloth.
- `yangon/breeze.js`: up to 60 leaves in 39 areas (`LEAVES`), gust petals from the padauk in flower, dust (`DUSTY`), the dust devil, the hti's bells.
- `yangon/birds.js`: four flocks (28), three rows (14), two crows, sparrows at four places and on two paddy sheaves, 14 in one tree at dusk, 28 at a handful of rice, 12 by themselves at the east end's rice shop.
- `docs/life/check.cjs`, `docs/life/pics.cjs`; `docs/map/frozen.cjs` puts `calm` into every check's URL unless the query says `wind`.

**Budget** (`budget.cjs`, high, both builds on this Mac on the same day)

| | base (T32) | branch | allowed |
|---|---|---|---|
| core p95 draws | 960 | 963 | limit 1,233 |
| core p95 triangles | 1,268,350 | 1,269,630 (+1,280) | +8,000 (limit 1.36 M) |
| core max draws · triangles | 1,087 · 1.485 M | 1,091 · 1.486 M | 2,042 · 2.71 M |
| ward p95 draws | 750 | 757 | limit 1,233 |
| ward p95 triangles | 1,030,791 | 1,028,029 (−2,762) | limit 1.36 M |
| ward max draws · triangles | 1,131 · 1.453 M | 1,111 · 1.429 M | 2,042 · 2.71 M |
| the birds, shadow pass included, rice on the ground | 8 | 5 | 8 |

With the wind on (`wind`) core p95 is 963 / 1,269,638. T32's own Results have core p95 947 / 1,262,290 for the base; run again next to this branch it gives 960 / 1,268,350, so compare with that. Not run: `zoom`, `story`, `q=low`, and no frame time was measured.

**Checks**

| check | result |
|---|---|
| `life/check.cjs` (new) | ALL PASS, 0 page errors in three pages (`wind`, `calm`, `q=low`) |
| `same.cjs` data, dice, play | pass: 23,634 numbers, the town's dice and every scene played frame for frame the same (largest gap 0.0000) |
| `same.cjs` look | **FAILS by design**: birds, leaves and the rice bowl are in the pictures. Run again with the birds, leaves and dust hidden on both builds: 35 of 36 pictures within the limits (worst mean .0021); the last, `bench se`, differs in 62 values, and that is the paddy sheaf. So the sway shaders at rest change no pixel. The minimap is the same byte for byte |
| `ward.cjs` | ALL PASS against T32 (738 solids, 0 new; all 296,438 old corners found) |
| `plots.cjs`, `drains/check.cjs`, `day1b/check.cjs`, `mood/check.cjs`, `crew/check.cjs` | ALL PASS |
| `green/check.cjs` | failed once, mine: the rice spot stood .43 m from a mimosa (1.2 m wanted). The spot moved to (17, 36.75): ALL PASS |
| `play/check.cjs` | ALL PASS, with the pigeon line rewritten (below); its bot finds 23 of 25 (it does not try `rice` or `drain`) |
| `t26/a.cjs` | 1 FAIL, on the known list: 1-5 easy, careless 54.5 s against 46.7 s (17 %, 20 wanted). The careless bot of 1-5 normal did not stick |

After the full round only the rice spot at the rice shop moved by .8 m; `green`, `life` and the bird, round, small and finds parts of `play` were run again after that, the rest was not.

**`play/check.cjs`, the pigeon line (L6).** Was: up within 1 s, over 2.5 m at 3.8 s, on the floor about 14 s after the scare. Now: up within 1 s, over 2.5 m at 3.8 s, all on a perch (over 2.4 m) within 8 s, all on the floor within 52 s more with the hero 6 m off. The reason is the design: they sit before they come back.

**Different from the design**
- They stay up 14–26 s, not 15–40 s: the 60 s limit of §7 has to hold for the last bird, which leaves some 10 s after the first.
- The dusk tree is the plain padauk beside the kyaung (21.9, 52.7), not a mango: the nearest mango is 25 m away. They gather from `W.dusk()` .75 (17:30), so not in the five o'clock scenes that start at .6.
- Two of the perches are the bunting strings over the market street and one is the market's cable: F-street has no roof that stays opaque with the camera behind it.
- Sparrows are drawn 1.15–1.35 × and are nearer half a pigeon's length than a third: at a third they were specks from the game's camera. One mesh with the wings beating in the shader (L1), not body + wings (S1).
- They come out of tree crowns and off ridges within 21 m and go back there; nobody sees them appear.
- The rice at n2 is thrown on the street before the gate, and the sparrows' own place there is 2.7 m beside it.
- No auntie throws rice (L15 already replaced her by the rice shop at the east end).
- The crows change over between the two rice places only when neither seat is in the picture. If you are put down beside one by a `?step=` jump they may be at the other.
- A leaf that running feet have kicked rests 1 s before it can be kicked again; without that it was kicked back to where it lay.
- `W.low` instead of `W.quality()` (that name already existed and means the level the frame rate has chosen).
- Leaves: one shape in two tints. The dust devil's timer runs all the time; it needs a gust and you within 14 m of the ground.

**Cut:** nothing. Balcony washing, the banyan's crown and the padauk in flower stand still, as designed.

**Nobody has verified:** a phone (speed, heat, `?q=low` by eye); any of the sounds by ear (gust, rustle, chirps, crow, hti); motion by eye at full speed: I saw stills and frame rows only.

**Wording for the creator:** one new word on screen, the button at the rice: `ဆန် ကြဲ`. No spoken line, no toast. The end card's 🎏 total goes from 24 to 25 (find `rice`).

### Review (build)
Fable 5.2, 2026-12-31, head `695e1c3`. **Accepted as built.** Not pushed; it stays on `claude/street-life` (stacked on `claude/drains`) until the creator says it goes to main.

**What I looked at:** the Results, all 10 before/after pairs and the 4 frame rows, the new modules (`wind.js`, `yangon/breeze.js`, `yangon/birds.js`) and the diffs of `play.js`, `layout.js`, `frozen.cjs`, `play/check.cjs`; the `?v=` chain by script against `b2e05b2` (48 changed modules, 109 references, 0 not bumped; `boot.js` v73, sw y66; `fx.js` v1 in `fx/make.html` is old and not this branch's); the server (8942, bound to 127.0.0.1).

**What I ran myself (one browser, Metal, niced):**
- `docs/life/check.cjs` on 8942: ALL PASS, exit 0, 17 ok lines (a gust reaches 40 m downwind 4.5 s later; 117 swaying meshes, all with the hook and their shadow; pigeons up, sat, down in 21–33 s; sparrows gone in .25 s, back in 7–9 s; rice: 24 sparrows in 2.4–2.7 s, 3–4 pigeons, 1 crow, none after 40 s; dusk and night; the birds 5 draws; `calm` 0; `q=low` half; 0 page errors on three pages).
- A look of my own at the game's own pace, wind on, 844×390 ×2, q=high (`rv33/look.cjs` in the scratchpad): 60.0 fps over 10 s on the football ground through a gust (worst frame 19 ms, 60 leaves out, 44 puffs), 60.1 fps at the rice shop; pigeons on F-street floor → perch at 2.9 m → floor again within 60 s; 0 errors. The button `ဆန် ကြဲ` shows at the rice shop. (My script's key press did not throw the rice on a touch page; the check above covers the throw.)

**The differences from the design: all taken.** Up 14–26 s; the roost in the padauk by the kyaung from 17:30; bunting strings and the market cable as perches; sparrows at about half a pigeon; crows change over out of sight; `W.low`; one leaf shape.

**Not settled, for later**
- The base's core p95 was 947 draws / 1,262,290 in T32's Results and 960 / 1,268,350 when this builder ran it again. Same code, so the route's numbers move by about 1 % from run to run. Both are far under the limits; the +1,280 of this branch is inside that noise.
- After the rice spot moved .8 m only `green`, `life` and four parts of `play` were run again. I ran `life` again; the rest of the round stands on the build before that move (a table entry in `layout.js`, nothing else).
- `budget.cjs` `zoom`, `story`, `q=low` were not run; no check under `docs/map/` runs with the wind on any more (`frozen.cjs` adds `calm`), only `docs/life/check.cjs` does.

**For the creator's eye:** the gust is clear on washing and quiet on trees in stills (amplitudes: `LIMP` in `green.js`, `up:` in `plots.js` / `world.js`); the pigeon row on the main-street wire is hard to see against the balconies; the gust's dust sheet is faint; the friends stand in the middle of the feeding sparrows. Wording: the button `ဆန် ကြဲ`; the end card counts 25.

**Nobody has verified:** a phone; any sound by ear (gust, rustle, chirps, crow, hti's bells); motion by eye over minutes; night by eye.
