# T34 — Mission 2 (1-5, the cat Shwe Wa): search the ward, find her on the banyan, the fish, the walk home

Design (Fable 5.2, 2026-12-31) for issue #98, second writing: the first design of the search, the creator's answers to it and a blind review (a fresh Fable, on the problem, not on the design) are worked in. Built by Opus; nothing here is built yet. Base: main `8fb4433` (sw y66). This track takes **sw y72**; module `?v=` numbers go up from main's and are renumbered at merge if another track lands first.

## 0. What the creator decided
- Too easy today; tiptoeing up to her and the stand-still hearts go.
- She has simply wandered off and not come back. No special reason.
- First you find where in the ward she is: ask the neighbourhood kids, read her prints, look where a cat could be. **"This search is the most attractive part: if it is not fun, mission 2 has no point."**
- She is found high on the **banyan** in the west square and will not come down however she is called.
- Cho Cho says she likes dried fish; then you go to the vegetable seller (who stays where she is), come back, put it down; she comes down and follows; on the way home fish wins her attention back; you bring her to U Ba Tin.
- Nothing is locked to an order. Going straight to a later clue or to the tree only makes the search shorter, on a second play too. Accepted.
- No failing; a mark of 1–3; an easy level (`ctx.easy`).

**The approved dialogue stays as it is** (`docs/script/DAY1.md` §၆); only where its lines are played changes (§7). No new spoken line is needed.

## 1. The idea
Three things a child does when a cat is lost: **call her, ask the kids, read what she left.** Her morning is one real walk (§2); every clue is a true fact about that walk or about another cat that really lives in the ward. A clue is **a direction or a "not here"**, never a place name. She is on the tree from the first second.

## 2. Her morning (the true trail)
World coordinates (x east, z south); distances measured on the game's collision grid.

| # | Where | What she did | What it leaves |
|---|---|---|---|
| 0 | U Ba Tin's door (-6.2, -0.7) | out by the side lane, south | wet prints from the puddle by his door, 8 m, fading where his lane meets the main road |
| 1 | the football ground (-4, 25) | watched the ball, patted at it | the football kids saw her: west |
| 2 | the south-west water station (-26, 25) | got a bowl of water over her | its kids saw her run; wet prints 6 m from their puddle (-23.7, 26.9), north-west |
| 3 | the tyre tree on the main road (-41.2, 3.2) | along the top of the wall | the boy at the tyre saw her: north, into May Thu's lane |
| 4 | May Thu's thanaka stone (-33.1, -3.0) | walked over it | paw marks on the stone; yellow thanaka prints on the wall's top and the west lane, north, 8 m |
| 5 | the banyan (-37.6, -25.6) | up the trunk | wet prints end at its roots; she answers a call within 14 m |

Door → football 24 m → station 21 m → tyre 37 m → stone 20 m → banyan 39 m: **141 m**, 74 s walking, 50 s running; a first search of about 2½–3 minutes across three of the ward's six parts.

