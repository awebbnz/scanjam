# Spoof

Status: **built** in all six styles, 28 December 2026. Not yet played by real people or on real phones.

**The look, chosen by the owner**: coins hide under an upturned cup in the player's colour, with their icon printed straight on it.

- The cup was picked from seven designs as the easiest to read: hands, a glove and a cup ([Pop art](../mockups/spoof-hands-pop.jpg), [Pub board game](../mockups/spoof-hands-pub.jpg), [Plain](../mockups/spoof-hands-plain.jpg)), then the cup against four other covers ([Pop art](../mockups/spoof-covers-pop.jpg), [Pub board game](../mockups/spoof-covers-pub.jpg), [Plain](../mockups/spoof-covers-plain.jpg)).
- The icon was compared as none, printed and on a label: [Pop art](../mockups/spoof-icons-pop.jpg), [Pub board game](../mockups/spoof-icons-pub.jpg), [Plain](../mockups/spoof-icons-plain.jpg).

## In one sentence

Everyone hides 0 to 3 coins, then takes turns to guess how many are hidden in all.

## Decisions

All approved by the owner on 28 December 2026.

| # | Decision | Chosen | Instead of |
|---|---|---|---|
| 1 | How you win | Points over a set number of rounds | The traditional knockout, where a right guess gets you out and the last one left loses. People who are out would have nothing to do |
| 2 | Who guesses first | The leader first, last place last | Taking turns to start |
| 3 | Something to do while waiting | Say how many coins the first guesser is hiding, for 1 point | Only watching |
| 4 | Game types | One to begin with. Two more were added on 29 December 2026 | Two or three from the start |
| 5 | Icons on the cups | Printed on the cup in dark ink | No icon, or an icon on a label |

## Rules

1. **Hide**: everyone secretly hides 0, 1, 2 or 3 coins.
2. **Guess**: one at a time, say how many coins are hidden in all. No two guesses can be the same.
3. **Cups up**: the cups lift one by one and the coins are counted.
   - **Spot on**: 5 points.
   - **Nobody spot on**: the closest guess gets 2. If two are equally close, both get 2.
4. Most points after the last round wins.

Details:

- **Order**: highest score first, lowest last. Level scores are put in a random order each time. In the first round the start moves on by one each game.
- **Numbers you can't be right with** are crossed out on your own phone. If you hid 2 and five are playing, the total is 2 to 14. You can still bluff with any other number.
- **The last round** pays double, for everything.
- **Level at the end**: everyone hides again, but only the leaders guess, in a random order. The closest wins. It repeats if they're still level.

### Read the first guesser

Whoever guesses first gives everyone a clue about their own coins. From then until the last guess, everyone else can secretly pick how many coins that person is hiding: 0, 1, 2 or 3. Right wins 1 point. Wrong costs nothing, and it can be changed until the last guess.

- It gives everyone something to do in the wait, and the leader a reason to bluff.
- It's left out with 2 players, where it would be the same question as the total, and in an extra round.

## Falling behind

Both ways back are shown to players, in the rules:

- **Guessing later is better in small groups**, because you've heard more clues. Whoever is last gets the best seat.
- **The leader can't win the read**, because it's about them.
- **The last round pays double.**

## Length

| Players | Swift half | The usual | Lock-in |
|---|---|---|---|
| 2 to 4 | 5 rounds | 8 rounds | 12 rounds |
| 5 or 6 | 4 rounds | 7 rounds | 10 rounds |
| 7 or 8 | 3 rounds | 5 rounds | 8 rounds |

Bigger groups play fewer rounds because each has more guesses. The aim is about 3, 6 and 9 minutes. That's a guess, allowing 6 seconds for each guess and 18 for the rest of a round.

## Balance

From `node scripts/simulate-spoof.mjs 10000`, which plays the game's real rules at The usual length. The simulated players are guesses at how people behave, so this checks that nothing is badly wrong. It isn't a forecast.

