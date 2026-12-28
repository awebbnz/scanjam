# Hogwash

The design of this game. What every game shares is in [DESIGN.md](../DESIGN.md).

## Rules

The code is in `src/games/hogwash`. The game was called Pop Pub Pigs for a day in December 2026, so the older mock-ups say that.

On your turn, roll two pigs as often as you like. Points add up in a pot. **Bank** to keep them and pass the turn. When someone banks their way to the target, everyone else finishes the round, so all get the same number of turns. The highest score wins, and level leaders play on.

| Pose | Original name | One pig | Both pigs |
|---|---|---|---|
| Same Side | Sider | – | 1 |
| Back Flop | Razorback | 5 | 20 |
| On Its Feet | Trotter | 5 | 20 |
| Nose Dive | Snouter | 10 | 40 |
| Cheeky Lean | Leaning Jowler | 15 | 60 |

- Two different poses: add their one-pig scores. A pig on its side adds 0.
- **Split** (Pig Out): opposite sides up. Lose the pot; the turn ends.
- **Pig Pile** (Makin' Bacon): pigs touching. Lose the pot and all banked points; the turn ends.

### Game types

| Type | Ends when | What's different |
|---|---|---|
| Classic | Someone banks the target | The standard rules |
| Last Orders | Everyone has had 3, 5 or 7 turns | Highest score wins. If the leaders are level, only they play on, one more turn each, until one is ahead |
| Pork Scratchings | Someone banks the target | Everyone starts with a fifth of it and bets secretly on other people's second pig (below) |
| Hog Wild | Someone banks twice the target | Each scoring roll in a turn is multiplied: ×1, ×2, ×3 and so on. It starts again every turn |

The target depends on the length the host picks and how many are playing when the game starts:

| Players | Swift half (short) | The usual (medium) | Lock-in (long) |
|---|---|---|---|
| 2 to 4 | 50 | 100 | 150 |
| 5 or 6 | 30 | 60 | 90 |
| 7 or 8 | 20 | 40 | 60 |

Low targets are why there is a last round. Without it, an 8-player game to 40 often ended before everyone had taken a turn.

"Play again" keeps the type and length and moves the starting player round. To add a type, edit `MODES` in `rules.js` and `ABOUT` in `view.js`.

- Left out: the rare "Piggyback" rule, where a player is eliminated.

**Odds.** Per pig: plain side 30.3%, spot side 26.15%, back 23.5%, feet 12%, nose 5.8%, cheek 2.25%. These started from the table on [Wikipedia](https://en.wikipedia.org/wiki/Pass_the_Pigs) (35, 30.2, 22.4, 8.8, 3 and 0.6), then moved off the sides so that Splits are rarer and big combinations are common enough to matter. No figure was found for touching pigs, so 1% is our choice. Together, about 1 roll in 6 loses the turn.

**Rubber banding.** The strong poses (Nose Dive and Cheeky Lean) are twice as likely for the bottom half of the table and three times for the bottom quarter, judged on banked points at the moment of the toss. Backs and feet make up most of the difference, so big rolls go up a lot and Splits only drop slightly. Ties count as the higher place, so nobody is helped at the start. In a group of 2 or 3, only last place gets the smaller boost. Rolls that people bet on always use the normal odds, so the payouts stay fair. It isn't mentioned in the game. Players see no sign of it, but anyone reading this repository can.

| | Original | Now | Bottom half | Bottom quarter |
|---|---|---|---|---|
| Split | 20.8% | 15.7% | 15.1% | 14.5% |
| Roll worth 15 or more | 8.9% | 15.8% | 21.1% | 25.8% |
| Average roll | 4.7 | 6.3 | 7.4 | 8.7 |

`npm run simulate` plays thousands of games of every type with 2 to 8 players and compares the original odds, these odds, and these odds with rubber banding. Run it after changing any odds.

## One pig at a time

The pigs are always tossed one after the other, with a tap or a shake for each. It builds tension and changes nothing else:

- The host decides both pigs together at the first toss, with the same odds as a normal roll. The second toss only reveals the other one.
- There is no banking between pigs, and skipping someone halfway still applies the full roll.
- The second pig isn't sent to any phone until it is tossed, and even the host's screen doesn't show it.

It applies to all four Hogwash types. Tests play the same games both ways and check that the results are identical.

## Pork Scratchings: secret bets

- Betting opens once per turn, after the first pig of the turn's first roll. Everyone else can bet a half (2) or a pint (4), or choose "No bet". Anyone with fewer than 2 points gets a free half, on the house. A bet can't be changed.
- The roller can toss the second pig once everyone has decided, or after 15 seconds.
- Any side wins the stake again, Split or Same Side 2.5×, Back Flop 3.5×, "Feet or better" 4×. Over whole simulated games a regular bettor gets back slightly more than they stake (up to about 7%, depending on the bet). Losing costs the stake, and a Pig Pile beats every bet.
- Bets never touch the roller's score. They can take someone past the target, but only a bank starts the last round.
- Each phone is sent only its own bet. For the others, it is told only that they have decided. The host's phone holds all of them, as it runs the game, but doesn't show them.
