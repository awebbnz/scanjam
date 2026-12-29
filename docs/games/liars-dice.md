# Liar's Dice

Status: **built, not published**, 29 December 2026. The owner agreed the rules below. No real people have played it yet.

This is the second design. The first was a game of points for 2 to 8 people that took about 6 minutes. The owner then asked for a game of about 20 to 25 minutes, with a smaller group if that's more fun.

Pictures: [a round](../mockups/liars-dice-1-a-round.jpg), [your turn in all six styles](../mockups/liars-dice-2-styles.jpg), [the most dice, on the smallest phone](../mockups/liars-dice-3-most-dice.jpg), [covers and winners](../mockups/liars-dice-4-covers-and-winners.jpg), [the rules](../mockups/liars-dice-5-rules.jpg).

## In one sentence

Everyone rolls dice in secret, then takes turns to say how many there are of a number, going higher each time, until someone says "Liar!" and whoever is wrong loses a die.

## Decisions

| # | Decision | Chosen | Instead of |
|---|---|---|---|
| 1 | Length | About 20 to 25 minutes, by the owner | 6 minutes, in the first design |

The rest were proposed by Claude and agreed by the owner. The figures are from the simulation under Balance.

| # | Decision | Chosen | Instead of |
|---|---|---|---|
| 2 | Players | 3 to 5 | 6: whoever is out most then waits about 11 minutes. 2: the game is a 7-minute duel, with nobody left over to win their way back |
| 3 | How you win | The traditional knockout: last one with dice wins | 20 rounds of points. With 5 players it took 32 minutes, and last place almost never came back (4%) |
| 4 | Being out | Pick who's right at the next "Liar!" and you're back in with one die, once a game | No way back. Any number of times: 1 in 10 games for 5 then went past 37 minutes |
| 5 | Out for good | You see everyone's dice, and watch them lie | Only watching |
| 6 | Pigs | The 1 on each die is a pig, and counts as any number | No wild number. That's one less rule and about 3 minutes shorter |

## Rules

1. **Roll**: everyone rolls all their dice in secret. Only you see yours.
2. **Say**: the first player picks a number from 2 to 6. How many of them is set by the dice left, so they might say "three 5s". It means at least three 5s among everyone's dice.
3. **Go higher or say "Liar!"**: the next player must do one or the other. Higher means the same count of a bigger number ("three 6s"), or one more of any number ("four 2s").
4. **Dice up**: once someone says "Liar!", all the dice show and are counted. A pig counts as the number that was said.
   - There were enough: whoever said "Liar!" loses a die.
   - There weren't: whoever was doubted loses a die.
5. Everyone rolls again. Lose your last die and you're out.
6. The last one with dice wins.

| Dice each | Swift half | The usual | Lock-in |
|---|---|---|---|
| 3 players | 4 | 6 | 7 |
| 4 players | 3 | 4 | 5 |
| 5 players | 2 | 3 | 4 |

Details:

- **How many the first player says**: the dice left, divided by 5 and rounded, and at least one. With 15 dice, that's three.
- **Who goes first**: whoever just lost a die. If they're out, the next person along. The first of the game is random.
- **Nobody can say "a pig"**, because pigs are every number.
- **You can't skip ahead** by more than one, so there are never more than nine buttons.
- **At the very top** (every die, all 6s), the next player can only say "Liar!"
- **Nobody can end level**, so there's no extra round.

### Win your way back

At every "Liar!", anyone who's out for the first time has 8 seconds to pick who's right. They have only the odds and people's faces to go on.

- **Right**: back in from the next round, in the same seat, with one die.
- **Wrong**: try again at the next "Liar!"
- It works once a game each, and still works when only two are left. If a "Liar!" leaves only one person with dice, the game is over.

Out a second time is out for good. From then on their phone shows everyone's dice.

## Length

| Minutes, a guess | Swift half | The usual | Lock-in |
|---|---|---|---|
| 3 players | 12 to 15 | 20 to 26 | 25 to 33 |
| 4 players | 14 to 18 | 19 to 25 | 25 to 33 |
| 5 players | 13 to 16 | 20 to 26 | 28 to 36 |

The lower number allows 7 seconds a turn, the higher 11. Both allow 34 seconds for the rest of a round. How long people really take is the biggest unknown, and the number of dice, `DICE`, is what to change if it's wrong.

## Balance

From `node scripts/simulate-liars-dice.mjs 3000`, at The usual. The simulated players work out rough odds, trust each other a little and bluff one time in five. They're guesses at how people behave, so this checks that nothing is badly wrong. It isn't a forecast. It plays the game's own `rules.js`. The versions that weren't chosen use a copy of the rules inside the script.