| | 2 players | 3 players | 5 players | 8 players |
|---|---|---|---|---|
| Rounds where someone is spot on | 59% | 66% | 77% | 85% |
| Someone's round pays nothing | 46% | 46% | 51% | 57% |
| Reads that are right (25% by luck) | – | 45% | 44% | 39% |
| Typical winning score | 22 | 21 | 18 | 14 |
| Winner was in the lead before the last round | 70% | 58% | 48% | 35% |
| Winner was in last place before the last round | 35% | 21% | 9% | 12% |
| Points a round, guessing first / last | 1.7 / 2.3 | 1.3 / 2.0 | 0.9 / 1.3 | 0.7 / 0.8 |
| Games level at the end | 3% | 5% | 7% | 7% |

Level scores count for both the lead and last place, so those rows can overlap.

What it settled:

- **The leader goes first.** With 5 players, someone leading before the last round won 48% of the time, against 57% when people take turns to start.
- **The last round pays double.** Without that, the leader won 75% of 5-player games and last place won 2%.
- **Bluffing neither wins nor loses by itself.** Frequent bluffers won 48% to 50% of games, where luck alone gives 50%.

To watch with real people:

- **It's mostly luck.** Simulated players who read others well won only 51% to 52% of games. Whether it feels like skill depends on the people.
- **With 5 or more, going last isn't much of an advantage.** By then the good numbers have often gone. The leader's cost there is mostly missing the read.

**Dropped: a jackpot type**, where the prize grows until someone is spot on. Someone is spot on in most rounds, so it would rarely grow.

## Game types

Three, built on 29 December 2026 at the owner's request. Everything above describes **Classic**. To add a type, edit `MODES` in `rules.js` and `ABOUT` in `view.js`.

| Type | What's different |
|---|---|
| Classic | As above |
| All at Once | Everyone guesses in secret at the same time |
| Old School | Being spot on gets rid of one of your coins. First to have none left wins |

### All at Once

- Two people can say the same number, and both are paid. There's no read, because nobody guesses first.
- **From the second round, whoever is in the lead shows their coins before the guessing.** It gives everyone else a clue. If the lead is shared, one of them shows, picked at random. Nobody shows with 2 players, where it would give the total away, or when everyone is level.
- **The last round pays triple.** With double, last place before it won only 3% of 5-player games.
- 5, 8 or 12 rounds, whatever the size of the group, because a round takes the same time however many are playing.

### Old School

The traditional game knocks people out, so the first one out of 8 would watch for about 6 minutes. This keeps its idea, that only an exact guess counts, and keeps everyone in.

- Everyone starts with the same number of coins, and can hide only what they have left. As coins go, totals get smaller and easier to guess.
- Spot on: lose one coin for good. Close gets nothing. There's no read, because there are no points.
- If the rounds run out first, whoever has fewest left wins. If that's shared, there's an extra round, where the closest wins.

| Coins each, and most rounds | Swift half | The usual | Lock-in |
|---|---|---|---|
| 2 to 4 players | 2 coins, 6 rounds | 3 coins, 10 rounds | 4 coins, 15 rounds |
| 5 or 6 | 2 coins, 5 rounds | 3 coins, 8 rounds | 4 coins, 12 rounds |
| 7 or 8 | 2 coins, 4 rounds | 3 coins, 6 rounds | 3 coins, 9 rounds |

### Balance of the newer types

From `node scripts/simulate-types.mjs spoof`, which plays the real rules with made-up players, at The usual. It isn't a forecast. Its players differ from the ones behind the Classic tables above, so don't compare the two.

| | 2 players | 3 players | 5 players | 8 players |
|---|---|---|---|---|
| All at Once: minutes, a guess | 3.6 | 3.6 | 3.6 | 3.6 |
| All at Once: someone is spot on | 53% | 57% | 54% | 54% |
| All at Once: winner led before the last round | 69% | 57% | 57% | 58% |
| All at Once: winner was last before it | 44% | 21% | 6% | 4% |
| Old School: minutes, a guess | 3.0 | 4.0 | 5.5 | 6.4 |
| Old School: rounds | 6.1 | 6.7 | 6.9 | 5.8 |
| Old School: the rounds run out first | 2% | 4% | 33% | 77% |
| Old School: extra rounds in a game | 0.01 | 0.03 | 0.26 | 0.39 |

