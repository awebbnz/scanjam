# A 3D pig game

Status: **decided, 30 December 2026.** The owner chose Pigs on Ice, which is now [built](pigs-on-ice.md). This page is the record of the three ideas. Hog in One and Pigs Might Fly exist only as mock-ups.

**[The one to play](../mockups/pigs-3d-play.html)** has all three, against pretend people. Pictures: [Pigs on Ice](../mockups/pigs-3d-1-ice.jpg), [Hog in One](../mockups/pigs-3d-2-golf.jpg), [Pigs Might Fly](../mockups/pigs-3d-3-fly.jpg), [the smallest phone and a tall one](../mockups/pigs-3d-4-sizes.jpg).

## Decided by the owner

- 3D with Three.js, cel-shaded, in the Pop art style, and in that style only.
- Every character is a pig.
- Simple controls and rules, and fun quickly. Darts, golf, or another simple action game.

## The three ideas

Everyone plays at the same time in all three, so nobody waits for seven other people.

| | Pigs on Ice | Hog in One (golf) | Pigs Might Fly (darts) |
|---|---|---|---|
| **In a sentence** | Fling your pig at the middle of the ice, and still be there when everyone stops | Roll your pig into the hole in as few hits as you can | Flick winged pigs at a target |
| **Control** | Pull back anywhere, let go | The same | Flick up. Direction steers, speed sets the height |
| **A turn** | Everyone aims in secret, up to 12 seconds. Then every pig goes at once and they bump | Everyone plays the hole at their own pace, up to 45 seconds and 7 hits. Pigs roll through each other | Three throws each at the same board, up to 20 seconds. It starts to move in round 2 |
| **Scoring** | 5, 3 or 1 for the ring you stop in. You stay there for the next go. Fall in, and you climb out at the edge. The last go is double | 10, 7, 5, 4, 3, 2 or 1 by how many hits. Nothing if you don't get in | 10, 5, 3 or 1 a pig. The last round is double |
| **While others play** | Nothing to wait for but the slowest aim. Everyone watches the same slide | Watch whoever is still going, 6 to 14 seconds a hole | Watch the last few land |
| **Do players affect each other?** | Yes, that's the game | No | No |
| **Usual game** | 10 goes | 6 holes (3 in the mock-up) | 5 rounds (3 in the mock-up) |
| **Minutes with 2, 5 and 8** | 1.9, 2.4, 2.7 | 3.2, 3.8, 4.1 | 1.2, 1.3, 1.3 |

All three are for 2 to 8 players. Shorter and longer games: 6 or 15 goes, 3 or 9 holes, 3 or 8 rounds. Pigs on Ice is a common kind of phone game (sliding pieces that knock each other about). Its rings, scoring, names and art are our own.

## Recommended: Pigs on Ice

- **It's the only one where people affect each other**, which gives a room something to shout about. The other two are played side by side.
- **Slow connections don't matter.** Nothing happens until everyone's aim is in. In golf each hit waits for the host's phone, and in darts the moving board has to be judged at the moment of the throw.
- **It keeps a game close.** With 5 players, someone who wasn't leading won on the last go about 3 times in 10.
- **It's biggest on a small phone.** Golf has to fit a long hole on the screen. At 375x553 its pigs are only about 20px wide, against about 40px on the ice.
- **It's the simplest to back up**: seen from above it's circles on a circle, so a phone without 3D can play the same game.

What's against it: with 8 players it's mostly luck, and it isn't darts or golf. If skill matters more, choose golf, with shorter holes than these. Darts is the simplest to explain, but the simulation says that the best thrower would nearly always win.

## What the simulation says

From `node docs/mockups/pigs-3d/simulate.mjs 200`, which plays the draft rules. How well the pretend people aim, and how long they take, are guesses. So this finds bad numbers. It isn't a forecast.

| Pigs on Ice, 10 goes | 2 | 3 | 5 | 8 |
|---|---|---|---|---|
| Points each | 26 | 22 | 15 | 11 |
| First to last, in points | 5 | 10 | 14 | 18 |
| Fall in, each go | 0.4 | 0.6 | 1.3 | 3.1 |
| Bumps, each go | 1 | 2 | 5 | 11 |
| Goes when someone holds the middle | 30% | 42% | 41% | 42% |
| Level at the top | 6% | 5% | 6% | 7% |
| Wins for someone with a sharp aim | 74% | 43% | 23% | 14% |
| Wins for someone who thinks ahead | 79% | 59% | 30% | 21% |
| Wins by luck alone | 50% | 33% | 20% | 13% |

- **Thinking helps more than aiming**, and both fade as the group grows.
- **In the first draft almost nobody fell in** (0.0 a go with 5). The ice got smaller and the bumps livelier.
- **Golf**: about 4 hits a hole. 14% to 21% of the time someone never gets in. A sharp player wins 75%, 55% and 45% of games with 2, 5 and 8. These rest on only 20 games each.
- **Darts**: the sharp player won every game. The still board was simulated, not the moving one.

## How it would work

- **What's sent**: a fling is two numbers, direction and power. The host's phone works out the slide once and sends the moments a pig's path changed. Each phone draws straight lines between them, slowing evenly, so every phone shows the same thing and never works out a bump itself. The most for a go with 8 players was about 1.5KB. `slide.js` in the mock-up does this already.
- **Download**: Three.js, the shading and the pigs come to 567KB, or **141KB zipped**, which is what a phone fetches. No models or pictures are downloaded: it's all drawn by code. It would load only when this game is opened, as Neon's scene does.
- **Importing Three.js**: the test in `test/games.test.js` can stay exactly as it is. The view, the shading and the pigs would go in `src/kit/3d/`, the only place allowed to import Three.js. The game's `view.js` would load its own `scene.js` with `import()`, which keeps it out of the other games' download. One test would be **added**, to check that nothing else imports it.
- **A phone without WebGL2** would get a flat picture from above, drawn from the same numbers, with the same control. The mock-up only shows a message.
- **The phone taking the graphics back**: the canvas waits, then draws again when they return. Tested in Chrome. If they don't return within a few seconds, the real game should change to the flat picture.
- **Heat and battery**: nothing is drawn while nothing moves, which was tested. There are no live shadows. Sharpness stops at twice the normal, and the phone is asked for its low-power graphics. The most drawn at once was about 22,000 triangles on the ice with 3 players and 120,000 in darts. The darts board moves for whole rounds, so it would use the most battery.
- **Less motion**: pigs go straight to where they stop.
- **Touch**: pulls don't scroll or zoom the page. No tilt or shake.

## Only a real phone, and real people, can tell

The computer that made this has no graphics chip. It can check pictures, sizes and errors, but **not smoothness or how the controls feel**.

1. Whether it stays smooth, above all on an older phone, and whether the phone gets warm.
2. Whether pulling back feels right, and whether 150px of pull for full power is too much or too little.
3. Whether the darts flick can be learned in three throws. This is the least certain of the controls.
4. Whether you can tell which pig is yours in a crowd of 8.
5. Whether so much luck with 8 people is fun.
6. Safari on an iPhone. Only Chrome has drawn it so far.

## The mock-up's files

In `docs/mockups/pigs-3d/`. `node docs/mockups/pigs-3d/pictures.mjs` makes the pictures and the file to play. It also checks 32 screens at four phone sizes, plays each game to its winner, and tests losing the graphics. Add `play`, `fit`, `end` or `pack` for one part. The real game has its own copies of what it needed, in `src/kit/3d/` and `src/games/pigs-on-ice/`.
