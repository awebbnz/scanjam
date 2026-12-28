# Building a new style

What every new style has to cover. Read this with the style's own page. [THEMES.md](../THEMES.md) holds the rules, and this is the work.

Aidan approved the look of all six on 28 December 2026. Deck of cards is built on a branch and waits for approval of its new parts. The rest aren't started.

| Order | Style | Page | Size of the job |
|---|---|---|---|
| 1 | Deck of cards | [cards.md](cards.md) | Built, not live |
| 2 | Plain, version 2 | [version-2.md](version-2.md#plain) | Small |
| 3 | Pub board game, version 2 | [version-2.md](version-2.md#pub-board-game) | Medium: new materials on the same parts |
| 4 | Pop art, version 2 | [version-2.md](version-2.md#pop-art) | Large: every drawing changes |
| 5 | Wallpaper | [wallpaper.md](wallpaper.md) | Large: a new style, and painted images |
| 6 | Neon (HD) | [neon.md](neon.md) | Largest: a new style, a moving scene and a lighter version |

Aidan put deck of cards first. **The rest of the order is a suggestion**: the live styles come next because people see them today, and neon is last because it needs the most new code and testing on real phones. Build one at a time, and publish each before starting the next.

## What was approved, and what wasn't

Aidan approved the pictures: four screens (lobby, game list, a Spoof turn, winner) of shared parts at 390x844. Each page marks everything else as **Proposed**, meaning it follows from the approved look but nobody has seen it. Mock those up first, inside the real game, and send Aidan the pictures before merging.

## See the mock-ups running

```
npm i --no-save @fontsource/cinzel @fontsource/alegreya-sans @fontsource/abril-fatface @fontsource-variable/source-serif-4 @fontsource/tilt-neon @fontsource/barlow-condensed @fontsource/goudy-bookletter-1911 @fontsource/eb-garamond
npm run dev      # then open the address below
node docs/mockups/styles-next.mjs <folder> <style>    # or save pictures. Leave out <folder> only to replace the ones in docs/mockups
```

`/docs/mockups/styles-next.html?style=cards&screen=lobby`. Styles: `cards`, `paper`, `neon`, `pop`, `pub`, `plain`. Screens: `lobby`, `games`, `play`, `win`.

The mock-up is the source for exact values: colours, shadows and sizes are in the `<style>` block of `styles-next.html`, and the drawings are in `styles-next-art.js`. It isn't the real app. Its HTML is simpler and its classes differ:

| Mock-up | Real app |
|---|---|
| `.sheet > .face` (two layers) | One element: `.card`, `.game`, `.board`, `.crowd`, `.coach`, `.ranks`, `.guide`, `.notice`. Draw the outer layer with borders, shadows or a pseudo-element. Don't add wrappers to shared HTML unless there's no other way |
| `.title` | `.sign` (pub name) and `heading()` |
| `.strip` | `.whosin` (Spoof, One More Round) and `.scores` (Hogwash) |
| `.length` | `.carousel` |
| `.btn.second` | `.btn.light` |
| `.portrait`, `.plaque` | `winnerScreen()` in `src/kit/index.js` |
| `.invite`, `.qr`, `.people`, `.bar`, `.round`, `.clock`, `.numbers` | The same names |

## Every part a style must cover

- **Screens**: `.screen` and its colours. yellow is menus, green is your turn, lilac is someone else's turn, tomato is lost, pink is the winner, white is pop-up pages. Every state is also said in words.
- **Launcher**: home, profile form (`.swatches`, text boxes, `.code`), lobby, style picker, game list (`.game`, `.tags`, `.soon`), length (`.carousel`), rules (`.guide`, `.how`, `.steps`, tables), notices, `dialog`.
- **Shared play**: `.bar`, `.whosin`, `.board`, `.coach`, `.clock`, `.btn` (plain, light, red, tall, disabled, pressed), `.actions`, `.ranks`, `.crowd`, `.plaque`, `.sign`, `.splash`, keyboard focus.
- **Hogwash**: `.scores`, `.pigs`, `.headline`, `.bet`, `.choices`, `.pot`, `.combos`, `.results`.
- **One More Round**: `.pubcard` (front, warning, back), `.spaces`, `.stash`, `.tickets`, `.mats`, `.mat`, `.deal`, `.fan`.
- **Spoof**: `.numbers` (free, `.said`, `.cant`, chosen), `.hides`, `.reads`, `.cups`, `.readit`, `.sofar`.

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

The mock-ups fit 390x844. At smaller sizes they run too tall (for example, the cards winner is 291px over at 375x553). `src/pub.css` has the pattern: one block for `max-height: 700px`, one for `600px`. In order, cut decoration, then padding, then heading size. Never cut text below 15px or buttons below 44px.

## Steps

These are for a new style. A version 2 keeps its id and its place in each game, so skip step 3 except for fonts, and compare every screen with the live one.

1. Branch. Run the mock-up and look at the style's four screens.
2. Save pictures of the live styles with `node scripts/screens.mjs <folder> pop,pub,cards,plain`, to compare with after any change to shared parts.
3. Add the fonts to `package.json`. Add the entry to `THEMES`, the stylesheet, the import and `.peek`. Leave its id out of each game's `themes` for now.
4. Launcher screens, then shared play parts, at all three sizes.
5. Spoof, then One More Round, then Hogwash (it needs the most new art). Add the id to a game's `themes` once that game is finished.
6. The pop-up and movement, with nothing moving when `calm.matches` or `prefers-reduced-motion` says so.
7. Send Aidan pictures of every **Proposed** part. Change what comes back.
8. Update the pages below, delete this style's code from the mock-ups if nothing else uses it, and publish when Aidan says so.

## Done when

- All three games are playable in it from lobby to winner, with 2 and with 8 players and long names.
- Every screen has been looked at in 375x553, 390x664 and 390x844, with no sideways scrolling and no cut text.
- Text is at least 15px, with contrast of at least 4.5 to 1 (3 to 1 at 24px and over). Buttons are at least 44px.
- The QR code scans from a real phone's screen.
- Colours for players stay the ones in `src/profile.js`, and a player's icon can be read at the smallest size used.
- Shared text sizes and layout in the three live styles haven't changed.
- `npm test` and `npm run e2e` pass, with the new style added to the list of styles in the "fits" test and in the picker test in `e2e/play.spec.js`.
- `THEMES.md`, `DESIGN.md` (Styles) and `HANDOFF.md` say what's now true.
