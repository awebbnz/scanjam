# ScanJam design document

Status: **locked 27 December 2026**. Mock-ups: https://claude.ai/artifact/9MepSXgu7JcxCRLoy9bjSJ (private link)

## What it is

A website for playing party games on phones in the same room. One person starts a room, the others scan a QR code, the host picks a game. There is no app, account or install. The first game is Pop Pub Pigs, which plays like Pass the Pigs.

## Locked decisions

| # | Decision | Choice | Why |
|---|---|---|---|
| 1 | Name and artwork | Our own names, pose names and pig drawings | "Pass the Pigs" is a commercial product. Rules can generally be reused; its name, artwork and wording are the risky part. This is not legal advice. |
| 2 | Connection | Phones connect directly to the host's phone (PeerJS), with an encrypted public relay as the automatic fallback | Free, no server to run, works from GitHub Pages. Trade-offs are under Connecting. |
| 3 | Rules | As listed below, racing to a target | Matches the standard scoring. |
| 4 | Look | As in the mock-ups | Full-screen colour, one large message, one main action per screen. |

Remaining choices are made without check-ins, unless one would cost money, need an account, or change this table.

## Flow

1. **Home**: open a pub or join one. The host enters their name, the pub's name and a colour.
2. **Lobby** (host): pub sign, QR code, four-character room code, players appearing as they join, and a swipeable game length. Guests see the length too.
3. **Join** (guest): scanning opens this screen with the room filled in. Enter a name, pick a colour.
4. **Pick a game**, then a **game type** (host picks, others see it). The type's rules page shows on every phone until the host starts.
5. **Play**, then **winner**, then play again or return to the games.

## The pub

Every room is a pub that the host names (up to 24 letters, with a suggestion filled in). Guests see "Join Jack @ The White Swan" before entering their own name.

The theme stays light: the name hangs as a sign in the lobby, free places are stools, the game is labelled "Pop Pub Pigs @ The White Swan", the winner is "Champion of The White Swan", and closing is "Time, please!". Buttons and help still use plain words, so nobody needs to know pub talk to play.

## Looks

The host switches between two looks in the lobby, and every phone in the pub follows. The choice is remembered on the host's phone.

- **Pop art** (the default): posters built from cut paper. Flat bright colour, halftone dots, ink outlines and comic lettering (Bangers, open licence), with white cut edges, stacked sheets and shadows for a little depth. Pigs are made of separate pieces of paper. When a roll lands, a poster with its name and points pops up in layers for 1.5 seconds. Its colours show how good or bad the roll was, and a Split rips the poster in half. The first pig gets a small "Bonk!" instead. Posters never block taps, and people who turn off motion on their phone see them without movement.
- **Plain**: the original flat look, with no bursts.

Pop art lives in `src/pop.css`, `src/ui/paper.js` (depth, hills, rays), `src/ui/splash.js` (the pop-up posters) and `src/games/hogwash/paper-pigs.js`. All artwork is original.

### Depth: light for now

Chosen on 27 December 2026: **A, light**, with a view to going deeper after testing on real phones. To change it, edit one number, `DEPTH` in `src/ui/paper.js`. Every shadow in the game follows it.

| Option | `DEPTH` | Look |
|---|---|---|
| **A: light** (in use) | 0.5 | Close to flat |
| B: medium | 1 | As drawn in the mock-ups |
| C: deep | 1.75 | Lifts right off. Check that shadows don't crowd small text |

Saved designs, in `docs/mockups/`:

- `paper-depth.jpg`: A, B and C side by side
- `paper-screens.jpg` and `paper-pigs.jpg`: every screen and pig, drawn at medium
- `paper-mockups.mjs`: the source that draws them
- The same mock-ups are on the "Pop art in cut paper" page of the canvas linked at the top (private)

Pig and poster shadows are faint offset copies, not blur filters, so they stay cheap to animate. Going deeper adds more copies, so test tossing on an older phone after changing it.

## Pop Pub Pigs rules

The game was first called Hogwash, and its code is still in `src/games/hogwash`.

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

## Tap or shake

Each player chooses on their own phone, at the start of a turn or under **?**. The choice is remembered. Shaking only ever rolls; banking is always a tap. The button and the pigs stay tappable either way.

- One shake is three firm jolts within a second. The phone must then be still for 0.4 seconds before another counts, so one long shake can't roll twice.
- iPhones ask for motion access after a tap, and may ask again on later visits. If it's refused, or there is no sensor, the game says so and tapping carries on.

