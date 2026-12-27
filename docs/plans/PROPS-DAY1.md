# Day-1 props: 32 things of the props list, modelled in Blender or fixed in code, in the game

The creator asked for the 16 high and 11 medium items of the props list (`docs/PROPS.md`) to be built and put into the game. Then 5 of the 10 low ones: 15, 27, 28, 29, 30. The other five (32, 34, 35, 36, 37) are not in here.

## How it works
- `art/props_day1.py` builds everything headless (`blender -b -P art/props_day1.py`; `-- --preview DIR` renders one picture per prop) → `art/props.glb` (58 props, one named root each, ~54k triangles in all, 1.2 MB) and `art/src/props_day1.blend`.
- `props.js` loads that one file once, before the town is built, and hands out: `place()` (still things: go through `W.mesh`, so `bake()` merges them into the town), `hang()` / `model()` (things that move: one mesh), `parts()` (raw geometry, for `chibi.js` and the trees). If the file is missing, `has()` is false and every old code-built thing stays.
- `W.swap(build, alt)` (`world.js`) runs the old code first (its `W.rnd()` draws keep the rest of the town as it was) and drops those meshes only if the Blender version went in.

## What changed, by number in PROPS.md
| # | Where |
|---|---|
| 1 water stand, 2 porch roof, 13 amplifier, 14 lights stall, 18 dried fish in the market, 19 mohinga, 20 tea tables, 25 car, 26 grocery front, 33 pots | `yangon/set.js` |
| 3 vegetables, 4 fruit, 5 trays / baskets / basins / scales | `yangon/set.js` (`ware()`: pitches, shed counters, loading yard) |
| 6 push cart | `yangon/main.js` |
| 7 padauk: hair, sprig in the hand, shrine, mandat, tree clusters | `chibi.js`, `cast.js`, `rooms.js`, `mandat.js`, `world.js` |
| 8 hats: women the straw market hat, men the kamauk, kids keep the bucket hat | `chibi.js`, `world.js` `bean()` |
| 9 buckets, 10 the rope bucket | `chibi.js`, `carry.js`, `main.js`, `m1.js` |
| 11 one silver bowl on the bench, in the hand and on the mandat (1.2k triangles; `art/bowl.glb` had 19.9k and is no longer loaded) | `chibi.js`, `carry.js` |
| 12 mandat: bamboo, lashings, slats, striped roof, fronds | `yangon/mandat.js` |
| 16 padauk trees | `world.js` |
| 17 ladder: now rests on the wall | `yangon/set.js` |
| 21 offering trays, 22 baskets | `yangon/life.js`, `cast.js`, `m1.js` |
| 23 Pathein umbrella over her head, not at her neck | `cast.js` |
| 24 shrine, mat, pillows, blanket | `yangon/rooms.js` |
| 31 water in the fish tank and wash basins was inside the solid | `yangon/set.js` |
| 27 sugarcane press (wheel, rollers, canes, glasses; its umbrella is a prop of its own because it fades by the lens), 29 betel counter | `yangon/set.js` |
| 15 mandat flags: a string to hang from, they stir, blue instead of turquoise | `yangon/mandat.js` |
| 28 ice-lolly cart: cream and brick instead of turquoise (code only) | `yangon/life.js` |
| 30 market umbrellas: three colours and cream (code only) | `yangon/set.js` |

**Bug fixed on the way (21, 22):** `bake()` took trays and baskets hung on people and merged them into the town, so they stood still in one place while the person walked off empty-handed. People are now `keep()`.

## For whoever merges second
- Every changed module's `?v=` is one above main and `sw.js` is `y52`. A branch merged after this one takes numbers above both.
- 1-6 / 1-7 build their own ladder rungs, blossoms and cables. `hang(parent, 'ladder' | 'padauk_sprig' | 'coil')` can replace them. `L.LADDER_WALL` moved: x +.33, lean .25 → .15.

## Results
Checked on a Mac (Metal), high quality, 960×640, before = main `d2ea2c0`:

| spot | draw calls before → after | thousand triangles before → after |
|---|---|---|
| home | 1184 → 1173 | 588 → 611 |
| lot | 1615 → 1600 | 790 → 850 |
| market | 1753 → 1765 | 1115 → 1341 |
| tea shop | 2256 → 2278 | 2002 → 2159 |
| street | 1559 → 1576 | 1109 → 1265 |
| grocer | 966 → 989 | 606 → 735 |

- Pictures of every changed thing in the game were looked at one by one (stand, porch, market, shed, mohinga, tea shop, grocery, tank, ladder, rope bucket, mandat by day and night, home, people carrying things).
- `docs/day1b` `branch,steps,phone`: all pass. `docs/mood`: all pass.
- `docs/day1b` `flow` and `girl`: story, order and speakers pass; the camera counts (blocked rays at 1-6 / 1-8, one head outside the middle 80 %) go over their limit in one part or the other, and do so on main too (main: 3 and 2 blocked, 0 and 1 outside; here: 2 and 5 blocked, 1 and 0 outside).
- `docs/day1m`: everything passes when a part has the machine to itself. With four checks at once the cat parts time out: she trots per frame, so a slow frame rate makes her late. The same parts were run alone here and pass (`cat`, `cat:phone`, `cat:small`, `cat:run`, `wrong`).
- Without `art/props.glb` (404): the game starts with the old code-built things, 0 errors. `war.html`, `character-lab.html`, `cast.html`, `carry-lab.html` and `?q=low`: 0 errors.
- `docs/talkcam` `desk`: 98 of 102 lines clean, main 97 of 102 (the bad ones are in 1-4…1-6 on both). `phone` 1-4 to the end of the day: 58 of 58 clean. Its `phone:a` (1-1…1-3) and the played 1-5 were not finished: they ran while the machine was overloaded.
- Not checked: a real phone, and `?glb=` (the private hero model) with the new bucket.

![every changed thing in the game, by its number](PROPS-DAY1.jpg)

