# Higher / Lower

Status: **agreed, being built** from 29 December 2026 on the branch `claude/higher-lower`. It grew out of the "Closest Wins" idea, and the name and the shape of the game are the owner's.

Try it: [a version to play against pretend people](../mockups/higher-lower-play.html). Pictures: [a round](../mockups/higher-lower-1-a-round.jpg), [all six styles](../mockups/higher-lower-2-styles.jpg).

## In one sentence

Grab number tiles to guess an answer, then vote as a group on whether each new thing is higher or lower than the last, for as long as you can keep the run going.

## From the owner

- 4 rounds. Each starts with a question that everyone answers by building a number from shared tiles. There are never quite enough of the right ones. An answer is up to 4 tiles.
- The closest is shown. Then the group votes higher or lower on one new item after another, with less time each go.
- The run ends when most of the group is wrong. Then it's a new question.
- Points for both parts.

## Decided by the owner after seeing the mock-up

- **Keep the live grab.** First tap gets the tile.
- **Closest is worth more** than the first draft's 5, 3 and 1. Claude picked 10, 6 and 3 from the simulation: it makes building and voting worth about the same with 4 or 5 players.
- **Start with a basic set of about 50 questions**, and add more once it's live. Claude reads that as 50 facts, in 5 subjects of 10. Any fact can be the question that opens a round or an item to vote on, so the same subject plays differently each time.

## Rules in the mock-up

1. **Build a number**, 30 seconds. Everyone sees the same question and the same tiles in the middle. Tap one to take it, tap it again to put it back.
2. **Closest** gets 10 points, then 6, then 3. Level answers score the same.
3. **Higher or lower?** Everyone votes in secret. 10 seconds for the first, one less each go, and never under 4. If everyone's in, it moves on at once.
4. **A right vote is 1 point**, or 2 once the group is 5 in a row. The result shows for about 3 seconds, then the next item comes by itself.
5. **The run ends** when more than half are wrong. Exactly half keeps it alive. Not voting counts as wrong.
6. **The last round is worth double.** Most points wins.

## Proposed by Claude

The owner has seen these in the mock-up and didn't ask for changes. 1, 2, 5 and 6 can still change while building.

| # | Question | In the mock-up | Why, and instead of what |
|---|---|---|---|
| 1 | Which number tiles? | 0 to 9 | 1 to 10 has no nought, so "20 thousand" can't be made |
| 2 | How do tiles make a number? | Numbers sit side by side, then each size word multiplies. 2, 0, thousand is 20,000. 3, hundred, thousand is 300,000 | Tiles sort themselves, so any set in any order makes a number and nobody gets an error |
| 3 | How many tiles? | 2 numbers a person, drawn at random, so some are missing. Each size word has enough for half the group | The amounts never depend on the answer, so they can't give it away |
| 4 | Grabbing | Live, first tap gets it | See the concern below |
| 5 | What gets compared? | Each round has one subject, such as "How far?", all in the same unit | Mixing subjects ("bones in a body" against "steps up the Eiffel Tower") is sillier but harder to read in 4 seconds. It could be a second game type |
| 6 | Last round | Double points | Without it, whoever is ahead after three rounds wins 72% to 90% of the time |

## What the simulation says

From `node scripts/simulate-higher-lower.mjs 700`. The simulated players are guesses at how people behave, so this shows whether anything is badly wrong. It isn't a forecast.

| Players | 2 | 3 | 4 | 5 | 6 | 8 |
|---|---|---|---|---|---|---|
| Minutes for 4 rounds | 7.3 | 6.0 | 7.2 | 6.5 | 7.3 | 7.3 |
| People who got the size word they wanted | 52% | 64% | 57% | 67% | 55% | 61% |
| Items in a run | 7.1 | 4.9 | 6.7 | 5.4 | 6.8 | 6.9 |
| Runs that end on the first item | 5% | 12% | 5% | 8% | 4% | 3% |
| Points each from building | 40 | 32 | 25 | 20 | 17 | 13 |
| Points each from voting | 33 | 20 | 30 | 23 | 30 | 30 |
| Winner was behind before the last round | 20% | 43% | 42% | 51% | 62% | 53% |

- **The shape works.** Runs are long enough to feel like a run, and end before they drag. If a run only ended when everyone was wrong, groups of 6 or more would get through every item most of the time.
- **Tiles are short, but not hopeless.** About 6 in 10 people get the size word they want.
- **Building and voting are worth about the same** with 4 or 5 players. In a group of 8, voting is still worth about twice as much, because only three people score for building.
- **Last place almost never wins** with 5 or more players, even with a double last round: 2 to 5 games in 100.
- **2 players is weak**: the run only ends when both are wrong.

## Concerns

1. **Questions are the real work.** A game uses 4 subjects and about 28 facts, so with the first 50 a second game repeats some. 30 subjects of 10 to 12 would last a few evenings. Each number needs a source and a date. The 4 subjects in the mock-up are from memory and unchecked.
2. **Grabbing favours fast connections.** The project avoids fastest-finger games for this reason. With one phone 300ms slower than the rest, it lost the last of a tile that it had pressed first in 6% to 13% of goes. That's about one game in three. If that feels unfair, the other way is for everyone to pick a tile at the same moment, four times, with ties going to whoever has fewest points.
3. **Reading time.** At 4 seconds, a long item can't be read and thought about. Items should be 5 words or fewer, or the limit should stop at 5 seconds.
4. **Level scores** at the top happen in about 1 game in 20. One more vote between them could settle it.

## Not in the mock-up

Other people's tiles as they build, people joining or dropping out, the game's own art, and the three lengths. The other lengths could be 3 and 6 rounds.

`node docs/mockups/higher-lower/pictures.mjs` draws the pictures, packs the playable file and checks 432 combinations of moment, style, group size and phone size. All fit without scrolling.
