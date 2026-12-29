# CLAUDE.md — thingyan-game

A three.js (0.170, CDN importmap, **no build step**) game about kids at the Thingyan water festival in a Yangon township. The playable game is `yangon.html` (PWA, `sw.js`). The design docs that the creator reads are in Burmese: `DIRECTION.md`, `SCENARIO.md` (story, v7), `CHARACTERS.md` and `docs/PALETTE.md`. The dialogue lives in `docs/script/DAY<n>.md`, one file per day (`docs/script/DAY1.md` is the approved day 1, with the creator's numbered corrections at the top); it wins over `SCENARIO.md` where they differ. Claude writes the dialogue directly and the creator corrects it. Only the current story is kept in the repo; older versions are in git history. The task board is `docs/TASKS.md`. Plans and results are in `docs/plans/T*.md`.

## Talking to the creator
- The creator writes in Japanese or Burmese. **Reply in Burmese.**
- When the creator writes Japanese, leave business and technical terms in Japanese and put a Burmese gloss right after them in parentheses, e.g. `工数（အလုပ်ချိန်）`. Do this only for work terms, not everyday words.
- Model-to-model text is written in **English**: task specs, plans, PR bodies and review comments.

## How work is done
- **Opus** designs, writes the spec in `docs/TASKS.md`, reviews, and merges. **Sonnet** implements as a subagent in its own git worktree, on a `claude/<task>` branch.
- Loop: Sonnet writes `docs/plans/T<n>.md` (plan only) → Opus reviews → Sonnet codes, runs the checks and writes Results → Opus reviews the screenshots and numbers → Sonnet fixes → Opus opens the PR and squash-merges.
- `docs/TASKS.md` is design-owned. Implementers never edit it.
- Never commit to `main` directly. One task is one branch, and it reaches main through a PR.

## Conventions that bite
- **Cache-busting `?v=`.** When a module changes, bump its `?v=` in every importer, then bump each changed importer in its own importers, up to `yangon.html` → `yangon/boot.js`. Also bump `sw.js` `VERSION` (`y<n>`). If two branches run in parallel, the one merged second takes numbers above both.
- **Never put `//` comments inside one-line expressions**; they swallow the rest of the line. Use `/* */`.
- **Licence rule.** `art/private/` is git-ignored and must stay that way. It holds:
  - the Tripo API models (`hero-rig.glb`, `hero-face.glb`, …);
  - the creator's image-AI sheets (`maungmaung-expressions.jpg`, …).

  Never commit these files, embed them, or put them on the site. Screenshots of them don't go in the repo either. Code that uses them must fall back silently when they are absent: `?glb=art/private/...`, or the ⚙ 「🧍 မော်ဒယ်ဖိုင် ဖွင့်」 device picker (T19b, IndexedDB).
- **Water-splashing is the heart of the game, but it goes in only where it is natural** (relaxed by the creator on 2026-12-13, DAY1.md correction 10). Not every mission or scene needs a splash; don't force one in.

## Running it locally
- `python3 -m http.server 8000` at the repo root, then open `http://localhost:8000/yangon.html`.
- Useful URL flags:

  | Flag | Effect |
  |---|---|
  | `?new` | fresh save |
  | `?debug` | debug mode (needed for `window.zone` in checks) |
  | `?day=1&step=1-2` | jump to a scene |
  | `?autotalk` | timed dialogue for checks |
  | `?q=low` | low graphics quality |
  | `?glb=art/private/hero-rig.glb` | glb hero |
  | `?tune` | lil-gui tuning panel |

- Checks are Playwright scripts at `docs/<task>/check.cjs`. Run them as `NODE_PATH=$(npm root -g) node docs/day1b/check.cjs`, with the server on the port the script expects. Most read `PORT` or `BASE` from the environment.
- They were written for a GPU-less cloud container, so they launch Chromium with `--use-angle=swiftshader --enable-unsafe-swiftshader` and `?dt=.2`. On a Mac those flags still work, only slower than needed; you can drop them locally. `day1b`, `day1m`, `talkcam` and `t26/a` take `ANGLE=metal` to run on the Mac's graphics card; the checks under `docs/map/`, `perf`, `first` and `crew` always do.
- Some scripts write screenshots into `docs/<task>/*.jpg`. Restore those with `git checkout` if a run was only a test.
- The core regression checks are `docs/day1b/check.cjs` and `docs/mood/check.cjs`. The glb checks `docs/glb/check.cjs` and `docs/glb/local.cjs` skip themselves without `art/private/hero-rig.glb`.

## Character pipeline (T19–T21)
- The 5 kids were designed with an image AI. The style-locked prompts and the fixes are in the conversation history.
- **Hero:** made with the Tripo API (`tools/tripo.cjs`, key in `TRIPO_API_KEY`), H3.1 multiview + smart low poly, then auto-rig with Mixamo bone names.
- `gltfchibi.js` retargets the existing procedural `ChibiAnimator` (`chibi.js`) onto the glb bones, so **all motion stays code-driven**.
- **T20:** expressions are cut from the creator's 12-cell sheet and baked onto the head.
- **T21:** tune the hero's motion for the glb proportions.
- **Next:** the other 4 kids, once T20 and T21 look right to the creator.