- Guessing thoughtfully beats guessing any number in both types with 3 or more players. With 2, Old School is close to pure luck.
- **Coming back in Old School is hard in a big group.** It's a race, so someone in last place going into the last round almost never wins with 5 or more.
- **Dropped: double points for a number nobody else said.** With 8 players, guessing oddly on purpose then won 20% of games, against an even share of 13%.

[Pictures of both](../mockups/spoof-6-types.jpg), one style each.

## Screens

Hide, your guess, someone else's guess with the read below it, the cups lifting, the result. Then the shared winner screen.

- **One board of numbers** does several jobs: it's where you guess, and where everyone sees which numbers have gone and who took them, in that player's colour and icon.
- **Guessing takes two taps**: a number, then "Say 8". A slip can't be taken back, so it shouldn't be one tap.
- **Everyone along the top is in guessing order.**
- Pictures, drawn by the real game: [Pop art](../mockups/spoof-1-pop.jpg), [Pub board game](../mockups/spoof-2-pub.jpg), [Plain](../mockups/spoof-3-plain.jpg), [eight players on the smallest phone](../mockups/spoof-4-eight-players.jpg), [card and rules](../mockups/spoof-5-rules.jpg).
- `node docs/mockups/spoof-mockups.mjs` draws them again and checks 4,536 combinations: nine moments, three types, 2 to 8 players, six styles, at 375x553, 390x664, 390x844 and 486x886. All fit without scrolling, apart from the shared winner screen, which scrolls when the list is long. Every button is at least 44px.
- To open one, run `npm run dev` and go to `/docs/mockups/spoof-mockups.html?screen=guess&look=pub&players=8`.
- With 8 players on the smallest phone, icons on lifted cups are tiny. To fit there, Pop art leaves the names off the cups when there are 6 or more, and the heading goes when there are 25 numbers to pick from.

## How it's built

- **Phases**: `hiding`, `guessing`, `result`, `over`. The cups lifting one by one is only drawing: the result is already decided.
- **Time limits**: 10 seconds to hide, 15 to guess. The next round starts when everyone taps the button, or after 20 seconds.
- **Running out of time**: if you don't hide, a random number is hidden for you. If you don't guess, you miss that round's guess. After one miss, your next turn is only 5 seconds, until you guess again, so a phone that has dropped out doesn't hold everyone up.
- **Someone removed mid-round**: their coins still count, so nobody's guess is spoilt. If they guessed first, that round's reads are void.
- **Secrets**: until the cups lift, `visible()` hides everyone else's coins and reads, and says only that they've chosen. The total isn't sent either.
- **Late joiners** watch until the next game.
- **Lifting the cups** is held in `view.js` (`lift`). Scores along the top stay as they were until the last cup is up. A phone opened or reloaded after that goes straight to the result, and so does one that asks for less motion.
- **Art**: `src/art/cups.js`. It has its own bolder coin, because the ones in `pieces.js` get lost at this size.
- **The winners' cups slide aside** on the result screen, so the points never cover an icon.
- **If nobody guesses in an extra round**, luck decides. Otherwise phones that had all been put down would play extra rounds for ever.
- **Pop-ups**: one `splash()` when someone is spot on.

## Watch for, with real people

- Whether 10 seconds to hide and 15 to guess feel right. Both are at the top of `rules.js`.
- Whether 0.7 seconds a cup is too slow with 8 players.
- Someone who has dropped out. Nobody has to press anything, but each round waits out their time: up to 10 seconds to hide, 5 to guess and 20 on the result. The host can only remove them from the lobby, as in One More Round.

Spoof is a traditional game. The wording, scoring, read and art here are ours. Points are never called coins, so they can't be mixed up with the coins under the cups.
