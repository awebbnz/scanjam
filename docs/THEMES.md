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
3. Give it a `.peek.id` background for the style picker. The picker's sample picture is `sampleOf()` in `src/art/covers.js`.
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

Version 2, built on 28 December 2026 on the branch `claude/pub-board-game-v2`. **Waiting for Aidan's approval before it goes live.** The approved picture is [styles-v2-pub.jpg](mockups/styles-v2-pub.jpg).

| Part | Material | Where |
|---|---|---|
| Table | Burr walnut, with an inlaid border | `walnut.webp`, and `--banding` from `src/art/table.js` |
| Panels (`.board`, `.crowd`, `.game`, `.ranks`) | Padded leather with gold tooling, in a brass rim | `leather.webp`, `--tooled` |
| Titles and small controls | Brushed, engraved brass | `brass.webp`, `--cut` |
| Main buttons | Enamel over engraved waves, in a brass rim | `--turned` |
| Notes and the QR code | Ivory card held by brass corners | `--corner1` to `--corner4` |
| Players | Turned pawns with brass collars | `pawn()` in `src/art/table.js` |
| Game pictures, winner | Struck brass medals. A game with no medal shows its own picture | `medal()`, `championMedal()` |
| Pigs | Cast in polished brass and dark bronze | `pigs.webp`, `castPig()` |
| Spoof's cups | Turned, in the player's colour, with a brass rim | `turnedCup()` |
| One More Round's cards | Ivory, with engraved pictures tinted by hand | `src/art/pub-cards.js` |
| Big moments | A medal on a ribbon, or an engraved plate when points are lost | `splash()` |
| Lettering | Cinzel for titles, Alegreya Sans for text. Both have open licences | `src/main.js` |

- **Textures** are in `src/art/textures`. `node scripts/textures.mjs` makes them all again, and `node scripts/textures.mjs leather` makes one. The painting code is `scripts/paint-pub.js`. Never use live noise filters for these: they're slow on phones.
- **Colour and state**: the leather and the main button change, the walnut doesn't. Each state sets `--hide` and `--enamel`: oxblood for menus, green for your turn, tan for someone else's, black for lost, navy for the winner. The leather is one grey picture tinted by `--hide`.
- **The lobby's players** sit on green leather, though the lobby is a menu.
- **The inlaid border** is dropped on phones under 380 wide or 701 tall, where it takes too much room.
- **Small ornaments** are drawings handed to the stylesheet by `hangTable()`. They're set on the page itself, so they beat a stylesheet's value of the same name. Give a new one a name no other style uses.
- **A new game** needs a medal: add a kind to `medal` in `scripts/paint-pub.js` and its name to `scripts/textures.mjs`.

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

Decided on 28 December 2026: build all of these. None is in `src/` yet. (Version 2 of Pub board game is built, and waiting for approval.) Each has a page to build from. [styles/README.md](styles/README.md) has the order and the work they share.

| Style | Look | Page |
|---|---|---|
| **Wallpaper** | Our own painted wallpapers, one for each game, gilt frames and painted ovals | [wallpaper.md](styles/wallpaper.md) |
| **Version 2** of Pop art | A comic in motion | [version-2.md](styles/version-2.md) |
| **Neon** (HD) | Neon tubes lighting raw metal, hard shadows, wet glass and a wet floor | [neon.md](styles/neon.md) |

**HD styles** (decided): a few styles may be too heavy for older phones. They carry an "HD" tag where you pick a style, and the rule against heavy effects doesn't apply to them. The rules on reading, size and colour still do. A style changes every phone in the pub, so an HD style needs a lighter version for any older phone that joins.
