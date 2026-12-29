# Hot to Trot

Status: **built** in all six styles, 28 December 2026. Not yet played by real people or on real phones.

It was called Pig Racing until the owner renamed it on 28 December 2026, so older commits and the branch say that.

## In one sentence

Back a pig, watch it race, then at halfway stick with it, double your prize or switch pigs.

## Decisions

The owner agreed these on 28 December 2026.

| # | Decision | Chosen | Instead of |
|---|---|---|---|
| 1 | Telling the pigs apart | Black and cream cloths with a number and a pattern, on the pigs we already have | Four new pig colours, which would clash with the players' colours and need new art in every style |
| 2 | How many pigs race | 4 | 5. A bet then pays nothing 56% of the time instead of 45%, and the lanes get smaller |
| 3 | What a bet costs | Backing a pig is free. Only doubling or switching costs coins | Betting your own coins on every race, where someone can run out |
| 4 | Ways back | In last place, any choice at halfway is free, and the last race pays triple | No free choice. Someone in last place before the last race then wins about 5% of 5-player games, not 20% |

## Rules

1. **Back a pig.** Everyone secretly picks one of four. It's free. Each pig shows what it pays.
2. **The race.** One pig moves at a time, by 1, 2 or 3 steps. Which pig, and how far, is all luck. The track is 20 steps.
3. **Halfway.** As soon as a pig reaches step 10, they all stop. Everyone secretly chooses:
   - **Stick**: free. Nothing changes.
   - **Double**: pay 8 coins. Your prize is doubled.
   - **Switch**: pay 3 coins. Move to another pig, at what it pays now.
4. **The run home.** The race goes on until two pigs have finished.
   - **First** pays its prize in full.
   - **Second** pays half.
5. Most coins after the last race wins.

Details:

- **Everyone starts with 10 coins**, so there's something to spend in the first race.
- **Head starts**: every race, the four pigs are given starts of 0, 2, 3 and 5 steps at random. That's the only difference between them, and everyone can see it. They pay 26, 18, 16 and 12.
- **After halfway**, a pig's new price depends on where all four are. The further ahead it is, the less it pays.
- **Not enough coins?** Pay what you have. Nobody goes below 0.
- **The last race** triples every prize and every price.
- **Level at the end**: each leader is given a pig at random, all four start level, and the first home wins. If more than one leader has the winning pig, those leaders race again. If nobody has it, they all do.
- **Several people can back the same pig.** Each is paid in full.

## While you wait

Nobody takes turns. Everyone chooses at once and watches the same race, and everyone's piece sits beside their pig, so it's clear who is cheering for what. The longest wait is for the last person to choose, which is 15 seconds at most.

## Falling behind

Both ways back are shown in the rules:

- **Last place chooses for free at halfway**, from the second race. Not if everyone is level.
- **The last race pays triple.**

Pigs that start further back also pay more, for anyone who needs a big win.

## Length

| Length | Races | Likely time (a guess) |
|---|---|---|
| Swift half | 4 | About 4 minutes |
| The usual | 7 | About 7 minutes |
| Lock-in | 10 | About 10 minutes |

The number of players doesn't change it, because everyone chooses at once. The guess allows a minute a race: about 8 seconds to back a pig, 23 of racing (30 moves at about 0.75 seconds), 12 at halfway and 15 on the result.

## Time limits, secrets and dropping out

- **15 seconds** to back a pig, and 15 at halfway. The next race starts when everyone taps the button, or after 20 seconds.
- **Out of time**: at the start you're given a pig at random. At halfway you stick.
- **Missed two in a row**: you sit out races until you tap again, and nobody waits for you. So a phone that has dropped out can slow the group down only twice, and can't win by itself.
- **Secrets**: what others have picked is hidden until everyone has chosen, at both points. It matters because a leader could otherwise protect their lead by copying whoever is second.
- **The run home isn't decided until the halfway choices are in**, so no phone can be sent it early.
- **Removed mid-race**: their bet goes, and nobody else's changes.
- **Late joiners** watch until the next game.

## Balance

From `node scripts/simulate-hot-to-trot.mjs 5000`, which plays the real rules. The odds behind the prizes are worked out exactly. The simulated players are guesses at how people behave, so the rest checks that nothing is badly wrong. It isn't a forecast.

**The prizes are even.** Any pig wins an average bet 6.0 to 6.4 coins, so there's no best one to back. The favourite is highest, because prizes are rounded to even numbers.

| Head start | Comes first | Comes second | Pays | Average win |
|---|---|---|---|---|
| 0 steps | 13% | 20% | 26 | 6.1 |
| 2 steps | 21% | 25% | 18 | 6.0 |
| 3 steps | 26% | 27% | 16 | 6.4 |
| 5 steps | 40% | 27% | 12 | 6.4 |

**No simple habit wins everywhere.** One player with a habit, against others who weigh up each choice roughly, at The usual:

| Habit | 2 players | 5 players | 8 players |
|---|---|---|---|
| An even share | 50% | 20% | 13% |
| Always stick | 31% to 36% | 9% to 10% | 5% |
| Always double | 37% to 50% | 20% to 22% | 12% to 16% |
| Always move to the leading pig | 35% | 4% | 1% |
| Choose at random | 36% | 12% | 8% |
| Perfect judgement | 51% | 22% | 14% |

**Games stay open.** Everyone weighing up their choices, at The usual:

