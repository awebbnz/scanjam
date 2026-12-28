# Styles

A style is a look for the whole pub. The host picks one in the lobby and every phone follows. The list is `THEMES` in `src/themes.js`. In the code, the chosen one is `<html data-look="id">`.

## How they layer

1. `src/style.css` is the layout, and the whole of **Plain**. Every style starts from it.
2. Each other style has one stylesheet, with every rule under `[data-look=id]`. **Pop art** is `src/pop.css`.
3. Artwork that CSS can't restyle is drawn per style in `src/art/`. `pigSVG()` picks the right pigs.
4. `src/kit` parts keep the same HTML in every style, so games don't check which style is on.

## Adding one

1. Add it to `THEMES` with an id, a name and a short note.
2. Write its stylesheet and import it in `src/main.js`, after `style.css`. Restyle these shared parts: `.screen` and its colours (yellow, green, lilac, tomato, pink, white), `.btn`, `.card`, `.game`, `.bar`, `.scores`, `.coach`, `.clock`, `.ranks`, `.people`, `.dot`, `.swatches`, `.sign`, `.style`, `.splash`, `dialog`.
3. Give it a `.peek.id` background for the style picker. The picker's sample pig is drawn in `themeDialog` in `src/main.js`.
4. If it needs its own pigs, add them in `src/art/`. `isPaper()` in `src/ui/paper.js` currently means "is it Pop art", and `pigSVG`, `heading` and the pop-up posters use it. Turn that into a lookup by style when the third style arrives.
5. Add its id to `themes` in each game that supports it, best first.
6. Fonts must be open licence and served from the site itself.

## Rules for every style

- Colours keep their meaning: menus, your turn, someone else's turn, lost, winner. A style may change the shades, and must still say each state in words.
- Text is at least 15px and readable against its background. Buttons are at least 44px.
- The QR code stays dark on white with a clear margin. Check that it still scans.
- No movement when the phone asks for less motion.
- No blur filters or large images on anything that moves. Pop art uses faint offset copies for shadows.
- Every screen fits at 375x553 without sideways scrolling.

## Next: Pub board game

Requested on 27 December 2026. Mocked up on 28 December, awaiting approval, not built. See `docs/mockups/one-more-round-1.jpg` to `-3.jpg`. The source, with every colour, piece and card, is `one-more-round-mockups.mjs` in the same folder.

| Part | Material |
|---|---|
| Background | A varnished wood table, lit from above |
| Main panel | A board in green leather with gold tooling, in a wooden frame |
| Titles and small controls | Engraved brass plates and buttons, with screws |
| Main buttons | Domed enamel signs: green to go on, red to stop, blue for second choices |
| Cards and notes | Thick printed card stock |
| Players | Turned wooden pawns in the player's colour, with their icon |
| Big moments | A painted pub sign on chains, dropping in |
| Lettering | Bevan for headings, Bitter for text. Both have open licences |

When building it:

- The mock-ups draw wood and leather with live SVG noise filters. **Don't ship those**: they're slow on phones. Render each texture once to a small image that tiles, and keep it off anything that moves.
- Colours keep their meaning, but this style can't fill the screen with one colour. Say whose move it is in words, and light the pieces of whoever is still to pick.
- Pop Pub Pigs doesn't have to support it. If it does, it needs its own pigs.
