# Higher / Lower

Status: **built**, 29 December 2026, on the branch `claude/higher-lower`. Not yet published, and not yet played by real people. It grew out of the "Closest Wins" idea, and the name and the shape of the game are the owner's.

Pictures, drawn by the real game: [a round](../mockups/higher-lower-game-1-a-round.jpg), [all six styles](../mockups/higher-lower-game-2-styles.jpg), [the smallest phone with 8 players](../mockups/higher-lower-game-3-smallest-phone.jpg), [covers and winners](../mockups/higher-lower-game-4-covers-and-winners.jpg), [the rules](../mockups/higher-lower-game-5-rules.jpg). The [mock-up you can play](../mockups/higher-lower-play.html) came first, and its numbers and questions are out of date.

## In one sentence

Grab number tiles to guess an answer, then vote as a group on whether each new thing is higher or lower than the last, for as long as you can keep the run going.

## From the owner

- 4 rounds. Each starts with a question that everyone answers by building a number from shared tiles. There are never quite enough of the right ones. An answer is up to 4 tiles.
- The closest is shown. Then the group votes higher or lower on one new item after another, with less time each go.
- The run ends when most of the group is wrong. Then it's a new question.
- Points for both parts.

## Decided by the owner after seeing the mock-up

- **Keep the live grab.** First tap gets the tile.
- **Closest is worth more** than the first draft's 5, 3 and 1. Claude picked 10, 6 and 3 from the simulation: it makes building and voting worth roughly the same in a middling group.
- **Start with a basic set of about 50 questions**, and add more once it's live. Claude reads that as 50 facts, in 5 subjects of 10. Any fact can be the question that opens a round or an item to vote on, so the same subject plays differently each time.

## Rules

For 3 to 8 players. A game is 3, 4 or 5 rounds, by the length the host picks: about 5, 7 or 9 minutes.

1. **Build a number**, 30 seconds. Everyone sees the same question and the same tiles in the middle. Tap one to take it, and tap it in your answer to put it back. "That's my answer" locks it in.
2. **Closest** gets 10 points, then 6, then 3. Level answers score the same.
3. **Higher or lower?** Everyone votes in secret, and a vote can't be changed. 10 seconds for the first, one less each go, and never under 4. If everyone's in, it moves on at once.
4. **A right vote is 1 point**, or 2 once the group is 5 in a row. The result shows for about 3 seconds, then the next item comes by itself.
5. **The run ends** when more than half are wrong. Exactly half keeps it alive. Not voting counts as wrong. It also ends after 9 votes, when the subject has nothing left.
6. **The last round is worth double.** Most points wins.
7. **Level at the top?** The people who are level keep voting on a new subject, for no points. Get one wrong while someone else gets it right, and you're out of it. If nothing has split them after 9 votes, it's luck.

## Settled while building

All by Claude. The first draft of each was in the mock-up, or on the list of things to settle.

| Question | Answer | Why |
|---|---|---|
| How many players? | 3 to 8 | With 2, a run only ends when both are wrong, so about half of them never do, and the building is just 10 points against 6. With 8, everyone still plays at once, so it takes no longer |
| The three lengths | 3, 4 and 5 rounds | There are 5 subjects, and no game uses one twice. 6 rounds needs a sixth subject. Change `ROUNDS` in `rules.js` |
| Who gets the last tile? | Whoever's tap reaches the host's phone first | The host handles taps one at a time, so two people can never both have it. The one who missed out reads "Someone got that one first." |
| One person's tap changing the tiles while another is tapping | Taps don't wait for each other, and none go out of date | Each phone numbers its own taps, so a repeat counts once. The tile moves on your phone at once, faded until the host agrees |
| Time running out | Half a second of grace after the bar is empty | For a tap still on its way |
| What each phone is sent | While building, only your own tiles and what's left in the middle. While voting, who's in but not which way. Never the answer, or what's still to come | `visible()` takes the rest out. The full list of facts is in the game's code, as it would be for any quiz, so someone determined could look it up |
| Someone leaves | Their tiles go back to the middle, and nobody waits for them | |
| Someone joins partway | They watch, and play the next game | As in every game |
| Order of the votes | Big gaps early and closer calls later. Nothing within a fifth of the one before | With real facts in random order, some runs were too easy to end |

## The questions

50 facts in `src/games/higher-lower/facts.js`: 5 subjects of 10. Any of them can open a round, and the rest are voted on.

