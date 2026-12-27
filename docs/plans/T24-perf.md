# T24 — a lighter game, the same look (issue #77)

Design: Opus 5.6. Blind review: Fable 5.2 (triage in §7). Build: Opus 5.5.

## 1. Measured (M1, Metal, frame cap off, medians, main e385dd0)
The machine was partly busy, so compare rows, not absolute values.

Desktop, 1280×800, pixel ratio 2, `?q=high`:

| 1-4 | frame |
|---|---|
| today | ~31-33 ms (1-7: 32.6) |
| bloom added in the last pass, not blended back into the 4× MSAA target | 22.7 |
| + the look pass writes to a target without MSAA | 18.6 |
| + look and output in one pass, straight to the screen | 17.8 |
| the same with 2× MSAA / none | 15.2 / 10.6 |
| the same with half-size bloom / no bloom | 17.2 / 16.2 |
| the same without shadows | 14.6 |
| pixel ratio 1.5: today → one pass | 18.7 → ~9-10 |

Phone-like, 390×844, pixel ratio 1.5, CPU slowed 4×: 20.2 ms a frame, 16.6 of it inside `composer.render()`. The profile:
- **34 % in `updateMatrixWorld`**: ~7,950 objects. three's `updateMatrix()` always marks the object as changed, so every matrix in the scene is rebuilt and multiplied every frame, also under people who are off screen (`matrixWorldAutoUpdate = false` stops only that one object, not its children).
- **13 % in `getProgram` / `getParameters`**: three draws a transparent double-sided material twice (back, then front) and sets `needsUpdate` each time. ~125 full shader-parameter rebuilds a frame, from 64 such materials (roofs, awnings, the fading town pieces).
- Measured with prototypes: skipping unchanged objects and hidden branches 20.2 → 16.3-17.1 ms; one pass for those materials, in the same page A/B ×4: draw 13.8 → 9.8 ms.

## 2. The final picture in one pass (`world.js`, the `post:` block)
`EffectComposer`, `RenderPass`, `ShaderPass`, `OutputPass` go. Per frame:
1. the scene into one half-float target with depth and `samples: 4` (0 for `?q=off`);
2. if the glow is on: the bright pass, the five blurs and the composite of `UnrealBloomPass`, **without** its last step (the additive blend back into the scene target: that is a second full MSAA load and resolve). Keep the addon class for its targets and materials; run its steps from a small function of ours;
3. one full-screen triangle / quad to the screen: distance blur (as now) → `+ bloom` (one sample) → saturation, lilac lift, vignette, grain (as now) → sRGB (`<colorspace_fragment>`; also `<tonemapping_fragment>`, no tone mapping is set today).

The bloom is no longer blurred by the distance blur; it is a wide soft texture already. When the glow is off (level ≥ 6) its strength uniform is 0. `war.html` uses the same file (`ORBIT` false) and must look the same.

## 3. Adaptive quality
- Auto on a **desktop starts at pixel ratio 1.5** (level 2), like phones do. On an M1 today's game drops to about that by itself; now it is there from the first frame, at about 10 ms. 「အကောင်းဆုံး」 still gives 2.
- Auto never climbs above its starting level. With vsync a frame never shows how much room is left, so the climb back to 2 is a guess that costs heat and a visible resize.
- Step down below 45 fps while only sharpness is given up (levels 0-2 → 3), below 33 fps after that, as now.
- If a step down does not make frames at least 8 % shorter, quality was not the limit (a phone in low-power mode is capped at 30 fps, and today loses blur, glow and shadows for nothing): go back up one level and hold for 60 s.
- Screens faster than 100 Hz: skip an animation frame that comes less than 10 ms after the last drawn one (120 → 60, 144 → 72; 90 Hz is left alone). Use the timestamp `requestAnimationFrame` gives.

## 4. Matrices only for what moved
Installed by `start()` (after `bake()`), in effect only inside the frame's own render traversal; explicit `updateMatrixWorld()` calls elsewhere (talk.js, props.js, gltfchibi.js) behave as in stock three.
- `updateMatrix()` keeps the last position / quaternion / scale / parent and does nothing when they are the same.
- `updateMatrixWorld()` does not walk a branch that is invisible or has `matrixWorldAutoUpdate = false`; it marks it, and forces the whole branch the first time it is walked again.
Look out for: `matrixAutoUpdate = false` objects whose `.matrix` is edited by hand (none found in our files; check the addons), `SkinnedMesh`, `Bone`, cameras and lights (they call `super`), re-parenting (`moveTo` in cast.js), the shadow camera and `sun.target`.

## 5. One draw for see-through double-sided things
`forceSinglePass = true` on every transparent `DoubleSide` material, set where they are made (`bake()`, the fading occluders, `set.js`, glb roofs) or once in one place that also catches materials made later. Compare a half-faded roof, the awnings in the market, the mosquito net / green nets and palm fronds before and after.

## 6. Not now
Shadows every other frame on desktop (−0.6 ms), half-size bloom on desktop (−1.3 ms), 2× MSAA (−2.6 ms, edges), merging the trishaws' 123 meshes each. Take one only if §8 is missed.

## 7. Blind review — triage
(after the review)

## 8. Done means
- `docs/perf/bench.cjs` (new, about a minute): the table's desktop rows at 1-4 and 1-7, and the phone-like row with the CPU slowed 4×; prints before / after when given two ports.
  - desktop `?q=high`: ≤ 18.5 ms at 1-4 (from ~32), auto: ≤ 11 ms. Phone-like: draw ≤ 11 ms (from ~16.6).
- `docs/perf/look.cjs` (new): in one page and one instant, the old chain (built in the page from the addons) and the new pass draw the same scene; grain off. Mean difference ≤ 1 / 255, and the crops are looked at: 1-4 lane, 1-7 market with a faded roof, 1-10 evening with lamps, water in the air, upright phone, `war.html`.
- `docs/perf/matrix.cjs` (new): during a played stretch (people walking on and off screen, a talk cut, a fade to a room and back, the ladder carry) every visible object's `matrixWorld` equals a full recomputation (max error 1e-6) at 20 moments.
- `docs/day1b`, `docs/mood`, `docs/crew`, `docs/talkcam` play6 / play7, `docs/day1m`: no new failures (known: Auntie's balcony line framed high, comes and goes). The 🎨 button's three modes and `?q=` work. 0 console errors or warnings.
- Not measurable here: a real phone. Say so.
