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
