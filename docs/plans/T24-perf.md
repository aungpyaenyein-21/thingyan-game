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

## Results (claude/t24-build, built by Opus 5.5)

Commits: `cc9ca92` bench · `2b1bae6` §2 one pass · `6a222c2` §3 controller · `b4a96a5` §4 off-screen bodies · `6825138` + `d60cb4f` §5 opaque until faded · `fc3640f` §6 models merged · `1210f6a` `?v=` chain and sw `y57` · `68a7ec8` matrix.cjs. Not pushed.

### Before / after
`docs/perf/bench.cjs`, `ROUNDS=2`, e385dd0 (port 8851) and this branch (8852) interleaved in one browser, medians in ms. Desk: 1280×800 at dpr 2, `?q=high&noskip`. Phone-like: 390×844 at dpr 1.5, touch, CPU slowed 4× (no GPU slowdown).

| | before | after | target |
|---|---|---|---|
| desk 1-4 lane, frame | 30.5 | **12.6** | ≤ 18.5 |
| desk 1-7 market, frame | 36.1 | 19.1 | |
| desk by the tea shop, frame | 37.0 | 17.3 | |
| desk auto, frame (level) | 24.3 (1) | **8.1** (2) | ≤ 11 |
| phone home, render | 8.4 | **4.5** | ≤ 11.5 |
| phone tea shop, render | 13.8 | **7.4** | ≤ 24 |
| phone home / tea shop, frame | 11.0 / 18.1 | 6.5 / 11.0 | |

This last run had the GPU to itself. Most earlier runs shared it with another agent's headless Chromium, so their desk numbers are about 2× these (the base 1-4 lane read 57-140 ms in them). Each step was therefore judged against the step before, interleaved:
- §2: 1-4 lane 76 → 32 ms against e385dd0 in the same (shared) run.
- §3: auto starts at level 2 (pr 1.5). With the CPU slowed 8× it stepped to 3, found frames not 8 % shorter, and went back to 2 for its 60 s hold.
- §4: phone home render 13.1 → 6.8 ms, tea shop 20.8 → 15.7 (against e385dd0, same run).
- §5 against §4 (two paired runs, both orders): tea shop 41.3 → 35.3 ms, lane 26.3 → 24.9, market even. Kept for the tea shop. The first fade first cost one 130 ms frame: the shader, and on Metal the blending pipeline made at the first draw. Compiling alone did not remove it; drawing the see-through copies once into a 4 px target like the scene's did. Now the worst frame of the first fade is 50-52 ms, the same as the frames around it, in a run where the median was 24 ms. e385dd0 had no such spike, since it was see-through all along.
- §6 against §5: draw calls 951 → 732 at the lane, 2242 → 1800 at the market, 2321 → 1864 at the tea shop, with the same triangles. Market 33.5 → 31.8 ms; phone tea shop render 17.1 → 14.5; home 10.1 → 9.2.
- The petals now reuse one scratch Euler. I found no other per-frame allocations in `frame()` worth the change.

### Checks
- `docs/perf/look.cjs`: ALL PASS. The old chain is built in the page, and the new pass draws the same frozen frame with the grain off. Mean difference 0.011-0.022 / 255, max 6 (at bloom edges), 0 % of pixels over 8 per channel. Six cases: the 1-4 lane, the 1-7 market (3 faded materials), the 1-11 night lane with lamps, water in the air, the upright phone, and war.html. I looked at them at full size, and at the market, home, stall, tea shop and trishaw before and after §6.
- `docs/perf/matrix.cjs`: ALL PASS at 20 moments, all with worst difference 0:
  - 4 lines of 1-8 talked through, with talk cuts;
  - 1-4 at the market (roofs fading), the stalls, the tea shop and the lane (people walking on and off screen);
  - 1-11 at night.

  Every visible object's `matrixWorld` matches a full recompute, and no fading material is see-through at 1 or opaque below it. Before §5 the fade part failed at every moment (303-313 materials).
- `docs/day1b`, run on SwiftShader:
  - The flow (boy and girl) has 20 failures, the same ones as e385dd0 in a run of its own. Its driver gets stuck at 1-7's 「🛺ကလင် ကလင်! …ဥ」 menu, so everything after 1-7 fails. This is old (PR 82).
  - lists, branch, steps and phone pass.
  - One new warning, three's "KHR_parallel_shader_compile extension not supported", came from the prewarm. Fixed in `d60cb4f`: without the extension it compiles at once, at 1 s, while the title is up. Now 0 warnings on both SwiftShader and Metal.
- `docs/mood`: ALL PASS. `docs/talkcam` play6 / play7 (Metal): ALL PASS.
- `docs/crew` (GPU): 1 failure, "no friend steps through a wall" (2 of 1904 frames). e385dd0 fails the same check (1 of 781): not new.
- `docs/day1m`: every part passes when run alone. In a run beside four other checks, "shots phone row8" and "wrong: it finishes" failed; both pass alone, as on §5 and e385dd0.
- 🎨 modes and `?q=`: auto gives L2, pr 1.5; 「အကောင်းဆုံး」 (high) gives L0, pr 2; lite gives L5, pr 1 with no blur. `?q=off` has no glow at any level. No errors.
- Console: 0 errors, and no warnings beyond the old three "parameter 'map' has value of undefined" warnings. Those come from `chibi.js:267` and `critters.js:32`; e385dd0 has them too, and T24 does not touch either file.

### Not verified
- A real phone, and a real 120 Hz screen: the 10 ms skip is checked by reading only, since headless rAF does not run at 120 Hz. The phone-like row slows the CPU only.
- matrix.cjs does not go into a room and back out. Its 1-11 moments are in the lane at night.
- The controller's 2-minute climb back to its start. The glb hero (`art/private/` is absent here). war.html beyond look.cjs.
- `sky.js` still has a comment about the composer's OutputPass; the meaning holds (the dome is linear into the scene target). I left it, since changing it would bump camlab.

## Review (Opus 5.6, 2026-12-28)
Bench run again, alone on the GPU, with the same result: 1-4 lane 30.4 → 12.7 ms, market 36.0 → 18.8, tea shop 37.5 → 17.3, auto 24.0 → 8.1; phone-like render 8.4 → 4.4 (home), 13.8 → 7.0 (tea shop). look.cjs and matrix.cjs: ALL PASS. Old and new build side by side at the lane, the market, the tea shop and the lot: the same picture. The talk camera at 1-7 picks one of several shots from run to run in both builds. The room: every matrix right. The offline start works from the new list (97 files). The 🎨 modes, `?q=` and war.html: no errors.

Later: a real phone, a real 120 Hz screen.
