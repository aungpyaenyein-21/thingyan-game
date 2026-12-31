// yangon/acts.js — the activity driver (T23a): day 1's five fixed-order activities 1-4 … 1-8 (DAY1 correction 27). Between them the
// player roams; the next activity's spot is the only live one. Reaching it plays:
//   time card + sky → the four ring round the person → story.play(id)   the opening lines, up to [mission စ]
//   → mission(ctx)   ACTS[id].mission (m1.js, m2.js, padauk.js, m3.js; 1-8 has none: press false), and plays its own beats / branch beats
//   → story.play(id, done)   the [ပြီးရင်] variant the mission answers ({ done: 'done:ok' }) → story.play(id, 'tick')   May Thu's ✓ line
//   → the item's pile at the lot + the list tick (cue 'pile', main.js) → the next step is armed.
// ACTS (main.js): id → { who, at() → Vector3, r, label, focus() → Vector3, stage?(), mission?(ctx), cleanup?() }  · story.js SCENES[id]: hour, item, lines, beats, then

// T26 A2: a mission may answer { mark: 1..3, why } — the best is kept in S.marks[id], the flowers pop up (list.marks) while the story goes on; last: the latest, for checks
export function createActs(c) {
  const { S, hud, day, story, crew, ACTS, SCENES, PEOPLE, hero, wait, advance, arm, list, save, time } = c;
  let armed = null, running = null, pressing = null, last = null;
  const press = (label, at) => new Promise(resolve => { pressing = { label, at, resolve }; });
  const ctx = id => ({ id, play: b => story.play(id, b), press: (label = '(mission — နောက်မှ)', at) => press(label, at ?? (() => PEOPLE[ACTS[id].who].g.position)), hero, PEOPLE, crew, S, hud, day, wait, SCENES, ACTS, easy: S.mode === 'easy' }); // easy: the level, read once as the mission starts (⚙ changes it from the next one)
  async function start(id, mid = false) { // mid (T34): from a mission's own checkpoint after a reload: no hour card, no opening lines; the mission sets its scene itself (ctx.mid)
    if (running || armed !== id) return; running = id; const A = ACTS[id], sc = SCENES[id], again = S.replay === id; // again: tried again from the end card (T26 A5): no opening, no ending, no tick, the day not moved on
    crew.follow(false); hud.cinematic(true); day.goal('');
    if (!mid) await day.timecard(day.hourName(sc.hour)); day.clock(sc.hour); if (!mid) A.stage?.();
    if (again) c.replay.before(id); else if (!mid) await story.play(id); // the opening
    hud.cinematic(false); day.goal(c.goalOf(id));
    let done = A.press !== false && 'done'; // (1-8: no press, no done beat)
    if (A.press !== false) try { const t0 = time(), x = { ...ctx(id), mid }, r = await A.mission?.(x); done = r?.done ?? done;
        if (r?.mark) { S.marks[id] = Math.max(S.marks[id] ?? 0, r.mark); save(); list.marks(r.mark, r.why); last = { id, mark: r.mark, why: r.why, t: +(time() - t0 + (r.extra ?? 0)).toFixed(1), easy: x.easy }; } } // (T23b / c: A.mission plays beats like story.play(id, 'wrong') itself · { done: false }: it played them all, straight on to 'tick')
      catch (e) { console.error(e); } // a mission that throws must not leave the day stuck: on to its end
      finally { pressing = null; A.cleanup?.(); hud.cinematic(false); } // the one way out of every mission: its props, W.gait, tools, camera
    if (again) return c.replay.after(id);
    if (done && sc.beats?.[done]) await story.play(id, done);
    await story.play(id, 'tick');
    running = null; armed = null; advance(sc.then); arm(sc.then);
  }
  return {
    start, resume: id => { armed = id; return start(id, true); }, arm: id => { armed = id; }, get armed() { return armed; }, get running() { return running; }, get pressing() { return pressing; }, get last() { return last; },
    spots: () => [
      ...Object.keys(ACTS).map(id => { const A = ACTS[id]; return { auto: true, at: A.at, r: A.r ?? 3.4, label: () => armed === id && !running && !story.playing && !hud.busy() ? A.label : null, goal: () => armed === id && !running && !story.playing, run: () => start(id) }; }),
      { at: () => pressing?.at() ?? { x: 0, z: -99, y: 0, distanceTo: () => 999 }, r: 1.7, label: () => pressing && !story.playing ? pressing.label : null, goal: () => !!pressing && !story.playing, run: () => { const p = pressing; pressing = null; p.resolve(); } },
    ],
  };
}