## 3. The tools
### 3.1 Calling
- While the search runs the action button says `ရွှေဝါ!` wherever no other press spot is nearer. The hero cups a hand and calls (`call`); friends near him echo it with small bubbles. 2.5 s between calls.
- **She answers within 14 m**: a meow and her collar's bell, and, because phones are often silent, a chip at the screen's edge on the side it came from, in three sizes (under 5 m, 10 m, 14 m). Beyond 14 m: nothing, from any direction. (Today's chip that points at her from anywhere goes.)
- **Another cat within 10 m answers too**: a plain meow, no bell, a grey chip.

### 3.2 Asking: mime, not a dialogue box
- The kids at play have a press spot `မေးမယ်` (the search's own spots, never a goal: no gold cone, no arrow, no map dot). The hero calls with a little bubble of a cat and a question mark.
- Kids are busy. At **two** places you take one beat of their game first, 8 s at most, one press: at the water stations they splash you and you splash back; at the swings you push once. The others answer at once.
- The answer is a bubble over the kid, no tap: **a cat chip in the colour they saw and an arrow**, with the kid turning and pointing that way; or **✗**. It is stamped on the opened map where the kid stands (the chip, the arrow), and a ✗ greys that part of the ward on the map.
- Nobody lies. A wrong lead is honest half-knowledge about **another cat that really is there**, and it lies near the true way, so even a wrong lead brings you nearer.

| Who | Where | Answer |
|---|---|---|
| the football kids | (-4, 25) | ginger chip, arrow west |
| the south-west station's kids | (-26, 25) | ginger chip, arrow north-west (after the splash) |
| the boy at the tyre | (-41.2, 3.2) | ginger chip, arrow north |
| the N-street station's kids | (-18, -15.6) | a grey chip, arrow west: the cat on the west wall, 11 m from the banyan (after the splash) |
| the swings | (16.8, -20.8) | ✗, and they point west (after the push) |
| the east station's kids | (43.5, -13.5) | ✗, and they point west |
| grandpa under the banyan | (-38.6, -23.6) | ✗, shaking his head; her tail hangs over him. He glances up a moment later. |

- **Shwe Wa is ginger with white socks and a bell.** U Ba Tin's door has her empty cushion; the first card on May Thu's list is her picture. A chip of another colour is another cat. When the five reach a wrong cat, Cho Cho shakes her head at once (a pose, no line).
- **The stray by the stairs** (which `m2.js` hides today) is out and meows by U Ba Tin's lane: that is the meow of script line ၃ ("ညောင်သံတော့ ကြားနေရတယ်"), and the first lesson, ten steps from the start: a cat answers, it is grey, it is not her.

### 3.3 Traces
- **Wet prints** only where she crossed water: from the puddle by his door, from the station's puddle, and the last few to the banyan's roots from the pump's puddle (-36, -26.6). They fade along their length, so their direction reads. Reading a trace (walking onto its start) stamps a paw and an arrow on the map.
- **Thanaka prints** from May Thu's stone: yellow, on the stone, the wall's top, the lane. May Thu's face says it (a pose, no line).
- The prints' pool holds 200 today (about 60 m): budget them (three wet runs and the thanaka run fit in 120).

## 4. Neither a marker to follow nor lost
- No `ctx.press` and no goal marker during the search; today's 25 s hint goes.
- A clock since the last new clue: at **45 s** Cho Cho turns toward the nearest unread clue and looks; at **90 s** that part of the ward flashes on the map (`hud.flash`); at **150 s** the existing hint marker stands on it. Easy level: half those times, and the prints are twice as long.
- The ✗ answers in the east and north-east point west: a wrong direction still pays.

## 5. Finding her
- From the game's high camera she is under the leaves: walking past does not find her. What finds her is noticing: the prints end at the roots, a leaf drifts down now and then, grandpa glances up, a call is answered from straight above (the chip at its largest, pointing up).
- Within 4 m of the trunk the action button says `အပေါ် ကြည့်`: one made shot from low (`W.orbit.focus`, elev about .15, aimed at her height) from the side where the crown is open, with her **drawn solid whatever the tree does** (the banyan goes see-through from the west; she must not go with it). Results say from which side and show the picture.
- The four call; she turns her back. Then line ၆ (Cho Cho: she likes dried fish).
- **A checkpoint is saved here**: a reload starts at the banyan with her found.

## 6. The fish, and bringing her home
### 6.1 The trip (46 m each way)
- Three friends stay under the tree (parked); **Cho Cho comes with you**. A goal marker to the vegetable seller is right here: now you know where to go.
- At the cart: line ၇ as written (the seller gives it for nothing).
- Back under the tree you put it down (`ငါးခြောက် ချ`) and everybody keeps quiet: **line ၈** (May Thu to Phoe Kyaw: stop chewing) plays here. She comes down by the hanging roots in three hops, eats, and shakes herself over Cho Cho (she is still wet from the station: the script's water beat keeps its reason).

### 6.2 The walk home is the game
- Five hearts over her head are her interest. **She heels at a walk or a jog; if you run she sits down** (line ၄, Cho Cho's "don't run… slowly", plays the first time).
- On the way lie **distractions**, each with a zone of 4–5 m, shown as a faint ring from 8 m away: the N-street station's kids throwing water, a bike coming along W- or N-street, the cat on the west wall, May Thu's flapping washing, the walker dog. Inside a zone the hearts drain in about 3 s; empty, she goes to the thing and stays there, and Nga Zwe says line ၅ ("she has run off again").
- To get her back you go to her and press `ငါးခြောက် ပြ`: she comes, one piece gone. A piece shown **before** a zone carries her through it. Walking round a zone costs nothing.
- Normal: three zones on any way home, 3 pieces besides the one that brought her down. Easy: two zones, 5 pieces. Out of fish: squat by her for 5 s and she comes.
- The friends hang back 3–4 m behind her (today's slots would put them on her heels).
- She follows on a trail like the friends do (with `W.collide`, at the hero's pace, never straight through things, no jumping of place in view).
- At U Ba Tin's: lines ၉, ၁၀, the amplifier carry, line ၁၁, as today.
- **Mark:** how often she left you: never 3, once 2, more 1.

## 7. The script (no word changes)
| Line | Today | Now |
|---|---|---|
| ၁–၃ | at his door | the same; the meow of line ၃ is the stray's |
| ၄ Cho Cho: don't run, slowly | on tiptoeing | the first time she sits because you ran, on the way home |
| ၅ Nga Zwe: she has run off again | when she leaves a perch | when a distraction takes her |
| ၆ Cho Cho: she likes dried fish | at the water-pot stand | under the banyan |
| ၇ the seller | at the cart | the same |
| ၈ May Thu: stop chewing | during the hearts | when the fish is put down |
| ၉–၁၁ | at his door | the same |

The stage directions in §၆ that name the car's roof, the balcony and the water-pot stand are rewritten in Burmese to match, for the creator to read; the spoken lines are not touched. New words on screen: `ရွှေဝါ!`, `မေးမယ်`, `အပေါ် ကြည့်`, `ငါးခြောက် ချ` (exists), `ငါးခြောက် ပြ`. The goal lines: `ရွှေဝါကို ရှာ — ခေါ်၊ မေး၊ ခြေရာ ကြည့်` → `ငါးခြောက် — ဈေးသည်ဆီ` → `ရွှေဝါကို ဦးဘတင့်ဆီ ခေါ်သွား`.

## 8. What the code needs (from the blind review; all checked against it before building)
- `acts.js` `press()` holds one slot and is always a goal: the search uses spots of its own with `goal: () => false`.
- In a mission `homeOk()` is false, so `play.js` `ok()` is false and the ward is switched off: stations' fights, dogs, the wall cat, the washing. Mission 2 needs them alive: open what it needs for 1-5, nothing more.
- The kids at play are crowd people without a talk hook, and `play.js` may `take()` them as partners: give the witnesses a hook and keep them from being taken while asked.
- There is no pointing pose: add one (a held one-shot, arm out along a given direction).
- `hud.js` draws goals and timed flashes on the map, no stamps: add stamps (a chip, an arrow, a paw, a ✗ on a part).
- Today's follow is made for 8 m: straight, no `collide`, a jump of place at 8 m, 2.4 m/s at most.
- The fish is a thing held (`pc.item` blocks splashing): at the two splash beats it must not be in hand yet (it is not: they are in the search).
- Why the banyan goes see-through from the west only is not known: find out (`tall()` and `W.watch`).
- Correction 34 of the script limits May Thu's note-taking: the stamps are made by the game, she does not write on the walk.

## 9. Checks
New `docs/m2/check.cjs`, frame-stepped (the frozen clock of `docs/map/frozen.cjs`), 844 × 390:
- every clue of §2 and §3.2 is reachable and inside the picture when stood at;
- no goal marker, no cone and no edge chip while she is farther than 14 m during the search;
- a call at 13 m is answered with the bell and at 15 m is not; another cat at 9 m answers without it;
- three bots finish: one that goes straight to the banyan and calls; one that reads every clue in order; one that does nothing (it is led there within 150 s by §4);
- a bot that takes both wrong leads still finishes, and Cho Cho's head shake plays at the wrong cat;
- the look-up shot's picture shows her (not see-through), from the side Results name;
- a reload after finding her starts at the banyan;
- on both ways home she never passes through a solid and never jumps place in the picture; running makes her sit; a zone empties the hearts; a piece gets her back; the mark is 3, 2, 1 for 0, 1, 2 leavings;
- lines ၁–၁၁ are all played, each once, in a normal run.

Then the round: `day1b`, `day1m` (its 1-5 part is rewritten to the new play: say so), `t26/a` (its 1-5 bots likewise), `mood`, `crew`, `play`, `map/plots.cjs`, `map/budget.cjs`. Pictures for the creator: the door, each clue with its bubble, the opened map with stamps, the look-up shot, the hearts and a zone's ring.

## 10. Not taken, and open
- **Not taken from the blind review:** the short way (door → N-street → banyan, about 2 minutes) as the true trail: the creator wants a reason to go round the ward, so the longer loop stays and the short way stays possible; the walker dog following the fish on the trip (later, if the trip feels empty).
- **Dropped from the first design:** the time words on the cards, and the seven new spoken lines (the answers are mime).
- **Open with the creator:** the bubbles and the stamps are new pictures to look at; whether the fish may be "bought" (the approved line ၇ has the seller give it).

### Results (build)

Built on `claude/m2-search` by Fable 5.2, 2026-12-31, in a cloud container without a GPU (Chromium on swiftshader). sw `y72`. One commit per piece (1–6), the seventh piece in three, and two small ones. **Nobody has played it by hand; no person has looked at it on a phone.**

**Not pushed.** Every `git push` from the build session was refused (403: its GitHub account has no write access to the repository), to this branch's name as to any other. The commits exist in that session's container and in a git bundle (`T34-m2-search.bundle`, `main..claude/m2-search`) handed to the session's owner.

#### What stands
- **The search.** She sits on the banyan's south-west bough, over grandpa, from the first second (the model's bough is 3.14 m high there). No `ctx.press`, no cone, no edge arrow, no map dot while the search runs. The action button says `ရွှေဝါ!` wherever no other press spot is nearer (a spot on the hero himself, radius 5 cm); 2.5 s between calls; the friends within 6 m echo it with small bubbles.
- **Her answer.** Within 14 m: a chip at the screen's edge on her side (30 / 42 / 56 px for 14 / 10 / 5 m; under 5 m it stands at the top and points up) and her bell. Another cat within 10 m: a chip in its own colour, no bell.
- **The witnesses** (`မေးမယ်`, spots of the search, never a goal): the football kids, the three stations, the boy at the tyre, the swings, grandpa. The hero asks with a bubble of a ginger cat and `?`. The south-west and the N-street station splash him and he splashes back first, at the swings he pushes once (about 5 s before the answer; 8.6 s with the bubble). The answer: a cat chip in the colour they saw and an arrow turned to the screen, the kid turning and pointing (`pointway`, a new held one-shot), or a cross (`nohead`). Stamped on the opened map (`hud.stamp`); the swings' and the east station's cross greys that part.
- **The other cats.** The stray and the wall cat are grey tabbies now (their dice are untouched: `addPet`'s `coat` option). In 1-5 the stray sits on the old car, 5 m down the lane, and meows (row 3's meow). Within 2.6 m of either Cho Cho shakes her head; a crossed grey cat is stamped there.
- **The traces.** Wet prints from the puddle by his door (8 m down the side lane, past its second puddle), from the south-west station's puddle (6 m up W-street), four from the pump's puddle to the banyan's roots; thanaka prints on May Thu's stone, along her wall's top and over the grass to the west lane. 84 prints (easy: 159; the pool is 200), in four strengths so that a run fades along its way. Read within 2 m of a run's start: a paw and an arrow on the map; at the stone May Thu turns and points.
- **The hint ladder.** 45 s without a new clue: Cho Cho turns to the nearest unread clue and looks (`peer`); 90 s: that place flashes on the map; 150 s: the hint's marker stands on the next clue of her trail. Easy: half.
- **Finding her.** A leaf drifts down from her bough every 5–9 s while you are within 13 m; grandpa glances up. Within 4 m of the trunk: `အပေါ် ကြည့်` (by grandpa, he is asked first). One made shot, the four call, she turns her back, row 6 (a fixed shot of its own). Then the checkpoint (`S.m2`): a reload starts at the banyan with her found (`acts.resume`: no hour card, no opening rows).
- **The fish.** A goal marker to the seller. Nga Zwe, May Thu and Phoe Kyaw stay on their marks (parked, they look up and call), Cho Cho comes along. Row 7 as written. Back under the tree `ငါးခြောက် ချ`: row 8 as the bubble over May Thu, three hops down, she eats, shakes herself over Cho Cho. 10.6 s from the press to her following.
- **The walk home.** Five hearts over her. She walks on the hero's trail a metre behind and 0.6 m to the side of the lens (he hid her when he walked towards it), at his pace, with `W.collide`. Run and she sits (row 4 the first time); she gets up when you are back within 4 m, not running. Zones with a faint ring from 8 m: the N-street station (4.5 m), the cat on the west wall (4 m), May Thu's washing (4.5 m), a bicycle that comes once along W- or N-street towards you (4 m, it moves), the walker dog at the mouth of his lane or in the back lane (4 m). Hearts drain in 3 s inside, come back in 6 s outside; empty, she goes to the thing and sits (row 5 the first time). `ငါးခြောက် ပြ` within 2.3 m of her wins her back; shown while a ring is in sight it carries her through the next zone. Normal: the first three zones she is in count, then the rest are off; 3 pieces. Easy: two; 5 pieces. Out of fish: he squats by her, 5 s. The friends walk a metre farther back than usual (`crew.back`).
- **The mark**: she never left 3, once 2, more 1.
- **Her picture** (ginger, white socks, a bell) is the first card on May Thu's paper and on its pin while the mission runs. She wears a red collar with a bell.

#### Measured
On the grid of `W.collide` (0.5 m cells, 0.2 m of room): door → football 23.6 m → south-west station 19.8 → tyre 35.5 → stone 18.0 → banyan 40.8 = **138 m** (design 141). The short way door → banyan 66 m. **Banyan → the seller 69 m each way** (design 46: that is nearly the straight line, 43 m; there is no such way).

A first search by the three bots, at the keyboard's jog (2.4 m/s), never stopping to think:

| bot | walked | time | |
|---|---|---|---|
| straight to the banyan, a call every 7 s | 68.6 m | 31 s | her first answer after 28 s, 59.6 m |
| every clue in order | 137.7 m | 61 s | all seven read, the marker never came |
| does nothing | 134.3 m | 204 s | the marker at 150 s, then six clues one after the other |

A child who does not know the way will be several times slower; the design's 2½–3 minutes is not measured.
The whole mission by `docs/t26/a.cjs`'s bots: careful 124.7 s and 3 flowers on both levels; careless 154.5 s and 1 flower on normal (she left twice: the wall cat, the station), 160.2 s and 2 flowers on easy (once: the second of the two zones that count there let her through); the child (easy, every clue, runs once) 157.9 s and 3 flowers. The two failures known before (1-5 easy; the careless bot of 1-5 normal) were of the old bots and are gone with them. For 1-5 the careless bot's rule is its own now: 1 flower on normal, at most 2 on easy, and ≥ 20 % longer (24 % and 28 %).
Home with her: 87 m by N-street in 35 s, 78 m by the west lane in 31 s. Her largest step in one frame while in the picture 0.064–0.085 m; frames inside a solid 0. The nearest friend 4.0 m behind her (median at a jog; a tenth of the time under 2.8–3.4 m).

#### The look-up shot, and the banyan's see-through
**From the west-south-west.** The lens stands on the west lane's far edge at (−44.1, 3.8, −21.9), 5.6 m from her and 0.6 m over her bough (`elev` .15, as designed); the five stand on the lane at x ≤ −41.7. She is at pixel (422, 142) of 844 × 390, every material of hers opaque, a ray from the lens to her head meets nothing of the tree, and the tree's opacity is 1 (0.25 a moment before, with the hero under the crown) (`docs/m2/lookup-shot.jpg`). The same lens at `elev` −.06, 0 and .3 sees her head clear too.
**Why it goes see-through.** `tall()` makes the whole banyan one occluder with one box: trunk, hanging roots, shrine and crown, x −41.17…−34.15, z −29.28…−22.62, 6.3 m high, the trunk 0.35 m north of its middle. `fadeOccluders()` fades a box when the ray from the hero's feet or chest to the lens crosses it. So: under the crown he is inside the box and the tree is see-through from every side; outside it the tree fades only when it stands between him and the lens (`shot` prints the table: hero 5 m east → lens in the west: see-through; lens south, east, north: solid; and so round). "From the west only" was the hero on the east side, where one walks in from W-street, by the pump. The old mission also gave `W.watch` (the cat) as a second ray: a cat inside the box would fade the tree from every side, so `W.watch` stays null here.
That is why the five are moved out of the box for the shot, and why it is taken from their side. South of the tree stand the row houses (the lens would be inside one), north the trunk is before her, east she is behind the trunk.

#### Checks
All on swiftshader, served on one port, one browser at a time. `three` came from npm through a Playwright route (the CDN is not reachable from this container); the Mac-only `--use-angle=metal` of the `docs/map` checks was replaced by swiftshader in the same wrapper. Nothing in the repo was changed for that.

| check | result | runs |
|---|---|---|
| `docs/m2/check.cjs` (new: 12 parts, 53 lines) | **all ok**, 366 s | whole: 2 (the second after the last change to the game); its parts while building: clues 4, call 3, bots 8, wrong 3, shot 5, reload 4, home 8, marks 5, rows 5, easy 2, pics 3 |
| `docs/day1b/check.cjs` | **ALL PASS**, 79 ok, 861 s (the whole day by `zone.next()`: 1-5's rows come 1 2 3 6 7 4 9 10 11) | 1 |
| `docs/mood/check.cjs` | **ALL PASS**, 592 s | 1 |
| `docs/play/check.cjs` | **ALL PASS**, 82 s | 1 |
| `docs/map/plots.cjs` (top, pics, walk; pictures to a scratch folder) | **ALL PASS**, 657 s | 1 |
| `docs/map/budget.cjs` | **not finished**: at `q=high` ward and core 8 ok, 0 FAIL (ward calls p95 757 ≤ 1,233), the zoom and story tables printed (the story went through 1-5); my 30-minute cap stopped it before `q=low` | 1 |
| `docs/day1m/check.cjs`, its four 1-5 parts | **ALL PASS** alone (`ONLY=cat`, 69 s) | 4 |
| `docs/day1m/check.cjs`, whole | 11 ok, 20 FAIL. It opens sixteen pages at once and plays missions 1, 3 and the padauk in real time: here they time out. `ONLY=right` alone fails the same four lines on `main`. In that crowd three of the cat parts could not load (`waitForLoadState` 30 s). **Not mine as far as I can tell; needs the Mac.** | 1 (+ `right` once on the branch, once on main) |
| `docs/t26/a.cjs`, `play:1-5` and `down` | **ALL PASS** | 3 |
| `docs/t26/a.cjs`, the rest | **not run**: real-time bots of 1-4, 1-6, 1-7 and the menu parts; on swiftshader the game runs at about a twentieth of its pace | 0 |
| `docs/crew/check.cjs` | **fails here, on `main` too**: main 9 FAIL (the hero walks 53 of 54 waypoints, teleports, all six legs), the branch 11 and 12 FAIL in two runs that differ from each other more than from main (the friends 65 m behind in one, 7 m in the other). `crew.js` is arithmetically what it was while `back` is 0. Real time at `dt=.2` on swiftshader: **needs the Mac (`GPU=1`)**. | branch 2, main 1 |
| `docs/map/literals.cjs` | 4, as on main (`m2.js` 0, its list of non-places updated) | 2 |

Rewritten to the new play. `docs/day1m/check.cjs`: lines 10–13 (what the cat parts are), 27 (the bot), 30–44 (`catNew`), 149–165 (the parts `cat`, `cat:phone`, `cat:small`, `cat:run`; they were 135–175). `docs/t26/a.cjs`: lines 1–3 and 12 (the head), 19, 39–41 (`play15`), the old 86–109 inside `play()` (out), 96, 99, 103–104 (the matrix: who plays 1-5, its lines, its rule), 201–205 (`down` in place of `cat8` and `wait`, the old 222–253). They run on the frozen clock now, on any machine; the other missions' parts in those two files are untouched.

#### Different from the design
1. **`play.js` is not opened** (§8, second point). What 1-5 needs is alive without it: the stations' kids throw by `life.js`, the dog and the wall cat are `world.js` pets, the washing moves in the wind whether `ok()` is true or not; the beat at a station is `m2.js`'s own (the kid is `mine` while asked). So T31's fights with their tell, 「ခွေးလေး ခေါ်」, the wall cat jumping down and the washing flapping when you run through stay off in 1-5. `play.js` has only its two import lines changed.
2. **The five are moved for the shot** (to the west lane, out of the tree's box), so that the tree stays solid; the design has the hero press within 4 m and says nothing of where he stands in the picture.
3. **The hint's marker stays once it has come** and moves on with every clue to the tree. The design names the marker at 150 s and is silent on what follows; with the clock starting again the do-nothing bot would wait 150 s at every clue (about 17 minutes).
4. **Three beats, not two**: the splash at the south-west and the N-street station, the push at the swings, as §3.2's table has it.
5. **"Three zones on any way home"** is built as: three stand on each way (their rings come up), walking round is free, and after the third she has been in the others switch off. By N-street: the station, the bicycle, the dog. By the west lane: the wall cat, the washing, the dog. The washing's zone reaches only the north half of the loop's lane.
6. **The bicycle is the mission's own** (a red one with a rider, dice of its own), not one of `life.js`'s two; it comes once. The dog is the ward's walker dog, held for the mission.
7. **The friends hang 4 m behind her at a jog** (`crew.back(1)`); with 3.5 m more they were 6 m behind.
8. **A trace is read from 2 m**, not only "onto its start": the stone stands in a corner where the last half metre is a squeeze.
9. **The script's rows stand in the order they are played** (1 2 3 6 7 8 4 5 9 10 11), each under its approved number, with a note under the table. Row 4's acting cell said "tiptoe"; it says 「ရွှေဝါ ထိုင်နေတာ ကြည့်ရင်း」 now. No spoken word is touched (`rows` compares all eleven with the file).
10. **Row 6 has a fixed shot** (`shot: 'perch'` in `story.js`, nothing else there).
11. **She walks 0.6 m beside the trail**, not on it.
12. **The pieces left are 🐟 in the goal line**; the hearts are over her head only.
13. **Added**: a crossed grey cat stamped at a wrong cat; her picture on the list (§3.2 names it; the drawing is mine).
14. **No meow is heard**: `audio/` has no cat and I may not add one. The bell is the `icebell` effect.
15. **A reload during the walk home** goes back to the banyan with her found and the fish to fetch again (the one checkpoint).
16. Reading the stone: May Thu turns and points along the prints (the design: "her face says it").

#### Cut
- The perches, the circle, tiptoeing (`W.gait` 'sneak'), the wary cat, the stand-still hearts, the 25 s hint, the chip that pointed at her from anywhere, the two toasts.
- `docs/day1m`: the 45 old `cat-*.jpg`; 24 new ones. `docs/t26/a.cjs`: `cat8` and `wait` (replaced by `down`).
- The real-time, real-key play of 1-5 and the touch stick: the rewritten parts are frame-stepped and key-driven.

#### Not verified
- **Whether the search is fun.** Bots found her; nobody looked for her.
- A phone, a touch stick, a real GPU's timing, the bell by ear, the Burmese by a native reader.
- The glb hero (`art/private` is absent): `pointway` and `peer` have an IK branch that has never run.
- The bicycle on W-street (the checks met it on N-street only); the dog's place in the back lane; the easy level by N-street.
- The answers' bubbles and the stamps at 375 × 667 (only the goal line, the call, her chip and the hearts are checked there).
- **Checks outside the round that speak the old play and will fail or mislead**: `docs/day1m/play.cjs` `catPlay` (dead now) and through it `docs/talkcam/check.cjs` `play:*`; `docs/t26/b.cjs` `cat` (walks `PERCH[0…2]`; there is one); `docs/map/same.cjs` steps `1-5:bolt` / `1-5:tiptoe` and `docs/map/ward.cjs`, `lines.cjs`, `move.cjs` (they set `M.out`, which now simply ends the search). `docs/map/literals.cjs` still lists two patterns for the old `m2.js`.
- Once the hint's marker is up `zone.next()` (the checks' "do what the goal points at") stands on the marker and no longer plays the search through; no check of the round waits that long.
- The top of `DAY1.md` still carries the creator's note "M2: hard to understand when she runs…"; T34 answers it, striking it is the creator's.

#### For the creator
New words on screen. From the design: `ရွှေဝါ!` · `မေးမယ်` · `အပေါ် ကြည့်` · `ငါးခြောက် ပြ` · the goals `ရွှေဝါကို ရှာ — ခေါ်၊ မေး၊ ခြေရာ ကြည့်`, `ရွှေဝါကို ဦးဘတင့်ဆီ ခေါ်သွား`. **Mine, to be corrected**: the goal on the way back `ငါးခြောက် ချ — ညောင်ပင်အောက်` · the mark's reasons `ရွှေဝါ တစ်ခါမှ မထွက်သွားဘူး`, `ရွှေဝါ ထွက်သွား ၁ ခါ` · the stage directions of §၆. Kept: `ညောင်~`, `+ ငါးခြောက်`, `ငါးခြောက် တောင်း`, `ငါးခြောက် ချ`, `ဦးဘတင်`.

> ကြောင်ရှာ mission (၁-၅) ကို အသစ် ပြန်ဆောက်ထားပါတယ်။ စကား ၁၁ ကြောင်းက တစ်လုံးမှ မပြောင်းပါ — ဘယ်နေရာမှာ ပြောတယ် ဆိုတာပဲ ပြောင်းပါတယ် (၄ နဲ့ ၅ က အိမ်ပြန်လမ်းမှာ)။
> ရွှေဝါက အစကတည်းက အနောက်ဘက် ကွက်လပ်က ညောင်ပင်ပေါ်မှာ။ ရှာတဲ့အခါ လမ်းပြ အမှတ်အသား မပါတော့ဘူး — 「ရွှေဝါ!」 လို့ ခေါ်၊ ဆော့နေတဲ့ ကလေးတွေကို 「မေးမယ်」၊ ခြေရာ ကြည့်။ ကလေးတွေက စကား မပြောဘဲ ကြောင်ပုံနဲ့ မြှား ပါတဲ့ ပူဖောင်းနဲ့ လက်ညှိုးညွှန် ဖြေပါတယ်။ အဖြေတွေက မြေပုံကြီးပေါ်မှာ တံဆိပ် ကျန်ပါတယ်။
> ညောင်ပင်အောက် 「အပေါ် ကြည့်」 → ငါးခြောက် သွားယူ → ချ → ရွှေဝါ ဆင်း။ အိမ်ပြန်လမ်းမှာ ရွှေဝါ ခေါင်းပေါ် ❤️ ၅ လုံး၊ ပြေးရင် ထိုင်ချ၊ လမ်းက အာရုံလွဲစရာ (အဝါရောင် စက်ဝိုင်း) ထဲ ကြာရင် ထွက်သွား၊ 「ငါးခြောက် ပြ」 ပြီး ပြန်ခေါ်။
> ကြည့်ပေးစေချင်တာ — `docs/m2/` ထဲက ပုံတွေ (မေးတဲ့ ပူဖောင်းတွေ၊ မြေပုံ တံဆိပ်၊ အပေါ် ကြည့်တဲ့ ပုံ၊ ❤️ နဲ့ စက်ဝိုင်း)၊ မေသူ့ စာရင်းပေါ်က ရွှေဝါ ပုံ၊ ကျွန်တော် ရေးထားတဲ့ စာသား အသစ် ၃ ခု၊ §၆ ရဲ့ ဇာတ်ညွှန်း စာကြောင်းတွေ။ လက်နဲ့ ကစားကြည့်တာ မရှိသေးလို့ ရှာရတာ ပျော်စရာ ကောင်းမကောင်း မသိရသေးပါ။
