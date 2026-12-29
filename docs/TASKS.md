# သင်္ကြန်ပွဲ · Task စာရင်း

> **အခန်းကဏ္ဍ** — ဒီဇိုင်း/အတည်ပြု/review = Fable (ဒီစာ ရေးသူ)။ **ဆောက်တာ = အခြား model session**။ Task တစ်ခု ပြီးရင် အခြေအနေ ပြောင်းပြီး Fable က review လုပ်။
> ဒီဇိုင်းစာ: [DIRECTION.md](../DIRECTION.md) · [SCENARIO.md](../SCENARIO.md) (v7 ငွေဖလား — ပုံသေ · စကား → [script/DAY1.md](script/DAY1.md)) · [CHARACTERS.md](../CHARACTERS.md)
> အခြေအနေ: ⏳ မစသေး · 🔨 ဆောက်နေ · 👀 review စောင့် · ✅ ပြီး
> **Language (creator, 2026-10-31):** model-to-model text — task specs here, `docs/plans/*`, PR descriptions, review comments — is written in **English** from now on (saves tokens). Specs already written in Burmese (T2/T3/T5) stay as they are. Docs the creator reads (DIRECTION, SCENARIO, CHARACTERS, PALETTE, CAMERA) stay Burmese; chat with the creator stays Burmese.
> **ပင်မ မူ (ဖန်တီးသူ 2026-10-31): ဒီဂိမ်းရဲ့ အဓိကက ရေပက်တာ။** Library/feature ရွေးရင် 「ရေပက်ခံစားမှု ပိုကောင်းလား」 ကို အရင် မေး။ **ဖြေလျှော့ (2026-12-13):** mission တိုင်း၊ scene တိုင်း မဖြစ်မနေ မဟုတ်တော့ — သဘာဝကျရင်ပဲ ရေပက် ထည့် (script/DAY1.md ပြင်ချက် ၁၀)။
> **Branch စည်းကမ်း** — `main` ကို တိုက်ရိုက် မရေး။ Task တစ်ခု = branch တစ်ခု `claude/<task>` (T1 = `claude/camlab`)၊ worktree သီးသန့်။ ပြီးရင် PR ဖွင့် → Fable review → ပြင်စရာ ရှိရင် အဲဒီ branch မှာပဲ ပြင် → OK မှ `main` ထဲ merge (squash) — **ပြဿနာ မရှိရင် Fable ကိုယ်တိုင် merge လုပ်လို့ရ** (ဖန်တီးသူ ခွင့်ပြုချက် 2026-10-31)။ Push: `gh auth switch --user aungpyaenyein-21` → push → `gh auth switch --user Aung-Pyae-Nyein`။ Pages က `main` ကနေ ထွက်လို့ merge မှ live ဖြစ်မယ်။

