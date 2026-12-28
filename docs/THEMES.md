# Styles

A style is a look for the whole pub. The host picks one in the lobby and every phone follows. The list is `THEMES` in `src/themes.js`. In the code, the chosen one is `<html data-look="id">`.

## How they layer

1. `src/style.css` is the layout. Every style starts from it. **Plain** adds `src/plain.css`, and its drawings are in `src/art/flat.js`. A style with no drawing of its own gets Plain's pig and cup.
2. Each other style has one stylesheet, with every rule under `[data-look=id]`. **Pop art** is `src/pop.css`, **Pub board game** is `src/pub.css` and **Deck of cards** is `src/cards.css`.
3. Artwork that CSS can't restyle is drawn per style in `src/art/`. `pigSVG()` picks the right pigs.
4. `src/kit` parts keep the same HTML in every style, so games don't check which style is on.

## Adding one

1. Add it to `THEMES` with an id, a name and a short note.
2. Write its stylesheet and import it in `src/main.js`, after `style.css`. Restyle these shared parts: `.screen` and its colours (yellow, green, lilac, tomato, pink, white), `.btn`, `.card`, `.game`, `.bar`, `.scores`, `.coach`, `.clock`, `.ranks`, `.people`, `.dot`, `.swatches`, `.sign`, `.style`, `.splash`, `dialog`, `.whosin`, `.pubcard`. `.crowd` (the lobby's players) and `.plaque` (the winner's name) are there to draw a panel around, if the style wants one.
3. Give it a `.peek.id` background for the style picker. The picker's sample pig is drawn in `themeDialog` in `src/main.js`.
4. If it needs its own pigs, add them in `src/art/`. `look()` in `src/ui/paper.js` is the style now showing. Pop art pictures are lists of flat shapes given to `cutPaper()` in `src/ui/paper.js`, which adds the outline, white edge and shadows. `STYLED` in `src/art/pigs.js` lists the styles with their own pigs, and `splash()` lists those with a pop-up. `isPaper()` means "is it Pop art". A style's own player pieces go in `PIECES` in `src/ui/badges.js`, its coins, jar, cup and card pictures in `OWN` in `src/art/pieces.js` and `src/art/pub-cards.js`, and its game covers in `src/art/covers.js`. Anything left out falls back to the pub's drawings, or the game's own cover.
5. Add its id to `themes` in each game that supports it, best first.
6. Fonts must be open licence and served from the site itself.

## Rules for every style

- Colours keep their meaning: menus, your turn, someone else's turn, lost, winner. A style may change the shades, and must still say each state in words.
- Text is at least 15px and readable against its background. Buttons are at least 44px.
- The QR code stays dark on white with a clear margin. Check that it still scans.
- No movement when the phone asks for less motion.
- No blur filters or large images on anything that moves. Pop art uses faint offset copies for shadows.
- Every screen fits at 375x553 without sideways scrolling.
- The background reaches both edges at any width. Larger phones can be over 480px wide. The column of content stops at 480px, and `--side` in `src/style.css` is the space left on each side. Use it, not 20px, for anything that has to reach the edge.

`node scripts/screens.mjs <folder> <styles>` photographs every screen at all three sizes in about 20 seconds a style, and lists text that's cut or too small, small buttons and screens that are too tall. Run it before and after a change to shared parts, and compare.

## Pub board game

Approved and built on 28 December 2026, in `src/pub.css`. The mock-ups are `docs/mockups/one-more-round-1.jpg` to `-3.jpg`, and their source is `one-more-round-mockups.mjs` in the same folder.

| Part | Material |
|---|---|
| Background | A varnished wood table, lit from above |
| Main panel (`.board`, `.crowd`) | A board in green leather with gold tooling, in a wooden frame |
| Titles and small controls | Engraved brass plates and buttons, with screws |
| Main buttons | Domed enamel signs: green to go on, red to stop, blue for second choices |
| Cards and notes | Thick printed card stock |
| Players | Turned wooden pawns in the player's colour, with their icon |
| Big moments | A painted pub sign on chains, dropping in |
| Lettering | Bevan for headings, Bitter for text. Both have open licences |

- **Textures** are three small images that tile, in `src/art/textures` (about 80 KB in all). `node scripts/textures.mjs` makes them again if a material changes. Never use live noise filters for these: they're slow on phones.
- **Colour and state**: the table is always wood, so say whose move it is in words. The pieces of whoever is still to pick are lit.
- **Hogwash** has its own carved and varnished pigs here, in `src/art/wood-pigs.js`. They sit on the leather mat, scores are on brass, and each roll drops in a painted sign (red when points are lost). The first pig of a roll gets no sign.

## Deck of cards

Approved, built and published on 28 December 2026. Its look is in [styles/cards.md](styles/cards.md).

| Part | Where |
|---|---|
| All the rules | `src/cards.css` |
| Card backs, linen, curl and suits | `src/art/court.js`. `hangCards()` hands them to the stylesheet as `--back-red`, `--linen`, `--curl` and `--pip-heart` |
| Pigs | `src/art/court-pigs.js` |
| Players' cards, coins, jar, cup | `src/art/court-pieces.js` |
| The ten card pictures, and the pictures on pop-ups | `src/art/court-cards.js` |
| The winner's king, both ways up | `kingCard()` in `src/ui/parts.js`. `winnerScreen()` uses it in this style only |

- **Corner marks**: a game sets `suit` in its `index.js`. The letter is the first of its name. `showTheme()` passes both to the stylesheet as `--suit` and `--letter`, so a new game needs no CSS.
- **Colour and state**: `--back` is the card back behind the screen: red for menus, green for your turn, blue for someone else's, black for lost, gold for the winner.
- **Text over the pattern** goes on a card or on the dark plate, `--plate`.
- **Curled corners** (`.invite`, `.coach`) are the only parts with a `drop-shadow` filter. The card is a `::before` layer, so the corner can be cut from it.

## Coming next

Decided on 28 December 2026: build all of these. None is in `src/` yet. Each has a page to build from. [styles/README.md](styles/README.md) has the order and the work they share.

| Style | Look | Page |
|---|---|---|
| **Wallpaper** | Our own painted wallpapers, one for each game, gilt frames and painted ovals | [wallpaper.md](styles/wallpaper.md) |
| **Version 2** of Pop art and Pub board game | A comic in motion, and a fine old games table | [version-2.md](styles/version-2.md) |
| **Neon** (HD) | Neon tubes lighting raw metal, hard shadows, wet glass and a wet floor | [neon.md](styles/neon.md) |

**HD styles** (decided): a few styles may be too heavy for older phones. They carry an "HD" tag where you pick a style, and the rule against heavy effects doesn't apply to them. The rules on reading, size and colour still do. A style changes every phone in the pub, so an HD style needs a lighter version for any older phone that joins.
