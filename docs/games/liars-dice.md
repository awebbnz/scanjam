# Liar's Dice

Status: **designed, not built**, 29 December 2026. Waiting for the owner to agree the rules and mock-ups below.

Mock-ups: [a round](../mockups/liars-dice-1-a-round.jpg), [your turn in all six styles](../mockups/liars-dice-2-styles.jpg), [eight players on the smallest phone](../mockups/liars-dice-3-eight-players.jpg).

## In one sentence

Everyone rolls dice in secret, then takes turns to say how many there are of a number, going higher each time, until someone says "Liar!"

## Decisions to agree

All are proposals. The figures are from the simulation under Balance.

| # | Decision | Proposed | Instead of |
|---|---|---|---|
| 1 | How you win | Points over a set number of rounds, with everyone in throughout | The traditional knockout, where you lose a die each time you're wrong. With 5 players it takes about 39 minutes, and the first one out watches for 13 |
| 2 | Pigs | The 1 on each die is a pig, and counts as any number | No wild number. That's one less rule, but 8 players then hear "Liar!" after 1.2 turns on average, against 3.8 |
| 3 | A reward for being brave | 1 point each time someone goes higher than you | Nothing. The dullest way to play, never saying "Liar!" and always going up by the least, then won 22% of 5-player games, against an even share of 20%. With the reward it wins 4% |
| 4 | Something to do while waiting | Once someone says "Liar!", everyone else picks who's right, for 1 point | Only watching |
| 5 | Falling behind | The last round pays triple | Paying double. The leader then won 55% of 5-player games, against 39%, and last place won 5%, against 13% |
| 6 | Game types | One to begin with | Two or three from the start |

## Rules

1. **Roll**: everyone rolls in secret. Only you see your dice.
2. **Say**: the first player picks a number from 2 to 6. How many of them is set by the size of the group, so with 5 players they might say "three 5s". It means at least three 5s among everyone's dice.
3. **Go higher or say "Liar!"**: the next player must do one or the other. Higher means the same count of a bigger number ("three 6s"), or one more of any number ("four 2s").
4. **Dice up**: once someone says "Liar!", all the dice show and are counted. A pig counts as the number that was said.
   - There were enough: whoever said it gets 4.
   - There weren't: whoever said "Liar!" gets 4.
   - Being wrong costs nothing.
5. Each time someone goes higher than you, you get 1. It's added when the dice show.
6. Most points after the last round wins.

| Players | Dice each | The first player says |
|---|---|---|
| 2 | 4 | One of a number |
| 3 or 4 | 4 | Two |
| 5 or 6 | 3 | Three |
| 7 or 8 | 2 | Four |

Details:

- **Who goes first** moves on by one each round. The first of the game is random.
- **Nobody can say "a pig"**, because pigs are every number.
- **You can't skip ahead** by more than one. It keeps the choice to between five and nine buttons.
- **At the very top** (every die, all 6s), the next player can only say "Liar!"
- **The last round** pays triple, for everything.
- **Level at the end**: only the leaders roll, four dice each. Whoever is right at the first "Liar!" wins, so it always settles in one round.

### Who's right?

When someone says "Liar!", everyone except those two has 8 seconds to pick a side. Right wins 1. Wrong costs nothing. Picks stay secret until the dice show. It's left out with 2 players and in an extra round.

## Waiting and falling behind

- **While others speak**, each thing said is a clue about their dice, or a bluff.
- **At every "Liar!"** everyone else picks a side, so nobody sits out a round, even if their turn never came.
- **The last round pays triple**, for everything. It's shown to players, in the rules.

## Length

| | Swift half | The usual | Lock-in |
|---|---|---|---|
| Rounds | 4 | 6 | 9 |
| Likely time (a guess) | 4 minutes | 6 or 7 minutes | 9 or 10 minutes |

It's the same for any group. Bigger groups have fewer dice each, so a round takes about as long. The guess allows 7 seconds a turn and 34 for the rest of a round.

## Balance

