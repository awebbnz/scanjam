# Building a new style

What every new style has to cover. Read this with the style's own page. [THEMES.md](../THEMES.md) holds the rules, and this is the work.

Aidan approved the look of all six on 28 December 2026. Deck of cards, Wallpaper and version 2 of Plain, Pub board game and Pop art are live, and so is Neon.

| Order | Style | Page | Size of the job |
|---|---|---|---|
| 1 | Deck of cards | [cards.md](cards.md) | Live |
| 2 | Plain, version 2 | [version-2.md](version-2.md#plain) | Live |
| 3 | Pub board game, version 2 | [version-2.md](version-2.md#pub-board-game) | Live |
| 4 | Pop art, version 2 | [version-2.md](version-2.md#pop-art) | Live |
| 5 | Wallpaper | [wallpaper.md](wallpaper.md) | Live |
| 6 | Neon (HD) | [neon.md](neon.md) | Live |

Aidan put deck of cards first. The rest were built in the order above. Build one at a time, and publish each before starting the next.

## What was approved, and what wasn't

Aidan approved the pictures: four screens (lobby, game list, a Spoof turn, winner) of shared parts at 390x844. Each page marks everything else as **Proposed**, meaning it follows from the approved look but nobody has seen it. Mock those up first, inside the real game, and send Aidan the pictures before merging.

## The mock-ups

All six styles are live, so the code that drew their mock-ups is gone. The approved pictures are still in `docs/mockups`, and each style's own page shows them. Exact values are in the style's stylesheet in `src/`. The old code is in Git at commit `901e435`, in `docs/mockups/styles-next*` and `styles-v2*`.

## Every part a style must cover

- **Screens**: `.screen` and its colours. yellow is menus, green is your turn, lilac is someone else's turn, tomato is lost, pink is the winner, white is pop-up pages. Every state is also said in words.
- **Launcher**: home, profile form (`.swatches`, text boxes, `.code`), lobby, style picker, game list (`.game`, `.tags`, `.soon`), length (`.carousel`), rules (`.guide`, `.how`, `.steps`, tables), notices, `dialog`.
- **Shared play**: `.bar`, `.whosin`, `.board`, `.coach`, `.clock`, `.btn` (plain, light, red, tall, disabled, pressed), `.actions`, `.ranks`, `.crowd`, `.plaque`, `.sign`, `.splash`, keyboard focus.
- **Hogwash**: `.scores`, `.pigs`, `.headline`, `.bet`, `.choices`, `.pot`, `.combos`, `.results`.
- **One More Round**: `.pubcard` (front, warning, back), `.spaces`, `.stash`, `.tickets`, `.mats`, `.mat`, `.deal`, `.fan`.
- **Hot to Trot**: `.lanes`, `.run` and its marks, `.racer`, `.hop`, `.place`, `.backers`, and three buttons side by side.
- **Spoof**: `.numbers` (free, `.said`, `.cant`, chosen), `.hides`, `.reads`, `.cups`, `.readit`, `.sofar`.
- **Higher / Lower**: `.hilo-middle` with `.numbers` in it (free, `.cant`, `.word`), `.hilo-slots` (empty, full, `.soon`), `.hilo-guesses`, `.hilo-was`, `.hilo-streak` (and `.hot`), `.hilo-votes` (yours, `.faded`).
- **Liar's Dice**: `.die` (`.down`, `.hit`, `.miss`), `.claim`, `.raises` (one chosen), `.mine`, `.seen`, `.sides`, `.hands`, `.sofar`.

`src/pub.css` and `src/cards.css` cover all of these. Use them as the checklist, rule by rule.

## Every drawing

| Drawing | Where a style plugs in | Falls back to |
|---|---|---|
| Player's piece, including lying down when out | `PIECES` in `src/ui/badges.js` | A coloured disc |
| Pigs: `feet`, `back`, `nose`, `cheek`, `sideSpot`, `sidePlain`, in pink and peach | `STYLED` in `src/art/pigs.js` | Plain pigs |
| Cup, and 0 to 3 coins under it | `STYLES` in `src/art/cups.js` | Plain |
| Coin, coin pile, tip jar, winner's cup | `OWN` in `src/art/pieces.js` | The pub's drawings |
| Ten card pictures, card back | `OWN` in `src/art/pub-cards.js` | The pub's drawings |
| Each game's cover in the list | `src/art/covers.js` | The game's `art()` |
| Pop-up for a big moment, six tones | `splash()` in `src/ui/splash.js` | None |
| Picture in the style picker | `.peek.<id>`, next to `.peek.pub` | None |

Each of these looks up the style showing with `look()`, so a new style adds one entry.

## Small phones

A design that fits 390x844 is usually too tall on smaller phones. `src/pub.css` has the pattern: one block for `max-height: 700px`, one for `600px`. In order, cut decoration, then padding, then heading size. Never cut text below 15px or buttons below 44px.

## Steps

These are for a new style. A version 2 keeps its id and its place in each game, so skip step 3 except for fonts, and compare every screen with the live one.

1. Branch. Mock up the lobby, game list, a turn and the winner, and get the look agreed.
2. Save pictures of the live styles with `node scripts/screens.mjs <folder> pop,pub,cards,plain`, to compare with after any change to shared parts.
3. Add the fonts to `package.json`. Add the entry to `THEMES`, the stylesheet, the import and `.peek`. Leave its id out of each game's `themes` for now.
4. Launcher screens, then shared play parts, at all three sizes.
5. Spoof, then One More Round, then Hogwash (it needs the most new art). Add the id to a game's `themes` once that game is finished.
6. The pop-up and movement, with nothing moving when `calm.matches` or `prefers-reduced-motion` says so.
7. Send Aidan pictures of every **Proposed** part. Change what comes back.
8. Update the pages below, delete its mock-up code and keep the approved pictures, and publish when Aidan says so.

## Done when

- Every game is playable in it from lobby to winner, with 2 and with 8 players and long names.
- Every screen has been looked at in 375x553, 390x664 and 390x844, with no sideways scrolling and no cut text.
- Text is at least 15px, with contrast of at least 4.5 to 1 (3 to 1 at 24px and over). Buttons are at least 44px.
- The QR code scans from a real phone's screen.
- Colours for players stay the ones in `src/profile.js`, and a player's icon can be read at the smallest size used.
- Shared text sizes and layout in the three live styles haven't changed.
- `npm test` and `npm run e2e` pass, with the new style added to the list of styles in the "fits" test and in the picker test in `e2e/play.spec.js`.
- `THEMES.md`, `DESIGN.md` (Styles) and `HANDOFF.md` say what's now true.