## One pig at a time

Pop Pub Pigs pigs are always tossed one after the other, with a tap or a shake for each. It builds tension and changes nothing else:

- The host decides both pigs together at the first toss, with the same odds as a normal roll. The second toss only reveals the other one.
- There is no banking between pigs, and skipping someone halfway still applies the full roll.
- The second pig isn't sent to any phone until it is tossed, and even the host's screen doesn't show it.

It applies to all four Pop Pub Pigs types. Tests play the same games both ways and check that the results are identical.

## Pork Scratchings: secret bets

- Betting opens once per turn, after the first pig of the turn's first roll. Everyone else can bet a half (2) or a pint (4), or choose "No bet". Anyone with fewer than 2 points gets a free half, on the house. A bet can't be changed.
- The roller can toss the second pig once everyone has decided, or after 15 seconds.
- Any side wins the stake again, Split or Same Side 2.5×, Back Flop 3.5×, "Feet or better" 4×. Over whole simulated games a regular bettor gets back slightly more than they stake (up to about 7%, depending on the bet). Losing costs the stake, and a Pig Pile beats every bet.
- Bets never touch the roller's score. They can take someone past the target, but only a bank starts the last round.
- Each phone is sent only its own bet. For the others, it is told only that they have decided. The host's phone holds all of them, as it runs the game, but doesn't show them.

## Help for new players

- **Coach card** under the pigs, about what is happening now: how a turn works, why points were lost, when you are next. The how-to card shows on a player's first turn, then stops.
- **? button** on every game screen opens the rules, with a picture of every way the pigs can land, without interrupting play.
- **Buttons say what happens**: "Bank 27", not "Hold".

## Look

- **Colour tells you the state.** Yellow `#FFD13B`: room and menus. Green `#1FB573`: your turn. Lilac `#CDB8FF`: someone else's turn. Tomato `#FF6B4A`: turn lost. Pink `#FF9EBD`: winner. Every state is also written in words.
- **Ink** `#2A1230` for all text and main buttons. White for cards and second buttons.
- **Type**: Lilita One for headings, numbers and buttons; Nunito bold for everything else. Minimum 15px. Fonts are served from the site itself.
- **Pigs** are drawn in code (`src/games/hogwash/pigs.js`), so they stay sharp and animate cheaply.
- **Motion**: pigs tumble for about a second, then settle. With Reduce Motion on, the result just appears.
- Buttons are at least 44px. On tablets and laptops, the same layout sits centred at phone width.

## Connecting

The QR code holds a normal link, `https://awebbnz.github.io/scanjam/#K7PQ`, so any phone camera opens it.

The host's phone is in charge: it holds the state, rolls the pigs and checks whose turn it is. Other phones send "roll" or "bank" and display what comes back.

| Risk | Handling |
|---|---|
| Guest drops or refreshes | Their seat is kept and they rejoin automatically. The host can skip or remove them. |
| Host's screen sleeps | The site asks the phone to stay awake during play. |
| Host closes the page | The game pauses. Reopening it on the same phone restores the room. If they don't return, the game ends. |
| Networks won't allow a direct connection | After 4 seconds the guest also tries the relay, and keeps whichever connects first. Mobile data and pub or guest Wi-Fi are the likeliest to need it. |
| PeerJS's free service is down | The relay carries everyone. If both are down, no one new can join. Neither has an uptime guarantee. The relays use ports 8084 and 8884, which a strict network could also block. |

**The relay** passes messages through two free public MQTT servers (EMQX, HiveMQ), meant for testing and light use. Messages are encrypted with a key made from the pub's code. A four-character code can be guessed by someone determined, so treat it as privacy from passers-by, not real security. Only names, colours, scores and rejoin codes travel this way.

The host's lobby shows which routes are ready. That tests the host's own connection only: whether a guest can connect directly depends on both networks, so each guest finds out by trying.

If the public servers prove unreliable, replace them with our own small relay (such as a Cloudflare Worker). Only `src/net/relay.js` would change.

## Build and release

- Plain JavaScript with Vite, and lit-html to draw the screens.
- Every push to `main` runs the rules tests and a multi-browser game, builds and deploys to GitHub Pages. Failing tests block the release.
- Each game is a folder in `src/games/` with its own rules and screens. The room, QR and connection code is shared.

## Status

Built and tested automatically: rules, rooms, QR joining, every screen, rejoining, host recovery.
Not yet tested: real phones, and connections between different networks.
