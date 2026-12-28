# Pig Racing

Status: **proposed**, 28 December 2026. The rules, numbers and mock-ups are waiting for the owner to agree them. Nothing is built.

## In one sentence

Back a pig, watch it race, then at halfway stick with it, double your prize or switch pigs.

## Decisions for the owner

| # | Decision | Proposed | Instead of |
|---|---|---|---|
| 1 | Telling the pigs apart | Black and cream cloths with a number and a pattern, on the pigs we already have | Four new pig colours, which would clash with the players' colours and need new art in every style |
| 2 | How many pigs race | 4 | 5. A bet then pays nothing 56% of the time instead of 45%, and the lanes get smaller |
| 3 | What a bet costs | Backing a pig is free. Only doubling or switching costs coins | Betting your own coins on every race, where someone can run out |
| 4 | Ways back | In last place, any choice at halfway is free, and the last race pays triple | No free choice. Someone in last place before the last race then wins about 5% of 5-player games, not 19% |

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
- **Level at the end**: each leader is given a pig at random, all four start level, and the first home wins. If two leaders share the winning pig, or nobody has it, they race again.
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

From `node scripts/simulate-pig-racing.mjs 8000`. The odds behind the prizes are worked out exactly. The simulated players are guesses at how people behave, so the rest checks that nothing is badly wrong. It isn't a forecast.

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
| Always stick | 30% to 36% | 9% to 10% | 5% to 6% |
| Always double | 37% to 51% | 21% to 22% | 13% to 16% |
| Always move to the leading pig | 35% | 3% | 1% |
| Choose at random | 35% | 12% | 7% |
| Perfect judgement | 51% | 22% | 14% |

**Games stay open.** Everyone weighing up their choices, at The usual:

| | 2 players | 3 players | 5 players | 8 players |
|---|---|---|---|---|
| Typical winning score | 112 | 118 | 125 | 131 |
| Winner was in the lead before the last race | 58% | 50% | 44% | 41% |
| Winner was in last place before the last race | 44% | 32% | 19% | 10% |
| Games level at the end | 1% | 2% | 2% | 2% |

Level scores count for both the lead and last place, so those rows can overlap. With 5 players, a bet pays nothing 45% of the time, and the pig in front at halfway fails to win 44% of the time.

What it settled:

- **Doubling costs 8.** At 5 it was nearly always right. At 8, simulated players stick 45% of the time, double 37% and switch 18%.
- **Switching costs 3.** At 4, only about 10% switched.

To watch:

- **It's mostly luck.** Thinking beats not thinking, but perfect judgement barely beats rough judgement.
- **Always doubling does slightly better than its share with 8 players** (13% to 16%, against 13%). In a big group, a bold player is likelier to come out on top. Raising the price to 9 trimmed it only slightly.

## Telling the pigs apart

There are two colours of pig, and every colour already belongs to a player. So the cloths have no colour: **1** plain cream, **2** striped, **3** half and half, **4** black. Each has a big number, a name (Pickle, Gravy, Biscuit, Crumpet) and its own lane. The pig's own colour alternates from lane to lane as a second clue. It doesn't rely on telling colours apart.

It's one drawing laid over the pigs we have, so it works in all six styles with no new pig art.

## Mock-ups

Drawn with the app's real stylesheets, pigs and prices. They don't move and can't be played.

- [One race, start to finish](../mockups/pig-racing-1-a-race.jpg)
- [Halfway in every style](../mockups/pig-racing-2-styles.jpg)
- [Eight players on the smallest phone](../mockups/pig-racing-3-eight-players.jpg)
- [Two players](../mockups/pig-racing-4-two-players.jpg)

`node docs/mockups/pig-racing-mockups.mjs` draws them again and checks 1,008 combinations: six moments, 2 to 8 players, six styles, at 375x553, 390x664, 390x844 and 486x886. All fit without scrolling, and every button is at least 44px. Neon was drawn in its still version. The winner's screen is the shared one, which scrolls.

## If it's agreed: notes for building

- **One leg at a time.** The host decides a whole leg once the choices are in, sends it, and each phone plays it out. That's like Spoof's cups: one message a leg, not one a move, so a slow connection doesn't make the race stutter. A phone opened late goes to the end of the leg.
- **The odds** are in `scripts/pig-racing-odds.js`, and took under 10 thousandths of a second here. A phone will be slower, and it runs once a leg. They'd move into the game's `rules.js`.
- **Still to draw**: a cover for the game list in each style, its medal, wallpaper and neon sign. Wallpaper's mock-ups borrow Hogwash's oak.
- **With less motion** turned on, pigs go straight to where each leg ends.

## Game types

One to begin with, as Spoof did.
