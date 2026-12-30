# Handoff

For anyone, or any new session, picking this up. Last updated 30 December 2026.

| Document | What it holds |
|---|---|
| This one | State, how the code fits, shared parts, how to add a game, what's next |
| [DESIGN.md](DESIGN.md) | Decisions shared by every game: flow, the pub, help, connecting |
| [THEMES.md](THEMES.md) | The visual styles and how to add one |
| [styles/](styles/README.md) | One page for each style, and what a new one has to cover |
| [games/](games/) | One page per game: rules, odds, decisions |

## Where things stand

- Live at https://awebbnz.github.io/scanjam/ with **Hogwash**, **One More Round**, **Spoof**, **Hot to Trot**, **Liar's Dice** and **Higher / Lower**, all in six styles: Pop art, Pub board game, Deck of cards, Wallpaper, Neon and Plain.
- **Liar's Dice** was published on 29 December 2026, before real people had played it. See [its page](games/liars-dice.md). It's the first game with a smaller group: 3 to 5 players.
- **Pigs on Ice is built but not published**, 30 December 2026, on the branch `claude/pig-action-3d`. It's the first game in 3D, and the first in one style only, Pop art. It has not been tried on a real phone, so do that before publishing. See [its page](games/pigs-on-ice.md). The owner chose it from [three ideas](games/pigs-3d.md).
- **Browsing**, 30 December 2026: a host with nobody in yet can look through the games and their rules, on their own phone only. `browsing` and `go()` in `src/main.js`.
- **Too many people**: a game is greyed out when the pub holds more than it allows, with "For up to 5 players". Before, it started without the extras.
- **Higher / Lower** was published on 29 December 2026, before real people had played it. It's for 3 to 8 players. See [its page](games/higher-lower.md). It has 50 checked facts, so a second game repeats most subjects.
- **Also next**: play Hot to Trot, Spoof and One More Round on real phones (see [Next](#next)).
- **New name**, 29 December 2026: ScanJam is now **Scan ’N Jam**. The web address and the project's name haven't changed. Pop art has a new home screen, with a pig that [moves with the phone, and gets covered in jam when tapped](THEMES.md#pop-art). The other five styles have the new name and keep their pig. Published before it had been tried on a real phone.
- **New game types**, 29 December 2026: All at Once and Old School in [Spoof](games/spoof.md#game-types), Dirty Tricks and Share the Prize in [Hot to Trot](games/hot-to-trot.md#game-types). Not yet played by real people. Every game but Liar's Dice and Higher / Lower has at least three types.
- **Hot to Trot** was published on 28 December 2026, before it had been tried on a real phone. See [its page](games/hot-to-trot.md).
- **No style is waiting to be built.** Neon was published before it had been tried on a real phone, so do that first. See [styles/neon.md](styles/neon.md).

## How it fits together

The host's phone runs everything. It holds the room, applies every action and sends each phone what that person may see. Guests only send actions and draw what comes back.

| Where | What |
|---|---|
| `src/main.js` | The launcher: home, profile, lobby, styles, pick a game, rules, and the frame around a game |
| `src/net/host-room.js` | The room: players, choices, the current game. No screens and no network, so it's easy to test |
| `src/net/transport.js`, `relay.js`, `mqtt.js` | Connections: direct, with an encrypted relay as the fallback |
| `src/profile.js` | Names, colours, icons and the player limit |
| `src/lengths.js` | The three game lengths |
| `src/themes.js` | The styles, and which one shows |
| `src/baseline.js` | What a phone must be able to do |
| `src/kit/` | Parts for game screens |
| `src/kit/3d/` | 3D: the canvas, the comic shading and the pigs. The only place that imports Three.js |
| `src/art/` | Drawings more than one game can use |
| `src/ui/` | Building blocks behind the launcher and the kit |
| `src/games/` | One folder per game, listed in `index.js` |

## One baseline for every phone

A phone that can run one game can run them all. `src/baseline.js` holds the one list of what's required. The launcher checks it once, before anyone opens or joins a pub, and tells people with an older browser to update.

- **Required**: secure random numbers and encryption, live connections (WebSocket), saved settings, pop-up pages, copying data, and current CSS layout. In practice that means Safari 16.4, Chrome 111 or Firefox 121, or newer.
- **Optional, always with a fallback**: direct connections (falls back to the relay), motion sensor (tap to roll, and the home screen drifts by itself), drawing on the graphics chip with WebGL2 (Neon shows saved pictures, and a 3D game is drawn flat), staying awake and vibration (nothing happens).
- **Not used**: camera, microphone, location, notifications, sound, accounts, or anything that needs an install.

A game can't touch phone features itself. `test/games.test.js` fails if it tries. If a game needs something new, add it to the baseline or give it a fallback in shared code, and record the decision here.

Each game sets its own smallest and biggest group, whatever makes it most fun, within the 2 to 8 a pub holds. That was the owner's decision on 29 December 2026.

Other limits every game works within: a 375x553 screen, one hand, no sound needed, and someone dropping out at any moment.

## Shared parts

Built once, and right in every style. Import from `src/kit/index.js`.

| Part | Use |
|---|---|
| `gameBar(name, pub, openGuide)` | The top line and ? button. Pass `null` for the pub to show just the name |
| `whosIn({ order, scores, players, me, active, down, note })` | Everyone's piece, score and a word about them. Pieces lie down when they're out |
| `countdownChoice(ms, options)` | Two or three big buttons side by side, with the time left to press one. Pass `null` for the time if a `clock` is already on the page |
| `hangingSign(text, tone)` | A pub sign for a big moment, such as "Barred!" |
| `scoreboard({ order, scores, players, me, active })` | Everyone's score, with whose move it is |
| `heading(text, class)` | Big lettering |
| `naming(players, me)` | Names in a sentence, with "You" for the reader: `name(id)`, `list(ids)` and `does(ids, 'goes', 'go')` |
| `howItWorks(steps)` | The steps of a game in its rules: a picture, a title and a line each |
| `oneByOne(ms)` | Shows a result one step at a time, once, and all at once on a reload or with less motion. Used by Spoof and Liar's Dice. Higher / Lower uses it to show a pop-up once |
| `coach(title, text)` | The card that explains what's happening |
| `clock(ms)` | A bar that runs down |
| `splash({ lines, note, tone })`, `hideSplash()` | The pop-up for a big moment. Tones: mini, small, good, great, bad, awful. A comic splash page in Pop art, a medal or an engraved plate in Pub board game (none for mini), a card turning over in Deck of cards, a painting on a wire in Wallpaper (none for mini or small), a neon sign in Neon, nothing in Plain |
| `winnerScreen({ ... })` | The end of every game. `note` adds a line under the scores |
| `iconArt(icon)` | Just a player's icon, or nothing if theirs is their initial |
| `badge(player)`, `nameOf(players, id)` | A player's piece (a disc, a pawn in Pub board game, a small card in Deck of cards, a comic badge in Pop art, a painted oval in Wallpaper, or a lit ring in Neon) and name |
| `calm.matches` | True when the phone asks for less motion |
| `remembered(key)` | One small thing to remember on this phone |

**3D** isn't in `index.js`, because it brings Three.js with it: 149KB zipped, about as much as the rest of the code. A game reaches it only from its own `scene.js`, which its screens load with `import()`. A test checks both. In `src/kit/3d/`:

| Part | Use |
|---|---|
| `stage.js` | The one canvas, which lies behind the page. `open(changed)`, `look(from, points, box)` to fit things into a free space, `draw(scene)`, and `onPage`/`onGround` to go between the two. `open` gives null on a phone without WebGL2, so a game needs a flat version too |
| `toon.js` | Flat colour, printer's dots, an ink outline and a white edge: `piece`, `join`, `solid`, `picture`, `flat`, `shadow` |
| `pig.js` | `makePig(hex)`: a pig in a player's colour, with a happy and a knocked face, and a crown |
| `coats.js` | The pigs' colours. No Three.js in it, so any file may use it |

The `.numbers` class is a set of number buttons, six to a row, with `.cant` for one that's gone. Used by Spoof and Higher / Lower.

The `.board` class is the panel a game is played on, in every style.

`view()` is also handed `tossPicker` (the tap or shake choice) and `shaking`. Mark the button a shake should press with `data-shake`, and set `shakes: true` in the game's `index.js` to offer the choice under ?.

The launcher already handles these, so a game never should: names, colours, icons, pub name, length, style, rejoining, removing people, ending the game, keeping the screen awake.

Add a part to the kit when a second game needs it, not before. Still inside Hogwash, and likely to move: the secret bet buttons (`.bet`, `.choices`), the pot, and holding a result back until its animation lands (`settle` in its `view.js`).

## Adding a game

1. Write `docs/games/<name>.md`: rules, what length means, what people do while waiting, how someone who falls behind can recover. Agree it, with mock-ups, before building.
2. Copy `src/games/sample/` to `src/games/<name>/`. Its three files are the pattern: `rules.js` (pure logic), `view.js` (screens), `index.js` (what the launcher needs).
   A bigger game can add a `style.css` for its layout, imported by its `view.js`. Keep each style's looks in that style's own stylesheet.
3. List it in `src/games/index.js`. The full contract is written there.
4. Run `npm test`. `test/games.test.js` checks it automatically: every part exists, every group size and length works, junk from other phones is ignored, it can always be moved on, and it uses only shared parts.
5. Add tests for its rules in `test/`, and one full game in `e2e/play.spec.js`.
6. If luck or betting matters, simulate it. `scripts/simulate.mjs` shows how for the pigs, `scripts/simulate-one-more-round.mjs` for choices made in secret, `scripts/simulate-spoof.mjs` for guesses made in turn, `scripts/simulate-hot-to-trot.mjs` for prizes worked out from exact odds, `scripts/simulate-types.mjs` for comparing game types, and `scripts/simulate-liars-dice.mjs` for trying out rules before a game is built, then checking the real ones. `scripts/simulate-higher-lower.mjs` does the same with real questions, and `scripts/simulate-pigs-on-ice.mjs` with aiming.
7. Check its screens at 375x553, 390x664, 390x844 and 486x886 in every style it supports.

**The sample game**, Lone Wolf, is a template and a test. It never reaches the live site. To see it, run `npm run dev` and add `?sample` to the address. It supports only Plain, to exercise a game that lacks the pub's style.

### Things that catch people out

- **Secrets**: anything a player shouldn't know must be removed in `visible()`. Hiding it on screen isn't enough, because the phone has already been sent it.
- **`at`**: every action carries the number of the moment it was meant for (a roll or a round), and rules ignore old ones. Without it, a double tap or a slow phone acts twice.
- **Luck** comes from the `random` each rule is handed, never `Math.random()`. A test checks.
- **Unchanged means the same object**: when an action does nothing, return the same state. A new object is sent to every phone.
- **`waitingOn()`** drives the "has dropped out" message. Leave out anyone a deadline already covers.
- **Shared styles load first.** A game's `style.css` loads after `pop.css` and `pub.css`, so moving a rule from it to `style.css` can change which one wins. Compare screens before and after.
- **Colour names are classes.** `.white`, `.yellow` and the rest paint a whole screen's background, so never use one on anything smaller, such as a pop-up.
- **Late joiners** aren't in `order`. Their screen must still draw.
- If the saved room's shape changes, raise `v` in `store('host', ...)` in `main.js` and where it's read.

## Releasing

Pushing to `main` runs the tests, plays games in real browsers, then publishes. A failure stops the release. The live site takes a minute or two to change.

## Not yet proven

- **Pigs on Ice on any real phone**: smoothness, heat, how pulling back feels, and Safari.
- How it plays on real phones: smoothness, shaking twice in a row, swiping the length, the 15-second bet window.
- The phone check, on a browser that really is too old. It has only been tested by removing a feature from a current one.
- Connections between different networks over a long evening. The free relays promise no uptime.
- Spoof with real people: the time limits, how fast the cups lift, and whether it feels like more than luck.
- Hot to Trot with real people: whether a race feels too slow or too quick at 0.75 seconds a move, whether 15 seconds is enough for each choice, and whether so much luck stays fun over seven races. On a real phone: whether the pigs move smoothly, above all in Neon.
- The four newest game types with real people: whether Dirty Tricks causes laughs or sulks, whether Share the Prize is clear, whether All at Once has enough clues, and whether Old School drags in a big group.
- Liar's Dice with real people: how long a turn takes (the length rests on it), whether "at least three 5s" makes sense at the first try, and whether someone who's out gives the dice away.
- Higher / Lower with real people: whether grabbing tiles feels fair on a slow phone, whether 4 seconds is enough for the last votes, and whether the facts are too easy or too hard. The list is on [its page](games/higher-lower.md#only-real-people-can-find-out).
- One More Round with real people: whether 15 seconds is enough to pick, 5 is enough to read the reveal, and the calls get used.
- Version 2 of Pub board game on any real phone: smoothness, whether the QR code scans from the screen, and how the tinted leather looks on an older one. A computer reads the code from a picture of the lobby at all four sizes.
- Deck of cards on a real, older phone: whether the rules scroll smoothly, and whether the QR code scans from the screen. A computer reads the code from a picture of the lobby at all three sizes.
- The full-width background on real wide phones. It was fixed on 28 December 2026 after bare strips showed at the sides in Chrome on Android, and tested in a browser at 486x886.
- The moving home screen in pop art: whether it's smooth, also while the jam pours, whether it leans the right way and the right amount on Android, and whether the drift looks right on an iPhone.
- Version 2 of Pop art on any real phone: whether the turning rays in the lobby and on the winner's screen stay smooth, whether scrolling does, and whether the QR code scans from the screen, which is tilted slightly. A computer reads the code from a picture of the lobby at all four sizes. It has only been drawn by Chrome, so check it in Safari on an iPhone too.
- Wallpaper on any real phone: whether long pages scroll smoothly over the wallpaper, whether the QR code scans from the screen, and how long the pictures take to arrive on a slow connection. A computer reads the code from a picture of the lobby at all four sizes. It has only been drawn by Chrome, so check it in Safari on an iPhone too.
- **Neon on any real phone.** This matters most, because how fast it draws can't be judged on a computer without a graphics chip. To find out: how long the full scene takes, whether 100ms is the right limit for changing to the still version, whether the rain stays smooth, battery and heat over an evening, reading it in daylight, and the QR code. It has only been drawn by Chrome, so check it in Safari on an iPhone too. A computer reads the code from a picture of the lobby at all four sizes, in both versions.

## Next

0. **Try Pigs on Ice on real phones**, an older one if possible, then decide whether to publish it. What to watch for is on [its page](games/pigs-on-ice.md#only-a-real-phone-and-real-people-can-tell).
1. **Try Deck of cards on a real phone**: scan the lobby's QR code, and scroll the rules on an older one. Do the same for version 2 of Pub board game.
2. **Try version 2 of Pop art on a real phone**, an iPhone and an Android if possible: the turning rays, scrolling and the lobby's QR code. Do the same for Wallpaper, and see how long its pictures take on a slow connection. Try Neon on an older phone and a newer one, then set `SLOW_MS` in `src/ui/backdrop.js` from what they show.
3. **Play Spoof on real phones**, ideally with 5 or more people. What to watch for is on [its page](games/spoof.md).
4. **Play Hot to Trot on real phones**, in a big group if possible. What to watch for is on [its page](games/hot-to-trot.md).
5. **Play One More Round on real phones**, ideally with 5 or more people, whenever that's possible. Note anything slow, unclear or unfair on [its page](games/one-more-round.md), then adjust the time limits at the top of its `rules.js`.
6. **Play Liar's Dice on real phones** with 3 to 5 people. Time a few turns: 7 to 11 seconds gives the length aimed for. The number of dice (`DICE` in its `rules.js`) is what to change if not.
7. **Play Higher / Lower on real phones**, then add subjects to its `facts.js`. Every new fact needs a source and the date it was checked.

### Reusing what's there

| Already made | Where | Could suit |
|---|---|---|
| Coins, coin pile, tip jar, winner's cup, in every style | `src/art/pieces.js` | Any game with a pot |
| Upturned cups in a player's colour and icon, with 0 to 4 coins under them | `src/art/cups.js` | Any game with something hidden |
| Taking turns to guess, each number only once | `src/games/spoof/` (`.numbers`) | Any game of turns |
| Pigs in six poses and two colours, in every style | `src/art/pigs.js` | Any game with pigs |
| The same pigs facing right, in numbered racing cloths | `src/art/racers.js` | Any race |
| A result decided at once by the host, then played out step by step on each phone | `play()` in `src/games/hot-to-trot/view.js`, `oneByOne()` in the kit | Anything with a slow reveal |
| Cards with ten pictures, and a card back | `src/art/pub-cards.js` | Any card game |
| Secret picks against a clock, with the reveal once everyone's in | `src/games/one-more-round/rules.js` (`picks`, `visible`, `deadline`) | Most Likely To |
| Bets with a time limit | `src/games/hogwash/rules.js` (Pork Scratchings) | Any game with bets |
| Things that slide and bump, worked out once by the host and replayed the same on every phone | `slide.js` and `replay.js` in `src/games/pigs-on-ice/` | Golf, marbles, shuffleboard |
| Dice with a pig on the 1, in every style | `src/art/dice.js` | Any dice game |
| Taking from a shared pile at the same time, with nobody's tap going out of date | `tap()` in `src/games/higher-lower/rules.js`, and `taps` in its `view.js` | Any game with a live grab |
| 50 checked facts with numbers | `src/games/higher-lower/facts.js` | Any quiz |

## Games to consider

Suggested on 27 December 2026, ranked by how well they fit: one decision per turn, secrets kept on each phone, and a big shared reveal. How fun they are is untested until people play. One More Round, Spoof, Hot to Trot, Liar's Dice and Higher / Lower are built. The last is only an idea.

| Game | How it works | What keeps everyone involved | Notes |
|---|---|---|---|
| **1. One More Round** (push your luck) | Everyone secretly picks: stay for one more, or go home with their coins | Everyone decides at once, so nobody waits | Built |
| **2. Spoof** (traditional pub game) | Everyone hides 0 to 3 coins, then takes turns guessing the total. The exact or closest guess wins | Every guess gives away a clue. Rounds take about a minute | Built |
| **3. Hot to Trot** | Back a pig, then watch the race one move at a time. Switch or double your bet at halfway | Everyone watches the same race | Built |
| **4. Liar's Dice** (traditional) | Roll hidden dice, then take turns to say how many there are of a number, going higher, or say "Liar!" | A right pick brings you back in once | [Built](games/liars-dice.md) for 3 to 5 players and about 20 to 25 minutes |
| **5. Higher / Lower** (was Closest Wins) | Build a number from shared tiles to answer a question, then vote higher or lower on one item after another until most of the group is wrong | Everyone votes at once, and the run belongs to the group | [Built](games/higher-lower.md) for 3 to 8 players and about 7 minutes |
| **6. Most Likely To** | Everyone votes on which friend fits a prompt, and scores for matching the majority | It's about the people in the room | Suits friends better than strangers. Prompts need care |

Avoid:

- **Fastest-finger or reaction games**: phones connect at different speeds, especially through the relay, so results would feel unfair. Higher / Lower's grab for tiles is a small exception, which the owner chose to keep.
- **Drawing or writing games**: more typing, longer waits, slower rounds.
- **Long elimination games**: people who are out drift off, unless they can still bet.
