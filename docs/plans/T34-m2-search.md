# T34 — Mission 2 (1-5, the cat Shwe Wa): the search

Design only (Fable 5.2, 2026-12-31). Issue #98 has the creator's words and the outline. Nothing is built; no blind review yet. This file designs the part the creator called the heart of the mission: **finding where in the ward she is**. The fish and the walk home are outlined in §8 and get their own pass.

## 0. What the creator decided (2026-12-31)
- She has simply wandered off and not come back. No special reason.
- You find her by asking neighbourhood kids who saw her, by her prints, by looking where she could hide.
- She is found on the **banyan** in the west square, and will not come down however she is called.
- Cho Cho says she likes dried fish; then you go to the vegetable seller (who stays where she is), come back, put it down; she comes down and follows; on the way home fish wins her attention back.
- Tiptoeing and the stand-still hearts go. The search must be the part that is fun: "if that is not fun, mission 2 has no point".

## 1. The idea
Three things a child really does when a cat is lost, and each is one tool:
1. **Call her** (`ရွှေဝါ…!`): she answers if she is near. That is the hot/cold.
2. **Ask the kids** who are out playing: each saw a cat at some time, going some way. Not every cat they saw is her.
3. **Read what she left**: wet prints, thanaka prints, things knocked over.

Her morning is one real walk through the ward (§2). Every clue is a true fact about that walk or about another cat, so clues agree with each other and nothing is staged for the player's position. She is on the banyan from the first second: a player who walks there and calls has found her.

## 2. Her morning (the true trail)
World coordinates (x east, z south). Walking distances are measured on the game's collision grid (Dijkstra, .5 m cells, main's content).

| # | When | Where | What she did | What it leaves |
|---|---|---|---|---|
| 0 | early | U Ba Tin's door (-6.2, -0.7) | left by the side lane, south | wet prints, 8 m, fading where his lane meets the main road |
| 1 | early | the football ground (-4, 25) | watched the ball from the touchline, patted at it once | the football kids saw her: went west along the ground |
| 2 | later | the south-west water station (-26, 25) | got a bowl of water over her | the station's kids saw her run; wet prints 6 m from their puddle (-23.7, 26.9), north-west, toward the main road |
| 3 | just now | the tyre tree on the main road (-41.2, 3.2) | went along the top of the wall | the boy at the tyre saw her: into May Thu's lane, north |
| 4 | just now | May Thu's yard, the thanaka stone (-33.1, -3.0) | walked over the stone | paw marks on the stone; yellow thanaka prints along the yard wall's top and on the west lane, north, 8 m |
| 5 | now | the banyan (-37.6, -25.6) | up the fork, on a low bough on the east side, away from the spirit shrine | she answers a call within 14 m |

Distances: door → football 24 m · football → station 21 m · station → tyre 37 m · tyre → stone 20 m · stone → banyan 39 m (the yard is walled; the way is round by the lane). **The whole trail is 141 m: 74 s walking, 50 s running**, plus three short talks: a search of about 2½–3 minutes for a first-time player. (Today's whole mission is about 1½.) It crosses the centre, the south band and the west: three of the ward's six parts.

The trail can be cut: football → tyre directly is 44 m. A player who goes north first and calls along N-street west of x -28 is within 14 m of the banyan and gets an answer (door → N-street kids 23 m, then 10 m more to the west). That is a fair find and stays possible; the first prints point south, so few will start that way. (At 20 m the N-street kids themselves, 22 m from the tree, would be almost inside the range: that is why it is 14.)

### Starting in the middle (the creator asked, 2026-12-31; decided: leave it open)
Nothing is locked to an order. Whoever goes straight to stop 3 gets that boy's card and goes on from there (102 m in all); straight to stop 4, the thanaka prints are there (77 m); straight to the banyan, one call finds her (46 m). No mark is lost. On a first play nobody knows where those are; on a second play the search is short, and **the creator accepts that** ("1 でいいよ"). Not taken: clues that only appear in order (it would feel false that a boy who saw her says nothing); several trails or several end places (later, only if the built search is fun enough to be worth replaying).

## 3. The three tools
### 3.1 Calling
- A button of its own while the search runs: `ရွှေဝါ!` (where the action button is; it gives way to any nearer press spot). The hero cups a hand and calls; the friends who are near echo it with small bubbles, each in their own way. 2.5 s between calls.
- **She answers within 14 m** (straight line): a meow **and the little bell on her collar**. Because phones are often silent, the answer is also seen: a ripple at the screen's edge on the side it came from (eight directions), in three sizes for under 5 m / 10 m / 14 m. No ripple, no sound: she is not near. From the tyre (29 m) and from May Thu's stone (23 m) there is no answer; on the west lane it comes about where the thanaka prints end.
- **Any other cat within 10 m answers too**, with a plain meow, no bell, and a grey ripple. Three other cats really live in the ward today (`W.pets`): by the home lane (-2, -5.6), on the east main road (28.6, 5), and on the west wall (-45.4, -18.4), 11 m from the banyan. The last one makes the final metres a small choice between two answers.
- Calling never brings her down. That is what the fish is for.

### 3.2 Asking
- Kids at play have a `မေးမယ်` spot. They are in the middle of their game: you join **one beat** of it first (one kick, one push of the tyre, one push of the swing; one press, at most 6 s, the existing T31 activities), then they tell you. This is where the ward's toys get used on the way.
- Each answer is a **sighting card**: a cat's picture in the colour they saw, a time word (`မနက်စောစော` / `ရေစပက်တုန်းက` / `ခုနလေးတင်`), and an arrow. The card goes on May Thu's list and as a pin with its arrow on the opened map.
- U Ba Tin says at the start what she looks like: ginger, with a bell on her collar. A card that shows a grey or a black-and-white cat is somebody else's cat. Nobody says "that is the wrong cat": the picture says it.

| Who | Where | Their beat | What they saw | Card |
|---|---|---|---|---|
| the football kids | (-4, 25) | kick the ball back to them | a ginger cat watched the game and went off along the ground, west | ginger · early · west |
| the station's kids | (-26, 25) | (they splash you first) | they threw water at a ginger cat; she ran for the main road | ginger · later · north-west |
| the boy at the tyre | (-41.2, 3.2) | push his tyre | a ginger cat on the wall, into May Thu's lane | ginger · just now · north |
| the N-street kids | (-18, -15.6) | a water balloon | a cat by the kids' own lane: black and white | black-and-white · just now · south-east (it is the home lane's cat) |
| the swings | (16.8, -20.8) | push the swing | a grey cat on the main road, east | grey · later · east |
| grandpa under the banyan | (-38.6, -23.6) | none | he has seen no cat. Her tail hangs over his head. | no card: the joke that makes you look up |