| Subject | From | To |
|---|---|---|
| How tall? | The Hollywood Sign | Mount Everest |
| How far? | The deepest ocean | The Sun |
| How long ago? | The volcano that buried Pompeii | The start of the universe |
| How fast? | Usain Bolt | Light |
| How big? | Monaco | Russia |

- Each has a source and the date it was checked, beside it. All were checked with a web search on 29 December 2026.
- They're facts that don't change, or hardly do. "How many people?" was in the mock-up and is gone, because populations change every year. "How big?" and "How fast?" are new.
- Left out because good sources disagree, or it may change: a falcon's dive, the fastest train.
- **To add more**: the rules are at the top of the file, and `test/higher-lower.test.js` checks them. A new subject only needs adding to `SUBJECTS`.
- A 4-round game uses 4 of the 5 subjects, so **a second game repeats most of them**. This is the first thing to add to.

## Proposed by Claude, and kept

| # | Question | Answer | Why, and instead of what |
|---|---|---|---|
| 1 | Which number tiles? | 0 to 9 | 1 to 10 has no nought, so "20 thousand" can't be made |
| 2 | How do tiles make a number? | Numbers sit side by side, then each size word multiplies. 2, 0, thousand is 20,000. 3, hundred, thousand is 300,000 | Tiles sort themselves, so any set in any order makes a number and nobody gets an error |
| 3 | How many tiles? | 2 numbers a person, drawn at random, so some are missing. Each size word has enough for half the group | The amounts never depend on the answer, so they can't give it away |
| 4 | What gets compared? | Each round has one subject, such as "How far?", all in the same unit | Mixing subjects ("bones in a body" against "steps up the Eiffel Tower") is sillier but harder to read in 4 seconds. It could be a second game type |

## What the simulation says

From `node scripts/simulate-higher-lower.mjs 400`, which plays the real rules with the real facts. The simulated players are guesses at how people behave, so this shows whether anything is badly wrong. It isn't a forecast.

| Players, 4 rounds | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|
| Minutes | 7.1 | 6.1 | 7.1 | 6.5 | 7.1 | 6.6 | 7.2 |
| People who got the size word they wanted | 49% | 66% | 60% | 60% | 58% | 64% | 59% |
| Votes in a run | 6.8 | 5.0 | 6.7 | 5.7 | 6.8 | 5.9 | 6.9 |
| Runs over after one vote | 6% | 13% | 6% | 13% | 5% | 9% | 7% |
| Runs that got through all 9 | 49% | 18% | 40% | 21% | 41% | 25% | 36% |
| Points each from building | 40 | 32 | 25 | 20 | 17 | 15 | 13 |
| Points each from voting | 34 | 24 | 34 | 28 | 34 | 29 | 35 |
| Winner was behind before the last round | 28% | 40% | 52% | 48% | 56% | 62% | 57% |
| Winner was last before the last round | 31% | 15% | 11% | 5% | 3% | 4% | 2% |
| Level at the top | 7% | 3% | 6% | 6% | 3% | 3% | 5% |

- **10, 6 and 3 hold up.** With 3 players building is worth more than voting, with 4 or 5 voting is worth somewhat more, and with 8 it's worth nearly three times as much, because only three people score for building.
- **Runs last 5 to 7 votes.** An even group runs longer than an odd one, because exactly half right keeps it alive. If only everyone being wrong ended it, groups of 6 or more would get through everything over 9 times in 10.
- **Last place rarely wins** with 5 or more players, even with a double last round.
- **Tiles are short, but not hopeless.** About 6 in 10 people get the size word they want.

## Only real people can find out

1. **Whether the grab feels fair.** With one phone 300ms slower than the rest, it lost the last of a tile that it had pressed first in 5% to 14% of goes. If that feels unfair, the other way is for everyone to pick a tile at the same moment, four times, with ties going to whoever has fewest points.
2. **Whether 30 seconds is right** for building, and whether making a number from tiles makes sense at the first try.
3. **Whether 4 seconds is enough** to read and think about the later votes. `voteMs` in `rules.js` changes it.
4. **Whether the facts are too easy or too hard.** The runs above rest on a guess about what people know.
5. **Whether 10, 6 and 3 feel right**, most of all in a big group.

## The mock-up

`node docs/mockups/higher-lower-mockups.mjs` draws the pictures above from the real game, and checks 2,880 combinations of moment, style, group size and phone size. The first mock-up is in `docs/mockups/higher-lower/`.