From `node scripts/simulate-liars-dice.mjs 4000`, at The usual. The simulated players work out rough odds, trust each other a little and bluff one time in five. They're guesses at how people behave, so this checks that nothing is badly wrong. It isn't a forecast. The rules are written out in the script, because the game isn't built. Repeat runs move by a point or two.

| | 2 players | 3 players | 5 players | 8 players |
|---|---|---|---|---|
| Turns before someone says "Liar!" | 3.7 | 4.1 | 4.0 | 3.8 |
| What they doubted was true | 71% | 55% | 49% | 41% |
| Picks of who's right that are right | – | 70% | 63% | 58% |
| Typical winning score | 33 | 28 | 22 | 18 |
| Winner led before the last round | 62% | 49% | 39% | 26% |
| Winner was last before it | 38% | 25% | 13% | 13% |
| Level at the end | 3% | 3% | 7% | 9% |
| People never doubted or doubting all game | 0% | 0% | 4% | 15% |
| **Even share of wins** | 50% | 33% | 20% | 13% |
| Wins for always saying "Liar!" | 1% | 4% | 13% | 14% |
| Wins for always picking the safest | 52% | 33% | 18% | 10% |
| Wins for always bluffing | 46% | 30% | 18% | 12% |
| Wins for pressing anything | 5% | 6% | 7% | 6% |

Level scores count for both the lead and last place, so those rows can overlap.

What it shows:

- **No lazy habit pays.** None of those tried beats an even share by more than about 2 points.
- **Careful sums hardly help.** A player with perfect odds won 52%, 35%, 20% and 13%. Beating friends would come from reading them, which a simulation can't measure.
- **The first count is set for you, and starts low.** When early trials let the first player choose how many, "Liar!" often came after one or two turns.

Tried and left out:

- **An extra die for whoever is last.** Over 12,000 games it added about 3 points to last place's chance of winning with 3 to 5 players, and nothing with 8. That's too little for another rule.
- **Making the loser pay 2.** Games got longer, and last place won 6% of 8-player games, against 13%.

The weakest spot is a short game with 8 players: 36% never doubt anyone or get doubted in 4 rounds, though they still pick a side every time.

## Screens

Your turn, someone else's turn, who's right, and the dice up. Then the shared winner screen.

- **Your own dice are always on screen**, in the same place.
- **Going higher takes two taps**: a die, then "Say four 5s". "Liar!" takes one, because it's a big button of its own.
- **When the dice show**, the ones that count stay bright and the rest fade.
- "Bid" and "call" never appear. New players say, go higher, or say "Liar!"
- `node docs/mockups/liars-dice-mockups.mjs` draws the mock-ups again and checks 576 combinations: four moments, 3 to 8 players, six styles, four phone sizes. All fit without scrolling, and every button is at least 44px. Two players aren't in the mock-ups, nor are the first turn and the dice rolling.

## For building it

- **Phases**: `saying`, `backing`, `result`, `over`.
- **Time limits**, to try: 20 seconds a turn, 8 to pick a side, 20 on the result.
- **Running out of time**: the lowest possible step up is said for you, or "Liar!" if there's none. After one miss your next turns are 5 seconds, until you press something, so a phone that has dropped out doesn't hold everyone up.
- **Someone removed mid-round**: their dice still count. If they had just spoken or said "Liar!", the round goes on, and nobody collects what they would have won.
- **Secrets**: `visible()` hides everyone else's dice and picks until the dice show.
- **Late joiners** watch until the next game.
- **Reuse**: the cups, Spoof's turn order and one-by-one reveal, and One More Round's secret picks. Spoof's `lift` would be needed by a second game, so it should move to the kit.
- **New art**: a die in each of the six styles, with the pig on the 1. Those in the mock-ups are first drafts.

## Watch for, with real people

- Whether "at least three 5s among everyone's dice" makes sense at the first try. It's the hardest idea in any game here so far.
- Whether pigs help or confuse. Leaving them out is a small change, and could become a second type.
- Whether 8 players feel left out between turns.

Liar's Dice is a traditional game. The wording, scoring, pigs and art here are ours.
