// yangon/stubs.js — T23a's stand-ins for the missions T23b / T23c build (docs/plans/T23a.md §7). A stub walks you through the scene the way
// the script runs it, with one press where the mission would be: go to the person → the opening lines → E 「(mission — နောက်မှ)」 → the
// mid lines on the default path → the [ပြီးရင်] lines → May Thu's ✓ line. Branch beats (wrong pick, broken eggs, a cat that bolts, a shock …)
// are never played here; story.js keeps them as data and docs/day1b plays each directly.
//   T23b / T23c: write the real mission in its own file, set ACTS[id].mission in main.js, delete the scene's `stub` key in story.js.
import { SCENES } from './story.js?v=11';

export const stubMission = id => async ctx => {
  await ctx.press('(mission — နောက်မှ)');
  for (const b of SCENES[id].stub ?? []) await ctx.play(b); // mid beats, default branch only
  return { done: SCENES[id].stubDone ?? 'done' };
};
