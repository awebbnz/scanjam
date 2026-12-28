# One More Round

Status: **built**, 28 December 2026. Not yet played on real phones. The approved mock-ups: [the night](../mockups/one-more-round-1.jpg), [before and after](../mockups/one-more-round-2.jpg), [winner, cards and a practice night](../mockups/one-more-round-3.jpg). The same screens are on the "One More Round, pub board game" page of the canvas linked in [DESIGN.md](../DESIGN.md) (private).

## In one sentence

Everyone's at the pub, collecting coins each round: go home and keep yours, or stay for one more and risk being barred.

## Rules

1. A game is a few **nights**. Each night uses one freshly shuffled deck.
2. Turn over a card.
   - **Good news**: everyone still in pockets coins, and 4 go in the **tip jar**. The first good card of the night is worth 2 each, then 3, 4 and so on.
   - **Warning** from the landlord: singing, a spilt pint, feet on the table, a dog on the bar, or darts in the ceiling. The first of each kind does nothing.
   - **The same warning twice**: everyone still in is **barred**. They lose that night's coins, and the night ends.
3. After each card, everyone still in secretly picks **Go home** or **One more**. All choices show at once.
4. Whoever goes home keeps their pocket and shares the tip jar. Odd coins stay in the jar.
5. The night ends when everyone is home or barred. Most coins after the last night wins.

Details:

- If nobody has any coins yet, there's nothing to decide, so the next card turns over by itself. A repeated warning at that point is thrown back, and nobody sees it.
- Anyone who hasn't picked after 15 seconds goes home. That also covers someone whose phone drops out.
- If the scores are level at the end, the players in the lead play one more night.
- If the cards run out, everyone still in goes home safely. That's very unlikely.
- The deck is 15 good cards and 15 warnings (5 kinds, 3 of each).

## Big wins, big losses, ways back

- **Cab fare**: anyone in the bottom half when a night starts keeps half their pocket if they're barred, so whoever is behind can be braver. It starts from the second night, and never applies to the leader. The button tells people who have it.
- **Bank holiday**: the last night pays triple.
- **Call the ending**: once home, guess whether the rest get barred or get home. "Barred" pays 3. "Home" pays 6 with 4 or more players, because it's rarer, and 3 with fewer. It keeps people watching, and costs nothing if wrong.

Unlike the pigs' rubber banding, both ways back are shown to players.

## Length

| Length | Nights | Likely time (a guess) |
|---|---|---|
| Swift half | 3 | About 4 minutes |
| The usual | 5 | About 7 minutes |
| Lock-in | 7 | About 10 minutes |

The number of players doesn't change it, because everyone picks at once. 2 to 8 players.

## Game types

| Type | What's different |
|---|---|
| Classic | As above |
| Sneak Out | Each good card adds its own value to the tip jar (2, 3, 4...), but the jar only pays someone who goes home **alone**. Leave with anyone else and it stays put |
| Rowdy | 4 kinds of warning, not 5, and bigger prizes (4, 6, 8...) |

## Balance

From `node scripts/simulate-one-more-round.mjs`, which plays the real rules. The simulated players are guesses at how people behave, so treat these as a check that nothing is badly wrong, not as a forecast.

| Classic, 5 nights | 2 players | 3 players | 5 players | 8 players |
|---|---|---|---|---|
| Cards in a night | 5.9 | 6.7 | 7.3 | 7.5 |
| Nights that end with someone barred | 49% | 66% | 79% | 85% |
| Someone's night pays nothing | 17% | 15% | 17% | 22% |
| Typical winning score | 99 | 103 | 107 | 107 |
| Winner was in last place before the last night | 29% | 16% | 10% | 10% |
| Wins for the most cautious third / the boldest third | 32% / 29% | 32% / 28% | 37% / 24% | 39% / 25% |

Settled while building:

- **Sneak Out favoured cautious players** (46% to 55% of wins for the most cautious third, with 5 or more). Each good card now adds its own value to the jar instead of a flat 8, so the jar rewards staying. That third now wins 32% to 34%.
- **Two-player comebacks needed no fix.** They looked the hardest because "the bottom half" is one person out of two, but two people out of three. Counting only last place, two players come back at least as well for their group size as three or five do.
- **Calling "they get home" pays 6 with 4 or more players**, and 3 with fewer. After someone leaves, the rest get barred 46% of the time with 2 players, 57% with 3, 68% with 5 and 75% with 8.

Still to watch: Classic leans a little towards cautious players in groups of 5 or more, and Rowdy leans a little towards bold ones (about 34% against 26%). Real players will tell us more than changing the numbers again.

**First idea, dropped**: one shared pot split by whoever leaves. About 70% of a player's nights paid nothing, and the leader before the last night won over 80% of the time. Carrying your own coins fixed the first problem. Cab fare and the triple last night helped with the second.

## Screens

Lobby and rules, then for each card: **stay or go**, **the reveal**, and one of **barred** or **home early**. Then the winner.

- Everyone's pawn stands along the top in their own colour with their own icon. It lies down when they go home.
- The five warning spaces are always on the board, so the risk is visible at a glance.
- The two buttons say what they do: "Keep 14, plus tips" and "Risk it for more".

## How it's built

- Phases: `opening` (nobody has coins, so the next card turns by itself), `picking`, `reveal`, then `barred` or `home` when the night ends, and `over`.
- **Time limits**: 15 seconds to pick, 5 to read who went home, 2 if everyone stays. The next night starts when everyone taps the button, or after 20 seconds.
- **Secrets**: `visible()` removes the deck, and hides what others have picked or called. Nothing says how many cards are left.
- **Calls** can be changed until everyone still in has picked on the next card. A call that isn't made pays nothing, and costs nothing.
- **An extra night** is only for the players who are level. It pays the normal amount and has no cab fare.
- The card pictures are in `src/art/pub-cards.js`. The pawn, coins, jar and cup are in `src/art/pieces.js`. Pop art's versions are in `paper-cards.js` and `paper-pieces.js` beside them.
- **Styles**: all three. In Pop art the cards have a comic burst behind a cut-paper picture (blue for good news, red for warnings), the board is yellow, and "One more" is blue so it stands apart from the red "Go home".
- Themes to keep light: nobody is asked to drink, and the prizes are quizzes, raffles and crisps.
- Push-your-luck games like this exist (Incan Gold, for one). The names, theme, wording, art and numbers here are ours.
