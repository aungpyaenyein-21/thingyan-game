# T28 — Walking on a phone: see the hero, never get wedged, know the way

From the second blind review (Fable, 2026-12-28, y59: 4 / 10, first 3.5). Its three heaviest findings, each checked on its pictures and in the code first. The creator's OK: "ပြင်ပါ" (2026-12-29). (T27 is the bigger map.)

| Finding | Cause | Change |
|---|---|---|
| Stuck 40 s with the amplifier between the vegetable cart and the sign | `pair.js` undid every step on which the partner did not fit beside the hero; the gap there is narrower than two abreast | He drops in behind, on the hero's own trail, and comes back beside him after .4 s of room. Put somewhere else by a cut: beside him at once |
| (the same, alone) a corner stops you dead | the stick straight at a box's side has no sideways part | `world.js roundCorner`: within 1.3 m of the corner you slide round it. Long walls still stop you |
| The hero is behind a roof, a parasol, the bus, a trishaw | only the blocks made with `occluder()` turn see-through | his shape shows through, in the blue of his arrow on the map, wherever something ≥ .7 m nearer the camera covers him. Off in scenes and rooms |
| At the map's edge roofs fill the picture | the camera stands inside the low town outside the island | what of that town is nearer the camera than the hero is left out |
| He is 25–40 px tall on a phone | camera at 11 m, +3 m when running | a phone on its side: 9 m, +1.5 m |
| No goal in the picture, no direction | only a dot on the small map | a gold arrow inside the picture's edge, pointing the way to push the stick. Not in rooms or scenes, nor while any goal is in the picture |

Our bots missed all this because they find their way round the walls by a flood fill. `docs/t28/check.cjs` pushes the stick straight at the goal instead.

## Not done
Told to the creator, not started: the first five minutes' 45 taps, missions that ask little skill, rewards that flash by, the cat's standing spot, phone text of 10–12 px.

## Results (2026-12-29, sw y61, against main y60)
A phone on its side, 844×390, one browser at a time.

- `docs/t28/check.cjs`: the stick straight at the lot from five places while carrying: 3.4–9.3 s, the partner never in a wall, never over 1.06 m away. Before the change the same start west of the cart stuck for good at (−2.9, −.4).
- Alone: the cart from two sides, the sign, the cart to the sign: 2.0–2.4 s. A long wall still stops you.
- The arrow: right in 20 of 20 views (five places, four sides). The hero is 66–75 px tall.
- Found while checking: in the chase (1-10) the corner slide pushed against the guide into the gap by the melon stall, 2 runs of 3 lost it. The chase now keeps its own guide (`W.guided`): 4 runs of 4 fine.
- Older checks that pass: t26 a (cat8, menu) and b (first, build, chase), day1b steps/phone, day1m cat:phone, lights:phone, mood restore/wait, crew, landscape, restart, first.
- The same before and after, not from this change: talkcam phone:b 2 of 27 lines partly covered; day1m cat:run times out and padauk:phone's band check fails on main as well.
- `docs/day1m/play.cjs`: the carry's gap may now go down to .5 m (he passes close when he drops in behind).
- Not checked: a real phone, the .glb hero's shape, a fresh blind player.