| | 3 players | 4 players | 5 players |
|---|---|---|---|
| Rounds | 16 | 16 | 16 |
| Turns before someone says "Liar!" | 6.1 | 5.8 | 5.6 |
| Minutes out, for whoever is out most | 3.1 | 5.3 | 7.6 |
| Longest stretch out, in minutes | 2.5 | 4.1 | 5.8 |
| People who win their way back | 0.6 | 1.6 | 2.7 |
| Picks of who's right that are right | 41% | 47% | 50% |
| Winner had been out | 3% | 11% | 22% |
| Winner had most dice at halfway | 80% | 72% | 68% |
| Winner had fewest dice at halfway | 11% | 9% | 10% |
| **Even share of wins** | 33% | 25% | 20% |
| Wins with perfect odds | 38% | 26% | 23% |
| Wins for always picking the safest | 30% | 25% | 22% |
| Wins for always bluffing | 27% | 19% | 15% |
| Wins for always saying "Liar!" | 0% | 0% | 0% |
| Wins for never saying "Liar!" | 1% | 1% | 1% |
| Wins for pressing anything | 0% | 0% | 0% |

Minutes out allow 7 seconds a turn. People who share the most or fewest dice all count.

What it shows:

- **You have to think.** Always saying "Liar!", never saying it, or pressing anything wins almost nothing. In the first design, always saying "Liar!" won 13% of 5-player games.
- **Careful sums help only a little.** Beating friends would come from reading them, which a simulation can't measure.
- **Winning your way back is close to a coin toss.** It's there to keep people in the game more than to reward skill.
- **Coming back from behind is hard with 3 players.** Whoever has most dice at halfway wins 8 in 10.

What was tried, with 5 players and 3 dice each:

| | Minutes, 7 seconds a turn | 8 in 10 games | Minutes out, at most | Longest stretch | Winner had been out |
|---|---|---|---|---|---|
| No way back | 16 | 15 to 18 | 7.6 | 7.6 | 0% |
| **Back once** | 20 | 18 to 22 | 7.6 | 5.8 | 21% |
| Back up to twice | 23 | 18 to 26 | 7.7 | 4.9 | 42% |
| Back any number of times | 25 | 18 to 37 | 7.9 | 4.1 | 57% |

Coming back more than once shortens the wait a little, but makes the length hard to predict and the early rounds matter less.

## Screens

Your turn, someone else's turn, winning your way back, the dice up, and out for good. Then the shared winner screen.

- **The dice everyone has left are along the top**, where other games show scores. People who are out lie down. The numbers don't change until every die has shown, so they don't give the result away.
- **Your own dice are always on screen**, in the same place.
- **Going higher takes two taps**: a die, then "Say three 5s". "Liar!" takes one, because it's a big button of its own.
- **When the dice show**, they turn up one person at a time, 0.7 seconds each, with a running count. The ones that count stay bright and the rest fade.
- "Bid" and "call" never appear. New players say, go higher, or say "Liar!"
- `node docs/mockups/liars-dice-mockups.mjs <folder>` draws the real screens and checks them in every style, group size and phone size, with long names too: all 2,880 combinations fit without scrolling, and every button is at least 44px. The winner and rules pages scroll, as in every game.

## How it's built

- **Phases**: `saying`, `backing` (only when someone can win their way back), `result`, `over`. The rules are in `src/games/liars-dice/rules.js`.
- **Time limits**, all to try with people: 20 seconds a turn, 8 to pick who's right, 20 on the result.
- **Running out of time**: the lowest possible step up is said for you, or "Liar!" if there's none. After one miss your next turns are 5 seconds, until you press something. A phone that has dropped out soon loses its dice, so it doesn't hold people up for long.
- **Someone removed mid-round**: their dice count until the round ends. If they had just spoken or said "Liar!", the round still settles, and only someone still playing can lose a die.
- **Secrets**: `visible()` hides everyone else's dice and picks until the dice show, except from someone who's out for good.
- **Late joiners** watch until the next game, without seeing dice.
- **Too many people**: with 6 or more in the pub the game is greyed out, and says "For up to 5 players". That works for every game.

Decided while building, by Claude. Any of these can change:

- **When both of the last two have one die**, nobody picks who's right. That "Liar!" ends the game, so there's nothing to win.
- **Only people who had dice that round press "On to round 9"**. Anyone out isn't waited for.
- **The winner screen shows the last round each person had dice in**, because there are no points.
- **Art**: a die in each style with the pig on the 1, a club as its suit in Deck of cards, foxgloves in Wallpaper, and a violet sign in Neon.

## Watch for, with real people

- How long a turn really takes. Everything about the length rests on it.
- Whether "at least three 5s among everyone's dice" makes sense at the first try. It's the hardest idea in any game here so far.
- Whether someone who's out for good gives the dice away. If so, show them nothing.
- Whether pigs help or confuse.

Liar's Dice is a traditional game. The wording, scoring, pigs and art here are ours.
