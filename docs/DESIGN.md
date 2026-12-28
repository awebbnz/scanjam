# ScanJam design document

Status: **locked 27 December 2026**. Mock-ups: https://claude.ai/artifact/9MepSXgu7JcxCRLoy9bjSJ (private link)

## What it is

A website for playing party games on phones in the same room. One person starts a room, the others scan a QR code, the host picks a game. There is no app, account or install. The first game is Hogwash, which plays like Pass the Pigs.

## Locked decisions

| # | Decision | Choice | Why |
|---|---|---|---|
| 1 | Name and artwork | Our own names, pose names and pig drawings | "Pass the Pigs" is a commercial product. Rules can generally be reused; its name, artwork and wording are the risky part. This is not legal advice. |
| 2 | Connection | Phones connect directly to the host's phone (PeerJS), with an encrypted public relay as the automatic fallback | Free, no server to run, works from GitHub Pages. Trade-offs are under Connecting. |
| 3 | Rules | Each game has its own page in [games/](games/) | Shared decisions stay here. |
| 4 | Look | As in the mock-ups | Full-screen colour, one large message, one main action per screen. |

Remaining choices are made without check-ins, unless one would cost money, need an account, or change this table.

## Flow

1. **Home**: open a pub or join one. The host enters their name and the pub's name, and picks a colour and an icon.
2. **Lobby** (host): pub sign, QR code, four-character room code, players appearing as they join, and a swipeable game length. Guests see the length too.
3. **Join** (guest): scanning opens this screen with the room filled in. Enter a name, pick a colour and an icon.
4. **Pick a game** from the launcher, then a **game type** (host picks, others see it). A game with only one type skips that step. The type's rules page shows on every phone until the host starts.
5. **Play**, then **winner**, then play again or return to the games.

## The pub

Every room is a pub that the host names (up to 24 letters, with a suggestion filled in). Guests see "Join Jack @ The White Swan" before entering their own name.

The theme stays light: the name hangs as a sign in the lobby, free places are stools, the game is labelled "Hogwash @ The White Swan", the winner is "Champion of The White Swan", and closing is "Time, please!". Buttons and help still use plain words, so nobody needs to know pub talk to play.

## The launcher

The pub handles everything that isn't the game itself, so no game asks for any of it again: the pub's name, each player's name, colour and icon, how long to play, the style, who is online, and removing or skipping people.

- **Names and colours** are one each. **Icons** (initial, pint, crown, star, heart, dartboard, clover, bolt) can repeat, because the colour already tells people apart.
- With one game, the launcher shows a large poster. With several, it shows a list of cards. A game that needs more people says so and can't be picked yet.
- **Length** is Swift half, The usual or Lock-in. Each game decides what that means, and its cards say so.

## Styles

The host picks a style in the lobby, and every phone in the pub follows. A guest's phone changes when they go in, not while they fill in the join form. The choice is remembered on the host's phone. A game lists the styles it has artwork for. If the pub's style isn't one of them, that game uses its own first style, and the pub's style returns afterwards. Its card in the game list names the style, and the next screen says why every phone changed. All three games come in every style, so this only matters for a new game that starts with fewer.

| Style | State | Look |
|---|---|---|
| **Pop art** | Live, the default | Posters built from cut paper: flat bright colour, halftone dots, ink outlines and comic lettering (Bangers, open licence), with white cut edges and light shadows |
| **Plain** | Live | Flat colour, white cards and one large circle behind each screen, with no pop-ups |
| **Pub board game** | Live | A fine old games table: walnut, tooled leather, engraved brass, medals and ivory cards |
| **Deck of cards** | Live | Every panel is a playing card on a table of engraved card backs. The winner is a king, both ways up |
| **Wallpaper**, **Neon** (HD) | Approved, not built | See [styles/](styles/README.md) |
| **Version 2** of Pop art | Approved, not built | See [version-2.md](styles/version-2.md) |

In Pop art, a poster pops up for 1.5 seconds on a big moment. In Pub board game, it's a medal on a ribbon, or an engraved plate when points are lost. In Deck of cards, it's a card turning over. None of them blocks taps, and people who turn off motion on their phone see them without movement. How styles are built is in [THEMES.md](THEMES.md). All artwork is original.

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

## Tap or shake

Each player chooses on their own phone, at the start of a turn or under **?**. The choice is remembered. Shaking only ever rolls; banking is always a tap. The button and the pigs stay tappable either way.

- One shake is three firm jolts within a second. The phone must then be still for 0.4 seconds before another counts, so one long shake can't roll twice.
- iPhones ask for motion access after a tap, and may ask again on later visits. If it's refused, or there is no sensor, the game says so and tapping carries on.

## Help for new players

- **Coach card** about what is happening now: how a turn works, why points were lost, when you are next. A how-to card shows on a player's first turn, then stops.
- **? button** on every game screen opens the rules without interrupting play.
- **Buttons say what happens**: "Bank 27", not "Hold".

## Look and layout

- **Colour tells you the state.** Yellow `#FFD13B`: room and menus. Green `#1FB573`: your turn. Lilac `#CDB8FF`: someone else's turn. Tomato `#FF6B4A`: turn lost. Pink `#FF9EBD`: winner. Every state is also written in words.
- **Ink** `#2A1230` for all text and main buttons. White for cards and second buttons.
- **Type**: Lilita One for headings, numbers and buttons; Nunito bold for everything else. Minimum 15px. Fonts are served from the site itself.
- **Pigs** are drawn in code (`src/art/pigs.js`), so they stay sharp and animate cheaply.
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
- Each game is a folder in `src/games/` with its own rules and screens. Everything else is shared. See [HANDOFF.md](HANDOFF.md).

## Status

Built and tested automatically: rules, rooms, QR joining, every screen, rejoining, host recovery.
Not yet tested: real phones, and connections between different networks.