| # | task | အခြေအနေ | ဘယ်သူ |
|---|---|---|---|
| T1 | [camlab — Go-Go Town! ပုံစံ ကင်မရာ + library ၃ ခု prototype](#t1-camlab) | ✅ 2026-10-31 (PR #28) | အခြား model |
| T2 | [ဂိမ်းအစစ် ကင်မရာ ပြောင်း + PALETTE](#t2-ဂိမ်းအစစ်-ကင်မရာ-ပြောင်း--palette) — `camera.js` / `sky.js` / `palette.js`၊ အဆောက်အအုံ ၄ ဘက်၊ hero glTF ၃၊ font self-host | ✅ 2026-11-01 (PR #30) | အခြား model |
| T3 | [**ရေပက် core loop**](#t3-ရေပက်-core-loop) — weapons ×3, ammo, hit feel, fx (three.quarks), rules.js, Yuka AI, orbit | ✅ 2026-11-01 (PR #31 · vibrate guard #37) | other model |
| T3b | [Day 4 + epilogue](#t3b-day-4--epilogue) — bridge-head match → the bowl into the creek (scripted) → ten kids fish it out → the 5 o'clock run → Bwa Bwa laughs → the pouring → photo | ⏳ spec ✅ (after T6 merge) | other model · branch `claude/day4` |
| T4 | [ကောက်-သယ်-ချ system](#t4-ကောက်-သယ်-ချ-system) (လက်/ရင်ဘတ်/ခေါင်းပေါ်/စက်ဘီးနောက်၊ ရေခဲ timer၊ ပက်ခံရရင် ကျ) · arm IK | ✅ 2026-10-31 (PR #29) | အခြား model |
| T5 | [ရက် ၁ + ရက်စဉ် system](#t5-ရက်-၁--ရက်စဉ်-system) — `day.js` / `mandat.js` / `story.js`၊ ၁-၁ → ၁-၈ အစအဆုံး ကစားလို့ရ၊ M1–M3 ရေပါ၊ ၁-၇ ဖလား ပစ်လွတ် | ✅ 2026-11-02 (PR #32 · plan [plans/T5.md](plans/T5.md) · 2 reviews) — day 1 as SCENARIO v6; the story beats get reworked in T5b | အခြား model · branch `claude/day1` |
| T5b | [Day 1 rework](#t5b-day-1-rework-issue-40) — issue #40 · SCENARIO v6.1 §3. **T5b-1 now**: Prologue + Scene A + Scene B (lines 1–31, the creator's script so far) + day-1 kit, then a 「ဆက်ရန်」 stop · **T5b-2 later**: 1-3 … 1-9 once the creator hands in the rest of the day-1 script | ✅ T5b-1 2026-11-15 (PR #45 · plan + 2 code reviews · merged) · ⏳ T5b-2 waits for the creator's script | design Opus · build Sonnet · branch `claude/day1b` |
| T20 | [glb hero face — expressions from the creator's sheet](#t20-glb-hero-face--expressions-from-the-creators-sheet-creator-2026-12-06) — the glb hero's baked face is replaced at runtime by patches cut from the creator's 12-cell expression sheet, driven by the existing face system (11 faces, blink, talk mouth, mood); the sheet travels inside the player's private .glb | ✅ 2026-12-06 (PR · plan + review · merged) — 12 faces match the sheet front-on (features within 0.8–4.7 px), blink + mood-aware talk flap, mood check 0 mismatches with the glb; ¾ view smears a little on the far side; seam step 13/255 vs 8.6 native | design Opus · build Sonnet · branch `claude/glb-face` |
| T19b | [Load a model file from your device](#t19b-load-a-model-file-from-your-device-creator-2026-12-06) — ⚙ 「🧍 မော်ဒယ်ဖိုင် ဖွင့်」 picks a .glb on the phone/PC, keeps it in IndexedDB, the hero uses it after a reload; 「↩ မူလရုပ်」 clears it. The creator can play with the glb hero without the file ever being on the site | ✅ 2026-12-06 (PR · checks ALL PASS · merged) | design Opus · build Sonnet · branch `claude/glb-local` |
| T20b | [Blank-face base + thanaka layer](#t20b-blank-face-base--thanaka-layer-creator-2026-12-06) — the hero rebuilt from a blank-face Tripo model (no sculpted eyes/brows/mouth/thanaka), T20 features pasted on it, thanaka as its own layer (washes off when wet) | ⏳ build on the creator's Mac (docs/LOCAL.md) — model in art/private | design Opus · build Sonnet · branch `claude/glb-blank` |
| T21 | [Motion tuner for the glb hero](#t21-motion-tuner-for-the-glb-hero-creator-2026-12-06) — a page where the creator tunes Maung Maung's walk / run / idle / sit / jump / splash / kadaw / wave for the glb proportions (sliders + key poses), saves a JSON the game applies to the glb hero | ✅ 2026-12-13 (PR #72 · built on the Mac, verified in the cloud: motion/local/mood pass, no-glb game unchanged; Opus reviewed 41 filmstrips) — fixes to carry into T23: sneak with the bucket drags it on the ground; ladder feet not on the rungs | design Opus · build Sonnet · branch `claude/motion` |
| T22 | [Remove the old story's leftovers from the game](#t22-remove-the-old-storys-leftovers-from-the-game-creator-2026-12-13) — delete `yangon/downtown.js` (⑤ downtown, v4) and the v4 save leftovers that only it used; boot always loads the ward | ✅ 2026-12-13 (PR · plan + results) — downtown.js and the v4 save bits gone; checks clean on the pre-T20b base, re-applied on top of T20b by Opus | design Opus · build Sonnet · branch `claude/cleanup` |
| T23a | [Day 1 rebuilt to the script — flow, scenes, list, time of day](#t23a-day-1-rebuilt-to-the-script--flow-scenes-list-time-of-day-creator-2026-12-13) — every scene of `docs/script/DAY1.md` playable end to end with its lines and T21 motions; May Thu's list; time cards; free roaming in quarter ①; "next day?" at the lot; missions as stubs | ✅ #74 | design Opus · build Sonnet · branch `claude/day1-v7` |
| T23b | [Day 1 missions M1 + M2](#t23b-day-1-missions-m1-shopping--m2-cat-search) — Auntie Sein's shopping (port of `0cc2f44` + pulley.js) and the Shwe Wa cat search (port of `ae52d14`/`fd5d5fa`, made readable) + the two-person speaker carry | ✅ 2026-12-27 (PR #78 · blind review Fable · reviewed Opus 5.6) | design Opus · build Sonnet · branch `claude/day1-m12` |
| T23c | [Day 1 missions padauk + M3 + flags](#t23c-day-1-missions-padauk--m3-helping-ko-zaw--paper-flags) — the school padauk with Htoo Htoo / U Myint's ladder (port of `2964f55`) → Bwa Bwa at the monastery; helping Ko Zaw (new, two phases); the grocer's paper flags | ✅ 2026-12-27 (PR #82 · blind review Fable · reviewed Opus 5.6) | design Opus · build Sonnet · branch `claude/day1-m3` |
| T24 | [A lighter game, the same look](plans/T24-perf.md) — issue #77 · one final full-screen pass, desktop auto at pixel ratio 1.5, matrices only for what moved, one draw for see-through double-sided materials | ✅ 2026-12-28 (sw y57) | design Opus 5.6 · blind review Fable 5.2 · build Opus 5.5 · branch `claude/t24-perf` |
| T25 | First minutes — issues #83, #84 (part) · the camera comes back after the huddle, 1-3 says and shows what to take, a smaller gold marker, phones in landscape only (a turn-your-phone card that taps do not close) · check `docs/first/check.cjs` | ✅ 2026-12-28 (PR #89, sw y58) | Opus 5.6 · branch `claude/first-minutes` |
| T26 | [Day 1, better to play](plans/T26-day1-better.md) — issues #84 (rest), #85, #86, #87 · you can walk 8 s after the title, the friends come to you, the mandat is put up by hand, a real chase · two levels, 1–3 padauk flowers per mission, try one again from the end card, five marbles, a clear ⚙ · one way to change scenes, the camera never stays behind a house · checks `docs/t26/a.cjs`, `docs/t26/b.cjs` | ✅ 2026-12-28 (sw y59) | design Opus 5.6 · build Opus 5.5 (missions) + Opus (scenes) · review Opus 5.6 |
| T28 | [Walking on a phone](plans/T28-phone-walking.md) — the second blind review's top three · two carrying one thing go in single file where it is narrow, you slide round near corners, the hero's shape shows through what covers him, closer camera on a phone, an arrow to a goal outside the picture · check `docs/t28/check.cjs` | Opus | ⏳ PR |
| T19 | [glTF hero spike](#t19-gltf-hero-spike-creator-2026-12-06) — the hero drawn from a rigged .glb (Tripo, Mixamo bone names) and driven by the existing `ChibiAnimator`, behind `?glb=`; motion only (baked face for now); side-by-side lab + in-game Scene B + 40-character perf | ✅ 2026-12-06 spike (PR · plan + review · merged) — pose error ≤ 0.6 cm, 40 glb 3.5 ms vs 40 procedural 4.5 ms; skinning kinks in kadaw/pick/sitdown/arm-up; hero 29% faster with the glb's longer legs (`legK`) — decide in the next step | design Opus · build Sonnet · branch `claude/glb` |
| T18 | [Longyi when seated + tucked shirt](#t18-longyi-when-seated--tucked-shirt-creator-2026-11-15) — a seated longyi / ပုဆိုး / ထဘီ drapes over the lap and down the shins (no knees through it); men's longyi has the shirt tucked in (the longyi's waist + knot over the shirt); no bottom ever pokes through a top in any pose | ✅ 2026-11-15 (PR · plan + 1 code review · merged) — htamein tucks with short tops, long blouses outside (creator to confirm) | design Opus · build Sonnet · branch `claude/cloth` |
| T16 | [Mood + addressee + tap to advance](#t16-mood--addressee--tap-to-advance-issue-50) — issue #50: the sad face stays (Phoe Kyaw arrives `ok`, turns sad at line 24, all back to `ok` at 25), a speaker faces who they talk to (`to` on all 31 lines), listeners watch the speaker, lines wait for 「▸ ဆက်」 / E, talk director skips blocked shots, smaller ots foreground | ✅ 2026-11-15 (PR · plan + 1 code review · merged) | design Opus · build Sonnet · branch `claude/mood` |
| T17 | [Landscape on phones](#t17-landscape-on-phones-creator-2026-11-15) — manifest `landscape` (Android PWA locks), `screen.orientation.lock` try, a closable 「ဖုန်းကို စောင်းပါ」 card in portrait (iPhone can't lock), landscape layout fixes | ✅ 2026-11-15 (PR · 1 code review · merged) | design Opus · build Sonnet · branch `claude/landscape` |
| T13 | [Restart + scene picker](#t13-restart--scene-picker-creator-2026-11-15) — ⚙ menu: 「အစက ပြန်စ」 (confirm → new save → Prologue) + a scene list to jump straight to any day-1 step, for testing | ✅ 2026-11-15 (PR · plan + 2 code reviews · merged) — restart keeps name / look / girl, resets the story | design Opus · build Sonnet · branch `claude/restart` |
| T15 | Retire the pixel game (creator 2026-11-15) — the Phaser `index.html` / `game.js` / `art.js` deleted; `index.html` now sends you to `yangon.html` (query + hash kept) | ✅ 2026-11-15 (PR · merged) | design Opus · build Sonnet · branch `claude/home` |
| T12 | [Ward: clear, widen, near-lens fade](#t12-ward-clear-widen-near-lens-fade-issue-41) — issue #41 · life.js exclusion zone, lanes ×1.5 in set.js, dithered near-lens fade for street furniture (`?tune`) | ✅ 2026-11-07 (PR #42 · plan + 2 reviews · merged; fade defaults 2.5/5) | other model |
| T6 | [Day 2 + Day 3](#t6-day-2--day-3) — ④ lane, M4 drain / M5 lane 4 / M6 laundry / M7 ice run, Thura's bowl helmet, Phoe Wa, U Tin Maung's ice truck | ⏳ spec ✅ (after T5b merge) — v6.1 deltas below: pump stall + 1,000 ks, Thura 「ကောက်ရတာ」, bowl never in ④'s yard | other model · branch `claude/day23` |
| T6.5 | [Pose/tic editor + face editor](#t65-posetic-editor--face-editor) — `cast.html?edit`: keyframe JSON tics played by chibi.js, FACE table (CHARACTERS §14) with 14 new face parts, `anim.face()` | ✅ 2026-11-15 (PR #46 · plan + 2 code reviews · merged) — `mad` uses the new eyes part `glare` (`squint` stays the legacy `><`) | other model · branch `claude/editor` |
| T7 | ဇာတ်ကောင် အကျင့် ဂိမ်းထဲ (CHARACTERS §၁၃) + Prologue/နိဂုံး — T6.5 editor နဲ့ ချိန် · **Cho Cho's peek (creator 2026-11-15)**: at a real corner of the ward (a house corner / fence), never the carried wall — remove cast.js `wall()`; day 1 keeps her walking in with May Thu | ⏳ | — |
| T8 | [Swim goggles = grit vs face hits](#t8-swim-goggles-issue-33) — issue #33 · war.js side now, the stall in T6 | ✅ 2026-11-07 (PR #38 · plan + 2 reviews · merged) | other model |
| T9 | [Kids move quick and nimble](#t9-kids-move-quick-and-nimble-issue-34) — issue #34 · chibi.js gait + jog loop + snappy world.js movement | ✅ 2026-11-07 (PR #39 · plan + 1 review · merged) | other model |
| T10 | [Talk director](#t10-talk-director-issue-35) — issue #35 · camera cuts to the speaker, mouth + gesture + listener, `{ face, act, shot }` line data | ✅ 2026-11-08 (PR #43 · plan + 2 code reviews · merged) | other model · branch `claude/talk` |
| T11 | [Home rally](#t11-home-rally-issue-36) — issue #36 · the ward's grown-ups rain balloons on the visitors once a round | ✅ 2026-11-09 (PR #44 · 2 plan + 2 code reviews · merged) | other model + Sonnet fix · branch `claude/rally` |

အစဉ်: T1 ✅ → T4 ✅ → T2 ✅ → T3 ✅ → T5 ✅ → T9 ✅ → T12 ✅ → T8 ✅ → T10 ✅ → T11 ✅ → **now: T5b (spec ✅, waiting for the creator's 💭 lines)** · T11 (after T8) → **T5b (after T12; T10 preferred)** → T6 → T3b → T6.5 → T7။ Files: T12 = set.js/life.js/world.js fade hook + main.js anchors · T8/T11 = war.js/ai.js/rules.js (serial) · T9 = chibi.js LOOPS + world.js player move (world.js: T9 touches the player move only, T12 the material hook — different functions, rebase whoever lands second) · T10 = camera.js/hud.js/cast.js/chibi.js mouth (after T9) · T5b = yangon/* story + cast.js gear toggles (after T12 and T10 — both touch main.js/cast.js). Library ဆုံးဖြတ်ချက် (2026-10-31): Yuka ✅ · CCDIKSolver ✅ · GSAP ✕ · Mixamo/VRoid/Cascadeur ✕ (chibi ပုံစံ ပျက်) · KayKit/Kenney/Quaternius CC0 pack = အဆောက်အအုံ/ကား/ပစ္စည်း အတွက်ပဲ (T2)၊ ဇာတ်ကောင် ✕။ · **lil-gui** ✅ (three addons — `?tune` param နဲ့ပဲ ပေါ်၊ ချိန်ပြီး JSON သိမ်း: T2 ကင်မရာ lag/elevation၊ T3 hit-stop/လက်နက် ဂဏန်း) · **Noto Sans Myanmar woff2 self-host** ✅ (`fonts/` — Android/Windows မှာ ဗမာစာ ပျက်မှာ ကာကွယ်၊ sw.js cache ထဲ ထည့် — T2 မှာ ဂိမ်းအစစ်ထဲ) · **three `PositionalAudio`** ✅ (ကင်မရာ လှည့်ရင် အသံ ဘက် — T3 ရေပက်သံ၊ sound.js ပေါ် ထပ်ဆင့်) · three-mesh-bvh / postprocessing = တိုင်းပြီး နှေးမှ · ink/Yarn/nipplejs/Howler/theatre.js ✕။ Spec ကို အရှေ့ task ရဲ့ review ပြီးမှ ရေး (ရလဒ်ပေါ် မူတည်လို့)။

## T2 ဂိမ်းအစစ် ကင်မရာ ပြောင်း + PALETTE

**ရည်ရွယ်ချက်** — T1 camlab မှာ အလုပ်လုပ်ပြီးသား ကင်မရာကို **ဂိမ်းအစစ်** (ရက် ၁ ရန်ကုန် ရပ်ကွက် — `yangon.html`, `world.js`, `yangon/*`) ထဲ ရွှေ့။ တစ်ခါတည်း [PALETTE.md](PALETTE.md) အရောင် ပြောင်း၊ အဆောက်အအုံ ၄ ဘက် ဖြစ်အောင်။ ဇာတ်လမ်း/mission/ကစားနည်း **မပြောင်း** — ကြည့်ပုံပဲ ပြောင်း။

**ကြိုတင်** — PR #28 (camlab) `main` ထဲ ရောက်ပြီးမှ စ။ `docs/plans/T2.md` အရင်။ Branch `claude/camera`။

**ဖိုင် ပိုင်ဆိုင်မှု (T4 နဲ့ ပြိုင်လုပ်နေလို့)** — T2 = `world.js` · `yangon/*` · `yangon.html` · 🆕 `palette.js` · 🆕 `sky.js` · `art/*` (glTF) · `camlab.js` (ပြန်သုံးဖို့ ခွဲထုတ်ရင်)။ **T2 က `chibi.js` / `cast.js` / `carry.js` မထိ** (T4 ပိုင်)။ `war.js` မထိ (T3)။

### ၁။ ကင်မရာ (camlab.js ကနေ ယူ)
- `world.js:56` OrthographicCamera + ISO ပုံသေ → PerspectiveCamera၊ camlab ရဲ့ `placeCamera` (lag၊ ၄၅° snap၊ zoom 5–24၊ elevation curve)။ ကင်မရာ code ကို `camera.js` module အဖြစ် ခွဲပြီး camlab.html ကလည်း ဒါ import — copy ၂ ခု မထားရ
- ထိန်းချုပ်မှု — `world.js:489` ကစားသူ ရွေ့တာ ကင်မရာ ဦးတည်ချက်အလိုက်။ ခလုတ် ဘယ်/ညာ လှည့် + Q/E + ဘေးတိုက် drag + pinch (HUD ထဲ ထည့် — `yangon/hud.js`)
- **ဖျော့** — camlab ရဲ့ raycast ၂ ကြောင်း ပုံစံ၊ ဒါပေမဲ့ T1 review #1: `needsUpdate` မသုံး — material တိုင်း `transparent:true` variant ကြို clone၊ fade ချိန် swap
- shadow — PCFShadowMap (Soft မဟုတ်)၊ shadow camera ကစားသူ ပတ်လည် ၁၂ m ပဲ၊ ဖုန်း pixel ratio ≤ 1.5 (`PHONE` flag ရှိပြီး)

### ၁-ခ။ Auto-zoom + ကြိုကြည့် (Go-Go Town! ပုံစံ — 2026-10-31 ထပ်ထည့်)
**ဒီဇိုင်း အပြည့်အစုံ → [CAMERA.md](CAMERA.md)** (context ၇ ခု၊ ဦးစားပေး၊ lerp နှုန်း၊ look-ahead၊ scene API၊ ဖုန်း၊ `?tune` ဂဏန်း၊ စမ်းသပ်ချက် ၈ ခု) — ကွဲလွဲရင် CAMERA.md ကို ယူ။ အောက်က ဇယားက အကျဉ်း။
ကင်မရာက follow ပဲ မဟုတ်၊ **အခြေအနေ အလိုက် ကိုယ်တိုင် zoom** — ကစားသူ ကိုင်ရတာ လှည့်တာ + zoom offset ပဲ။

| အခြေအနေ | dist (base 11) | ဘာကြောင့် |
|---|---|---|
| ရပ် / လမ်းလျှောက် | 11 | ပုံမှန် |
| ပြေး | +3 (→ 14) | ရှေ့ မြင်ရ |
| စက်ဘီး (T4 `ride`) | +5၊ elevation ပိုမြင့် | မြန်လို့ |
| ဆိုင်ထဲ / အိမ်ထဲ (rooms) | −5 (→ 6)၊ az lock | အခန်း သေး |
| NPC နဲ့ စကားပြော (hud.say ဖွင့်ချိန်) | −4၊ target = ၂ ယောက် အလယ် | မျက်နှာ မြင်ရ |
| ရေပက်စစ် (war zone ထဲ) | +2 | ပစ်မှတ် မြင်ရ |
| ဇာတ်လမ်း scene | script သတ်မှတ် (`camera.js` `lock(az)` + `focus(obj, dist)`) | ၁-၇၊ ၄-၄ |

- **ကစားသူ zoom = offset** (×.6 … ×1.6) — auto ပေါ် ထပ်ပေါင်း၊ ပြောင်းလည်း မပျောက် (ဆိုင်ထဲက ထွက်လာလည်း ကစားသူ ရွေးထားတာ ပြန်ရ)
- **ကြိုကြည့် (look-ahead)** — target ကို ရွေ့တဲ့ဘက် ၁.၂ m (ပြေးရင် ၂ m) ရွှေ့၊ lerp ၂ s — ကစားသူ screen အလယ် အောက်နည်းနည်း
- **အကုန် lerp** — dist `1−e^(−dt·2)`၊ target `1−e^(−dt·3.2)` (ရှိ) — ခုန်မသွားရ၊ ခေါင်းမမူး
- lil-gui `?tune` ထဲ ဒီ ဂဏန်း ၇ ခုလုံး
- auto-rotate (ကစားသူ့ နောက်က လိုက်လှည့်) **မထည့်** — ပုံသေ ပိတ်၊ option ပဲ

### ၂။ ကောင်းကင် (`sky.js`)
- `world.js` ရဲ့ canvas gradient + screen ပုံသေ နေ → **sky dome shader** (camlab ပုံစံ) · ဒါပေမဲ့ `setTime` (dusk 0→1→night 2) ကို **ဆက်ထောက်ပံ့** — SKY/NIGHT stop ၄ ခု ကို dome shader uniform အဖြစ် ထည့်၊ နေ ကမ္ဘာ ပုံသေ ဦးတည်ချက် + dusk အလိုက် နိမ့်/နီ · ကြယ် (night) ပါ
- `paintSky` hook (ရှိပြီး — ပိတောက်ပွင့် စတာ) ဆက်အလုပ်လုပ်ရ — မရရင် ဘာ ပျက်လဲ plan ထဲ ပြော

### ၃။ အရောင် (`palette.js`)
- `export const PAL = {...}` PALETTE.md token အကုန် — hex ကို ဖိုင်တိုင်း ပြန်မရေး
- ပြောင်းရမှာ: `world.js` floor → `sand`၊ hemisphere ground → `shade`၊ `yangon/set.js` `downtown.js` အဆောက်အအုံ → cream/mint/pink/ochre/teal ၅ ရောင်ထဲကပဲ၊ ရေ (ချောင်း၊ ရေစည်၊ ပူဖောင်း) → `water`၊ ① ဂိုဏ်းသား အင်္ကျီ `#2f8fd6` → `gang1` (world.js/life.js ထဲ ရှိတာပဲ — chibi.js မထိ)
- ရက် ၃ "ဖျော့ဆုံး" / ရက် ၄ padauk များ — **မလုပ်သေး** (T5/T6)

### ၄။ အဆောက်အအုံ ၄ ဘက်
- `yangon/set.js` code-built အဆောက်အအုံ: ဆိုင်းဘုတ်/ပြတင်း/အစွန်းအထင်း ရှေ့မျက်နှာစာ တစ်ဖက်တည်း → ၄ ဘက်လုံး (ဘေး/နောက် = ပြတင်း + ပိုက်/ရေတိုင်ကီ/လျှော်ထားတဲ့ အဝတ် — ရှေ့ထက် ရိုးရိုး)
- **hero အဆောက်အအုံ ၃ ခု glTF** (`art/building.py` ပုံစံ ထပ်ရေး): မုန့်ဟင်းခါးဆိုင် + ဟင်းရွက်ဆိုင် (ဆိုင်ချင်းကပ်)၊ `{နာမည်}` အိမ်၊ မဏ္ဍပ် (ရက် ၁ ပုံ) — ကျန်တာ code-built ပဲ
- ကင်မရာ လှည့်ရင် ဘာမှ "အပေါက်" မမြင်ရ — ၄ ထောင့် screenshot

### ၄-ခ။ ထပ်ထည့် (2026-10-31)
- `fonts/NotoSansMyanmar-*.woff2` self-host + `@font-face` (yangon.html, war.html, cast.html, camlab.html) + `sw.js` cache · lil-gui panel `?tune` — ကင်မရာ lag / elevation curve / zoom ကန့်သတ် / fade opacity ချိန်ပြီး `console` ကနေ JSON copy

### ၅။ မလုပ်ရ
- navmesh/NPC လမ်းရှာ (life.js collide ဆက်သုံး — T3) · Rapier · ဇာတ်လမ်း · `chibi.js` `cast.js` `war.js`

### ✅ ပြီးတယ် ဆိုတာ
- `yangon.html` ရက် ၁ ရပ်ကွက် — ကင်မရာ လှည့်/zoom/ဖျော့ · ၄ ထောင့် screenshot · ကောင်းကင် afternoon/dusk/night ၃ ပုံ (`setTime`)
- ရှိပြီးသား ရက် ၁ mission (ပုံးဆွဲ၊ ကြောင်ချော့၊ မီးသီး၊ ဆိုင်းဘုတ်) **ကင်မရာ အသစ်နဲ့ ဆက်ကစားလို့ရ** — တစ်ခုချင်း စမ်းပြီး မှတ်
- PALETTE: ရေ = `#3fd3e0` တစ်ခုတည်း အေး — screenshot မှာ ရေက ပေါ်လွင်
- laptop 60fps (Browser pane) · ဖုန်း ≥ 30fps (ဖန်တီးသူ Pages မှာ စစ်) · console error 0
- camlab.html က `camera.js` / `sky.js` / `palette.js` ကို import ပြောင်းပြီး ဆက်အလုပ်လုပ် (copy မကျန်)
- `docs/plans/T2.md` + PR

### ✅ Result (Fable review 2026-11-01 · PR #30 merged)
- camera.js per CAMERA.md (contexts, look-ahead, scene API, ?tune) · sky.js dome + surround · palette.js · `backs()` four sides · home / teashop / stalls .glb · Noto Sans Myanmar self-hosted · war.html stays iso until T3
- Verified in the Browser pane: 45° snaps, user zoom .6 → 6.6, talk framing (dist 7.4), afternoon/dusk/night, fonts loaded, console 0. FPS: orbit 36 · `?q=off` 61 · iso baseline 35 → camera is not a regression; the post chain is the cost (both modes)
- Review fix ffe9d1a: the white smear came from unlit ghost mandat parts (v4 flow) + bloom/blur at a low camera — now lit/faded, bloom tightened, blur fades below elevation .5
- Hand-offs: T5 drops the ghost mandat · night water droplets read as cyan cubes (dim with `night()`) · phone bloom at level 2 — measure on a phone

## T4 ကောက်-သယ်-ချ system

**ရည်ရွယ်ချက်** — SCENARIO v6 ရဲ့ mission ၇ ခုလုံး "တစ်ခုခု သယ်" (ပိုက်ဆံအိတ်၊ ဆေး၊ အဝတ်၊ ရေခဲ၊ ဖလား၊ ပူဖောင်း) ဖြစ်လို့ **တစ်ခါ ဆောက် အကုန် သုံး**တဲ့ system။ Go-Go Town! ရဲ့ ကောက်-ခေါင်းပေါ် သယ်-ချ ပုံစံ။ ကင်မရာနဲ့ မဆိုင်လို့ T1/T2 မစောင့်ဘဲ စလို့ရ။

**ဖိုင်** — `carry.js` (module: API) · `carry-lab.html` (စမ်းကွင်း) · `chibi.js` (socket + carry pose — ရှိပြီးသား animation မပျက်ရ) · `yangon/life.js` ရဲ့ စက်ဘီးကို rack ပါတဲ့ variant (ဖိုးကျော်)။ `world.js` / ဂိမ်း flow မထိ။ Branch `claude/carry`။

### ၁။ ပစ္စည်း (item) = data

```js
{ id:'ice', name:'ရေခဲတုံး', size:'head', weight:.8, melt:90, wet:true }
// size: hand (ပိုက်ဆံအိတ်၊ ခဲတံ၊ ဆေးဗူး) · front (ဖလား၊ အဝတ်ခြင်း၊ ပုံး — လက်နှစ်ဖက် ရင်ဘတ်ရှေ့) · head (ရေခဲတုံး၊ ရေပုံး — ခေါင်းပေါ် ရွက်) · bike (စက်ဘီးနောက် rack)
// weight 0..1 → ပြေးနှုန်း ×(1 − .4·weight)၊ ခုန် မရ (weight > .5)
// melt: စက္ကန့် (null = မပျော်) · wet: ရေထိရင် texture စို
```
စမ်းကွင်း item ၆ ခု: ပိုက်ဆံအိတ် (hand .1)၊ ငွေဖလား (front .3)၊ အဝတ်ခြင်း (front .5)၊ ရေပုံး (head .6, wet)၊ ရေခဲတုံး (head .8, melt 90)၊ ပူဖောင်း (hand .05 — ပစ်လို့ရ)။

### ၂။ Socket ၄ ခု (chibi.js)
`handR` (ရှိပြီး — prop က လက်ဖျံအတိုင်း ထွက်) · 🆕 `chest` (spine ရှေ့ — cast.js က notebook ကို spine မှာ ချိတ်တဲ့ နည်း ပုံသေ လုပ်) · 🆕 `head` (ခေါင်းထိပ်၊ hunch/size အလိုက်) · 🆕 `back` (ကျောပိုး — ဆီပုံး ရှိပြီး)။ Socket = Object3D pivot ပေါ် child; animation နဲ့ အတူ လိုက်။

### ၃။ လက် IK
Rig က `THREE.Skeleton` သုံးထား (chibi.js:438) → `CCDIKSolver` သုံးလို့ရ **ဒါပေမဲ့ လက် = ပခုံး-တံတောင်-လက် ၂ ဆစ်ပဲ** မို့ analytic two-bone IK (~၃၀ ကြောင်း) က ပိုရိုးရှင်း၊ ပိုတည်ငြိမ်။ Plan ထဲ ဘယ်ဟာ ရွေးလဲ ပြော။ သုံးတဲ့နေရာ: ကောက်တဲ့ .35s (လက် item ဆီ ရောက်)၊ `front` ကိုင်တုန်း လက်နှစ်ဖက် item ဘေး၊ `head` ကိုင်တုန်း လက်တစ်ဖက် ထောက်၊ ကမ်းပေးတုန်း လက် တစ်ဖက်ဆီ ဆန့်။

### ၄။ State + animation
| state | ဖြစ်ပုံ |
|---|---|
| `pickup` | item ၁ m အတွင်း → highlight ring + ခလုတ် 「ကောက်」 → ကိုယ် ကုန်း (`bow` ပုံစံ .35s)၊ item world → socket lerp၊ ပြီးရင် carry |
| `carry` | loop variant: idle/walk/run **× size ၃ မျိုး** (hand = ပုံမှန် · front = လက် ရင်ဘတ်ရှေ့၊ ကိုယ် နည်းနည်း နောက်လန် · head = လက်တစ်ဖက် ထောက်၊ ခေါင်း ငြိမ်၊ ကိုယ် ယိမ်း) · weight အလိုက် ခြေလှမ်း နှေး |
| `drop` | 「ချ」 → မြေပေါ် (ရှေ့ .5 m) · target socket ရှိရင် 「တင်」 (မဏ္ဍပ် စင်၊ စက်ဘီး rack) · ကလေး တစ်ယောက် ၁ m အတွင်း ဆို 「ပေး」 (hand-off: ၂ ယောက်လုံး လက် ဆန့်၊ item ကူး) |
| `throw` | hand/front item ပဲ: `bigthrow` (CHARACTERS §၁) → ballistic (cast.html lob လို — Rapier hook ထားပေး: `onThrow(item, vel)`) |
| `hit` | **ရေပက်ခံရရင်** `head` item ယိမ်း (wobble)၊ ၃ ချက် ထိ → ကျ (ပြန်ကောက်ရ) · `front` item ၅ ချက် · `hand` မကျ — ဒါက ရေစစ်နဲ့ သယ်တာ ချိတ်တဲ့ နေရာ (M7 ရေခဲ သယ်) |

### ၅။ ရေခဲ timer
`melt` ရှိတဲ့ item: HUD bar + mesh scale ၁ → .3 + အောက်က ရေစက် particle (three.quarks မရှိသေးရင် sphere ၃ လုံး) · ပျော်ကုန်ရင် item ပျောက် + 「ရေခဲ ကုန်ပြီ」 · အရိပ်ထဲ (building AABB အောက်) ဆို ×.5 နှေး 💭

### ၆။ ဖိုးကျော့် စက်ဘီး
life.js စက်ဘီး + 🆕 နောက် rack socket (item ၁ ခု **ဒါမှမဟုတ်** ကလေး ၁ ယောက် ထိုင် — ၄-၆) · ကစားသူ စီးလို့ရ (ခလုတ် 「စီး」 — မြန်နှုန်း ×၁.၈၊ ချိုး ကျယ်၊ ဘဲလ်) · rack item ရှိရင် ယိမ်း · ပက်ခံရရင် rack item ၃ ချက် → ကျ

### စမ်းကွင်း (`carry-lab.html`)
ကြမ်းပြင် ၂၀×၂၀ · ကစားသူ + ဖိုးကျော် (NPC၊ စက်ဘီးနဲ့) + မေသူ (hand-off target) · item ၆ ခု · မဏ္ဍပ် စင် (target socket) · ④ ကလေး ၂ ယောက် ပူဖောင်း ပစ်နေ (war.js ရဲ့ hit ကို ခေါ် — hit state စမ်းဖို့) · ခလုတ် ဗမာလို · 375px ရ။ `window.carry = { player, items, pick(id), drop(), give(), throw() }` debug hook (ship မလုပ်ခင် ဖြုတ်)။

### ✅ ပြီးတယ် ဆိုတာ
- item ၆ ခုလုံး ကောက်/သယ်/ချ/တင်/ပေး ရ၊ size ၃ မျိုး pose **ကြည့်ရုံနဲ့ ကွဲ** (screenshot ၃ ပုံ)
- ရေခဲ ၉၀ စက္ကန့် ပျော်၊ bar + scale + ကုန်ရင် ပျောက်
- ပက်ခံရရင် head item ၃ ချက် ကျ (screenshot)
- စက်ဘီး rack ပေါ် item/ကလေး တင်ပြီး စီး (screenshot)
- ရှိပြီးသား animation (cast.html tic ၂၀ ကျော်) **မပျက်** — cast.html ဖွင့် စစ်
- console error ၀၊ laptop 60fps၊ `docs/plans/T4.md` + PR

### မလုပ်ရ
`world.js` · ဂိမ်း flow · Rapier ထည့်တာ (T1 က ထည့်မယ် — hook ပဲ ထား) · ပြောမှ commit

### ✅ ရလဒ် (Fable review 2026-10-31 · PR #29 merge)
- `carry.js` (ITEMS data ၆ ခု၊ procedural mesh၊ PALETTE) · `bike.js` (rack + `seatOn`) · `carry-lab.html` · chibi.js socket ၅ ခု + `anim.load` + `anim.reach` IK (swing+twist quaternion) + one-shot `pick`/`bigthrow` · `chibi.js?v=31`
- စစ်ပြီး: pose ၃ မျိုး ကွဲ · drop/place(rack)/give(မေသူ)/throw(burst) · head item ၃ ချက် ကျ · ရေခဲ ၉၀ s · စက်ဘီး စီး · cast.html ၁၃ ယောက် regression error 0 · 60 fps · 375px
- T3 ထဲ ယူသွားတာ: war.js `hit()` → `carry.hit(k)` ၁ ကြောင်း · life.js → bike.js ပြောင်းသုံး · `hold` HUD item ကျရင် text ရှင်း · `item.shade` 💭

---

## T3 ရေပက် core loop

**ရည်ရွယ်ချက်** — ဂိမ်းရဲ့ ပင်မ = ရေပက်တာ။ `yangon/war.js` (grit / OUT / ရေအိုးစင် / ၃ ပွဲ / faceAim ရှိပြီး) ပေါ်မှာ **ပက်ရတာ လက်ထဲ ကောင်းအောင်** ချိန်၊ ပြီးမှ ဇာတ်လမ်း scene (T3b)။ ဖန်တီးသူ ကိုယ်တိုင် ၂ မိနစ် ပက်ပြီး 「ထပ်ပက်ချင်သေးလား」 ဆိုတာ ဖြေနိုင်ရမယ်။

**ကြိုတင်** — T2 (#30) merge ပြီးမှ `war.html` ကို `camera:'orbit'` ပြောင်း (လှည့်ရင်း ချိန်ပစ်)။ **T2 မပြီးခင် စလို့ရတာ**: A/B/C/D (iso ကင်မရာနဲ့ စမ်း) — ဒါပေမဲ့ `world.js`/`life.js` မထိ။ `docs/plans/T3.md` အရင်။ Branch `claude/water`။

**ဖိုင်** — T3 ပိုင် = `yangon/war.js` · `war.html` · 🆕 `fx.js` (particle/decal/wet-map) · 🆕 `rules.js` (စည်းကမ်း — T3b/T5 ပြန်သုံး) · `carry.js` (hit ချိတ် ၁ ကြောင်း)။ T2 merge ပြီးမှ: `yangon/life.js` → `bike.js` ပြောင်းသုံး (T4 ကျန်)။ `chibi.js` မထိ (lob/bigthrow ရှိပြီး)။

### A. လက်နက် ၃ မျိုး — လက်ထဲ မတူရ
| | ပြွတ် (စတီး) | ပူဖောင်း | ပုံး |
|---|---|---|---|
| ပစ်ပုံ | ဖိထား → ဖြောင့် stream၊ အကွာ ၆ m | ချိန် → `lob` ကွေး (arc ပြ)၊ ထောင့်ချိုး ကျော်၊ ကျရာ ဝိုင်း .၈ m စို | နီး ၁.၅ m၊ ကျယ် ၉၀°၊ တစ်ခါတည်း ကုန် |
| ရေ ကုန် | ၁ စက္ကန့် = ၁၀% | ၁ လုံး = ၁၅% | ၁ ခါ = ၁၀၀% |
| ထိရင် | grit −.15/s | −.35 | −.6 + knockback |
| အသံ | `pssh` ဆက် | `splat` | `whoosh`+`splash` |
war.js မှာ ပြွတ်/ပူဖောင်း ရှိပြီး → ပုံး ထည့်၊ ၃ ခု ကွာခြားမှု ဒီဇယားအတိုင်း ချိန် · လက်နက် ပြောင်း R (ရှိ)

**Creator (2026-11-01): the three weapons must feel clearly different in damage** — widen the gaps (pump ≈ −.08/stroke-hit, balloon −.35, bucket −.7 + shove + full soak), per-weapon hit feedback (bar chips vs chunks, hit-stop 60 ms for the bucket), costs that make the choice matter. In `?tune`.

### B. ရေ = ကျည်
ကျောပိုးပုံး HUD (ရှိ) · **ကုန်ခါနီး ၂၀% အောက်** ပြွတ်က stream အားနည်း + စက်စက် ကျ (particle နည်း) · ရေအိုးစင် (ရှိ) / ရေစည် / ပိုက်ခေါင်း မှာ ဖြည့် `glug` + ပုံး ပြန်ပြည့် animation (၁.၅ s၊ ဖြည့်နေတုန်း ပက်ခံရရင် ပျက်) · ဖိုးကျော် `supply` role (war.js — ရေကုန်ခါနီးသူဆီ ဆီပုံး သယ်ပေး၊ T4 bike rack နဲ့)

### C. ထိတဲ့ခဏ (game feel)
1. hit-stop **၄၀ ms** (world `dt` ကို ၀ ၂–၃ frame) · ကင်မရာ ယိမ်း .၁၅ s (orbit target offset)
2. ခံရသူ squash (`sy .85` ၁ frame → ပြန်) + `drop` emote + ဆံပင် ပြား/အင်္ကျီ ရင့် (ရှိ) + မျက်နှာ `wet` (CHARACTERS §၁၄)
3. ပစ်သူ — ပြွတ် recoil .၀၅ m၊ ပူဖောင်း ပစ်ရင် `lob` + ခြေလှမ်း
4. OUT ဖြစ်ရင် — `shake` + ခေါင်းပေါ် 「OUT」 (ရှိ) + အသံ
5. ဖုန်း Vibration API ၃၀ ms (Android)

### D. ရွှဲတာ မြင်ရ (`fx.js`)
- **three.quarks** (CDN) — ပြွတ် stream = ribbon + droplet · ပူဖောင်း ပေါက် = burst ၃၀ · ပုံး = sheet + droplet · ကုန်ခါနီး drip။ Browser VFX editor နဲ့ ချိန်ပြီး JSON `fx/*.json` သိမ်း (ဖန်တီးသူ ကိုယ်တိုင် ချိန်လို့ရအောင်)
- `DecalGeometry` — နံရံ/ဒရမ်/ကလေးပေါ် ရေစို အကွက် (`wet #2aa7b8`၊ ၆ s ကြာ ပျောက်)၊ decal ≤ ၆၀ ခု pool
- **wet-map** — ကြမ်းပြင် RenderTarget 512² ပေါ် စက်ဝိုင်း ဆွဲ၊ ၂၀ s ကြာ ခြောက် · ဘယ်ဘက် ပက်ပြီးပြီလဲ မြင်ရ (library မလို)
- `Water2` — ရေအိုးစင်/ရေစည် ရေမျက်နှာပြင်
- ဖုန်း: particle ≤ ၂,၀၀၀၊ LEVELS low မှာ decal/wet-map ပိတ်

### E. မရေးထားတဲ့ စည်းကမ်း (`rules.js` — v5 ကနေ ယူ)
1. တိုက်ရင် **အသံ မထွက်** — နိုင်မှ 「ဟေး!」 (bubble မပြ၊ emote ပဲ)
2. grit ကုန်ရင် **OUT** → ရှေ့ မတက်ရ၊ ရေအိုးစင် ပြန် (ရှိ)
3. **OUT ကို မပက်ရ** (ရှိ) — ပက်မိရင် ပက်သူ grit −.3 + 「ဟဲ့!」 (ဒဏ်)
4. **မဏ္ဍပ်ထဲ မသွင်းရ** — မဏ္ဍပ် zone ထဲ ရောက်ရင် ပက်ခလုတ် ပိတ်
5. ထိုင်နေသူ/လူကြီး/ဘုန်းကြီး မပက်ရ (DIRECTION — ရှိ)
HUD ထဲ စည်းကမ်း ချိုးရင် ၁ ကြောင်း ပြ · ဒီ module ကို T5/T6 ရပ်ကွက်ထဲ ရေပက်တာမှာလည်း သုံး

### F. NPC — **Yuka** steering
- `SeekBehavior`/`ArriveBehavior` + `ObstacleAvoidance` (ဒရမ်/နံရံ) + `Alignment/Cohesion/Separation` (flock — ၁၀ ယောက် အတူ ပြေး T3b) · state machine: `advance / hold / flank / retreat(OUT) / refill / supply`
- သူရ = `ambush` (ထောင့်မှာ စောင့်၊ faceAim) · ငဇွဲ = `advance` ပုံသေ · မေသူ = နောက်တန်း lob · ချိုချို = `hide-behind`
- war.js ရဲ့ `STANCE`/`think` ကို Yuka ဖြင့် အစားထိုး (၅၁၂ ကြောင်းထဲ AI အပိုင်း ပြန်ရေး) — လမ်းရှာက grid A* ကိုယ်ပိုင် (T1 review #3)

### G. carry ချိတ်
`hit(k)` ထဲ `carry.hit(k)` ၁ ကြောင်း — ကိုင်ထားတဲ့ item ယိမ်း/ကျ (T4) · OUT ဖြစ်ရင် item ကျ

### ✅ Result (Fable review 2026-11-01 · PR #31 merged)
- war.js on the orbit camera · WEAPONS pump (strokes) / balloon (lob) / bucket (heave) with damage −.12 / −.35 / −.70 + chunk feedback · ammo < 20% + 1.5 s refill · soak()/hit-stop/shake/squash/vibrate · fx.js (three.quarks 0.16, decals, wet-map) + fx/*.json + fx/make.html · rules.js · yangon/ai.js (Yuka 0.7.8 + grid A*) · soak cap (TUNE.soakCap .5, blurMax 1.2) · ?tune
- Verified: orbit aim after turns, damage numbers, soak cap, 50 fps, phone 375, `?auto` 3 rounds 0 snags, creator accepted the feel
- Leftover: `navigator.vibrate` before a user gesture logs console errors → tiny follow-up PR (guard with `navigator.userActivation.hasBeenActive`)
- Hand-offs: T5 teaches the three weapons in 1-2 via WEAPONS/rules.js · T6 uses the skirmish entry point for 2-6 · life.js → bike.js still pending (T6 or T3b)

### H. ကိရိယာ
- lil-gui `?tune`: hit-stop ms · ကင်မရာ ယိမ်း · လက်နက် ၃ မျိုး ဂဏန်း (အကွာ၊ ရေကုန်၊ grit) · particle အရေအတွက် — ဖန်တီးသူ ချိန်ပြီး JSON → `rules.js`/`fx/*.json` · `PositionalAudio` — ပြွတ်/ပူဖောင်း/ပုံး/ဘဲလ် အသံကို ဇာတ်ကောင်ပေါ် ချိတ် (sound.js ရှိပြီးသား buffer သုံး)

### ✅ ပြီးတယ် ဆိုတာ
- C ၅ ချက်လုံး ရှိ (screenshot/video) · A ၃ မျိုး ကိုင်ကြည့်ရင် ကွဲ · B ကုန်/ဖြည့် loop
- ဖုန်း (375, LEVELS low) ၁၀ ယောက် တစ်ပြိုင်နက် ပက်ရင် **≥ 30 fps** · laptop 60
- Yuka NPC ၅v၅ ၃ ပွဲ ကိုယ်တိုင် ဆော့ — NPC က ဒရမ်မှာ မငြိ၊ OUT ဆို ပြန်
- `fx/*.json` ၄ ခု + editor ဖွင့်ပုံ README
- console error 0 · `docs/plans/T3.md` + PR
- **ဖန်တီးသူ: ၂ မိနစ် ပက်ပြီး 「ထပ်ပက်ချင်သေးလား」** — ဒါ မဟုတ်ရင် merge မလုပ် → **✅ 2026-11-01 creator played the Browser pane build: 「いいと思う」** (camera T2 and the T3 splash feel both accepted; T3 merge waits only on the rebase + blur cap)

### မလုပ်ရ
`world.js` `chibi.js` `cast.js` · ဇာတ်လမ်း scene (T3b) · ပြောမှ commit

---

## T6.5 Pose/tic editor + face editor

**Goal** — Stop hand-coding tics. A browser editor on top of `cast.html` where the creator (and Fable, in review) can pose the rig, scrub a timeline, pick a face, attach a prop, and export JSON that chibi.js plays. Also the face system from CHARACTERS §14: expression = data (eyes / brows / mouth / extra), 10 named faces, `anim.face(name, sec)`, blink-cut. T7 then authors every story tic with this instead of code.

**Prereqs** — T10 merged (last task that edits chibi.js animation code). Plan file first. Branch `claude/editor`.

**Files** — T6.5 owns `chibi.js` (face parts + FACE + JSON tic player — no change to existing code tics), `cast.html` (`?edit` mounts the editor; the roster page stays as is), 🆕 `editor.js`, 🆕 `tics/` (`*.json` + `README.md`), 🆕 `faces.json` (the FACE table), `cast.js` (register JSON tics next to the code ones). Not: `world.js`, `camera.js`, `war.js`, `yangon/*`.

### 1. Tic JSON (what the editor saves, what chibi.js plays)
```json
{ "name": "bow", "kind": "oneshot", "duration": 2.4, "still": true,
  "keys": [
    { "t": 0,   "pose": {}, "face": "ok" },
    { "t": 0.5, "pose": { "spineRx": 0.55, "headRx": 0.3, "armLx": -0.6, "armRx": -0.6, "elbowL": -0.9, "elbowR": -0.9 }, "face": "worry", "ease": "out" },
    { "t": 1.9, "pose": { "spineRx": 0.55, "headRx": 0.3 }, "hold": true },
    { "t": 2.4, "pose": {}, "face": "ok" } ],
  "props": [ { "id": "book", "at": 0.3, "to": "chest", "pos": [0.02, 0.1, 0.24], "rot": [-0.95, 0, 0] }, { "id": "book", "at": 1.9, "to": "home" } ],
  "emit": [ { "at": 0.6, "type": "lob", "from": "handR" } ] }
```
- `pose` keys = the animator's `KEYS` (armLx … spineRz, sy, x, y, headRx/Ry/Rz, hipsRy/Rz, handLz/Rz, kneeL/R, footL/R, legLx/Lz/Rx/Rz, elbowL/R, expr/mouth are replaced by `face`). Missing keys = the base loop's value (so a tic can layer on idle/walk like `_loadPose` does).
- `kind: "loop"` has `cycle` seconds and wraps; `oneshot` has `duration` and goes into `ONESHOT` / `STILL` (when `still: true`).
- `ease`: `in | out | inout | linear` between keys; `hold` keeps the previous key until this one.
- `props`: moves a named prop (`cast.js` props: book, pencil, whistle, towel, balloon, pump …) to a socket (`handR handL chest head back home`) at a time — the `moveTo / moveHome` pattern, data-driven.
- `emit`: fires `anim.emit(type, pivot)` at a time (cast.html's balloon lob uses this).
- chibi.js: `registerTic(json)` → `LOOPS[name]` / `ONESHOT[name]` + a `_json` player that interpolates keys and applies face/props/emit; `tics/index.json` lists the files; cast.js loads them at start. Code tics keep priority if a name clashes (so nothing existing changes).

### 2. The editor (`cast.html?edit`, `editor.js`)
- Left: character picker (the 13) · tic list (code tics read-only, JSON tics editable, 「+ new」 from the current pose) · kind / duration / cycle / still.
- Centre: the character, orbit camera (cast.html's), onion-skin ghost of the previous key, play / pause / scrub / loop, speed ×.25–×1.
- Right: slider groups — head (Rx Ry Rz) · spine · hips · arm L/R (sh x/z, elbow, hand) · leg L/R (hip x/z, knee, foot) · body (y, sy) · **mirror L↔R** · **reset to base** · face picker (10 FACE names + the 4 raw parts) · prop row (prop → socket at this key) · emit row.
- Timeline: keys as dots, drag to move, double-click to add at the playhead, delete, copy/paste a key, ease per key.
- **Save**: 「Copy JSON」 · 「Download tics/<name>.json」 · autosave draft to localStorage; the file is then committed by hand (no server). `?edit&tic=name` opens one straight away.
- Phone: not required (laptop tool); must not break the normal `cast.html`.

### 3. Faces (CHARACTERS §14)
- chibi.js `faceTex(o, face)` draws the four parts; new parts: eyes `wide side half`, brows `up in out one` (offsets on the character's own brow shape), mouth `wide o line pout wobble grit`, extra `sweat tear lines` (blush / redEye / redEar exist).
- `faces.json` = the FACE table (10 named expressions from §14); `anim.face(name, sec)` overlays for `sec` then returns to the loop's face; `hitT > 0` → `wet` wins; a blink frame between two different faces (blink-cut).
- Per-character overrides from §14: Saya Gyi `smileEyes:false` (no happy eyes even in `joy`), Thura with goggles down shows brows + mouth only, U Tin Maung default `joy`.
- Face editor tab: the 4 dropdowns + a **13-character grid** showing the chosen face on everyone at once (the §11 uniqueness check in one screenshot); 「Save faces.json」.

### 4. Migration proof
- Re-author **three** existing code tics as JSON with the editor and ship them as `tics/bow.json`, `tics/note.json`, `tics/lob.json` (the JSON versions win only when `?jsontics` is set, so the roster still matches `regress.cjs`); a side-by-side screenshot pair for each.
- Write `tics/README.md`: how to open the editor, author, export, and register a tic (Burmese + English, short).

### ✅ Done means
- Editor: open `cast.html?edit`, pose Nga Zwe, add 3 keys, play, export JSON, reload the page with `?jsontics` and see it play on him (screen capture or 4 screenshots)
- `faces.json` 10 expressions × 13 characters grid screenshot; `anim.face('shock', 1)` from the console works on the roster page
- The three migrated tics match their code versions within one frame (side-by-side screenshots)
- `cast.html` without `?edit` is pixel-identical to before (regress.cjs 0 diffs); console 0; `docs/plans/T6.5.md` + PR

### Don't
Blender / Mixamo / glTF animation · touching world.js, war.js, yangon/* · changing any existing code tic's look · commit unless asked

---

## T3b Day 4 + epilogue

**Goal** — SCENARIO v6 §6 (4-1 … 4-9) and §7 (the epilogue photo) playable end to end: the climax of the story. 15–18 min. This is where every system meets: war.js (T3), carry + bike (T4), orbit camera scenes (T2), day.js / mandat.js / story.js (T5), ward ④ + the dog + the market (T6), the talk director (T10), goggles (T8), Yuka flock (T3).

**Prereqs** — T5, T6 merged (T10 preferred, not required: lines carry `{ face, act, shot }` either way). Plan file `docs/plans/T3b.md` first. Branch `claude/day4`.

**Files** — T3b owns `yangon/main.js` (day-4 flow), `yangon/story.js` (4-x + epilogue), `yangon/set.js` (bridge head, creek + four bamboo poles, the rail seat for the bowl), 🆕 `yangon/missions/bridge.js` (match wrapper), 🆕 `yangon/missions/rescue.js` (the co-op fish-out), 🆕 `yangon/missions/run.js` (the timed run), `yangon/day.js` (the day-4 clock), `yangon/mandat.js` (`bowl` part + the pouring). war.js: only a `startMatch()` entry point with callbacks (rounds, a hook at a given moment); no gameplay changes. Not: `world.js`, `camera.js`, `chibi.js`.

### Scenes
| scene | what | gameplay / reuse |
|---|---|---|
| 4-1 | early morning at the pagoda with Bwa Bwa (short cutscene, 20 s: she pours water, 「ညနေ ဖလားနဲ့ သွန်းမှ…」, `{name}` silent) · Mum: 5 o'clock, no exceptions · **the HUD clock appears** (today only, game time: 9:00 → 17:00 over the day; the clock only advances inside scenes/missions, not while wandering) · goal 「၅ နာရီ မတိုင်ခင် ဖလားနဲ့ အိမ်ပြန်」 | day.js clock mode · a pagoda spot in set.js (the monastery exists — reuse) |
| 4-2 | the whole gang · Phoe Kyaw says 「ရတယ် ရတယ်」 again (first time since day 2) · May Thu's notebook 「ဖလား ၁ — ဒီနေ့ ဆပ်」 · Cho Cho brings Saya Gyi's rusty pump (Saya Gyi left it at the door — she thinks she stole it) · **weapon pick** (pump / balloon / bucket pads — the war.js HUD) | story.js · cast.js rusty pump prop on Cho Cho |
| 4-3 **the match** | bridge head, U Tin Maung referees, the bowl sits on the rail, drums on both sides (refill allowed), best of three · round 1 plays out (win or lose) · round 2 starts — | `bridge.js` → war.js `startMatch({ map: 'bridge', sides: 5v5 named cast, rounds: 3, refill: both, onMoment })`; Thura goggles down (T8); the match uses the day-4 clock (round = ~15 game-minutes) |
| 4-4 **the bowl falls** | **scripted, ~40 s into round 2**: a balloon "from nobody" hits the rail → the bowl (kinematic until now) tips into the creek and floats with the current → both sides freeze (war.js pauses, kids' AI → `watch`) · Thura pushes his goggles up · Nga Zwe 「ငါ ဆင်းမယ်」 · Thura 「ငါလည်း」 · goal 「ချောင်းထဲ ကျသွားပြီ — အတူ ဆယ်」 · camera `focus(bowl)` down to the water, then `release` | the bowl = carry `bowl` item with a scripted path (no physics roll of the dice — T1 review #4): rail → splash → drift → snags on the **second** bamboo pole mid-creek · fx.js splash + wet ring |
| 4-5 **fish it out** (10 kids, co-op) | the creek is too deep to wade. The bowl is snagged on a pole mid-stream. Roles, all visible: **Phoe Kyaw** uncoils the bike rope · **May Thu** ties a balloon to its end · **the player** throws it (`bigthrow`, power bar: the balloon must land just past the bowl — too short / too long = retry, three zones) · **the ④ kids** line the far bank and spray the pole with five pumps to free the bowl (a shared "push" bar fills while they spray — the player can add with their own pump) · **Nga Zwe + Thura** on the near bank under the bridge pull the rope in together (a two-button rhythm tap, Nga Zwe's side is the player's) · **Cho Cho** 「ချိုချို သိတယ်၊ ရေက ဒီဘက် စီးတယ်」 (points the throw side) · the bowl comes up **dented** — camera close, ten faces `shock` → the clock reads **4:40** | `rescue.js`: three sub-steps (throw → free → pull), each ≤ 40 s, no fail state (retry inline) · Yuka `watch`/`line-up` for the ④ kids · faces CHARACTERS §14 |
| 4-6 **the run** (timer: 20 game-minutes = **2 real minutes**) | bridge → ④ lane (Phoe Wa blocks; Thura 「ဖိုးဝ ထိုင်」 → it sits) → market (the two mothers at tea, watching ten kids run past: 「ဟိုကလေးတွေ ဘယ်တုန်းက သူငယ်ချင်း ဖြစ်သွားတာလဲ」; Thura's mum calls 「သူရ! ဆိုင် —」 / 「ခဏနော်!」 — a 5 s stop) → ① → the mandat · **Phoe Kyaw pedals, `{name}` + the bowl on the rack** (the player steers the bike — T4 ride, ×1.8, bell), the other eight run alongside as a Yuka flock; stragglers catch up at each checkpoint · HUD: the clock counting to 5:00; arriving late is **not** a fail — Mum's face just says it (the scene still plays), arriving early gives the gang 10 s of breath | `run.js`: 4 checkpoints, the flock, the dog, the market stop · bike.js ride with a rack passenger (T4) |
| 4-7 **5 o'clock** | at the mandat: Bwa Bwa, Mum, Saya Gyi, U Tin Maung; ten soaked, panting kids · `{name}` hands over the bowl: the v6.1 confession (SCENARIO §6 4-7: 「…ငှားပေးလိုက်လို့ ပျောက်သွားတာ။ ချိုင့်သွားတယ်」, creator's wording when it lands — one line, no drama; carry `give` to Bwa Bwa) · Bwa Bwa looks at the dent and **laughs** (`joy`, the one `laugh` of the game): v6.1 — the dent is Grandpa's (SCENARIO §6 4-7 line) · May Thu 「…အကြွေး?」 / 「ဘာ အကြွေးလဲ」 / she crosses out 「ဖလား ၁」 (`note`) · Saya Gyi to Cho Cho 「ငါ မသိဘူး ထင်လား」 / 「…ချိုချို သိတယ်」 (`sly`) · Saya Gyi to the mandat: 「ဟွန်း… **ကောင်းတယ်**」 | story.js · talk director shots (T10) · `mandat.add('bowl')` on the seat |
| 4-8 **the pouring** | Bwa Bwa scoops from the drum with the bowl and pours over the ten heads (`pour` one-shot, the player only watches, 25 s) · 「နှစ်ဟောင်း ကုန်ပြီ」 · U Tin Maung tips a bucket over the grown-ups · **free splashing for everyone** (war.js free-play, no OUT, no grit, adults splashable, 60 s or until the player walks away) · camera pulls back: the finished mandat, the bowl on top | mandat complete · war.js `freePlay()` mode (no rules, no bars) |
| 4-9 | night: Mum 「ဒီနေ့ ဘာလုပ်ခဲ့လဲ」 → **one choice only** 「အကုန် ပြောမယ်」 → fade | day.js |
| epilogue | New Year's morning: everyone in white (CHARACTERS: colours only in hair / cans / the bowl) · the **photo** in front of the mandat: ten kids (① five + ④ five), Thura goggles on his forehead, Cho Cho holding Saya Gyi's pump, the bowl in the middle · the player presses the shutter (one tap; the frame freezes with a flash and a border) · Bwa Bwa's voice 「နောက်နှစ်လည်း ဒီဖလားနဲ့ပဲ」 · the photo yellows → end card → the save can be replayed from any day (`?day=`) | 🆕 photo mode: freeze + CanvasTexture of the frame, saved to `S.photo` (data URL) so the title screen can show it later |

### Rules of thumb
- Water in every step: the match, the pole spray, the pouring, the free play. The run has none — that's the breath before the end; keep it to 2 minutes.
- **Nothing in day 4 can fail the story**: the match may be lost, the throw retried, the run late — the scene adapts in one line and goes on.
- The scripted bowl fall must never look like the player's fault and never depend on physics.
- Lines verbatim from SCENARIO §6/§7; no scene over 30 s except 4-5 and the pouring.
- Adults: present in 4-7/4-8 only; they organise and laugh, they don't solve.

### ✅ Done means
- `?day=4` from a fresh save plays 4-1 → epilogue in 15–18 min (I measure), one screenshot per scene + the photo
- The match hook fires at ~40 s of round 2 regardless of the score; the bowl snags on the pole every time (10 runs in a check script)
- The rescue's three sub-steps each complete with the roles visible (screenshots: throw, spray bar, pull)
- The run: late arrival and early arrival both play 4-7 correctly; the flock arrives (no kid left behind at the last checkpoint)
- The photo saves and shows on reload
- phone 375, console 0, 60 fps laptop (the ten-kid flock is the heaviest scene — report draw calls), `docs/plans/T3b.md` + PR

### Don't
`world.js` `camera.js` `chibi.js` · war.js gameplay (entry points only) · a title screen (T7) · commit unless asked

---

## T5 ရက် ၁ + ရက်စဉ် system

**ရည်ရွယ်ချက်** — SCENARIO v6 §၃ ရက် ၁ (၁-၁ → ၁-၈) ကို **အစကနေ အဆုံး ကစားလို့ရ**အောင် — ပြီးတော့ ရက် ၂–၄ ပြန်သုံးမယ့် **ရက်စဉ် system** (မနက် အမေ → mission → ၅ နာရီ မဏ္ဍပ် → ည 「ဘာလုပ်ခဲ့လဲ」)။ ကစားသူ ပထမဆုံး ထိတဲ့ ၁၅ မိနစ်။

**ကြိုတင်** — T2 (#30) merge ပြီးမှ (yangon/* ကို T2 ပိုင်နေလို့)။ T3 ရဲ့ `rules.js` ရှိရင် သုံး၊ မရှိသေးရင် ရေပက် ခလုတ် ပိတ်/ဖွင့် ရိုးရိုးနဲ့ (T3 merge ရင် ပြောင်း)။ `docs/plans/T5.md` အရင်။ Branch `claude/day1`။

**ဖိုင်** — T5 ပိုင် = `yangon/main.js` (favour ၉ ခု flow **ဖြုတ်** → ရက် ၁ flow) · `yangon/save.js` (ERRANDS/ITEMS ဖြုတ် → `S.day S.step S.parts S.night[]`၊ KEY bump — v4 save ဖျက်) · `yangon/hud.js` (ရည်မှန်းချက် စာကြောင်း + ည ရွေးစရာ ၂ ခု) · 🆕 `yangon/day.js` · 🆕 `yangon/mandat.js` · 🆕 `yangon/story.js` · `yangon/set.js` (ကွက်လပ် မဏ္ဍပ်နေရာ၊ ④ ခြံစည်းရိုး)။ **မထိ**: `world.js` `camera.js` (T2) · `war.js` `fx.js` (T3) · `chibi.js` `carry.js` (T4 ✅ — သုံးရုံ)။ `downtown.js` ⑤ = v6 ဇာတ်မှာ မပါ — code ထား၊ ရက် ၁ မှာ မရောက်ရ (ဘတ်စ်ကား ဖြုတ်)။

### ၁။ `day.js` — ရက်စဉ် system (ရက် ၁–၄ တူ)
| phase | ဖြစ်တာ | code |
|---|---|---|
| `morning` | အိမ်ထဲ နိုး · အမေ: သွားလို့ရတဲ့ နေရာ + 「၅ နာရီ」 (ရက် ၁ = လမ်းထဲကပဲ → `range` = ① ပဲ၊ ဈေး/④ ဝင်ရင် အမေ့အသံ 「`{နာမည်}`!」 ပြန်ပို့) | `setTime(0)` · `range` polygon |
| `day` | ဂိုဏ်း စု → mission · HUD ရည်မှန်းချက် (SCENARIO §၀ ဇယား) | `goal(text)` |
| `five` | ၅ နာရီ — မဏ္ဍပ်မှာ ပစ္စည်း တင် (`mandat.add`) · ဆရာကြီး ဝီစီ + 「ဟွန်း… မဆိုးဘူး」 · ဖလား နေရာ ပြ (ရက် ၂ ကစ) | `setTime(.6)` ရွှေရောင် |
| `night` | အိမ်ထဲ · အမေ/ဘွားဘွား မေးခွန်း → **ရွေးစရာ ၂ ခု** (hud menu) — ဘာရွေးရွေး ဇာတ် မပြောင်း၊ 「…」 ရွေးရင် `{နာမည်}` နားရွက် နီ (chibi `redEar`) · `S.night.push(choice)` · အိပ် → 「ရက် N」 title | `setTime(1.7)` |
ရက် ၁ ပြီးရင် 「ရက် ၂ — မကြာခင်」 card (T6)။ `?day=1&step=…` debug param။

### ၂။ `mandat.js` — ကြီးလာတဲ့ မဏ္ဍပ် (progress မြင်ရ)
ကွက်လပ် (set.js ရှိပြီး) မှာ ပုံသေ နေရာ · `parts`: `floor` `cloth` `speaker` `lights` (ရက် ၁) · `sign` (ရက် ၂) · `drum`+`ice` (ရက် ၃) · `bowl` (ရက် ၄) · `add(part)` → ghost → ပေါ် animation (`lift`) · မဏ္ဍပ်ပေါ် ဖလား ထိုင်ရာ (၁-၆ ဘွားဘွား တင်) · main.js ရဲ့ favour-part ghost ပုံစံ ပြန်သုံးလို့ရ · ရေပက်စစ် zone (rules #4) = မဏ္ဍပ် ပတ်လည် ၂ m

### ၃။ `story.js` — scene data (စကားပြော SCENARIO v6 အတိုင်း၊ ဗမာလို၊ calque မပါ)
`{ id:'1-7', when: 'day', lines:[[who,'…', {face:'shock'}]], then: … }` · hud.say (ရှိ) နဲ့ ပြ · မျက်နှာ CHARACTERS §၁၄ (`anim.face` ရှိရင်၊ မရှိရင် expr/mouth) · ၃၀ စက္ကန့် ထက် မပို

### ၄။ ရက် ၁ scene (SCENARIO §၃ အတိုင်း)
| | ဘာ | reuse / အသစ် |
|---|---|---|
| ၁-၁ | နိုး · အမေ · ဘွားဘွား ဖလား ပွတ် (plant) · လမ်းလျှောက်/ပြေး/ခုန် သင် | rooms.js အိမ် (ရှိ) · 🆕 ဘွားဘွား NPC + ငွေဖလား prop (carry.js `bowl`) |
| ၁-၂ | ဂိုဏ်း စု (ငဇွဲ → ဖိုးကျော် စက်ဘီး → မေသူ → ချိုချို ချောင်း) · **လက်နက် ၃ မျိုး သင်** (ပြွတ်/ပူဖောင်း/ပုံး — ကစားသူ ပူဖောင်း ရ) · HUD 「ဂိုဏ်း စု — မဏ္ဍပ် ဆောက်မယ်」 | main.js kids (ရှိ) · cast.js ဇာတ်ကောင် opts · war.js လက်နက် code (T3 မပြီးရင် ရိုးရိုး splash) |
| ၁-၃ M1 ပိတ်စ | အန်တီစိန် ၄ ထပ် ကြိုးပုံး — **ရေ**: ပုံး ဗလာ ဆို လေလို့ မဆင်း → အောက်က **ပုံးထဲ ရေ ပက်ထည့်** (ပြွတ် ချိန်) → လေးလာ → ဆင်း၊ ပိတ်စ ပါ · ၂ ယောက် (ငဇွဲ ပက်၊ `{နာမည်}` ခံ) | pulley.js (ရှိ) + ရေ ထည့်တာ 🆕 |
| ၁-၄ M2 အသံချဲ့စက် | ကြောင် ရွှေဝါ စက်ပေါ် — **ကြောင်ကို မပက်ရ** (rules #5 ပုံစံ) · ဘေးက သွပ်မိုး ပက် → အသံ → ကြောင် ခုန် → ချိုချို 「ငါးခြောက်」 ချော့ · စက် ၂ ယောက် မ | main.js cat (ရှိ) + သွပ်မိုး target 🆕 |
| ၁-၅ M3 မီးကြိုး | ကိုဇော် မီးသီး ပဟေဠိ (ရှိ) · **ရေထိရင် ပြန်စ** — ကလေးတွေ ဘေးမှာ ပက်နေ၊ `{နာမည်}` ပုံးနဲ့ ကာ (carry `front`) / ကိုဇော် 「ရေနဲ့ မီး」 | bulbs.js (ရှိ) + ရေ ကာတာ 🆕 |
| ၁-၆ | ၅ နာရီ · မဏ္ဍပ် ပထမပုံ (`mandat.add ×4`) · ဆရာကြီး 「ဟွန်း… မဆိုးဘူး」 · ဘွားဘွား ဖလား တင် 「မကိုင်နဲ့」 | 🆕 |
| ၁-၇ | **ဖလား ပျောက်** — ငဇွဲ 「တစ်ချက်တည်း」 · `{နာမည်}` ဖလား ကောက် (carry `front`) · ရေခပ် · **ပစ် mini**: အားဖြည့် bar → `bigthrow` → **ဘယ်လိုပဲ ပစ်ပစ် ချော်** (script — ကစားသူ အမှား မဟုတ်ဘူး ဆိုတာ မြင်အောင် ဖလား လက်က ချော်တဲ့ ပုံ + 「ဟာ」) → ④ ခြံစည်းရိုး ကျော် → 「ဒင်း」 သံ + ④ ကလေးအသံ · အမေ 「၅ နာရီ!」 · ကတိ scene (မေသူ စာအုပ် `note`၊ ချိုချို လက်) · HUD 「ဖလား… ဘယ်သူမှ မပြောရ」 | carry.js throw + script 🆕 · set.js ④ ခြံစည်းရိုး 🆕 |
| ၁-၈ | ည · ဘွားဘွား 「ဖလား ရှိတယ်နော်」 → ရွေးစရာ 「ရှိတယ်」/「…」 → နားရွက် နီ · အိပ် → 「ရက် ၂」 | day.js night |

### ၅။ ဖြုတ်ရမှာ
main.js favour ၉ ခု (tea/padauk/fronds/drum/nozzle) + Mandalay ဘတ်စ်ကား + Phoe Tha သူငယ်ချင်း · save.js ERRANDS · ⑤ downtown ရောက်လမ်း (ဘတ်စ်ကား) — code ဖိုင် မဖျက်၊ flow ကပဲ မခေါ်။ `docs/archive/` မှာ v4 flow ရှိနေလို့ မှတ်စရာ မလို

### ✅ ပြီးတယ် ဆိုတာ
- new game → ၁-၁ … ၁-၈ → 「ရက် ၂」 အထိ **၁၂–၁၅ မိနစ်** ကစားလို့ရ · scene တိုင်း screenshot ၁ ပုံ
- HUD ရည်မှန်းချက် ၂ ခါ ပြောင်း (၁-၂၊ ၁-၇) · range ① ပဲ (ဈေး ဝင်ရင် အမေ ပြန်ခေါ်)
- M1–M3 ၃ ခုလုံး ရေပက်ရင်း ဖြေရ (ရေ မပါ mission မရှိ)
- ၁-၇ ပစ်တာ ၃ ကြိမ် စမ်း — ဘယ်လိုပဲ ပစ်ပစ် ဖလား ④ ဘက် ရောက်
- ည ရွေးစရာ ၂ ခုလုံး စမ်း — 「…」 ဆို နားရွက် နီ · save/reload ရက်လယ်မှာ ပြန်ဆက်လို့ရ
- စကားပြော ဗမာလို SCENARIO အတိုင်း (Fable review မှာ calque စစ်မယ်)
- ဖုန်း 375 · console error 0 · laptop 60fps · `docs/plans/T5.md` + PR

### မလုပ်ရ
ရက် ၂–၄ content · `world.js` `war.js` `chibi.js` · ⑤ downtown ပြင်တာ · ပြောမှ commit

---

## T6 Day 2 + Day 3

**Goal** — SCENARIO v6 §4 (day 2, 2-1 … 2-8) and §5 (day 3, 3-1 … 3-7) playable end to end on top of T5's daily system. Day 2 = the adventure day (into ward ④, the bowl seen on Thura's head, a fight you are meant to lose). Day 3 = the squeeze (gang short-handed, Nga Zwe scared, the bowl spotted on the ice truck, the match for tomorrow set). Each day 12–15 min.

**Prereqs** — T5 merged (`day.js`, `mandat.js`, `story.js`, home interior, carry people wrapper) · T3 merged (`rules.js`, weapons, `fx.js`, `ai.js`) · T4 (carry, bike). Write `docs/plans/T6.md` first. Branch `claude/day23`.

**Files** — T6 owns `yangon/main.js` (day 2/3 flow), `yangon/story.js` (scenes 2-x, 3-x), `yangon/set.js` (④ lane + fence gate, drain run, May Thu's porch + washing line, ice truck spot), `yangon/day.js` (day 2/3 ranges), `yangon/mandat.js` (sign, drum, ice parts), 🆕 `yangon/missions/` (`drain.js`, `lane4.js`, `laundry.js`, `icerun.js`), `cast.js` (Thura bowl helmet + goggles-up, U Tin Maung ice truck/radio props, Phoe Wa dog via critters.js). Not: `world.js`, `camera.js`, `war.js` core (call its skirmish API), `chibi.js`.

### v6.1 deltas (issue #40, 2026-11-02) — read before the plan
- **The bowl was picked up, not thrown.** Thura found it in ①'s lane on day 1 (SCENARIO §3 1-8). 2-6 line: 「လမ်းမှာ ကောက်ရတာ။ ကောက်ရတဲ့သူ ပိုင်တယ်」 (creator wording may change). Nothing in ④'s yard; `L.LAND4` and the fence arc are gone with T5b.
- **Money + the pump stall (2-5-ခ).** Mum gives **1,000 ks** at 2-1 (`S.money`). A stall next to the betel uncle sells **steel pumps 400** and **goggles 500** (T8's stall is this one); fried rice for Phoe Wa 100. Buying the pump is required before M5 (goal line 「ပြွတ် ဝယ်」 shows only if the player walks past); goggles optional. The three pump kids (hero, Nga Zwe, Phoe Kyaw) buy theirs at the stall in one scene — cast.js `gear` on from here (T5b adds the toggle). May Thu keeps balloons, Cho Cho the toy gun.
- **2-1**: Bwa Bwa looks at the **empty bench** at the house front, then at the hero — no line.
- **Night cards**: 「④ · သူရ ခေါင်းပေါ်」 unchanged.

### Day 2 (SCENARIO §4)
| scene | what | gameplay / reuse |
|---|---|---|
| 2-1 | Mum: market allowed, ④ forbidden, 5 o'clock · Bwa Bwa's one look | `day.range` = ① + market street · goal 「④ ဘက် ဝင်ရှာမယ်」 (the player chooses to disobey — the range check for ④ shows Mum's line once, then lets you through with a 「…」) |
| 2-2 | gang gathers · Saya Gyi: sign paint from the betel uncle · Phoe Kyaw brought the purse (plant) · May Thu / Nga Zwe argue, Cho Cho resolves | story.js |
| 2-3 / 2-4 **M4 purse** | on the main street grown-ups are splashing · Phoe Kyaw dodges → purse drops into the roadside drain and floats off · goal 「ဖိုးကျော့် ပိုက်ဆံအိတ် အရင်」 | 🆕 `drain.js`: a flowing drain along the street (visible current, the purse bobbing); **two kids needed** — Nga Zwe (NPC) sprays from upstream to push the purse, the player waits at one of **three grates** downstream and presses E at the right moment to catch; miss → next grate; miss all three → restart. Use `rules`/weapons for Nga Zwe's spray, `carry` for the purse (hand). Phoe Kyaw rings the bell ×3 on success |
| 2-5 | betel uncle sells the paint · hint 「④ kids are wearing something shiny on their heads」 | story.js |
| 2-6 **M5 lane ④** | Phoe Wa the dog at the lane mouth (Phoe Kyaw won't pass) · Cho Cho knows its name and that it likes fried rice → buy fried rice at the market → the dog sits · inside: **Thura wearing the silver bowl as a helmet** + five ④ kids · dialogue · **4 v 5 skirmish you are meant to lose** (no refill on ① side, ④ has a drum; it ends when the ① cans are empty) · goal 「သူရတို့ဆီမှာ — ပြန်ယူမယ်」 | 🆕 `lane4.js`: set.js ④ lane + gate; critters.js dog with a `sit` state and a food trigger; war.js skirmish API (`startSkirmish({ map:'lane4', sides, refill:{A:false,B:true}, endWhen:'A-empty' })` — add that entry point to war.js if missing, nothing else in war.js); Thura's helmet = carry `bowl` on his `head` socket + goggles up; the bowl stays on him when it ends |
| 2-7 | back soaked · **paint the gang name on the sign** (mini: trace 3 strokes with the pointer, any result is accepted, it goes on the mandat) · Saya Gyi 「…ဖလား ဘယ်မှာလဲ」 → Cho Cho's lie → 「ဟွန်း」 | `mandat.add('sign')` with the painted texture (CanvasTexture) · story.js |
| 2-8 | night: Mum 「④ ဘက် မကူးဘူးနော်」 → 「မကူးဘူး」 / 「…」 · Bwa Bwa smiles · bowl location card 「④ · သူရ ခေါင်းပေါ်」 | day.js night + 🆕 bowl-location card |

### Day 3 (SCENARIO §5)
| scene | what | gameplay / reuse |
|---|---|---|
| 3-1 | Mum: hottest day, ice needed, ④ **allowed** today · goal 「ရေခဲ လိုတယ် — ဦးတင်မောင့်ဆီ」 | range = ① + market + ④ · world saturation −20% today (PALETTE "hottest day") |
| 3-2 | only Nga Zwe at the corner — Phoe Kyaw on water runs (10 trips), May Thu doing the laundry · Cho Cho free → three of you | story.js · Phoe Kyaw NPC cycling market ↔ shop on a loop (bike.js), May Thu NPC at her porch |
| 3-3 | Nga Zwe's trouble: 「…ငါ မသွားရဲဘူး」 (the radio) · red ears · goal 「ငဇွဲ မသွားရဲ — အရင် ပြင်ပေး」 · plan: fetch the other two by helping with their chores | story.js, `earBlush` |
| 3-4 **M6 laundry** | May Thu's porch, basket of 10 clothes · **three roles**: Nga Zwe (NPC) sprays the clothes clean (a water bar per item), the player wrings and **throws each onto the washing line** (`bigthrow` power → lands on the line or falls back), Cho Cho / May Thu peg them · an item that is not pegged in time slips off → re-wash · May Thu takes off the shower cap and joins (CHARACTERS §3) | 🆕 `laundry.js`: line with 10 peg spots, throw arc + catch zone; carry `front` for the basket |
| 3-5 **M7 ice run** | Phoe Kyaw at the market: 3 trips left → May Thu's plan: fetch the ice and deliver ice water to the shop in one trip · at U Tin Maung's truck Nga Zwe stands with his back turned; the radio is **playing** — 「၁၀ ခါ ပျက်… ၁၀ ခါ ပြင်…」 (not looking at him) · red ears + smile · Cho Cho peeks: **the bowl is the ice-water scoop on the truck** · U Tin Maung: Thura traded it for one block; tomorrow ① v ④ at the bridge head, winner takes it, he referees · goal 「ဖလား ရေခဲကားပေါ် ရောက်နေပြီ」 · **the run**: ice block on the bike rack (carry `bike`), Phoe Kyaw pedals (or the player rides, see T4), the others run alongside; **melt timer**; ④ kids ambush along the street → shield the ice (hit → rack item wobbles, 3 hits → it falls, pick it up again), spray back; one stop at the shop; then the mandat | 🆕 `icerun.js`: route with 2 ambush points (ai.js `ambush`), melt timer HUD, shop stop; ice truck + radio props on U Tin Maung (CHARACTERS §7); bowl visible on the truck (not takeable) |
| 3-6 | ice into the drum → `mandat.add('drum')`, `mandat.add('ice')` · Saya Gyi 「ဟွန်း… မဆိုးဘူး」 · U Tin Maung arrives, one game of chess with Saya Gyi (background, no scene) | mandat.js · two NPCs seated at the tea shop |
| 3-7 | night: Mum 「မနက်ဖြန် ၅ နာရီ မဖြစ်မနေ」 · Bwa Bwa 「ဖလား ရှိတယ်နော်」 → choice · card 「ရေခဲကား → မနက်ဖြန် တံတားထိပ်」 · 「Day 4」 title → "coming soon" until T3b | day.js |

### Rules of thumb
- Water in every mission: M4 pushes the purse with water, M5 is a water fight, M6 washes with water, M7 defends the ice with water. No fetch-only steps.
- Every mission needs ≥ 2 kids; the NPC partner's role is visible (Nga Zwe spraying, Cho Cho pegging).
- Dialogue verbatim from SCENARIO §4/§5; faces from CHARACTERS §14; no scene over 30 s.
- Thura is named from 2-6 (Cho Cho says it); HUD shows 「သူရ」.
- Bowl location card appears every night from day 2 (a small drawing: ④ lane / Thura's head / the truck).

### ✅ Done means
- `?day=2` and `?day=3` from a fresh save play through to the next day's title: 12–15 min each (I measure), one screenshot per scene
- M4 catch at each of the three grates; M5 skirmish ends when ① is empty and the bowl stays on Thura; M6 all 10 clothes on the line; M7 ice arrives with ≥ 30% left on a normal run, falls and is recovered after 3 hits
- goal line changes per SCENARIO §0 (2-1, 2-3, 2-6, 3-1, 3-3, 3-5)
- phone 375, console errors 0, 60 fps laptop, `docs/plans/T6.md` + PR

### Don't
Day 4 content (T3b) · `world.js` `camera.js` `chibi.js` · war.js beyond the skirmish entry point · commit unless asked

---

## Issues → tasks (2026-11-01, Fable)

Four issues from the creator are already written as near-specs. The sections below only add the design decisions, the deltas and the file ownership; **the issue text is the spec** — read it first.

## T8 Swim goggles (issue #33)

Spec: [#33](https://github.com/aungpyaenyein-21/thingyan-game/issues/33). Fits CHARACTERS §8 (Thura: goggles down in a fight, face ×1, the toughest kid) and the no-drawback decision.

**Decisions**
- Numbers as proposed: `goggleFaceK 1.0`, `goggleSoakK .4`, `thuraK .8`, all in `?tune`.
- **Where you buy them (T6, not T8):** a market stall on day 2 (the betel uncle's neighbour), price 500 ks from **Thingyan pocket money** — Mum gives 1,000 ks on the day-2 morning when she allows the market (2-1). That is the only money in the game; `save.js` gets `S.money` and `S.goggles`. Never a goal line; a kid at the stall wearing them is the hint. T6 owns this.
- T8 scope = war.js only: `soak()` reads `k.goggles` / `k.toughK`, HUD pad **G** (uses cast.js `goggles` one-shot, ~.9 s, no firing meanwhile), Thura + the ④ goggles kid down by default, town kids up, `?goggles` to test, the flat 「ဖျန်း」 + lens flash feedback.
- Branch `claude/goggles`. Plan file first. Acceptance = the issue's list (damage.cjs −.08 vs −.12, Thura outlasts everyone in `?auto`, overlay light under 40 face hits, up/down reads).

### ✅ Result (Fable review 2026-11-07 · PR #38 merged)
- `TUNE.goggleFaceK 1 · goggleSoakK .4 · thuraK .8` (`?tune` 「မျက်မှန်」). Face pump stroke: plain −.12 · goggles down −.08 · Thura −.064. Player overlay with goggles down: no sting, film ×.34 under 40 face hits.
- Thura (B0) and the ④ goggles kid (B1) fight with cast.js goggles down, push them up at rest / OUT. Town kids' goggles hat = `null`, no effect. Flat 「ဖျန်း」 + lens flash on a shielded face hit.
- G key + 「မျက်မှန်」 pad only when owned: `?goggles` (survives the start card; `?goggles=0` removes) or `S.goggles` from the story save (key `thingyan.v6`) — **T6 sets it at the stall**.
- `docs/water/goggles.cjs`, `goggles-*.jpg`; damage.cjs + 3 rounds re-run; console 0; 375 px pad row fits.

## T9 Kids move quick and nimble (issue #34)

Spec: [#34](https://github.com/aungpyaenyein-21/thingyan-game/issues/34).

**Decisions**
- **chibi.js is open for this task** (T4 is merged): kid `gait` 1.15 → ~1.45, new `jog` loop (f ~2.0, A ~.6), the hop-skip flourish. Targets: player kid walk ~1.6 m/s, jog ~2.6, run ~3.8. Adults/elders unchanged.
- world.js player move: accel to full speed ~.1 s, stop ~.08 s, turn ~.08 s, stick bands walk / jog / run (jog is the default band), `?tune` for all of it.
- Camera: bump CAMERA.md look-ahead if the kid runs off the leading edge (lookRun 2 → ~2.6) — update `docs/CAMERA.md` §3 numbers in the PR.
- Re-run T3's `?auto` and `damage.cjs` after: the pump's 6 m range vs the new run speed must still feel fair; if kids now outrun the stream, raise `WEAPONS.pump.range` to 7 and say so.
- cast.html tics must not change (regress.cjs from T4).
- Branch `claude/speed`. Can run now, in parallel with T8 (no shared files) — but **not** with T10 (both touch chibi.js): T10 waits for this.

### ✅ Result (Fable review 2026-11-07 · PR #39 merged)
- Kid walk 1.14 → **1.59**, jog **2.62** (new loop, the keyboard default), run 2.74 → **3.81** m/s at `KID_GAIT 1.6`; full speed in .1 s, stop in .06 s, 90° turn .06 s. All in `?tune` 「လှုပ်ရှား」 (`MOVE` + `KID`), `W.move` for checks.
- Lean with speed; hop-skip on the run is pose-only (NPC kids 3–5 s, player ~6 s, never mid-turn). `carry` / `push` keep the old kid gait 1.15 on purpose.
- Camera `lookJog 1.6` (CAMERA.md §3); `lookRun` stays 2. Pump range stays 6 m (hit rate 2.64 vs 2.5). regress.cjs 0 tics differ. Measured in the pane: jog 2.62 / run 3.81, stop ≤ .15 s, console 0, fps ≈ main.
- Frames: `docs/speed/seq-*.jpg`, `stride-*.jpg`; `docs/speed/check.cjs`.

## T10 Talk director (issue #35)

> v6.1 (2026-11-02): the day-1 opening is a 9-line cinematic at home and a 22-line scene at the house front (SCENARIO §3) — T5b plays them through story.js; the per-speaker cuts come from T10. Scenes A/B are the first real test of the director: plan the `shot` data with those two scenes in mind.

Spec: [#35](https://github.com/aungpyaenyein-21/thingyan-game/issues/35).

**Decisions**
- **CAMERA.md §2 `talk` changes**: not one held two-shot but per-line shots. `talkShot(speaker, listener, kind)` in camera.js, kinds `ots | two | close | wide`, default `ots`; same speaker twice = hold; 3+ people = `wide` first line then `ots`; cut when the box advances, glide .35 s; `release()` after the last line. Collision fallback flips sides, then `two`. I will update CAMERA.md after the PR.
- Gestures live in **cast.js** (`point`, `hips`, `scratch`, `nod` next to `shrug/scold/bow`), the **mouth rhythm in chibi.js** (`p.mouth` flaps while `hud.typing`); chibi.js is open after T9 merges.
- Line data `[who, text, { face, act, shot }]` — **T5 writes story.js in this format from the start** (I'm telling the T5 session now); T10 makes the options do something. Until T10 lands, hud.talk ignores the options.
- Listener: head/eyes on the speaker, nod every ~3 s, emote on `{ react: 'bang' | 'drop' | 'heart' | 'note' }`.
- Skippable; after a fast tap-through the camera and poses must be sane (acceptance item).
- Branch `claude/talk`, after T5 and T9 merge. Owns camera.js (talkShot), hud.js (onLine / typing), cast.js gestures, chibi.js mouth, a talk director module (`yangon/talk.js`), and the one scene wiring in main.js.

**Review 2 (2026-11-07, issue comment — T5/T9/T12 merged, story v6.1)**
- Line object = story.js's `{ face, act, cue, voice }` **+ `shot`, `react`** (and optional `to`). `voice` → no cut; the line after a `cue` defaults to `wide` once.
- Listener rule: the last other speaker in the scene (first line: the nearest cast member); the player's own lines frame the player.
- Lines auto-advance (`hold()` 2.4–4.5 s): cut + text together, mouth ≤ hold, gestures ≤ 1.6 s (not `bow`/`lift`); under `zone.fast` no glide, no gesture.
- Acceptance scenes = **today's** 1-1 (Bwa Bwa, indoors — the home is a two-wall room, shots only in the open half) and 1-2; T5b's Scenes A/B (9 + 22 lines) are the real test after. The home lane is 3 m: `ots` along the lane, `two` fallback across it.
- Non-story `talk()` (shops, tea shop) gets the director too: speaker = `W.talkWith` unless the name is the player's.
- Order: **T10 → T6.5 (chibi.js) · T10 → T5b (main.js)**; T8's one cast.js export line rebases.

### ✅ Result (2026-11-08, PR #43)
- `yangon/talk.js` director + camera.js `talkShot / releaseTalk` (`ots / two / close / wide`, 180° side per scene, wall + room + **people** pull test, fallback chain), hud.js typewriter (28 clusters/s inside `hold()`), chibi.js mouth flap (≥ .6 s), cast.js gestures `point / hips / scratch / nod`, `?tune` 「စကားပြော」, `?talk=0` = the old two-shot.
- Review 1 fixes: people block a shot; wides only after cues that move people (`bike maythu peek home back lift polish`) and never past `wideMax` (→ ots).
- Open: portrait ots `.36 / .6` until a real-phone check (CAMERA.md §7, design session) · 6 / 408 wall-test shots still blocked (Cho Cho's peek 225°, tea-shop boss 315°) · 1-1 title card overlaps Mum's first line (→ T5b) · gesture lost in 1-2-02 after life.js's walker reset (fast path).

## T11 Home rally (issue #36)

Spec: [#36](https://github.com/aungpyaenyein-21/thingyan-game/issues/36). Fits DIRECTION's "adults 20%": a cameo event, not a system.

**Decisions**
- Trigger, barrage, rules exactly as the issue (once a round, not in the first 30 s, not when decided; 2–4 adults, 25–30 balloons over 6–8 s, landing rings .6 s ahead, −.25 and never below .1 grit, `canOut` false).
- The event's adults are `immune` (hittable, no grit, no foul, no schedule change) — **not** `protected`; rules.js keeps "sitting / elders / monks are protected" for everyone else. Kids' silence rule stays; adults may shout.
- ai.js gains `duck` (visitors scatter out of rings, behind walls/drums) — reuse for T6's ambushes later.
- `?mode=away` mirrors it against the player; `?rally=force` for testing.
- Branch `claude/rally`, **after T8 merges** (both edit war.js `soak` / HUD). Plan file first.

---

### ✅ Result (2026-11-09, PR #44)
- war.js `RALLY` (`adults [3,4] · balloons 28 · dur 7 · range 16 · grit .25 · floor .1 · canOut false · warn .6`), trigger in `teams()` (`left / outs / late`, once a round, ≥ 30 s, not when decided), `?rally=force`; 3–4 `bean` adults outside `kids` (immune: wet only), `lobPath` throws with landing rings; `burst()` rally branch (home kids cosmetic, OUT kids skipped, visitors floored at .1); a street strip behind the lot's back edges; the call = world bubble + a 1 s look from the lot at their faces, then `#msg`. ai.js `duck` from the in-flight list. `?tune` 「ရပ်ကွက် လူကြီး (T11)」. `docs/water/rally.cjs` asserts (lot / away / alley).
- Fixed on the way: `roundOver()`'s win counting had been swallowed by a `//` comment.
- Open → T3b: 2 `rest` snags near ④'s stand (pre-existing on main).

## T5b Day 1 rework (issue #40)

Spec: [#40](https://github.com/aungpyaenyein-21/thingyan-game/issues/40) + its two comments (no pumps on day 1; the day-1 kit table) — the creator's handwritten script, transcribed and checked. **SCENARIO v6.1 §3** is the authoritative scene list (1-1 … 1-9); CHARACTERS v1.3 has the kit and the new facts (the bowl is Grandpa's, Saya Gyi won't build this year, ကြီးမေ off-screen). Lines in SCENARIO marked 💭 are Fable's drafts — **ask the creator for the final wording before coding those** (issue #40 thread); everything else is verbatim.

**Prereqs** — T5 merged (✅ #32). **T12 merged** (the lane anchors move; place the day-1 spots once). T10 preferred (the opening is a dialogue scene — with T10 the camera cuts to the speaker; without it, `W.talkWith` framing). Plan `docs/plans/T5b.md` first. Branch `claude/day1b`.

**Files** — `yangon/story.js` (scenes 1-1 … 1-9 + `out`), `yangon/main.js` (day-1 flow), `yangon/day.js` (`STEPS[1]` = nine steps, `BEFORE`, `PHASE_OF`), `yangon/save.js` (`S.step` ids; bump KEY — day-1 saves from T5 are wiped), `yangon/set.js` (the house-front bench; **remove** ④'s fence `L.FENCE4` / `L.LAND4` and the lot's bowl seat stays for day 4), `yangon/mandat.js` (seat unchanged), `cast.js` (gear toggle: `pump` / `can` off, day-1 kit on), `yangon/hud.js` (nothing new expected). Not: `world.js` `camera.js` `chibi.js` `war.js`.

### T5b-1 — only as far as the creator's script (2026-11-15, creator)
> 「1日目の分のスクリプトがないから、今ある僕が教えてあるスクリプトだけまでに物語を作って…どんな感じになってるかを見てみたい」 — build the story **up to line 31** first so the creator can see how it plays; the rest of day 1 (1-3 … 1-9) waits for the creator's next script and becomes T5b-2. The table below stays the target for T5b-2; for T5b-1 only these rows apply.

**Steps** — `STEPS[1] = ['pro', '1-1', '1-2', 'wip']` (`PHASE_OF`: pro / 1-1 morning, 1-2 / wip day). The old T5 scenes 1-3 … 1-8 stay in the code **untouched and unreachable** (T5b-2 rewrites them); don't delete, don't fix.

| step | build |
|---|---|
| `pro` Prologue (~15 s, no lines, tap skips) | morning light, the house front: a **bamboo bench** by the door (`set.js`, a new solid prop next to `HOME_OUT`, out of the walking line) with the **silver bowl** on it · title 「သင်္ကြန်ပွဲ」 over it · Bwa Bwa sits/stands at the bench, plays a polish action on the bowl (reuse T5's `polish` cue motion), puts it down, walks in through the door · camera then cuts inside → the 「ရက် ၁」 card → 1-1 |
| `1-1` Scene A (lines 1–9) | inside, Mum + Bwa Bwa + hero, the talk director (T10) cuts per speaker · faces: 2 `sly` (+ Mum `hips`), 3 `worry`, 7 `pout`, 9 `pout` then `ok`-ish (`nod` gesture, slow/reluctant) · `[သား/သမီး]`: lines 1 and 5 say 「သား」 for a boy hero, 「သမီး」 for a girl (a `{son}` token in story.js; the save has no gender yet → add `S.girl` default `false`, `?girl` sets it) · after line 9 the hero is free: T5's walk / run / jump hints on the way to the door · the door's E 「အပြင် ထွက်」 |
| `1-2` Scene B (lines 10–31) | starts **as soon as the hero steps out** (no walk-to-trigger): the hero stands by the door, the bench + bowl in view · cue **ngazwe**: Nga Zwe runs up from the lane, **empty-handed** → 10–13 (12 with `scratch`) · cue **maythu+chocho**: May Thu and Cho Cho walk up **together** → 14–18 · cue **bike**: Phoe Kyaw last, on the bike with two buckets, bell (`ring`) → 19–31 (21 `shock`) · on each arrival that kid **shows their splash once** (May Thu a balloon `lob` into the lane, Cho Cho a toy-gun `squirt`, Phoe Kyaw a bucket `splash`; short, game time, no hits) · goal 「ငါတို့ ဘာသာ ငါတို့ ဆောက်မယ်」 after line 25 · after 31: Cho Cho `point`s down the lane and walks off, the gang follows ~3 s → `wip` |
| `wip` stop | an end card: head 「ဆက်ရန်…」, body 「ရက် ၁ ရဲ့ ကျန်တဲ့ အပိုင်း — script စောင့်နေ」, two buttons: 「အစက ပြန်ကြည့်」 (`?new`, reload) and 「လမ်းလျှောက်ကြည့်」 (close the card; free roam in day 1's range, the gang standing at the house front, the bowl on the bench) · a reload at `wip` shows the card again |

**Day-1 kit (no steel pump on anyone)** — `cast.js`: the pump / jerry can become a gear option that is **off on day 1** (e.g. `makeCast(id, emit, { kit: 'day1' })`; war.html and day 2+ keep today's default). Day 1: hero = bucket (the player's only tool, `tools: ['bucket']`) · Nga Zwe = nothing · May Thu = balloon (bag + one in hand) · Cho Cho = toy water gun (chibi `tool: 'gun'`, small, not a pump) · Phoe Kyaw = bucket in hand + two buckets on the bike. Thura / ④ kids are not in T5b-1.

**Lines** — all 31 **verbatim** from SCENARIO §3 (copy from SCENARIO.md, never retype); `( )` notes → `{ face, act }`, never text. **Reading time**: no line leaves before it's typed and readable — for these scenes `hold` = typing time + max(1.6, chars × .05) s, capped at 8 s (line 19 is long); a tap still skips. Scene A ≤ 60 s, Scene B ≤ 100 s total at that pace (arrivals included).

**Save** — keep KEY `thingyan.v6` (war.js reads `S.goggles` from it), bump `fresh().v` → `61` and accept only `v === 61` (T5 day-1 saves start fresh). `?day=1&step=pro|1-1|1-2|wip` works; a reload mid-scene restarts that scene.

**Not in T5b-1** — 1-3 lend, missions, five o'clock, the gone beat, night · `world.js` `camera.js` `chibi.js` `war.js` `talk.js` (if one of them blocks you, stop and report — don't patch) · TASKS.md / SCENARIO.md.

**✅ Done means (T5b-1)**
- `?new` → pro → 1-1 → 1-2 → wip card, console 0, `docs/day1b/check.cjs` with asserts:
  - every one of the 31 lines shown verbatim, in order, with the right speaker (read from `hud.onLine`, compared against the SCENARIO.md table parsed at run time)
  - arrival order Nga Zwe → May Thu + Cho Cho → Phoe Kyaw, each hidden before its cue
  - no visible pump / jerry can on any cast member; the kit table holds; Nga Zwe's hands empty
  - the bowl on the bench in pro, 1-1 exit, 1-2 and wip; Bwa Bwa inside during 1-1
  - Scene A / Scene B durations at reading pace (`fast` off) within the budget above
  - `?girl` → lines 1 and 5 say 「သမီး」
  - `?day=1&step=1-2` and a reload at 1-2 / wip work
- Screenshots `docs/day1b/`: pro (title over the bench), 1-1 ×3 (Mum, hero, Bwa Bwa speaking), 1-2 ×4 (each arrival + the whole gang), wip card, one at phone 375×667
- `docs/plans/T5b.md` (plan for T5b-1 first, then Results) + PR

### What changes, scene by scene (SCENARIO §3 has the lines)
| scene | build |
|---|---|
| Prologue | title over the house front: the bowl on the bamboo bench, Bwa Bwa polishes it and goes in (15 s, no lines) → cut inside |
| 1-1 Scene A | 9 lines at home, Mum + Bwa Bwa + hero, faces per the acting column (`sly` `worry` `pout` `ok`) · then the walk/run/jump hints on the way out (T5's) · `[သား/သမီး]` from the save's gender |
| 1-2 Scene B | the hero steps out → **Nga Zwe walks up** (empty-handed) → **May Thu + Cho Cho together** → **Phoe Kyaw last** on the bike with two buckets, bell · 22 lines · each kid's kit visible on arrival (balloon / toy gun / buckets) · goal 「ငါတို့ ဘာသာ ငါတို့ ဆောက်မယ်」 after line 25 · **no weapons tutorial** |
| 1-3 the lend | E 「ဖလား ယူ」 at the bench (carry `pick`, the bowl is `hand`) → walk to Nga Zwe → E 「ငဇွဲကို ပေး」 (carry `give`) · Nga Zwe holds it all day (his splash = scoop and fling, water from the bowl: reuse the cast `splash` anim with the bowl in `handR`) · goal 「ချိုချို နောက် လိုက် — ပစ္စည်း ရှာ」 |
| 1-4 … 1-6 | M1–M3 as T5, **player tool = bucket** (the balloon is gone; `setTool('bucket')`; the M1 jet into the rope bucket becomes a bucket throw upward — same hit test) · each mission opens with a Cho Cho line 「ချိုချို သိတယ်၊ …」 pointing at the house (creator wording; 💭) |
| 1-7 five o'clock | before the lift: Nga Zwe **sets the bowl down at the lane edge** (a fixed spot `BOWL_LEFT`, carry `place` on a ground target) to help carry the lights; camera `focus(bowl, { dist: 5, t: .4 })` for 2 s, then on · `mandat.add ×4` · Saya Gyi 「ဟွန်း… မဆိုးဘူး」 · **Bwa Bwa does not come** |
| 1-8 gone | hero's line → Nga Zwe pats himself, `earBlush` → goal 「ဖလား — လမ်းထိပ် ပြန်ရှာ」 → the five run back (player-controlled, the gang follows) → `BOWL_LEFT` empty → **a far cut**: a kid with goggles on his forehead and a veg basket (a `bean` with Thura's look, unnamed) walks out of the lane's east end with a glint in the basket (the bowl mesh, `visible` in the basket for 3 s) → the player may chase → Mum's voice 「`{name}`! ၅ နာရီ!」 at the range edge (day.js `out` reused, no walk-back needed — the kid is gone) → the three v6 promise lines → goal 「ဖလား… ဘယ်သူမှ မပြောရ」 |
| 1-9 night | the bench is empty (visible walking in) · Bwa Bwa's day question (💭 wording) · two answers (💭) · 「အင်း」 · ears red either way (until the creator says otherwise) · sleep → 「ရက် ၂ — မကြာခင်」 |

### Rules of thumb
- Lines verbatim; acting notes become `{ face, act }`, never text. Kids 「ငါ/မင်း」, Cho Cho by her name; `[သား/သမီး]` resolved from the save.
- Scene A and B are long (9 and 22 lines) — they are the exception to "30 s per scene": auto-advance stays (tap skips), but **a line never disappears before its reading time**. Keep each under 90 s total.
- Water in every mission still holds; the bowl is Nga Zwe's water tool all day so the player sees it constantly (the forgetting lands because of that).
- Nothing in 1-8 lets the player catch the kid; Mum's voice is the wall, not an invisible one.

### ✅ Done means
- `?new` → Prologue → 1-1 … 1-9 → 「ရက် ၂」 in 12–16 min (I measure); one screenshot per scene; Scene A ≤ 60 s, Scene B ≤ 90 s at reading speed
- Every non-💭 line appears verbatim (node one-liner like T5's); the 💭 lines use the creator's final wording from the issue thread
- The bowl is in Nga Zwe's hand in the 1-4 / 1-5 / 1-6 screenshots; at the lane edge in 1-7; gone in 1-8; the bench is empty in 1-9
- No steel pump on any kid on day 1 (`cast.js` gear off); the kit matches the table
- `?day=1&step=1-8` loads straight into the run-back; reload mid-day resumes; phone 375; console 0; `docs/plans/T5b.md` + PR

### Don't
Day 2+ (T6 — the pump stall, Bwa Bwa's 2-1 look) · `world.js` `camera.js` `chibi.js` `war.js` · the talk director itself (T10) · commit unless asked

---

## T23a Day 1 rebuilt to the script — flow, scenes, list, time of day (creator, 2026-12-13)

**Why.** The creator wants to see day 1 as written — the motions and the lines — before anything else ("まず動きとセリフを見てみたい"). Source of truth: `docs/script/DAY1.md` (12 scenes, 35 corrections at its top, and a "gameplay to fix" section) + `SCENARIO.md` v7 §3 (1-1 and 1-2 lines 1–30, the day's order and times). Where they differ, DAY1.md wins. Models: the glb hero (T19–T21) as he is; everyone else stays on today's procedural chibi / beans — new models come later. **Depends on T21** (`claude/motion`, the day-1 motions) being merged first; branch from main after that.

**Scope of T23a: the whole day plays end to end; the five activities are stubs** (T23b/T23c build them). A stub = go to the right person/place → that scene's opening lines → one interaction 「(mission — နောက်မှ)」 that hands you the item → the scene's `[ပြီးရင်]` lines → May Thu's ✓ line. So the creator can walk the full day and judge every line and motion now.

### 1. Steps, save, picker
- Steps (day 1): `pro, 1-1, 1-2, 1-3, 1-4, 1-5, 1-6, 1-7, 1-8, 1-9, 1-10, 1-11, done`. 1-2 includes the huddle continuation (DAY1 scene ၃, lines 31–36) and May Thu's list. Update `day.js` `STEPS`, `STEP_LABELS`, `PHASE_OF`, `BEFORE`, `debugStart`, the ⚙ scene picker (T13), and the dispatcher in `main.js`. Replace every string compare on steps (e.g. `S.step >= '1-3'`, breaks at `1-10`) with an index compare on `STEPS[1]`.
- New save version (`v: 70`): old saves start fresh. Keep `girl`/`name`/`look`.
- Remove the old flow that no longer exists in the story: the five-o'clock "bowl from Bwa Bwa" cue, the bowl throw over the fence (`throwBowl`/`slip`/`afterThrow`, the `power` bar use), the `ding`/`kid4` voice, the `pinky` cue, the old M1 water-fill bucket, the M2 roof splash, the M3 `bulbs.js` + shield (`bulbs.js` can be deleted; keep `pulley.js` for T23b). Delete their story lines.

### 2. Lines (`story.js`)
- All lines verbatim from DAY1.md / SCENARIO v7 — never paraphrase. Columns map to the line options: `ဘယ်သူ` → who (ids from the table: hero, mom, bwabwa, ngazwe, maythu, phoekyaw, chocho, sayagyi, auntsein, ubatin, vendor, kozaw, grocer, htoohtoo, umyint, thura), `ဘယ်သူ့ကို` → `to`, `မျက်နှာ` → `face`, `သရုပ်ဆောင်ပုံ` → `act` (a T21 motion where one fits, table below), `(အသံ)` → `voice`. `—— … ——` rows → cues. `[A ရွေးရင်]` branches → menu choice. `[mission စ]`/`[ပြီးရင်]` etc. → beats.
- Placeholders: `{နာမည်}` → `{name}`, `[သား/သမီး]` → `{son}` (exists), add `[ဗျ/ရှင်]` → `{polite}`, `[မင်း/နင်]` → `{you}`, `[မောင်/မ]` → `{mr}`, by `S.girl`. 1-1 line 5 (`…ဗျ`) becomes `{polite}`.
- 1-1 line 8 is the v7 wording (「…ကိုယ့်ရပ်ကွက်ထဲမှာပဲ ဆော့…」). 1-2 ends at line 30 (old line 31 「ဘာလိုချင်လဲ လာ လိုက်ခဲ့」 is gone).

### 3. Motions (T21 names → where)
| DAY1 action | motion |
|---|---|
| huddle, heads together (1-2) | `huddle` loop; Bwa Bwa's line 31 → hero `anim.away` |
| May Thu shields her book from the splash (1-2) | `shield` |
| May Thu opens / shows / closes the list (1-2, ✓ lines) | `showbook` / `closebook` / `note` |
| hero hands the bowl, head down (1-3) | `offer`; Nga Zwe gets tool `bowl` and keeps it in hand all day until 1-9 |
| glance where Bwa Bwa went (1-3) | `glance` |
| Nga Zwe splashes with the bowl (1-3, 1-4, 1-7) | `play('splash')` with tool `bowl` |
| shout up to Auntie Sein (1-4) | `shout` |
| Nga Zwe hand to the ear (1-4) | `hark` |
| tiptoe (1-5) | `sneak` loop (wired to input in T23b) |
| May Thu whispers (1-5) | `whisper` |
| two-person carry (1-5) | `anim.share` + `carry` loop (object in T23b) |
| Nga Zwe jump-reach (1-6) | `leap` |
| hero gives the first sprig to Bwa Bwa (1-6) | `handover` |
| hand the lights up (1-7) | `handup` |
| fist in the air (1-9) | `cheer` |
| Nga Zwe sets the bowl down by the lot (1-9) | `setdown` |
| bare-hand splash (1-9) | `handsplash` |
| the whistle — everyone stops (1-9) | `anim.hold` |
| Nga Zwe pats himself down (1-10) | `patdown` |
| startled (1-10, all five) | `startle` |
| point 「ဟိုမှာ」 (1-10) | `point` |
| Nga Zwe's fist (1-10 line 10) | `fist` |
| walk home / head down (1-10, 1-11) | `anim.droop` / `anim.away` |
| catch Mum's towel (1-11) | `catch` |
| sit on the floor with Bwa Bwa (1-11) | `floor` loop |
| sleep (1-11) | `sleep` loop on `home.mat` |
Motions built for the glb only fall back on the chibi as T21 made them; don't build new ones here.

### 4. Quarter ①, time of day, roaming
- Day 1's range = the whole built map (correction 15). Remove the `R1` restriction for day 1 (keep the mechanism for later days).
- Fixed order with times (correction 27): 1-4 「မနက် ၉ နာရီ」 → 1-5 「မနက် ၁၀ နာရီ」 → 1-6 「မနက် ၁၁ နာရီ」 → 1-7 「နေ့လယ် ၂ နာရီ」 → 1-8 「ညနေ ၄ နာရီ」 → 1-9 「ညနေ ၅ နာရီ」. Each activity starts with a time card (`day.title`-style, short) and moves the sky (`W.setTime`) to that hour; `#where` shows it.
- Between activities the player roams freely (shops, tea shop, barber, tailor stay usable). The goal line = the next list item (「မေသူ့ စာရင်း — ပိတ်စ (အန်တီစိန်)」 …). Only the next activity's spot is live; the gold marker + minimap dot point at it.
- The gang follows the hero loosely between activities (existing follow behaviour is fine); they gather at the activity's spot when it starts.

### 5. May Thu's list (HUD)
- After line 33 (「ကဲ ပြီးပြီ။ ဆယ့်တစ်ခု။ ဒီနေ့ ခြောက်ခု။」) a paper opens full-screen-ish: torn notebook page, handwritten-looking, the exact text from DAY1.md scene ၃ (today's six grouped မနက် / နေ့လယ် / ညနေ ၅ နာရီ; 「နောက်မှ」 five greyed; `?` entries), a water blot in one corner. Tap/E closes it → it shrinks to a small pinned paper at the screen side (not covering the goal line or the tool pad; check phone landscape, T17). Tap the pin → open again.
- Each item gets ✓ when May Thu says 「… — ရပြီ။」. Tapping an item on the open paper flashes its place on the minimap.
- Mobile + desktop; Myanmar font; no horizontal overflow at 375 px.

### 6. Scene notes (beyond the lines)
- **1-2 huddle**: five kids in a ring (`huddle`), murmur sound, May Thu writing; Bwa Bwa comes out with umbrella + beads, line 31/32, walks off toward the monastery (she is seated there in 1-6 and back home in 1-11). Card 「၁၅ မိနစ် အကြာ」, the passing kids' bucket on the ring (Phoe Kyaw soaked, keeps eating; May Thu `shield`), card 「နာရီဝက် အကြာ」, list.
- **1-3**: bowl on the bench, E 「ဖလား ယူ」 → `offer` → Nga Zwe's bowl splash on the hero (from the water pot by the bench) → bench stays empty for the rest of the day.
- **Stubs 1-4 … 1-8**: NPCs at their places — Auntie Sein (balcony), U Ba Tin + Shwe Wa (side lane), U Myint/Htoo Htoo are T23c (stub 1-6 at the school tree, then Bwa Bwa at the monastery for the handover lines 7–10 — those are real in T23a), Ko Zaw as a bean at `L.LIGHTS`, the grocer as a new bean at the grocery (13.6, 5.2). Each delivered item appears as a pile at the lot (`mandat.drop`; add piles/parts for `padauk` and `flags`).
- **1-9**: back at the lot with all six → menu 「နောက်နေ့ ဆက်သွားမလား」 (ဟုတ် / ခဏ) — 「ခဏ」 = keep roaming, ask again next time at the lot. Then lines 1–2, Nga Zwe `setdown` at the lot's road edge with a 2 s camera hold on the bowl (no line), card 「တစ်နာရီ အကြာ」, all six parts up (`mandat.add`), lights on + a Thingyan song from the speaker (any track already in `audio/` that fits; if none, the crowd bed — note it), the five splash each other (Nga Zwe `handsplash`), **in the background** Thura (cast `thura`, with a veg basket and goggles) walks along the road past the bowl and it is gone after he passes (no line, no camera), whistle → everyone `anim.hold`, Cho Cho behind Nga Zwe, Saya Gyi's line, Phoe Kyaw's long bell, lines 4–5.
- **1-10**: lines; the player walks to the spot → empty → five `startle`; at the lane's east end the far shot of Thura turning the corner with a glint in the basket (+ bystanders splashing him — the glint); Cho Cho `point`; the player may chase → Mum's voice 「{name}! ၅ နာရီ!」 at a short range edge (reuse `range`/`out` with a temporary polygon); lines 8–10; the five walk home (`droop`).
- **1-11**: night; the empty bench on the way in; Mum's towel (`catch`); Bwa Bwa on the floor with beads, the padauk on the shrine shelf; the choice (ပျော်တယ် / …) → the hero's line for that choice; 「အင်း」; red ears (glb: `face('lie')`); `sleep`; card 「ရက် ၂ · အကျနေ့」 then the existing 「မကြာခင်」 end card (day 2 not built).

### 7. Checks
- Rewrite `docs/day1b/check.cjs` to parse the lines from `docs/script/DAY1.md` (+ SCENARIO v7 for 1-1/1-2 lines 1–30) and play pro → 1-11 with `zone.next()` (stubs included), asserting every line verbatim, in order, with the right speaker; girl variant for the placeholders; the list opens/pins/ticks; the time cards in order; the "next day?" menu; `?step=` for every step. Update `docs/mood`, `docs/restart` (picker list), `docs/landscape` (the list paper on a phone), and fix or retire the step references in `docs/day1`, `docs/talk`, `docs/ward`, `docs/speed` (retire = delete the script and say so in Results).
- With `?glb=art/private/hero-rig.glb` and without: 0 console errors through the whole day.
- Screenshots for review: one per scene at its key moment (+ the list open / pinned, phone and desktop). Without the glb in the repo screenshots (licence rule); glb screenshots go outside the repo.

### 8. Process
Plan first (`docs/plans/T23a.md`: files, the step/scene table, the list UI, how stubs plug into T23b/c) → Opus review → build → Results → review.

## T23b Day 1 missions M1 shopping + M2 cat search

Replace the T23a stubs for 1-4 and 1-5 with the real missions (DAY1.md scenes ၅ and ၆, corrections 9 and 13).
- **From the T23a review (#74):** 1-4 line 1 frames the hero and Phoe Kyaw with Auntie Sein cut off on her balcony; frame the shouted exchange so the balcony is in shot (a low upward two-shot). The `docs/day1b` camera assert (speaker/listener rays + middle-80 %) must stay green.
- **M1 (1-4)** — port the 2026-10-28 shopping errand (`git show 0cc2f44:yangon/main.js` ~lines 69-93 and 431-489; `pulley.js` is still in the repo, unimported): money in the rope bucket → Auntie Sein's shouted list with street noise (line 4 as written; add real noise SFX from `audio/` — horn, bike bell — under the gaps) → the vendor's cart: one pick from each sound-alike pair (ချဉ်ပေါင်ရွက်/ကန်စွန်းရွက်, ခရမ်းချဉ်သီး/ခရမ်းသီး, ကြက်ဥ/ဘဲဥ) via `hud.menu`; Cho Cho's line 6 mid-way; a wrong pick → line 7 from the balcony, swap it → the veg into the bucket → `pulley()` → eggs → line 8 variant by eggs (0 broken / some broken) → the cloth comes down → May Thu line 9. Nga Zwe's bowl splash at the vendor (the vendor sprinkling her greens). Today's state machine replaces `S.q.cloth`/`hud2`/`gotPart` with `MISSION` + the T23a list.
- **M2 (1-5)** — port the cat search (`git show fd5d5fa:yangon/main.js` ~230-346, 546-566): wet paw prints, meows (+ the off-screen meow cue), three perches **re-measured for today's map** (T12 moved things), running scares her from further away, the last perch: dried fish from the vendor (line 7) → put it down (`pick` to ground) → back off (`anim.back`) → wait still outside the ring (trust meter; Phoe Kyaw's munching drains it — line 8) → she comes down, eats, shakes (drops on Cho Cho), follows → U Ba Tin lines 9–10 → **two-person carry** of the amplifier with Phoe Kyaw (`anim.share` both sides; Phoe Kyaw on the chibi) to the lot.
- **Readability (DAY1 gameplay note, creator):** the cat search was hard to follow. Make it obvious *when* she will bolt and that you must go slowly: a visible alert ring around her that grows as you get close / fast; her ears and tail go up a beat before she runs; the hero switches to `sneak` automatically inside the ring (or a clear 「ဖြည်းဖြည်း」 prompt); a step hint at each stage. The creator will judge it by playing.
- `sneak` (T21) with the bucket in hand crouches so low the bucket drags on the ground (Opus review of the T21 filmstrips): make the sneak a lighter crouch / tiptoe with the bucket clear of the ground.
- Checks: extend `docs/day1b` (or a new `docs/day1m/check.cjs`) to play both missions through, including a wrong veg pick and a scared cat.

## T23c Day 1 missions padauk + M3 helping Ko Zaw + paper flags

Replace the T23a stubs for 1-6, 1-7 and 1-8 (DAY1.md scenes ၇, ၈, ၉; corrections 17, 19, 22, 28, 30).
- **From the T23a review (#74):** two residual blocked talk shots: 1-6 line 1 (only a wall and the speaker box in frame) and 1-8 line 1 (the grocer's back fills the frame, May Thu tiny). Fix them with the real staging; the day1b camera assert's allowance of 2 blocked rays then drops to 0. Also 1-11 line 2: Mum's body hides Bwa Bwa (the speaker); fix it in this task (small).
- **Padauk (1-6)** — port `git show 2964f55:yangon/main.js` ~392-427: the school tree (`L.SCHOOL_TREE`) is too high (Nga Zwe `leap`) → Cho Cho line 2 → Htoo Htoo (new bean: a small boy on the school swing) leads to his house behind the school → U Myint (bean on the porch step, `L.DAD`) lends the ladder (`L.LADDER_WALL`) → hero + Nga Zwe carry it (`anim.share`) → `raise` at the tree → `climb`/`onladder` (Phoe Kyaw holds the foot) → `hud.timing` ×3, each hit = `pluck`, a miss = branch sway + falling petals (Cho Cho chases them) → line 6 → the ladder stays at the tree → **to the monastery**: Bwa Bwa seated with beads (from T23a) → `handover` lines 7–9 → May Thu ✓.
- **M3 (1-7)** — new: Ko Zaw's lights stall in the market back lane (`L.LIGHTS`). Phase 1: take a coil from the stall → walk to the ladder → `handup` (×3; Phoe Kyaw holds the ladder; Ko Zaw moves the ladder pole to pole). Phase 2 「ပလပ်ခုံ စောင့် — ၃၀ စက္ကန့်」: a red ring round the plug box on the ground; market splashers walk in with raised buckets and a 「!」 over them; splash them before they reach the ring (they laugh and run); one that gets in soaks the plug → 「ဗျိ ဗျိ!」 Ko Zaw is shocked (cartoon: hair up, sooty face, smoke puff; no injury) and loses one of ⚡⚡⚡ → line 5; three = line 6 and phase 2 restarts; 30 s = all three strings light along the lane, vendors clap, lines 7–8. Nga Zwe helps drive splashers off with the bowl. The HUD always shows what to do.
- **Paper flags (1-8)** — the grocer (new bean at the grocery 13.6, 5.2), lines 1–6, sweets for all five (Phoe Kyaw eats at once). Just a short scene.
- New NPCs follow the beans' look rules (CHARACTERS §10 looks are 💭: pick something plain and Yangon; the creator will adjust).
- Ladder (T21 `climb`/`onladder`/`pluck`): the feet are not on the rungs and the body overlaps the rails from the front — put him on the rungs, in front of the rails, rung spacing matched to his steps.
- Checks: play all three through; M3 with 0, 1 and 3 shocks.

## T22 Remove the old story's leftovers from the game (creator, 2026-12-13)

The creator wants only the current story in the repo ("今日やった最新のやつだけ残して、他を全部きれいにしたい"). The docs are being cleaned in a separate branch (`docs/archive/` and the Gemini handoff are deleted; SCENARIO v7 takes `docs/script/DAY1.md`'s 35 corrections). This task is the game-code side.

**Remove**
- `yangon/downtown.js` (⑤ downtown map, the bus ride, the 「ရေပန်းခေါင်း」 quest — the v4 story; unreachable since T5).
- `yangon/boot.js`: always `import('./main.js?v=…')`; drop the `S.at === 'downtown'` branch and fix the header comment.
- `yangon/save.js`: the "v4 leftovers" block (`ITEMS`, `NEED`, `ERRANDS`, `WHERE`, `party`, `finish`, `travel`) — grep first; remove only what nothing else imports. A stale `S.at` in someone's save must be harmless (ignored).
- `sw.js`: drop `downtown` from the cached file list; bump `VERSION`.
- Comments that point at `docs/archive/*` (grep `archive/` in `world.js`, `yangon/set.js`, `yangon/life.js`, `yangon/main.js` …): the folder is going away — drop the pointer or say what the code does without it. Comments only; don't change behaviour.

**Keep** — everything the ward uses, including the ambient bus traffic in `life.js`, the shops/rooms, `brew.js`, `pulley.js`; `bulbs.js` stays for now (the new M3 replaces it in a later task).

**Conventions** — `?v=` chain up to `yangon.html` → `boot.js`; `sw.js` VERSION; `/* */` inside one-line expressions.

**Checks** — `docs/day1b/check.cjs` and `docs/mood/check.cjs` pass; `yangon.html?new` and `?debug&day=1&step=1-2` load with no console errors; `git grep -n downtown` shows nothing in game files. Restore any check screenshots that were only test runs.

**Process** — this is a small removal: write a short `docs/plans/T22.md` (the files and what goes), then implement in the same branch and fill in Results; Opus reviews the PR.

## T20 glb hero face — expressions from the creator's sheet (creator, 2026-12-06)
> 「終わったらそれを先にみたい… それがうまくいってから残りの4人をやる」 · 「ブランダー使わないでやってみて… あんまり良くなかったら、ブランダーでのを考える」 · 「画像通りできるの？」

**Inputs (never committed)** — `art/private/hero-rig.glb` (T19) and `art/private/maungmaung-expressions.jpg` (1200×884, 4×3 cells, the creator's image-AI sheet). Cell order, left→right, top→bottom: (1) calm smile · (2) very happy ∩∩ wide open smile · (3) shocked, wide eyes, "o" mouth, sweat · (4) worried, half eyes, out-slanted brows, wobbly mouth, sweat · (5) guilty, eyes to the side, flat mouth, **red ears** · (6) angry glare, brows in, gritted teeth · (7) sulking, half eyes, brows in, pout · (8) sly, eyes to the side, one brow up, small smile · (9) sad, half eyes, brows out, flat mouth · (10) splashed, `> <`, open mouth, water drops · (11) crying, `> <`, wobbly mouth, tears · (12) blink, mouth closed. Cell 1 ≈ the glb's own baked face.

**Approach (decided: no Blender, pixels from the sheet so it looks like the sheet)**
1. **Map the sheet onto the head.** Front-project the glb head (bind pose) and bake the sheet's face region into the model's UV space with a GPU pass (vertex shader places each head triangle at its UV, the fragment samples the sheet at the vertex's front-projected position), only for front-facing head triangles inside a soft face mask (eyes, brows, mouth; **not** hair, ears or the thanaka leaves — keep the glb's own leaves). Align each sheet cell to the head with a similarity transform from detected landmarks (both eye centres + mouth centre per cell; the cells drift a few px) and match its skin tone to the glb texture around the mask edge so the seam does not show.
2. **Split each cell into an upper zone (brows + eyes) and a mouth zone**, so the face system can mix parts. Upper patches come from the cell whose eyes/brows match (`normal/0`→1, `happy/up`→2, `wide/up`→3, `half/out`→4 or 9, `side/0`→5, `glare/in`→6, `half/in`→7, `side/one`→8, `></out`→10/11, `blink`→12); mouth patches by `mouth` part (`smile`→1, `wide`→2, `o`→3, `wobble`→4/11, `line`→5/9, `grit`→6, `pout`→7, `open`→10). Extras: `sweat` (3/4), `tear` (11), water drops (10) as small overlays; `redEar` tints the **ear** region of the texture/material (cell 5). Anything not in the sheet falls back to the nearest listed part — list the fallbacks.
3. **Runtime**: the hero's map becomes a render-target texture; on a face change (`faceKey` changes — rare), redraw only the face rect (scissor): base texture + upper patch + mouth patch + extras. No per-frame cost. Blink and the talk mouth flap must work at the existing rates (blink ~0.12 s; talk flap alternates closed/open). Mood (T16), `anim.face()` overlays, the wet face (T3) all go through the same `_faceNow` → parts → patches.
4. **Shipping the sheet privately**: a Node script `tools/pack-face.cjs` (gltf-transform or a small GLB writer) makes `art/private/hero-face.glb` = `hero-rig.glb` + the sheet as an extra image (+ the per-cell landmarks/zone rects as JSON in `extras`). The runtime reads it from the glb (so the T19b device file picker gives the creator faces with one file). No sheet in the repo, no sheet on the site. `?glb=` and the device picker both work with the packed file; an unpacked glb keeps the baked face (T19 behaviour).

**Files** — `gltfchibi.js` (+ a new `gltfface.js` if it keeps things clear), `chibi.js` only if a hook is needed (keep it a no-op without a model), `tools/pack-face.cjs`, a face lab `docs/glb/face.html` + `docs/glb/face.cjs`, `?v=` chain + `sw.js`, plan `docs/plans/T20.md`. Not: `story.js` `talk.js` `faces.json` (the procedural faces stay as they are). Never commit `art/private`.

**✅ Done means** — a side-by-side image: the 12 sheet cells vs the glb hero rendered front-on with the same 12 faces (screenshots in the scratchpad, not the repo); the same 12 at ¾ view; blink + talk flap GIF; Scene B talk-shot screenshots with `?glb=art/private/hero-face.glb` (Mum's news → sad mood stays, line 25 back to ok); landmark alignment error per cell (px); seam check (mean colour step across the mask edge); face change cost (ms) and memory (render target size); console 0; `docs/day1b/check.cjs` + `docs/mood/check.cjs` + `docs/glb/check.cjs` + `docs/glb/local.cjs` ALL PASS; `git ls-files art/private` = only `.gitignore`.

## T19b Load a model file from your device (creator, 2026-12-06)
> 「(က)でお願い」 — the creator wants to play the game with the glb hero himself. The Tripo file is licensed and must not be on the public site, so he keeps it on his own device.

**Build**
1. `#opts` (⚙ menu) gets **「🧍 မော်ဒယ်ဖိုင် ဖွင့်」** → a hidden `<input type="file" accept=".glb,model/gltf-binary">`. On pick: size ≤ 20 MB, parse it with `GLTFLoader.parse` and require a `SkinnedMesh` and a `mixamorigHips` bone (else a short Burmese toast 「ဒီဖိုင် မသုံးနိုင်ဘူး」 and nothing saved). If it passes, save the ArrayBuffer to IndexedDB (`thingyan` db, store `models`, key `hero`), set `localStorage['thingyan.heroGlb']='1'`, and reload (keep the current URL).
2. Boot (`gltfchibi.js`): `?glb=` still wins. Otherwise, if the localStorage marker is set, read the IndexedDB buffer and `GLTFLoader.parse` it into `HERO_GLB`. Any failure (no IDB, private mode, corrupt) → console warning, clear the marker, procedural hero. No marker → no IDB access at all (no cost for everyone else).
3. While a local model is active the ⚙ menu also shows **「↩ မူလရုပ်」** → delete the IDB entry, clear the marker, reload.
4. Works in the installed PWA on Android and iPhone Safari (file picker from Files/Downloads), portrait and landscape, buttons ≥ 40 px.
5. Nothing is uploaded anywhere; the file stays on the device.

**Files** — `gltfchibi.js`, `yangon.html` (two buttons + the input), `yangon/main.js` (handlers), `sw.js` + the `?v=` chain. Not: `chibi.js` logic, `story.js`, `talk.js`. Never commit `art/private`.

**✅ Done means** — `docs/glb/local.cjs`: set the file through the input (Playwright `setInputFiles` with `art/private/hero-rig.glb`), page reloads, `HERO_GLB` non-null and the hero is the glb (`ch.glb`), 「↩ မူလရုပ်」 appears; reload again → still the glb; press 「↩ မူလရုပ်」 → procedural hero, marker + IDB entry gone; a bad file (a PNG renamed .glb) → toast, nothing saved; no marker → no IDB open (spy); console 0; `docs/day1b/check.cjs` ALL PASS. Phone portrait + landscape screenshots of the ⚙ menu with the new buttons (procedural hero is fine for those).

## T20b Blank-face base + thanaka layer (creator, 2026-12-06)
> 「鼻の跡とか口の跡とか眉毛の跡とか… もともとの顔作りで、顔の形はあるんだけど… 目とか口とかは後で貼り付けた方がもっと自然」 · 「田中（タナカ）も消したい」 · 「顔の修正はローカルの方にやらせる」

**Why** — T20 pastes the sheet's features over a Tripo head that has the old face **sculpted into the mesh** (eye mounds with lid rims, brow ridges, lips, even raised thanaka leaves) and painted into its texture, so every new expression sits on top of the old shapes and their shading. Fix: a base model with a **blank face**, and everything on the face pasted.

**Input (never committed)** — `art/private/maungmaung-blank-rig.glb`: the creator's blank-face turnaround (no eyes, brows, mouth or thanaka; a small nose and ears kept) → Tripo multiview H3.1 + smart low poly (task `4b47aeb1…`) → auto-rig, Mixamo names (task `bf54de79…`). 6,591 tris, 23 joints (same skeleton as `hero-rig.glb`), 735 KB. The face is smooth except the nose bump. The expression sheet `art/private/maungmaung-expressions.jpg` and its `face-landmarks.json` are unchanged.

**Build**
1. Make the T20 pipeline work on the blank base: `tools/pack-face.cjs` packs `maungmaung-blank-rig.glb` + the sheet → `art/private/hero-face.glb` (replace the old one). Re-measure the front projection and the head/face anchors on the blank head (ears, fringe, chin; the leaves are gone from the model now, so they can't be anchors on the model side).
2. **Features layer**: brows + eyes (upper zone) and mouth from the sheet, as T20. **Do not paste the sheet's nose** — the model's own 3D nose stays (mask it out of both zones).
3. **Thanaka layer (new)**: cut the leaf shapes from sheet cell 1 (or the best-detected cell) once, paste them as their own layer under the features. It has its own visibility: on by default; hidden while the hero is `wet` (CHARACTERS.md: water washes it off) and back on the next day / on `restart`; an API `setThanaka(on)` for the story.
4. Skin match: the blank base's skin is now the background everywhere under the patches — tune the per-cell skin gain against it; the seam-step target is ≤ the model's own texture variation (T20 measured 13.2 vs 8.6; aim for ≤ 9).
5. Everything else stays as T20: mood, blink, the mood-aware talk flap, overlays, red ears, device picker / `?glb=`.

**✅ Done means** — side-by-side (sheet vs model, front and ¾) for the 12 faces with no ghost of old features anywhere (geometry-only render of the head shows no eye/brow/mouth relief); thanaka on/off shots + wet → off → next day → on; seam step per cell; `docs/glb/face.cjs` + `docs/glb/check.cjs` + `docs/glb/local.cjs` + `docs/day1b/check.cjs` + `docs/mood/check.cjs` ALL PASS; `git ls-files art/private` = only `.gitignore`. Then T21 (motion tuner) on this base.

## T21 Motion tuner for the glb hero (creator, 2026-12-06)
> 「元々のキャラクターだったら合うかもしれないけど、新しいキャラクターだと動きがちょっと合わない… マウンマウンの動きを調整できる画面をちょうだい。走り方とか歩き方とかはちょっと早すぎる… 座り方、ジャンプの仕方、水かける感じ」

**Why** — `ChibiAnimator` was tuned for the big-head, short-leg chibi. On the glb hero (legs +28 %, arms +22 %, ~3 heads tall) walk/run read too fast (`legK` 1.03 also makes him 29 % faster over ground), and sit / jump / splash poses don't sit right. All motion stays code-driven (T19); we tune it per model, we don't swap it out.

**Build** — a laptop-first page `motion.html` (works on a phone too: sliders ≥ 40 px), the glb hero (`?glb=` or the T19b device model) on a grid floor with footprints, beside the procedural kid for reference.
1. **Loops** (idle, walk, jog, run, sit, eat, vend, squat): sliders per loop for cycle speed, ground speed (stride / `legK`), leg swing, knee bend, arm swing, elbow bend, bounce, body lean, hip sway, head bob; read-outs: ground speed m/s and stance-foot slip cm/step (0 = no skating).
2. **One-shots** (jump, splash = bucket throw, squirt, sitdown, standup, kadaw, wave, pick, bigthrow, laugh, call): duration scale + **key-pose editing** reusing the T6.5 editor's pose model (`POSE_KEYS`, the same JSON player `registerTic` uses): scrub, pick a key time, drag joint sliders, mirror L/R, add/remove keys.
3. Playback: play / pause / 0.25× / 0.5× / 1×, loop a range, camera front / side / ¾, compare toggle (glb vs procedural vs both).
4. **Save** = Copy JSON / Download (no server), the format a small per-model override table `motion/<model>.json` (numbers only — not licensed, committable). The game loads `motion/hero-glb.json` only when the glb hero is active and applies it in `ChibiAnimator` (loop multipliers + one-shot key overrides); without a glb nothing changes. Reset-to-default per motion.
5. Optional later: compare a Tripo preset clip (walk/run, ~10 credits each via `tools/tripo.cjs anim`) as a reference ghost.

**Files** — `motion.html` + `motion.js` (new), `chibi.js` (per-character tuning hook, no-op when absent), `gltfchibi.js` (load the JSON for the glb hero), `motion/hero-glb.json` (starts empty `{}`), `?v=` chain + `sw.js`, plan `docs/plans/T21.md`. Not: story/talk/camera. Starts after T20 merges (both touch `chibi.js` / `gltfchibi.js`).

**✅ Done means** — the creator can open `http://localhost:8000/motion.html?glb=art/private/hero-rig.glb` on the Mac, change the walk speed and the splash pose, Download the JSON, and after the JSON is committed the game's glb hero moves that way; without `?glb=` the game is unchanged (`docs/day1b/check.cjs` + `docs/mood/check.cjs` ALL PASS); a check `docs/motion/check.cjs` loads a sample JSON and asserts the multipliers and a key override reach the bones; console 0.

## T19 glTF hero spike (creator, 2026-12-06)
> 「オリジナルでちゃんとしたキャラクターを作りたい… 見た目（モデル）は Blender などで作り、Three.js は表示と動きの制御」 · 「動きを見てみたい… A で試したやつをそのまま B の方でも使えるなら」

**Context** — The creator designed the 5 kids with an image AI (style-locked line-up + turnarounds) and we generated the hero with the Tripo API: `art/private/hero-rig.glb` (6.5k tris, one skinned mesh, one 1k-ish JPEG texture, 23 joints `Root` + `mixamorig:Hips … ToeBase`, no fingers, A-pose rest, faces **+x**, height ≈ 1.0 unit) and `art/private/hero-walk.glb` (same + a Tripo `walk` clip, 2.37 s, root motion). **Licence: these files must never be committed or pushed** (`art/private/.gitignore` ignores everything). The repo gets only code that can load a model from a URL.

**Goal** — prove the 「見た目だけ差し替え」 path: the look comes from a .glb, all motion still comes from `ChibiAnimator` (loops, one-shots, chat layer, tics, reach/IK, carry, gaze) unchanged.

**Build**
1. `makeChibi(opts)` with `opts.model` (a loaded glTF) returns the **same character object** the animator and the rest of the game use (`root, body, hips, spine, neck, head, legs[{hip,knee,foot}], arms[{sh,elbow,hand}], sockets, blob, bucket, tools, face …` — read `chibi.js` for the full list and keep every field the animator touches valid). Suggested route: build the usual invisible pivot hierarchy (the proxy rig) at the chibi's proportions, let the animator drive it, then each frame copy the proxy joints' rotations onto the glTF bones **relative to each bone's rest pose** (retarget: bone.quaternion = rest ⊗ Δ, Δ = the proxy joint's rotation from its own rest expressed in the bone's frame), arms corrected for the A-pose rest. Body position/scale (hop, squash) and hips height map onto `mixamorig:Hips`/the root. Hands and props: the bucket / gun / hang sockets follow the glTF hand bones.
2. Scale: the glb hero stands as tall as today's kid hero; facing matches the game's forward (the glb faces +x).
3. Face: keep the baked face for now; `anim.face()` / `mood()` / wet face calls must not throw (no-op on the face part). Wet tint may apply to the material.
4. Flag: `?glb=art/private/hero-rig.glb` on `yangon.html` (and the labs) swaps **only the player** (`yangon/wardrobe.js makePlayer`) to the glb; no flag = today's game byte-for-byte. Missing file → console warning and fall back to the procedural hero (no error).
5. A lab `docs/glb/lab.html` (+ `check.cjs`): today's hero and the glb hero side by side, same camera, playing idle · walk · run · jump · splash (bucket throw) · sit/sitdown · kadaw · wave · a chat/speak layer · a reach to a point; plus a 40-character perf mode (40 glb heroes walking vs 40 procedural kids) logging ms/frame.

**Files** — `chibi.js` (or a new `gltfchibi.js` imported by it), `yangon/wardrobe.js` (flag), the lab + check, `sw.js` + `?v=` chain, plan `docs/plans/T19.md`. Not: `story.js` `talk.js` `camera.js` `world.js` layout · never `git add art/private`.

**✅ Done means** — lab GIF/screenshots of the 10 motions side by side (knees/elbows/shoulders bend the right way, feet on the ground, no twisted wrists, the bucket in the hand), `yangon.html?glb=…&day=1&step=1-2` Scene B screenshots (talk shots frame the glb hero's face; gaze turns his head), perf numbers 40 vs 40, console 0, `docs/day1b/check.cjs` + `docs/mood/check.cjs` ALL PASS without the flag, `git status` shows no `art/private/*.glb` staged · plan + Results · PR (code only).

## T18 Longyi when seated + tucked shirt (creator, 2026-11-15)
> 「လုံချည်တို့ ပုဆိုးတို့ ထဘီ ဝတ်ထားတဲ့လူတွေ ထိုင်ရင် ပုံစံမကျဘူး… လုံချည်က အတောင့်လိုက်ကြီး… အဖွား ထိုင်တဲ့ပုံ ကြည့်ရင် သိသာတယ်… ဒူးက ပေါ်လို့」 · 「အင်္ကျီ နည်းနည်း ကျပ်ပြီဆို အောက်က ဝတ်ထားတဲ့ ဘောင်းဘီ ဒါမှမဟုတ် လုံချည်က အပေါ်အင်္ကျီကို ဖောက်ထွက်နေတယ်… လုံချည်ဆိုရင် အင်္ကျီကို အထဲထည့်ပြီး ဝတ်ကြတာ များတယ်」

**Problem 1 — the seated skirt.** `chibi.js` builds the longyi / htamein as one lathe on `hips` and the skin pass (line ~953) only slides the hem forward with the leg swing (`dz`) and lifts it a little. Seated (`sitPose`: thighs −1.45, knees +1.45), the knees end up at hip height in front while the tube still runs from the waist down-forward to the ankles, so the knees and thighs punch through its front and it stays a stiff cone. Bwa Bwa (sits on her stool) shows it most.

**Fix 1** — a seated drape in the skirt deform, driven by the pose (not a per-character hack), for every SEATED loop (`sit` `eat` `vend` `squat`; `cycle` / `coast` too if they look wrong) and blended through `sitdown` / `standup`:
- the front half of the cloth runs from the waist **along the top of the thighs** to just past the knees (a lap, a little sag between the knees), then **hangs down** in front of the shins to the hem, which ends a little above the feet;
- the back half follows the seat and hangs down behind the calves; the sides close the shape so no gap shows from the side;
- it stays **outside** the legs everywhere: test it by sampling the leg capsules (thigh + shin, both sides) against the deformed cloth — no thigh / knee / shin point outside the cloth surface, with a small margin (≈ 1 cm);
- the standing / walking / running / hitched-longyi look stays as it is now (compare screenshots before/after);
- works for all three builds (`round` `slim` `broad`), adults + kids, `longyi` and `htamein`. The knee-length `skirt` gets the same treatment if it shows the same problem.
Approach is the builder's choice (a better per-vertex deform from the leg bones is the expected route; skinning the cloth to the legs or adding geometry is fine if it stays cheap — this runs for every NPC in the town each frame, so no per-frame allocation, and keep `computeVertexNormals` cost where it is or lower).

**Problem 2 — the bottom pokes through the top.** The top is a lathe on `spine` whose hem radius comes from the skirt / pants width (`under`, line ~316). When the spine bends or twists against the hips (`spineRx` / `spineRy` / `spineRz` — sitting, leaning, pushing, cycling, throwing) the hip-level cloth (skirt top, hip ball, pants) comes out through the shirt.

**Fix 2**
- **Men's `longyi`: the shirt is tucked in.** The longyi's waist goes over the shirt: the shirt's hem ends inside the longyi waist band, the longyi's top edge sits a little higher and wraps the shirt, the ပုဆိုး knot stays in front. Shirt prints must still read (the print sits on the chest, not cut by the waist band).
- **`htamein`**: also tucked (the creator: 「လုံချည်ဆိုရင် အင်္ကျီကို အထဲထည့်ပြီး ဝတ်ကြတာ များတယ်」). Show me one screenshot of a woman / girl in htamein tucked vs untucked in the plan results so I can confirm with the creator; default tucked.
- **`pants` / `shorts` / `overalls` / `skirt`**: the shirt stays outside, but nothing under it may come through in any pose.
- Check it as geometry, not by eye only: for every outfit combo × every loop / one-shot that bends the spine (sit, eat, vend, squat, cycle, coast, push, carry, run, the throws, the pump strokes, laugh, kadaw…), sample the hip-level parts and assert they stay inside the top (untucked) or that the top's hem stays inside the bottom's waist (tucked), with a small margin.

**Files** — `chibi.js` (+ `faces.json` untouched), the `?v=` chain for chibi (`chibi.js` is imported by many modules — bump every importer and `sw.js` VERSION), a check `docs/cloth/check.cjs` + screenshots `docs/cloth/*.jpg`, plan `docs/plans/T18.md`. Not: `story.js` `talk.js` `camera.js` `world.js` layout. If the existing character lab page (if any) helps, use it for screenshots.

**✅ Done means** — before/after screenshots (same camera) of: Bwa Bwa seated on her stool (front ¾ and side), U Tin Maung / a man in longyi seated, a woman in htamein seated, a kid in longyi seated, the same four standing + walking (unchanged look), a man in longyi and a kid in a tee + shorts mid-throw and pushing (no poke-through), the tucked shirt close-up; the cloth-vs-leg and top-vs-bottom checks pass for all builds × outfits × poses; the day-1 flow check (`docs/day1b/check.cjs`) and `docs/mood/check.cjs` still ALL PASS; console 0; frame time of the town with all NPCs not worse than before (log both).

## T16 Mood + addressee + tap to advance (issue #50)
> 「がっかりした顔…普通の顔に戻るのが不自然…みんなもがっかりしてる顔でいい…最初知らないポーチョは普通の顔で来ていい」 · 「その人に対して教えるときはその人を見て話す」 · 「やる気が出て、普通の顔に戻ってもいい」 · 「自動で流れてる…続けるを押してから…早すぎる」

**Build** — `anim.mood()` (a persistent face under the one-shot overlays) + `FACE.sad`; story lines carry `to` and `mood` (line 1 all `ok` · 3 hero `sad` · 10 hero/ngazwe/maythu/chocho `sad` · 24 phoekyaw `sad` · 25 all `ok`); the speaker turns body + head to `to`, listeners turn heads to the speaker; dialogue waits for a tap / E (`?autotalk` keeps the old timed flow for checks). Review 1: Phoe Kyaw kept the bike's tilt after `scene.attach` (fixed); the director now raycasts each candidate shot and replaces a blocked one; ots foreground head ≤ 15% of the frame (`TALK.otsFrac`) or a `two` shot instead.

**Done** — `docs/mood/check.cjs`: speaker angle worst 0.5°, 0 mood mismatches / 2610, no auto-advance in 15 s, 0 blocked shots, ots foreground worst 11.5% (800×450) · 5.4% (375×667) · 11.5% (667×375), no overlap with the speaker's head · `docs/day1b/check.cjs` ALL PASS · console 0. Plan + Results: [plans/T16.md](plans/T16.md).

## T17 Landscape on phones (creator, 2026-11-15)
> 「PWA で開いてる…縦だとあんまり見えないから、自動で横にできるといい」 → 「自動で変えられないなら、横にしてくださいみたいな文字…閉じれるように…最初だけ表示…アイコンとかで」

**Facts** — Android: an installed PWA honours manifest `orientation` (`landscape` locks it; an installed app may need a reinstall or Chrome's periodic manifest refresh); in the browser `screen.orientation.lock('landscape')` works only in fullscreen after a user gesture. iPhone (Safari / home-screen app): no orientation lock at all.

**Build** — (1) `manifest.webmanifest` `"orientation": "landscape"`. (2) On the first user gesture, if fullscreen is available/active, try `screen.orientation.lock('landscape')` (wrapped in try/catch, never an error in the console). (3) **A rotate card**: at launch, if the screen is portrait (`matchMedia('(orientation: portrait)')`) and on a phone (`pointer: coarse`), show a small closable modal: a phone icon turning sideways (CSS/SVG animation, no image file needed) + 「ဖုန်းကို စောင်းပြီး ကစားရင် ပိုကြည့်ကောင်းတယ်」 + a 「✕ / ရပြီ」 button. It hides by itself when the phone turns landscape; once closed or hidden it doesn't come back in that session. Never on desktop; never over the Prologue title in landscape. (4) **Landscape layout**: check 667×375 and 844×390 (`hasTouch`, `isMobile`): the dialogue box, the HUD (map, ⚙ menu, stick, jump, tool, turn buttons), the goal panel, the end card / wip card, the ⚙ menu's restart / scene picker — nothing overlapping or cut off, the speaker's face not hidden by the dialogue box; fix the CSS with `@media (orientation: landscape) and (max-height: 500px)` rules.

**Files** — `manifest.webmanifest`, `yangon.html` (card markup + CSS + landscape rules), `pwa.js` or `yangon/main.js` (lock try + card logic), `sw.js` (VERSION; the manifest is cached). Not: `world.js` `camera.js` `chibi.js` `talk.js` `story.js` `hud.js` (T16 is editing story/hud/talk in parallel).

**✅ Done means** — `docs/landscape/check.cjs`: portrait phone → card visible, ✕ closes it, rotate (resize to landscape) → card gone and doesn't return on rotating back; landscape at launch → no card; desktop → no card; lock attempt logs nothing to the console; landscape 667×375 + 844×390 screenshots of Scene A line, Scene B gang line, ⚙ menu open, wip card — asserted: no two HUD controls' boxes overlap, all inside the viewport · console 0 · plan + Results + PR.

## T13 Restart + scene picker (creator, 2026-11-15)
> 「僕が試すときに…途中から始まるから…リセットボタン、最初からやり直しみたいなのがあるといい」 — the save resumes mid-day; the creator wants to restart (and test a scene) without typing `?new` / `?day=&step=`.

**Files** — `yangon.html` (two entries in `#opts` + a small confirm panel), `yangon/main.js` (handlers), `yangon/day.js` (export the step list + Burmese labels if needed), `sw.js` + the `?v=` chain. Not: `hud.js` (the ⚙ toggle already works), `world.js` `camera.js` `chibi.js` `talk.js` `war.js`.

**Build**
1. **「🔄 အစက ပြန်စ」** in `#opts` → a confirm panel 「save ဖျက်ပြီး အစက ပြန်စမလား」 with 「ပြန်စမယ်」 / 「မလုပ်တော့ဘူး」 → `wipe()` then reload with `?new` (keep `?girl` / `?name` / `?tune` / `?debug` if present). The Prologue plays from the top.
2. **「🎬 အခန်း ရွေး」** in `#opts` → a list of the current day's steps (`STEPS[S.day]`) with short Burmese labels: `pro` 「အဖွင့်」 · `1-1` 「အိမ်ထဲ (Scene A)」 · `1-2` 「အိမ်ရှေ့ (Scene B)」 · `wip` 「ဆက်ရန်」 → reload with `?day=1&step=<id>` (the existing `debugStart`). Labels come from one table so T5b-2 / T6 just add rows.
3. Both close the ⚙ menu; both work while a story line plays (a reload is fine) and on a phone (375 px: the list fits, buttons ≥ 40 px tall).
4. The old 「အစက ပြန်ကစားမယ်」 / wip 「အစက ပြန်ကြည့်」 buttons use the same restart function.

**✅ Done means** — `docs/restart/check.cjs` (port 8800): mid-Scene-B → ⚙ → restart → confirm → the Prologue (`S.step === 'pro'`, the old save gone) · cancel leaves the save untouched · the picker reaches each of the 4 steps (`S.step` after load) · `?girl` survives a restart · console 0 · screenshots: the menu, the confirm, the picker (desktop + phone 375) · `docs/plans/T13.md` (short plan, then Results) + PR.

## T12 Ward: clear, widen, near-lens fade (issue #41)

Spec: [#41](https://github.com/aungpyaenyein-21/thingyan-game/issues/41) + the creator's comment (§3: **option A only**). The issue text is the spec; this section adds decisions and file ownership.

**Decisions**
- **§1 exclusion zone** — `life.js` gets `quiet: [{ x, z, r }]` rects/circles from main.js: the house front (±8 m along the lane) and the gathering spot. `startLife` never spawns, routes or parks anyone inside; walkers whose path crosses it go round (reuse `blockedAhead` with the zone as a wall). `life.clearFor(seconds)` makes extras within 10 m of the player walk off while a story scene plays (story.js calls it on `play`). The market, main street and tea shop keep today's life.
- **§2 widen ×1.5** — lanes in ① and the home lane to 1.5× today's width; house rows shift outward in `set.js`. One pass, done in set.js by **constants** (`LANE_W`, row offsets) so the mandat lot, bus stop, ④'s fence (until T5b removes it), the minimap and life paths all derive from them. Re-anchor T5's spots in main.js (`HOME_OUT MUM_DAY GATHER LOT FRONT BUCKET_SPOT AMP_SPOT TABLE TABLE_SPOT WATER`) and `day.js RANGES[1]` (the ① polygon). `BOUNDS` / `camBounds` grow with it.
- **§3 near-lens fade (A)** — street furniture materials (poles, power lines, lamp arms, sign boards, awnings, tree canopies — the set.js furniture material set, baked or not) get an `onBeforeCompile` hook: alpha = `smoothstep(nearFadeNear, nearFadeFar, length(vViewPosition))`, dithered discard (an ordered 4×4 Bayer on `gl_FragCoord`) so there is no sorting, no `transparent`. Defaults `nearFadeFar 3`, `nearFadeNear 1.5`; both in `?tune` and CAMERA.md §5. Houses keep the occluder fade; nothing else changes. Not B / C / D.
- Branch `claude/ward`. Plan `docs/plans/T12.md` first (½ page: the constants, the material list, the spots that move). Can start now, in parallel with T8 (war.js) and T9 (chibi.js / world.js player move — T12's world.js change is the material hook only).

**Files** — `yangon/set.js` (widths, rows, wires), `yangon/life.js` (zone + clearFor), `world.js` (fade hook + tune + registering furniture), `yangon/main.js` (anchors only — no flow changes), `yangon/day.js` (range polygon), the minimap source, `docs/CAMERA.md` §5. Not: `story.js`, `camera.js`, `chibi.js`, `cast.js`, `war.js`.

### ✅ Done means
- Lane widths measure ~1.5× (print old/new in the plan); `?new&debug` day 1 plays 1-1 → 1-8 unchanged (T5's `check.cjs` still passes — update its coordinates)
- No extras inside the house-front zone in `1-2.jpg` and during 1-1/1-2; a scene with 3 extras nearby: they walk off within 3 s
- A walk down the home lane with the camera at dist 6 and 11, four az values: no pole / wire / canopy fills the frame; the fade is dithered, no popping (screenshots ×4 in `docs/ward/`)
- FPS not worse than before on laptop (I measure, pane visible); console 0; `docs/plans/T12.md` + PR

### Don't
Story / flow changes · fade options B, C, D · `camera.js` collide changes · commit unless asked

---

### ✅ Result (Fable review 2026-11-07 · PR #42 merged)
- Lanes from `set.js` constants `LANE_W 3.0` / `LANE_E 2.4`: back 2.0 → **3.0**, side 2.0 → **3.0**, east 1.6 → **2.4** m. The lot side stays; the outer rows moved (`OZ −1`, `OX −1`, `EX +.8`): home, flats A/B, poles, ④'s fence / `LAND4`, `BOUNDS`, `AREAS`, camBounds, `day.js RANGES[1]`. In main.js only `HOME_OUT`, `MUM_DAY`, `AMP_SPOT` (from `L.AMP`) and `L.UNCLE` moved.
- life.js `quiet` zones (home lane, east lane, gathering spot) + `clearFor(secs)` wired round `story.play` in main.js; the ① cycle loop is gone, ① extras use side lane ↔ main street only.
- Near-lens fade (option A): `W.furniture()` / `W.nearM()` dithered discard, own `near` vertex-colour family in bake() (16 m squares), re-hooked on occluder/hero clones; bulbs/glow and shop-front boards not hooked; faded poles still cast shadows. Defaults **`nearIn 2.5 / nearOut 5`** (`?tune` 「ကင်မရာ အနီး」, CAMERA.md §5).
- Measured in the pane: fps at the lane ≥ main, console 0, 375 px fine. `docs/ward/check.cjs`, `docs/ward/*.jpg`, day-1 `check.cjs` passes unchanged.

## Task တစ်ခုရဲ့ သွားပုံ (task တိုင်း တူ · 2026-11-08 ကစ)

```
spec (design, TASKS.md) → design session က Sonnet session ဖွင့် → plan (docs/plans/T<n>.md, PR) → plan review → code (branch claude/<task>, PR တစ်ခုတည်း) → code review → merge (design, ပြဿနာ မရှိရင်)
```

- **Model** — design / review = **Opus** (design session)၊ implementation = **Sonnet** (task တစ်ခု = session တစ်ခု၊ worktree သီးသန့်)။
- **အလိုလို ဆက်သွားပုံ** — design session က Sonnet session ကို ကိုယ်တိုင် ဖွင့်တယ်။ Sonnet က PR push ပြီး turn ဆုံးတာနဲ့ app က design session ကို နှိုးတယ် → review → ပြင်စရာကို အဲဒီ session ဆီ message ပို့ → Sonnet ပြင် → ထပ် review → merge။ ဖန်တီးသူ 「review」 ပြောစရာ မလိုတော့ဘူး။
- **ရပ်တဲ့နေရာ** — PR တစ်ခုမှာ review ၂ ကြိမ် ကျော်ရင်၊ ဖန်တီးသူ ဆုံးဖြတ်ရမယ့်ဟာ (💭 စကား၊ ဒီဇိုင်း ရွေးချယ်ချက်) ပေါ်ရင် ရပ်ပြီး ဖန်တီးသူကို မေး။
- **Sonnet session စည်းကမ်း** — plan အရင်၊ plan OK ရမှ code · `docs/TASKS.md` မပြင် (design session ပိုင်) · PR ထဲ Results + assert ပါတဲ့ check script + screenshot · push = `gh auth switch --user aungpyaenyein-21` → push → `gh auth switch --user Aung-Pyae-Nyein` · merge မလုပ်။

**Plan အရင်၊ code နောက်** — code မရေးခင် `docs/plans/T<n>.md` (½ စာမျက်နှာ) ရေး: ဘယ်ဖိုင် အသစ်/ပြင်၊ library ဘယ်လို ချိတ်၊ အဆင့် ၅–၈ ခု၊ မသေချာတာ/မေးစရာ။ Plan review က code review ထက် ပေါ့တယ် — လမ်းမှားရင် ဒီမှာ တားမယ်။ Plan ကို branch ထဲ commit ပြီး PR ထဲ ပါစေ။

## Review လုပ်ပုံ (design session)

PR: base `main` ← head `claude/<task>`။

1. **Code ဖတ်** — `gh pr diff` နဲ့ diff တစ်ခုလုံး။ `docs/plans/T<n>.md` နဲ့ ကိုက်မကိုက်။ TASKS.md spec အပိုင်းတိုင်း ရှိ/မရှိ၊ 「မလုပ်ရ」 စာရင်း မထိဘူး ဆိုတာ
2. **ကိုယ်တိုင် run** — branch ကို worktree ထဲ checkout၊ preview ဖွင့်ပြီး in-app Browser pane မှာ စမ်း (pane ကို ရှေ့ထုတ်)။ Console error၊ FPS၊ 375px layout
3. **ဒီဇိုင်းနဲ့ တိုက်** — SCENARIO / CHARACTERS / DIRECTION / CAMERA နဲ့ ကိုက်မကိုက်၊ နောက် task တွေ ဒီအပေါ် ဆောက်လို့ ရမရ
4. **Review ရေး** — `gh pr review` (Aung-Pyae-Nyein)။ TASKS.md အခြေအနေ ပြင်
5. ပြင်စရာ ရှိရင် Sonnet session ဆီ message → **အဲဒီ branch မှာပဲ** ပြင် → ထပ်စစ် → OK မှ squash merge → Pages live

Design session က code မရေး — review၊ merge (OK ရင်)၊ TASKS.md အခြေအနေ၊ နောက် task spec ပဲ။

---

## T1 camlab — Go-Go Town! ပုံစံ ကင်မရာ + library ၃ ခု prototype

**ရည်ရွယ်ချက်** — ဂိမ်းအစစ် (`world.js`) ကို မထိဘဲ၊ စာမျက်နှာ တစ်ခုတည်းမှာ အောက်က ၄ ချက် အလုပ်လုပ်မလုပ်၊ ဖုန်းမှာ ပေါ့မပေါ့ စမ်း။ ဒါ ကြည့်ပြီးမှ ဂိမ်းအစစ်ကို ပြောင်းမယ်။

**ဖိုင်** — `camlab.html` (+ လိုရင် `camlab.js`)၊ `art/building.py` (Blender script)၊ `art/shop.glb`။ Library တွေကို ရှိပြီးသား စာမျက်နှာတွေလို CDN importmap နဲ့ (three 0.170 jsdelivr + `@dimforge/rapier3d-compat` + `three-pathfinding` + `three/addons/loaders/GLTFLoader.js`)။ build tool မသုံး။

**စမ်းကွင်း** — ကြမ်းပြင် ~40×40၊ box အဆောက်အအုံ အနည်းငယ်၊ ချောင်း အစင်း ၁ ခု၊ တံတား ၁ ခု။ ကစားသူက `./chibi.js?v=30` ရဲ့ `makeChibi` / `ChibiAnimator` chibi (`cast.js` ကို နမူနာ ယူ)။

### ၁။ ကင်မရာ
- Perspective။ ကစားသူနောက် lag နဲ့ လိုက်
- **၄၅° snap** လှည့် (ခလုတ် + ဘေးတိုက် drag)၊ smooth tween။ pinch / wheel zoom
- ကင်မရာနဲ့ ကစားသူကြား ပိတ်နေတဲ့ အဆောက်အအုံ **ဖျော့** (raycast → opacity ~.25)
- ကောင်းကင်/နေ — လှည့်လည်း မှန်ရမယ်။ `world.js` ရဲ့ canvas gradient + screen နေရာ ပုံသေ နေ ပုံစံက လှည့်ရင် ပျက်လို့ **ဒီမှာ မသုံး** — sky dome ဒါမှမဟုတ် ကင်မရာ azimuth အလိုက် နေ ရွှေ့
- ကစားသူ ရွေ့တာ keyboard / joystick — **ကင်မရာ ဦးတည်ချက်နဲ့ ဆက်စပ်**

### ၂။ Rapier (physics)
- ကြမ်းပြင်၊ တံတား လက်ရန်း၊ ချောင်း = collider
- **ငွေဖလား** (cylinder အသေး) rigid body — ခလုတ် နှိပ်ရင် ကစားသူ လက်ထဲက ပစ်၊ ခုန်၊ တံတားက ချောင်းထဲ ကျ → ဘယ် zone ကျလဲ စာ ပြ (SCENARIO ၄-၄ အတွက်)
- ရေပူဖောင်း **၁၀ လုံး** တစ်ပြိုင်နက် ချ — ဖုန်း performance စစ်

### ၃။ three-pathfinding
- စမ်းကွင်းအတွက် navmesh (အဆောက်အအုံ + ချောင်း ဖယ်၊ တံတား ပါ) → Zone
- NPC chibi **၃ ယောက်** — နှိပ်/tap တဲ့ နေရာဆီ အဆောက်အအုံ ပတ်ပြီး၊ တံတား ကျော်ပြီး လမ်းလျှောက်

### ၄။ glTF (Blender → three)
- `art/building.py` — Blender python: ၄ ဘက်လုံး ဆိုင်းဘုတ် ပါတဲ့ ဆိုင်အိမ် ၁ လုံး ထုတ်ပြီး `art/shop.glb` export
- Blender မရှိရင် three ရဲ့ `GLTFExporter` နဲ့ code ကနေ `.glb` ထုတ်ပြီး အဲဒီလို လုပ်ထားကြောင်း မှတ်
- ကွင်းထဲ ထည့် — ကင်မရာ လှည့်ရင် ၄ ဘက်လုံး မြင်ရ

### စစ်ဆေးပုံ
- Preview `thingyan` (port 8790)၊ in-app Browser pane — Chrome အစစ် မသုံး
- Console error **၀**
- Screenshot: လှည့်ထားတဲ့ ထောင့် ၂ ခု · ဖလား ချောင်းထဲ · NPC လမ်း · glTF ဆိုင် ၂ ထောင့်
- Laptop FPS + ဖုန်းအတွက် လေးမယ့် အချက် မှတ်
- `camlab.html` ထိပ်မှာ comment: library တစ်ခုချင်း KB ဘယ်လောက်၊ တွေ့တဲ့ ပြဿနာ (ဗမာလို)
- ခလုတ် စာသား ဗမာလို (`cast.html` လို)၊ 375px မှာ ရ

### မလုပ်ရ
- `world.js`၊ `yangon/*`၊ ဂိမ်းအစစ် မထိ
- ပြောမှ commit

### ✅ ရလဒ် (Fable review 2026-10-31 · PR #28 merge)
- ၄ ချက်လုံး အလုပ်လုပ် — `camlab.html` / `camlab.js` · `art/building.py` (Blender 4.2 run) → `art/shop.glb` · ဆိုင်းဘုတ် `art/signs.html` → PNG · screenshot `docs/camlab/*.jpg` · Playwright `docs/camlab/check.cjs`
- Laptop (Browser pane 1024×768, dpr 2): **60 fps** လှည့်ရင်း · 120 draw / 61k tri (အနီးကပ်) · navmesh 19 ms · Rapier init 2.2 s · console error 0
- ဖုန်း FPS **မတိုင်းရသေး** — Pages `camlab.html` မှာ ဖန်တီးသူ ကြည့်ရန်
- T2 ထဲ ယူသွားတာ: ဖျော့ချိန် `needsUpdate` shader recompile (fps 9 ခဏ) → material ကြို clone · ရေ အရောင် PALETTE · A* ကို grid ပေါ် ကိုယ်ပိုင် (T3) · Rapier 816 KB ကို T3 မှ ဆုံးဖြတ် · ၄-၄ ဖလား ကျတာ script

---

## T2 ဂိမ်းအစစ် ကင်မရာ ပြောင်း + PALETTE

**ရည်ရွယ်ချက်** — T1 camlab မှာ အလုပ်လုပ်ပြီးသား ကင်မရာကို **ဂိမ်းအစစ်** (ရက် ၁ ရန်ကုန် ရပ်ကွက် — `yangon.html`, `world.js`, `yangon/*`) ထဲ ရွှေ့။ တစ်ခါတည်း [PALETTE.md](PALETTE.md) အရောင် ပြောင်း၊ အဆောက်အအုံ ၄ ဘက် ဖြစ်အောင်။ ဇာတ်လမ်း/mission/ကစားနည်း **မပြောင်း** — ကြည့်ပုံပဲ ပြောင်း။

**ကြိုတင်** — PR #28 (camlab) `main` ထဲ ရောက်ပြီးမှ စ။ `docs/plans/T2.md` အရင်။ Branch `claude/camera`။

**ဖိုင် ပိုင်ဆိုင်မှု (T4 နဲ့ ပြိုင်လုပ်နေလို့)** — T2 = `world.js` · `yangon/*` · `yangon.html` · 🆕 `palette.js` · 🆕 `sky.js` · `art/*` (glTF) · `camlab.js` (ပြန်သုံးဖို့ ခွဲထုတ်ရင်)။ **T2 က `chibi.js` / `cast.js` / `carry.js` မထိ** (T4 ပိုင်)။ `war.js` မထိ (T3)။

### ၁။ ကင်မရာ (camlab.js ကနေ ယူ)
- `world.js:56` OrthographicCamera + ISO ပုံသေ → PerspectiveCamera၊ camlab ရဲ့ `placeCamera` (lag၊ ၄၅° snap၊ zoom 5–24၊ elevation curve)။ ကင်မရာ code ကို `camera.js` module အဖြစ် ခွဲပြီး camlab.html ကလည်း ဒါ import — copy ၂ ခု မထားရ
- ထိန်းချုပ်မှု — `world.js:489` ကစားသူ ရွေ့တာ ကင်မရာ ဦးတည်ချက်အလိုက်။ ခလုတ် ဘယ်/ညာ လှည့် + Q/E + ဘေးတိုက် drag + pinch (HUD ထဲ ထည့် — `yangon/hud.js`)
- **ဖျော့** — camlab ရဲ့ raycast ၂ ကြောင်း ပုံစံ၊ ဒါပေမဲ့ T1 review #1: `needsUpdate` မသုံး — material တိုင်း `transparent:true` variant ကြို clone၊ fade ချိန် swap
- shadow — PCFShadowMap (Soft မဟုတ်)၊ shadow camera ကစားသူ ပတ်လည် ၁၂ m ပဲ၊ ဖုန်း pixel ratio ≤ 1.5 (`PHONE` flag ရှိပြီး)

### ၂။ ကောင်းကင် (`sky.js`)
- `world.js` ရဲ့ canvas gradient + screen ပုံသေ နေ → **sky dome shader** (camlab ပုံစံ) · ဒါပေမဲ့ `setTime` (dusk 0→1→night 2) ကို **ဆက်ထောက်ပံ့** — SKY/NIGHT stop ၄ ခု ကို dome shader uniform အဖြစ် ထည့်၊ နေ ကမ္ဘာ ပုံသေ ဦးတည်ချက် + dusk အလိုက် နိမ့်/နီ · ကြယ် (night) ပါ
- `paintSky` hook (ရှိပြီး — ပိတောက်ပွင့် စတာ) ဆက်အလုပ်လုပ်ရ — မရရင် ဘာ ပျက်လဲ plan ထဲ ပြော

### ၃။ အရောင် (`palette.js`)
- `export const PAL = {...}` PALETTE.md token အကုန် — hex ကို ဖိုင်တိုင်း ပြန်မရေး
- ပြောင်းရမှာ: `world.js` floor → `sand`၊ hemisphere ground → `shade`၊ `yangon/set.js` `downtown.js` အဆောက်အအုံ → cream/mint/pink/ochre/teal ၅ ရောင်ထဲကပဲ၊ ရေ (ချောင်း၊ ရေစည်၊ ပူဖောင်း) → `water`၊ ① ဂိုဏ်းသား အင်္ကျီ `#2f8fd6` → `gang1` (world.js/life.js ထဲ ရှိတာပဲ — chibi.js မထိ)
- ရက် ၃ "ဖျော့ဆုံး" / ရက် ၄ padauk များ — **မလုပ်သေး** (T5/T6)

### ၄။ အဆောက်အအုံ ၄ ဘက်
- `yangon/set.js` code-built အဆောက်အအုံ: ဆိုင်းဘုတ်/ပြတင်း/အစွန်းအထင်း ရှေ့မျက်နှာစာ တစ်ဖက်တည်း → ၄ ဘက်လုံး (ဘေး/နောက် = ပြတင်း + ပိုက်/ရေတိုင်ကီ/လျှော်ထားတဲ့ အဝတ် — ရှေ့ထက် ရိုးရိုး)
- **hero အဆောက်အအုံ ၃ ခု glTF** (`art/building.py` ပုံစံ ထပ်ရေး): မုန့်ဟင်းခါးဆိုင် + ဟင်းရွက်ဆိုင် (ဆိုင်ချင်းကပ်)၊ `{နာမည်}` အိမ်၊ မဏ္ဍပ် (ရက် ၁ ပုံ) — ကျန်တာ code-built ပဲ
- ကင်မရာ လှည့်ရင် ဘာမှ "အပေါက်" မမြင်ရ — ၄ ထောင့် screenshot

### ၅။ မလုပ်ရ
- navmesh/NPC လမ်းရှာ (life.js collide ဆက်သုံး — T3) · Rapier · ဇာတ်လမ်း · `chibi.js` `cast.js` `war.js`

### ✅ ပြီးတယ် ဆိုတာ
- `yangon.html` ရက် ၁ ရပ်ကွက် — ကင်မရာ လှည့်/zoom/ဖျော့ · ၄ ထောင့် screenshot · ကောင်းကင် afternoon/dusk/night ၃ ပုံ (`setTime`)
- ရှိပြီးသား ရက် ၁ mission (ပုံးဆွဲ၊ ကြောင်ချော့၊ မီးသီး၊ ဆိုင်းဘုတ်) **ကင်မရာ အသစ်နဲ့ ဆက်ကစားလို့ရ** — တစ်ခုချင်း စမ်းပြီး မှတ်
- PALETTE: ရေ = `#3fd3e0` တစ်ခုတည်း အေး — screenshot မှာ ရေက ပေါ်လွင်
- laptop 60fps (Browser pane) · ဖုန်း ≥ 30fps (ဖန်တီးသူ Pages မှာ စစ်) · console error 0
- camlab.html က `camera.js` / `sky.js` / `palette.js` ကို import ပြောင်းပြီး ဆက်အလုပ်လုပ် (copy မကျန်)
- `docs/plans/T2.md` + PR

## T4 ကောက်-သယ်-ချ system

**ရည်ရွယ်ချက်** — SCENARIO v6 ရဲ့ mission ၇ ခုလုံး "တစ်ခုခု သယ်" (ပိုက်ဆံအိတ်၊ ဆေး၊ အဝတ်၊ ရေခဲ၊ ဖလား၊ ပူဖောင်း) ဖြစ်လို့ **တစ်ခါ ဆောက် အကုန် သုံး**တဲ့ system။ Go-Go Town! ရဲ့ ကောက်-ခေါင်းပေါ် သယ်-ချ ပုံစံ။ ကင်မရာနဲ့ မဆိုင်လို့ T1/T2 မစောင့်ဘဲ စလို့ရ။

**ဖိုင်** — `carry.js` (module: API) · `carry-lab.html` (စမ်းကွင်း) · `chibi.js` (socket + carry pose — ရှိပြီးသား animation မပျက်ရ) · `yangon/life.js` ရဲ့ စက်ဘီးကို rack ပါတဲ့ variant (ဖိုးကျော်)။ `world.js` / ဂိမ်း flow မထိ။ Branch `claude/carry`။

### ၁။ ပစ္စည်း (item) = data

```js
{ id:'ice', name:'ရေခဲတုံး', size:'head', weight:.8, melt:90, wet:true }
// size: hand (ပိုက်ဆံအိတ်၊ ခဲတံ၊ ဆေးဗူး) · front (ဖလား၊ အဝတ်ခြင်း၊ ပုံး — လက်နှစ်ဖက် ရင်ဘတ်ရှေ့) · head (ရေခဲတုံး၊ ရေပုံး — ခေါင်းပေါ် ရွက်) · bike (စက်ဘီးနောက် rack)
// weight 0..1 → ပြေးနှုန်း ×(1 − .4·weight)၊ ခုန် မရ (weight > .5)
// melt: စက္ကန့် (null = မပျော်) · wet: ရေထိရင် texture စို
```
စမ်းကွင်း item ၆ ခု: ပိုက်ဆံအိတ် (hand .1)၊ ငွေဖလား (front .3)၊ အဝတ်ခြင်း (front .5)၊ ရေပုံး (head .6, wet)၊ ရေခဲတုံး (head .8, melt 90)၊ ပူဖောင်း (hand .05 — ပစ်လို့ရ)။

### ၂။ Socket ၄ ခု (chibi.js)
`handR` (ရှိပြီး — prop က လက်ဖျံအတိုင်း ထွက်) · 🆕 `chest` (spine ရှေ့ — cast.js က notebook ကို spine မှာ ချိတ်တဲ့ နည်း ပုံသေ လုပ်) · 🆕 `head` (ခေါင်းထိပ်၊ hunch/size အလိုက်) · 🆕 `back` (ကျောပိုး — ဆီပုံး ရှိပြီး)။ Socket = Object3D pivot ပေါ် child; animation နဲ့ အတူ လိုက်။

### ၃။ လက် IK
Rig က `THREE.Skeleton` သုံးထား (chibi.js:438) → `CCDIKSolver` သုံးလို့ရ **ဒါပေမဲ့ လက် = ပခုံး-တံတောင်-လက် ၂ ဆစ်ပဲ** မို့ analytic two-bone IK (~၃၀ ကြောင်း) က ပိုရိုးရှင်း၊ ပိုတည်ငြိမ်။ Plan ထဲ ဘယ်ဟာ ရွေးလဲ ပြော။ သုံးတဲ့နေရာ: ကောက်တဲ့ .35s (လက် item ဆီ ရောက်)၊ `front` ကိုင်တုန်း လက်နှစ်ဖက် item ဘေး၊ `head` ကိုင်တုန်း လက်တစ်ဖက် ထောက်၊ ကမ်းပေးတုန်း လက် တစ်ဖက်ဆီ ဆန့်။

### ၄။ State + animation
| state | ဖြစ်ပုံ |
|---|---|
| `pickup` | item ၁ m အတွင်း → highlight ring + ခလုတ် 「ကောက်」 → ကိုယ် ကုန်း (`bow` ပုံစံ .35s)၊ item world → socket lerp၊ ပြီးရင် carry |
| `carry` | loop variant: idle/walk/run **× size ၃ မျိုး** (hand = ပုံမှန် · front = လက် ရင်ဘတ်ရှေ့၊ ကိုယ် နည်းနည်း နောက်လန် · head = လက်တစ်ဖက် ထောက်၊ ခေါင်း ငြိမ်၊ ကိုယ် ယိမ်း) · weight အလိုက် ခြေလှမ်း နှေး |
| `drop` | 「ချ」 → မြေပေါ် (ရှေ့ .5 m) · target socket ရှိရင် 「တင်」 (မဏ္ဍပ် စင်၊ စက်ဘီး rack) · ကလေး တစ်ယောက် ၁ m အတွင်း ဆို 「ပေး」 (hand-off: ၂ ယောက်လုံး လက် ဆန့်၊ item ကူး) |
| `throw` | hand/front item ပဲ: `bigthrow` (CHARACTERS §၁) → ballistic (cast.html lob လို — Rapier hook ထားပေး: `onThrow(item, vel)`) |
| `hit` | **ရေပက်ခံရရင်** `head` item ယိမ်း (wobble)၊ ၃ ချက် ထိ → ကျ (ပြန်ကောက်ရ) · `front` item ၅ ချက် · `hand` မကျ — ဒါက ရေစစ်နဲ့ သယ်တာ ချိတ်တဲ့ နေရာ (M7 ရေခဲ သယ်) |

### ၅။ ရေခဲ timer
`melt` ရှိတဲ့ item: HUD bar + mesh scale ၁ → .3 + အောက်က ရေစက် particle (three.quarks မရှိသေးရင် sphere ၃ လုံး) · ပျော်ကုန်ရင် item ပျောက် + 「ရေခဲ ကုန်ပြီ」 · အရိပ်ထဲ (building AABB အောက်) ဆို ×.5 နှေး 💭

### ၆။ ဖိုးကျော့် စက်ဘီး
life.js စက်ဘီး + 🆕 နောက် rack socket (item ၁ ခု **ဒါမှမဟုတ်** ကလေး ၁ ယောက် ထိုင် — ၄-၆) · ကစားသူ စီးလို့ရ (ခလုတ် 「စီး」 — မြန်နှုန်း ×၁.၈၊ ချိုး ကျယ်၊ ဘဲလ်) · rack item ရှိရင် ယိမ်း · ပက်ခံရရင် rack item ၃ ချက် → ကျ

### စမ်းကွင်း (`carry-lab.html`)
ကြမ်းပြင် ၂၀×၂၀ · ကစားသူ + ဖိုးကျော် (NPC၊ စက်ဘီးနဲ့) + မေသူ (hand-off target) · item ၆ ခု · မဏ္ဍပ် စင် (target socket) · ④ ကလေး ၂ ယောက် ပူဖောင်း ပစ်နေ (war.js ရဲ့ hit ကို ခေါ် — hit state စမ်းဖို့) · ခလုတ် ဗမာလို · 375px ရ။ `window.carry = { player, items, pick(id), drop(), give(), throw() }` debug hook (ship မလုပ်ခင် ဖြုတ်)။

### ✅ ပြီးတယ် ဆိုတာ
- item ၆ ခုလုံး ကောက်/သယ်/ချ/တင်/ပေး ရ၊ size ၃ မျိုး pose **ကြည့်ရုံနဲ့ ကွဲ** (screenshot ၃ ပုံ)
- ရေခဲ ၉၀ စက္ကန့် ပျော်၊ bar + scale + ကုန်ရင် ပျောက်
- ပက်ခံရရင် head item ၃ ချက် ကျ (screenshot)
- စက်ဘီး rack ပေါ် item/ကလေး တင်ပြီး စီး (screenshot)
- ရှိပြီးသား animation (cast.html tic ၂၀ ကျော်) **မပျက်** — cast.html ဖွင့် စစ်
- console error ၀၊ laptop 60fps၊ `docs/plans/T4.md` + PR

### မလုပ်ရ
`world.js` · ဂိမ်း flow · Rapier ထည့်တာ (T1 က ထည့်မယ် — hook ပဲ ထား) · ပြောမှ commit

---

## T3 ရေပက် core loop

**ရည်ရွယ်ချက်** — ရက် ၄ ဇာတ်လမ်း scene မဆောက်ခင် **ပက်ရတာ လက်ထဲ ကောင်းမကောင်း** ချိန်။ `war.js` ပေါ် ထပ်ဆောက်။ T2 ကင်မရာ ပြီးမှ (လှည့်ရင်း ချိန်ပစ်)။

**Library** — **three.quarks** (particle + browser VFX editor → JSON; ပြွတ် ရေလုံး + ribbon trail၊ ပူဖောင်း ပေါက် ရေစက်၊ ပုံး ရေကူး) · `DecalGeometry` (three addons — နံရံ/ကြမ်း/ဇာတ်ကောင်ပေါ် ရေစို အကွက်) · ground **wet-map** (RenderTarget ပေါ် စက်ဝိုင်း ဆွဲ၊ ကြာရင် ခြောက် — ~၄၀ ကြောင်း၊ library မလို) · `Water2` (ချောင်း၊ ရေစည်) · Vibration API (Android ၃၀ms)။ **မသုံး**: postprocessing (ဖုန်း လေး — T3 ပြီးမှ ပြန်စဉ်းစား)၊ fluid sim၊ three-nebula။

**ခံစားမှု checklist (၅ ချက်လုံး ရှိမှ ✅)**
1. **ထိတဲ့ခဏ** — hit-stop ~၄၀ms · ကင်မရာ ခဏ ယိမ်း · ခံရသူ squash · `drop` emote · `splat` အသံ
2. **လက်နက် ၃ မျိုး လက်ထဲ မတူ** — ပြွတ် = ဖြောင့်/မြန်/ရေ ကုန်မြန် · ပူဖောင်း = ကွေး၊ ထောင့်ချိုး ကျော်၊ ကျတဲ့နေရာ ဝိုင်းစို · ပုံး = နီး၊ ကျယ်၊ တစ်ခါတည်း ကုန်
3. **ရေ ကုန်/ဖြည့်** — ကျောပိုးပုံး HUD ကျ · ကုန်ခါနီး ပြွတ်က စက်စက် ကျ (particle နည်း) · ရေစည်မှာ ဖြည့် `glug` + ပုံး ပြန်ပြည့်
4. **ရွှဲတာ မြင်ရ** — ဆံပင် ပြား/အင်္ကျီ ရင့် (ရှိပြီ) + ကြမ်းပြင် wet-map + ပစ်မှတ်ပေါ် decal
5. **ချိန်ပစ်** — ကင်မရာ လှည့်ရင်း reticle၊ ထောင့်ချိုး ကျော် ပူဖောင်း arc ပြ

**စစ်ဆေးပုံ** — ဖုန်း (375px) မှာ ၁၀ ယောက် တစ်ပြိုင်နက် ပက်ရင် 30fps အောက် မကျ · ကစားသူ ၂ မိနစ် ပက်ပြီး 「ထပ်ပက်ချင်သေးလား」 — ဒါ ဖန်တီးသူ ကိုယ်တိုင် ဆုံးဖြတ်။

---

## T1 camlab — Go-Go Town! ပုံစံ ကင်မရာ + library ၃ ခု prototype

**ရည်ရွယ်ချက်** — ဂိမ်းအစစ် (`world.js`) ကို မထိဘဲ၊ စာမျက်နှာ တစ်ခုတည်းမှာ အောက်က ၄ ချက် အလုပ်လုပ်မလုပ်၊ ဖုန်းမှာ ပေါ့မပေါ့ စမ်း။ ဒါ ကြည့်ပြီးမှ ဂိမ်းအစစ်ကို ပြောင်းမယ်။

**ဖိုင်** — `camlab.html` (+ လိုရင် `camlab.js`)၊ `art/building.py` (Blender script)၊ `art/shop.glb`။ Library တွေကို ရှိပြီးသား စာမျက်နှာတွေလို CDN importmap နဲ့ (three 0.170 jsdelivr + `@dimforge/rapier3d-compat` + `three-pathfinding` + `three/addons/loaders/GLTFLoader.js`)။ build tool မသုံး။

**စမ်းကွင်း** — ကြမ်းပြင် ~40×40၊ box အဆောက်အအုံ အနည်းငယ်၊ ချောင်း အစင်း ၁ ခု၊ တံတား ၁ ခု။ ကစားသူက `./chibi.js?v=30` ရဲ့ `makeChibi` / `ChibiAnimator` chibi (`cast.js` ကို နမူနာ ယူ)။

### ၁။ ကင်မရာ
- Perspective။ ကစားသူနောက် lag နဲ့ လိုက်
- **၄၅° snap** လှည့် (ခလုတ် + ဘေးတိုက် drag)၊ smooth tween။ pinch / wheel zoom
- ကင်မရာနဲ့ ကစားသူကြား ပိတ်နေတဲ့ အဆောက်အအုံ **ဖျော့** (raycast → opacity ~.25)
- ကောင်းကင်/နေ — လှည့်လည်း မှန်ရမယ်။ `world.js` ရဲ့ canvas gradient + screen နေရာ ပုံသေ နေ ပုံစံက လှည့်ရင် ပျက်လို့ **ဒီမှာ မသုံး** — sky dome ဒါမှမဟုတ် ကင်မရာ azimuth အလိုက် နေ ရွှေ့
- ကစားသူ ရွေ့တာ keyboard / joystick — **ကင်မရာ ဦးတည်ချက်နဲ့ ဆက်စပ်**

### ၂။ Rapier (physics)
- ကြမ်းပြင်၊ တံတား လက်ရန်း၊ ချောင်း = collider
- **ငွေဖလား** (cylinder အသေး) rigid body — ခလုတ် နှိပ်ရင် ကစားသူ လက်ထဲက ပစ်၊ ခုန်၊ တံတားက ချောင်းထဲ ကျ → ဘယ် zone ကျလဲ စာ ပြ (SCENARIO ၄-၄ အတွက်)
- ရေပူဖောင်း **၁၀ လုံး** တစ်ပြိုင်နက် ချ — ဖုန်း performance စစ်

### ၃။ three-pathfinding
- စမ်းကွင်းအတွက် navmesh (အဆောက်အအုံ + ချောင်း ဖယ်၊ တံတား ပါ) → Zone
- NPC chibi **၃ ယောက်** — နှိပ်/tap တဲ့ နေရာဆီ အဆောက်အအုံ ပတ်ပြီး၊ တံတား ကျော်ပြီး လမ်းလျှောက်

### ၄။ glTF (Blender → three)
- `art/building.py` — Blender python: ၄ ဘက်လုံး ဆိုင်းဘုတ် ပါတဲ့ ဆိုင်အိမ် ၁ လုံး ထုတ်ပြီး `art/shop.glb` export
- Blender မရှိရင် three ရဲ့ `GLTFExporter` နဲ့ code ကနေ `.glb` ထုတ်ပြီး အဲဒီလို လုပ်ထားကြောင်း မှတ်
- ကွင်းထဲ ထည့် — ကင်မရာ လှည့်ရင် ၄ ဘက်လုံး မြင်ရ

### စစ်ဆေးပုံ
- Preview `thingyan` (port 8790)၊ in-app Browser pane — Chrome အစစ် မသုံး
- Console error **၀**
- Screenshot: လှည့်ထားတဲ့ ထောင့် ၂ ခု · ဖလား ချောင်းထဲ · NPC လမ်း · glTF ဆိုင် ၂ ထောင့်
- Laptop FPS + ဖုန်းအတွက် လေးမယ့် အချက် မှတ်
- `camlab.html` ထိပ်မှာ comment: library တစ်ခုချင်း KB ဘယ်လောက်၊ တွေ့တဲ့ ပြဿနာ (ဗမာလို)
- ခလုတ် စာသား ဗမာလို (`cast.html` လို)၊ 375px မှာ ရ

### မလုပ်ရ
- `world.js`၊ `yangon/*`၊ ဂိမ်းအစစ် မထိ
- ပြောမှ commit

### ဆောက်ပြီး ရလဒ် (👀 review စောင့်)
- ၄ ချက်လုံး ရှိ — `camlab.html` / `camlab.js` · `art/building.py` (Blender 4.2 နဲ့ တကယ် run) → `art/shop.glb` · ဆိုင်းဘုတ် စာ `art/signs.html` → `art/signs/*.png`
- library အရွယ်အစား၊ တွေ့တဲ့ ပြဿနာ ၁၂ ချက် → `camlab.html` ထိပ်က comment
- screenshot → `docs/camlab/*.jpg` (လှည့်ထောင့် ၂ · ဖလား လေထဲ/ဝါးတိုင်မှာ ငြိ · လက်ရန်း+ရေပူဖောင်း · ချောင်းထဲ ကျ · NPC လမ်း · ဆိုင် ၂ ဘက် · အဆောက်အအုံ ဖျော့ · ဖုန်း 375px)၊ ပြန်စစ်ရင် `node docs/camlab/check.cjs`
- Console error ၀ (warning ၂ မျိုး — Rapier init, chibi.js ရှိပြီးသား)
- **Laptop / ဖုန်း FPS မတိုင်းရသေး** — container မှာ GPU မရှိ။ fps စာတန်းကို စက်အစစ်မှာ ကြည့်ရန်

### ပြီးရင် (Fable review)
- ၄ ချက်လုံး ရှိ/မရှိ · ဖုန်း performance · SCENARIO v6 ၄-၄/၄-၅ (ဖလား ချောင်းထဲ၊ ၁၀ ယောက် ဆယ်) ဒီ engine နဲ့ ဆောက်လို့ ရမရ · ဂိမ်းအစစ်ကို ပြောင်းမယ့် အစီအစဉ် (T2) ရေး
