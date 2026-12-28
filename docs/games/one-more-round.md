# One More Round

Status: **design for approval**, 28 December 2026. Nothing is built. Mock-ups: [the night](../mockups/one-more-round-1.jpg), [before and after](../mockups/one-more-round-2.jpg), [winner, cards and a practice night](../mockups/one-more-round-3.jpg). The same screens, with a practice night to play, are on the "One More Round, pub board game" page of the canvas linked in [DESIGN.md](../DESIGN.md) (private).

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

- If nobody has any coins yet, there's nothing to decide, so the next card turns over by itself. A repeated warning at that point is thrown back.
- Anyone who hasn't picked after 15 seconds goes home. That also covers someone whose phone drops out.
- If the scores are level at the end, the players in the lead play one more night.
- The deck is 15 good cards and 15 warnings (5 kinds, 3 of each).

## Big wins, big losses, ways back

- **Cab fare**: anyone in the bottom half when a night starts keeps half their pocket if they're barred, so whoever is behind can be braver. It starts from the second night, and never applies to the leader. The button tells people who have it.
- **Bank holiday**: the last night pays triple.
- **Call the ending**: once home, guess whether the rest get barred or get home. A right call pays 3. It keeps people watching, and costs nothing if wrong. The call is open until the next card.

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
| Sneak Out | The tip jar gets 8 per good card, but only pays someone who goes home **alone**. Leave with anyone else and it stays put |
| Rowdy | 4 kinds of warning, bigger prizes (4, 6, 8...), shorter nights |

## Balance so far

From `node scripts/simulate-one-more-round.mjs`. The simulated players are guesses at how people behave, so treat these as a check that nothing is badly wrong, not as a forecast.

| Classic, 5 nights | 3 players | 5 players | 8 players |
|---|---|---|---|
| Cards in a night | 6.3 | 6.8 | 7.0 |
| Nights that end with someone barred | 67% | 79% | 86% |
| Someone's night pays nothing | 22% | 24% | 27% |
| Typical winning score | 91 | 95 | 96 |
| Winner was in the bottom half before the last night | 38% | 32% | 25% |

- Cautious and bold players win about equally often in Classic.
- **First idea, dropped**: one shared pot split by whoever leaves. About 70% of a player's nights paid nothing, and the leader before the last night won over 80% of the time. Carrying your own coins fixed the first problem. Cab fare and the triple last night helped with the second.
- **To fix before building**: Sneak Out favours cautious players with 5 or more people (39% to 46% of wins for the most cautious third). Two-player games are the hardest to come back in (28%).
- "Barred" is the likelier ending in bigger groups, so a call on "they get home" should probably pay more. Work that out when building.

## Screens

Lobby and rules, then for each card: **stay or go**, **the reveal**, and one of **barred** or **home early**. Then the winner.

- Everyone's pawn stands along the top in their own colour with their own icon. It lies down when they go home.
- The five warning spaces are always on the board, so the risk is visible at a glance.
- The two buttons say what they do: "Keep 14, plus tips" and "Risk it for more".

## Building it

- Phases: `picking`, `reveal`, `barred`, `over`. The sample game (`src/games/sample/`) already has secret picks and timed rounds.
- **Secrets**: `visible()` must hide others' picks, and must never send the deck or how many of each card are left.
- **Shared kit to add**: the countdown choice, player pieces and a "who's in" strip. The coin pile, jar and cards go in `src/art/`.
- **Styles**: Pub board game first, then Plain. Pop art would need its own cards.
- Themes to keep light: nobody is asked to drink, and the prizes are quizzes, raffles and crisps.
- Push-your-luck games like this exist (Incan Gold, for one). The names, theme, wording, art and numbers here are ours.
