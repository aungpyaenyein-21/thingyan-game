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
1. the scene into one half-float target with depth, `resolveDepthBuffer: false` and `samples: 4` (0 for `?q=off`);
2. if the glow is on: the bright pass, the five blurs and the composite of `UnrealBloomPass`, **without** its last step (the additive blend back into the scene target: that is a second full MSAA load and resolve). Keep the addon class for its targets and materials; run its steps from a small function of ours;
3. one full-screen triangle / quad to the screen: distance blur (as now) → `+ bloom` (one sample) → saturation, lilac lift, vignette, grain (as now) → clamp → sRGB (`<colorspace_fragment>`; also `<tonemapping_fragment>`, no tone mapping is set today).

The bloom is no longer blurred by the distance blur; it is a wide soft texture already. When the glow is off (level ≥ 6) its strength uniform is 0. `war.html` uses the same file (`ORBIT` false) and must look the same.

## 3. Adaptive quality
- Auto on a **desktop starts at pixel ratio 1.5** (level 2), like phones do. On an M1 today's game drops to about that by itself; now it is there from the first frame, at about 10 ms. 「အကောင်းဆုံး」 still gives 2.
- Auto never climbs above its starting level. With vsync a frame never shows how much room is left, so the climb back to 2 is a guess that costs heat and a visible resize.
- Step down below 45 fps while only sharpness is given up (levels 0-2 → 3), below 33 fps after that, as now.
- If a step down does not make frames at least 8 % shorter, quality was not the limit (a phone in low-power mode is capped at 30 fps, and today loses blur, glow and shadows for nothing): go back up one level and hold for 60 s.
- Screens faster than 100 Hz: skip an animation frame that comes less than 10 ms after the last drawn one (120 → 60, 144 → 72; 90 Hz is left alone). Use the timestamp `requestAnimationFrame` gives.

## 4. People off screen: no matrix work
`c.ch.body.matrixWorldAutoUpdate = false` (world.js, the `on` test) was meant to save this, but three still walks and recomposes every part below it: ~5,500 of the scene's ~7,950 objects. Give each `ch.body` its own `updateMatrixWorld(force)` that returns at once while `this.matrixWorldAutoUpdate` is false and calls the prototype's otherwise. `talk.js` (lines 30, 128, 136, 138) turns that same flag on before it measures, so it keeps working. When somebody comes back on, the body must be brought up to date in the same frame (it is: three marks every object changed). Bodies made or swapped later (glb hero, cast changes) need it too: put it where the body is made or adopted. Measured: about −1.5 to −2 ms at 4× CPU slowdown.

(The first draft replaced three's `updateMatrix` with one that skips unchanged objects. Dropped: nearly all the gain came from this part, and this is a few lines with far less that can go stale.)

## 5. Buildings are opaque until they really fade
Occluder materials (and `L.roofFade` in main.js) are `transparent: true` for good. Double-sided ones are then drawn twice and rebuilt twice a frame. Set `transparent` only while the opacity is under 1, back to opaque at 1.
- `transparent` is part of the shader's parameters in 0.170 (an opaque material gets `#define OPAQUE`, alpha forced to 1): set `material.needsUpdate = true` **when it changes**, only then.
- The first fade must not hitch. Measure the worst frame of the first fade; over 30 ms → prepare the see-through variants while the title is up.
- Things that are see-through all the time (nets, glass, grilles, signs with alpha) stay as they are. No `forceSinglePass`: wrong back faces while faded.
- `userData.base` and `talk.js`'s reading of these materials do not change.
Measured (4× CPU slowdown): home 16.8 → 13.0 ms, by the tea shop (10, 33) 33.3 → 24.7 ms.

## 6. Second step, its own commits: models drawn in fewer pieces
By the tea shop there are ~1,250-1,400 draw calls (home ~650). A trishaw is 123 meshes over 11 materials, and 7-8 stand about (862 meshes); `home.glb` 76, `teashop.glb` 42, `stalls.glb` 29.
- At load, once per model: merge into one mesh per material (and per castShadow / receiveShadow), in the model's own space. Named moving nodes (`wheel_*`, `crankset`, anything the code looks up by name) stay nodes, each merged inside itself. Clone the merged result.
- `hero()` keeps one material per source material, or the fade and the glowing windows at dusk break. Mirrored parts (negative scale) need their winding flipped. Attributes must match before merging (uv / colour).
- Not `sun.castShadow` as a switch anywhere: it recompiles every lit material.
Expected: tea ~250 calls fewer from the trishaws alone (hiding them: −2 to −6 ms at 4× slowdown, the upper limit).

Small, on the way: the 70 `new Euler` and the `new Vector3` a frame in world.js's `frame()` become scratch objects.

## 7. Blind review (Fable 5.2) — triage
Every number below was measured again here before it was taken.
| Finding | Verdict |
|---|---|
| 1 post chain through 4× MSAA buffers | already here (§2); taken: `resolveDepthBuffer: false`, clamp before sRGB |
| 2 models drawn mesh by mesh | **gap** → §6 (the draft had put it off; the reviewer found a spot, the tea shop, twice as heavy as the ones measured) |
| 3 buildings transparent for ever | **gap in the cure**: replaces `forceSinglePass` → §5 |
| 4 street pets: no real shadow, merge | not taken: −0.5 ms or nothing here, and the dogs' shadows are part of the look |
| 5 people off screen still composed | taken, simpler than the draft's way → §4 |
| 6 far people: no outline, half-rate animation | not now: changes the look; again if §8 is missed |
| 7 quality controller | already here (§3); taken: `ups` no longer matters (auto does not climb above its start) but climbing back **to** the start may be tried again every 2 minutes. Level 7 (no shadows) stays as the last resort for very weak phones |
| 8 shadow pass | follows from §6 |
| 9 garbage | the two lines above; the rest is too small to touch |
| 10 bubbles read layout | not now: unmeasurable here |

## 8. Done means
- `docs/perf/bench.cjs` (new, about a minute; other work may share the GPU, so before / after interleaved, two servers): the table's desktop rows at 1-4, 1-7 and by the tea shop, and the phone-like row with the CPU slowed 4×; prints before / after when given two ports.
  - desktop `?q=high`: ≤ 18.5 ms at 1-4 (from ~32), auto: ≤ 11 ms. Phone-like (4× slowdown): `render` ≤ 11.5 ms at home (from ~16.6) and ≤ 24 ms by the tea shop (10, 33) (from ~33) after §2-5, less after §6.
- `docs/perf/look.cjs` (new): in one page and one instant, the old chain (built in the page from the addons) and the new pass draw the same scene; grain off. Mean difference ≤ 1 / 255, and the crops are looked at: 1-4 lane, 1-7 market with a faded roof, 1-10 evening with lamps, water in the air, upright phone, `war.html`.
- `docs/perf/matrix.cjs` (new): during a played stretch (people walking on and off screen, a talk cut, a room and back) every visible object's `matrixWorld` equals a full recomputation at 20 moments; and no occluder is `transparent` at opacity 1, or opaque below 1.
- `docs/day1b`, `docs/mood`, `docs/crew`, `docs/talkcam` play6 / play7, `docs/day1m`: no new failures (known: Auntie's balcony line framed high, comes and goes). The 🎨 button's three modes and `?q=` work. 0 console errors or warnings.
- Not measurable here: a real phone. Say so.
