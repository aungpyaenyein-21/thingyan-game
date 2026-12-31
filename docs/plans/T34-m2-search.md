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