The three true cards chain by place and agree by time. Two false ones are near the start in the two directions the prints do not point. A player who chases a false card finds a real cat there, the wrong colour; the friends' faces say it (no new line needed), and it costs the walk.

### 3.3 Traces
- **Wet prints** only where she was wet: from his door (as today, turned south) and from the station's puddle. They fade along their length, so their direction reads.
- **Thanaka prints** from May Thu's stone: yellow, on the stone, along the wall's top and on the lane. May Thu is with you; this is her moment (a new line, the creator's wording).
- No other trace kinds in the first build (fur, knocked pots, hiding places to peek into: later, if the search wants more).

## 4. The sheet and the map
- May Thu's list shows the cards in the order found. The opened map shows each as a pin with its arrow and its cat's colour; prints found are a paw pin with an arrow.
- When two ginger pins' arrows meet in one part of the ward, May Thu circles that part on the map. It is a part (some 30 m across), never the tree.
- If 75 s pass without a new card or print, a friend looks toward the next true clue (a look and a point, no line). On the easy level the wet and thanaka prints are twice as long.

## 5. Finding her
- Under the banyan (within 6 m of the trunk) a call is answered from straight above: leaves come down, the bell rings.
- Then one fixed shot **from the east side, looking up at the fork**, where the trunk is drawn solid (checked: from the west the banyan turns see-through for the game camera, from the east it does not). She must be drawn solid whatever the tree does.
- Standing at the roots for 3 s without calling also does it: a twig lands on the hero's head.
- Then the creator's beats: everybody calls, she only looks down; Cho Cho's line 6; the fish.

## 6. Why this should be fun (what I am betting on)
- **Calling is something you do**, all the time, anywhere, and the world answers. It is the first thing a child would do.
- **Each clue narrows the place and each is a small scene**: a kick, a splash, a tyre, May Thu's stone. The ward's toys are the stops.
- **The player can be clever**: read the colour, take the latest sighting, follow the prints, or cut across. And can be lucky. Nothing is a wall.
- **Wrong is funny, not a failure**: a real cat sits at the end of a false lead.

## 7. Marks, levels, length
- No failing. Mark: three for finding her with no visit to a wrong cat; two with one; one otherwise (the walk home adds its own count, §8).
- Easy: longer prints, the friends' look after 45 s, the other cats do not answer calls.
- First-time length of the search: 2½–3 min; of the whole mission about 5.

## 8. After she is found (outline, own pass later)
- Cart ↔ banyan is **46 m each way** (not the 55 m of the issue's first count, which did not allow diagonals): 16 s running, 24 s walking. The friends stay under the tree and call; if you take over 70 s she moves one bough higher and the coming-down takes longer.
- She comes down by the hanging roots, shakes herself over Cho Cho (she is still wet from the station: the script's water beat keeps its reason), and follows the fish.
- The way home, 46 m by N-street or about 58 m by May Thu's lane and the main road: four pieces of fish; the N-street station's water, the west wall's cat and a rolling ball take her attention; a piece put down wins it back.

## 9. What changes in the script (DAY1.md §၆): the creator's wording needed
- Line 3 (`ညောင်သံတော့ ကြားနေရတယ်`): he cannot hear her 46 m away. In its place: what she looks like (ginger, the bell).
- Lines 4 and 5 (tiptoe; "she has run off again") and line 8 (keeping still): their play is gone.
- New: one line each for the five who answer, grandpa's, May Thu's at her stone. Seven short lines. On screen: `ရွှေဝါ!`, `မေးမယ်`, the three time words.

## 10. What it touches
`yangon/m2.js` (the perches, the circle and the hearts go; the search, the cards, the call), `M2` in `yangon/layout.js` (the trail, the witnesses, the bough), the list and the map (cards, pins), `sound.js` (a collar bell, a second meow), the banyan (a bough she can sit on, drawn solid), the script. Checks to write: every true clue is reachable and in the picture at 844×390; the three true arrows lead to the banyan; a call at 13 m is answered and at 15 m is not; a bot that follows only the cards finds her; a bot that follows only the prints and calls finds her; a bot that chases both false cards still finds her.

## 11. Open
- Is the call's ripple too much help, or right? (My view: right, because sound alone fails on a silent phone.)
- Should the grown-ups answer too, or only kids? (Designed: kids, and the grandpa's joke.)
- Not verified: that a bough of `banyan_shrine` on the east side is free of the hanging roots; where exactly each `မေးမယ်` spot clears the kids' own activity spots.
