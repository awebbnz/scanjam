# Styles

A style is a look for the whole pub. The host picks one in the lobby and every phone follows. The list is `THEMES` in `src/themes.js`. In the code, the chosen one is `<html data-look="id">`.

## How they layer

1. `src/style.css` is the layout, and the whole of **Plain**. Every style starts from it.
2. Each other style has one stylesheet, with every rule under `[data-look=id]`. **Pop art** is `src/pop.css` and **Pub board game** is `src/pub.css`.
3. Artwork that CSS can't restyle is drawn per style in `src/art/`. `pigSVG()` picks the right pigs.
4. `src/kit` parts keep the same HTML in every style, so games don't check which style is on.

## Adding one

1. Add it to `THEMES` with an id, a name and a short note.
2. Write its stylesheet and import it in `src/main.js`, after `style.css`. Restyle these shared parts: `.screen` and its colours (yellow, green, lilac, tomato, pink, white), `.btn`, `.card`, `.game`, `.bar`, `.scores`, `.coach`, `.clock`, `.ranks`, `.people`, `.dot`, `.swatches`, `.sign`, `.style`, `.splash`, `dialog`, `.whosin`, `.pubcard`. `.crowd` (the lobby's players) and `.plaque` (the winner's name) are there to draw a panel around, if the style wants one.
3. Give it a `.peek.id` background for the style picker. The picker's sample pig is drawn in `themeDialog` in `src/main.js`.
4. If it needs its own pigs, add them in `src/art/`. `look()` in `src/ui/paper.js` is the style now showing. Pop art pictures are lists of flat shapes given to `cutPaper()` in `src/ui/paper.js`, which adds the outline, white edge and shadows. `STYLED` in `src/art/pigs.js` lists the styles with their own pigs, and `splash()` lists those with a pop-up. `isPaper()` means "is it Pop art". A style's own player pieces go in `PIECES` in `src/ui/badges.js`.
5. Add its id to `themes` in each game that supports it, best first.
6. Fonts must be open licence and served from the site itself.

## Rules for every style

- Colours keep their meaning: menus, your turn, someone else's turn, lost, winner. A style may change the shades, and must still say each state in words.
- Text is at least 15px and readable against its background. Buttons are at least 44px.
- The QR code stays dark on white with a clear margin. Check that it still scans.
- No movement when the phone asks for less motion.
- No blur filters or large images on anything that moves. Pop art uses faint offset copies for shadows.
- Every screen fits at 375x553 without sideways scrolling.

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

## Styles waiting for a decision

Mocked up on 28 December 2026, shared parts only. Nothing is in `src/` until Aidan picks which to keep. The pictures are `docs/mockups/styles-next-*.jpg`. `node docs/mockups/styles-next.mjs` makes them again, and `styles-next.html` names the fonts it needs.

| Style | Look | Needs, if kept |
|---|---|---|
| **Deck of cards** | Engraved card backs, linen card faces, corner letters and suits, curled corners, court-card winners | Court-card art for each game |
| **Wallpaper** | Our own painted wallpapers, gilt frames, painted ovals. Willow outside games, oak and pigs for Hogwash, hops for One More Round, magpies and coins for Spoof | A wallpaper and a painting for each game, saved as images |
| **Neon** (HD) | Neon tubes lighting raw metal, hard shadows, wet glass and a wet floor | A simpler still picture for phones that can't draw it |

- **HD styles** (decided): a few styles may be too heavy for older phones. They carry an "HD" tag where you pick a style, and the rule against heavy effects doesn't apply to them. The rules on reading, size and colour still do.
- A style changes every phone in the pub, so an HD style needs a lighter version for any older phone that joins.
- The mock-ups are laid out for 390x844. They run too tall on smaller phones, so a style that's kept needs the usual tightening for 375x553 and 390x664.