| | 2 players | 3 players | 5 players | 8 players |
|---|---|---|---|---|
| Typical winning score | 113 | 119 | 125 | 132 |
| Winner was in the lead before the last race | 58% | 51% | 44% | 41% |
| Winner was in last place before the last race | 44% | 31% | 20% | 11% |
| Games level at the end | 1% | 2% | 2% | 2% |

Level scores count for both the lead and last place, so those rows can overlap. With 5 players, a bet pays nothing 45% of the time, and the pig in front at halfway fails to win 44% of the time.

What it settled:

- **Doubling costs 8.** At 5 it was nearly always right. At 8, simulated players stick 45% of the time, double 37% and switch 18%.
- **Switching costs 3.** At 4, only about 10% switched.

To watch:

- **It's mostly luck.** Thinking beats not thinking, but perfect judgement barely beats rough judgement.
- **Always doubling does slightly better than its share with 8 players** (12% to 16%, against 13%). In a big group, a bold player is likelier to come out on top. Raising the price to 9 trimmed it only slightly.

## Telling the pigs apart

There are two colours of pig, and every colour already belongs to a player. So the cloths have no colour: **1** plain cream, **2** striped, **3** half and half, **4** black. Each has a big number, a name (Pickle, Gravy, Biscuit, Crumpet) and its own lane. The pig's own colour alternates from lane to lane as a second clue. It doesn't rely on telling colours apart.

It's one drawing laid over the pigs we have, so it works in all six styles with no new pig art.

## Pictures

Drawn by the real game, with made-up races.

- [One race, start to finish](../mockups/hot-to-trot-1-a-race.jpg)
- [The run home in every style](../mockups/hot-to-trot-2-styles.jpg)
- [Eight players on the smallest phone](../mockups/hot-to-trot-3-eight-players.jpg)
- [Two players](../mockups/hot-to-trot-4-two-players.jpg)
- [The game list and the winner in every style](../mockups/hot-to-trot-5-covers.jpg)

`node docs/mockups/hot-to-trot-mockups.mjs` draws them again and checks 4,200 combinations: 11 moments of Classic, 6 of Dirty Tricks and 8 of Share the Prize, with 2 to 8 players, in six styles, at 375x553, 390x664, 390x844 and 486x886. All fit without scrolling, and every button is at least 44px. It draws Neon in its still version. The winner's screen is the shared one, which scrolls.

## How it's built

- **One leg at a time.** The host decides a whole leg once the choices are in and sends it, and each phone plays it out. It's one message a leg, not one a move, so a slow connection doesn't make the race stutter. A phone opened late goes to the end of the leg. Until the leg has played, the scores shown leave out the prizes.
- **The time to choose starts after the race has been shown.** The deadline allows for every move, plus a short wait first to see who is on what: `leadIn()`, two moves' worth, and five before an extra race.
- **The odds** are worked out in `rules.js`, and remembered once worked out.
- **With less motion** turned on, pigs go straight to where each leg ends.
- **The pigs and cloths** are in `src/art/racers.js`.

## To find out when people play

- Whether 0.75 seconds a move (`MOVE_MS`) feels right. The run home is about 22 moves, so it takes about 18 seconds.
- Whether 15 seconds is enough for each choice.
- Whether people understand that a pig further back pays more.
- Whether anyone switches, and whether doubling every time feels too good.

## Game types

Three, built on 29 December 2026 at the owner's request. Everything above describes **Classic**. To add a type, edit `MODES` in `rules.js` and `ABOUT` in `view.js`.

| Type | What's different |
|---|---|
| Classic | As above |
| Dirty Tricks | At halfway you can trip a pig instead of switching |
| Share the Prize | Each pig's prize is split between everyone on it |

### Dirty Tricks

- **Trip**: pay 1 coin to send any other pig back 5 steps, or to the start if it isn't that far. You stay on your own pig. Doubling costs 12.
- **A pig trips once**, however many people try, so a big group can't bury the leader.
- **Trips come first in the run home**, one at a time and slowly (`TRIP_MS`), naming who did it. Until then they're secret, like any choice. With less motion turned on, tripped pigs are only marked at the finish.

### Share the Prize

- The prize is split evenly between everyone on the pig at the end, rounded up. Second still pays half, split the same way.
- **Doubling** doubles only your share, and costs 12. **Switching** costs 5.
- **Prizes start bigger in bigger groups**, by a sixth for each player after the first.
- Everyone can see who is on what at halfway, so the choice is partly about where the others will go.

### Balance of the newer types

From `node scripts/simulate-types.mjs trot`, which plays the real rules with made-up players, at The usual. It isn't a forecast. The Classic column is from the same players, so these can be compared.

| 5 players | Classic | Dirty Tricks | Share the Prize |
|---|---|---|---|
| The lead changes, times a game | 2.1 | 2.0 | 1.9 |
| Winner was in last place before the last race | 19% | 27% | 16% |
| Stick / double / switch or trip | 33 / 35 / 32% | 54 / 25 / 21% | 57 / 18 / 26% |
| Always stick (even share: 20%) | 10% | 10% | 16% |
| Always double | 22% | 20% | 21% |
| Always switch to, or trip, the pig in front | 4% | 13% | 7% |

With 8 players, where an even share is 13%, always doubling wins 16% of Dirty Tricks and 15% of Share the Prize.

What it settled:

- **A trip costs 1.** At 2, only about 4% of choices were trips with 2 players. Now it's 30%.
- **Doubling costs 12 in both.** At 10, always doubling won 20% of 8-player Dirty Tricks and 29% of Share the Prize.

To watch: whether people enjoy being tripped, and whether Share the Prize is clear the first time.

[Pictures of both](../mockups/hot-to-trot-6-types.jpg).
