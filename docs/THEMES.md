# Styles

A style is a look for the whole pub. The host picks one in the lobby and every phone follows. The list is `THEMES` in `src/themes.js`. In the code, the chosen one is `<html data-look="id">`.

## How they layer

1. `src/style.css` is the layout. Every style starts from it. **Plain** adds `src/plain.css`, and its drawings are in `src/art/flat.js`. A style with no drawing of its own gets Plain's pig and cup.
2. Each other style has one stylesheet, with every rule under `[data-look=id]`. **Pop art** is `src/pop.css`, **Pub board game** is `src/pub.css`, **Deck of cards** is `src/cards.css`, **Wallpaper** is `src/wall.css` and **Neon** is `src/neon.css`.
3. Artwork that CSS can't restyle is drawn per style in `src/art/`. `pigSVG()` picks the right pigs.
4. `src/kit` parts keep the same HTML in every style, so games don't check which style is on.

## Adding one

1. Add it to `THEMES` with an id, a name and a short note.
2. Write its stylesheet and import it in `src/main.js`, after `style.css`. Restyle these shared parts: `.screen` and its colours (yellow, green, lilac, tomato, pink, white), `.btn`, `.card`, `.game`, `.bar`, `.scores`, `.coach`, `.clock`, `.ranks`, `.people`, `.dot`, `.swatches`, `.sign`, `.style`, `.splash`, `dialog`, `.whosin`, `.pubcard`. `.crowd` (the lobby's players) and `.plaque` (the winner's name) are there to draw a panel around, if the style wants one.
3. Give it a `.peek.id` background for the style picker. The picker's sample picture is `sampleOf()` in `src/art/covers.js`.
4. If it needs its own pigs, add them in `src/art/`. `look()` in `src/ui/look.js` is the style now showing. `STYLED` in `src/art/pigs.js` lists the styles with their own pigs, and `splash()` lists those with a pop-up. A style's own player pieces go in `PIECES` in `src/ui/badges.js`, its coins, jar, cup and card pictures in `OWN` in `src/art/pieces.js` and `src/art/pub-cards.js`, and its game covers in `src/art/covers.js`. Anything left out falls back to the pub's drawings, or the game's own cover.
5. Add its id to `themes` in each game that supports it, best first.
6. Fonts must be open licence and served from the site itself.

## Rules for every style

- Colours keep their meaning: menus, your turn, someone else's turn, lost, winner. A style may change the shades, and must still say each state in words.
- Text is at least 15px and readable against its background. Buttons are at least 44px.
- The QR code stays dark on white with a clear margin. Check that it still scans.
- No movement when the phone asks for less motion.
- No blur filters or large images on anything that moves. Pop art's shadows are solid, and its turning rays are a small square blown up.
- Every screen fits at 375x553 without sideways scrolling.
- The background reaches both edges at any width. Larger phones can be over 480px wide. The column of content stops at 480px, and `--side` in `src/style.css` is the space left on each side. Use it, not 20px, for anything that has to reach the edge.

`node scripts/screens.mjs <folder> <styles>` photographs every screen at three sizes in about 20 seconds a style, and lists text that's cut or too small, small buttons and screens that are too tall. Run it before and after a change to shared parts, and compare. For the wide phone, add `'' 486x886`. To run two at once, give each its own `PORT`.

## Pop art

Version 2, approved, built and published on 28 December 2026. The approved picture of its look is [styles-v2-pop.jpg](mockups/styles-v2-pop.jpg).

| Part | Where |
|---|---|
| All the rules | `src/pop.css` |
| Rays, dots, ink lines, slabs, bursts, block letters | `src/art/comic.js`. `hangComic()` hands them to the stylesheet the first time the style shows |
| Bold outline, white edge and solid shadow on a picture | `inked()` in `src/art/comic.js`. It takes a list of `[shape, detail, shade]`, from back to front |
| Pigs | `src/art/comic-pigs.js` |
| The name, its pig, the jam and the page of QR squares | `src/art/comic-logo.js`, as separate layers |
| How those layers move | `src/ui/sway.js` |
| Badges, coins, jar, cup, trophy, game covers | `src/art/comic-pieces.js` |
| The ten card pictures | `src/art/comic-cards.js` |
| Pop-ups | `splashPage()` in `src/ui/splash.js` |

- **Nothing to download**: the artwork is drawn on the phone from code. Saved as images, the five backgrounds came to about 790KB, and drawn they cost nothing to fetch.
- **Colour and state**: each state sets `--dots`, `--rays` and `--slab` (the slanted block behind the buttons). Menus are yellow on red, your turn is blue on yellow, someone else's is pink on white, lost is red on yellow, and the winner is pink on blue.
- **The page is busy, so words never sit on it bare.** They go in a panel, a white caption box, or on a black strip when they're near the buttons.
- **Panels** (`.card`, `.game`, `.board`, `.crowd`, `.guide`) are drawn by `::after`, and their dotted shadow by `::before`. Set `--paper` to change what's inside.
- **Long reads** (rules, the list of styles) get a calm yellow page: even dots, no rays or ink lines.
- **Home**: the name is one picture with its pig, and the squares behind only look like a QR code. They can't be scanned, on purpose. Jam is purple, because red looked like a wound.
- **Tap the pig** and jam runs down over it into a big puddle, which takes about seven seconds. Aidan asked for this on 29 December 2026, in place of a pig that already had jam on its face. Every tap, the first included, also runs the jam further down the name, which is full after six. Nothing on the screen says so: it's a surprise. The pig is clean again next time the home screen opens. With less motion the jam fades in instead.
- **Home moves for a 3D effect**: as the phone tilts, the layers slide past each other and the picture turns up to 15 degrees. Aidan chose this from three, at the strongest setting, on 29 December 2026. Android phones follow the tilt. iPhones would need a tap and a pop-up first, so they drift slowly instead.
- **Movement**: the rays turn on the home screen, in the lobby and for the winner only. Titles slam in, and a chosen number bursts. All of it stops when the phone asks for less motion.
- **Titles** shrink to fit their longest word, using `--long` from `heading()`.
- **A new game** needs a scene and a cover: add its colours to the `panel-` list in `hangComic()`, its picture to `COVERS` in `comic-pieces.js` and `covers.js`, and the word the winner's picture shouts to `SHOUTS`.

## Pub board game

Version 2, approved, built and published on 28 December 2026. The approved picture is [styles-v2-pub.jpg](mockups/styles-v2-pub.jpg).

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
| Liar's Dice's dice | Ivory, with drilled spots and a pig on the 1 | `src/art/dice.js` |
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

## Wallpaper

Approved, built and published on 28 December 2026. Its look, and what was chosen while building, is in [styles/wallpaper.md](styles/wallpaper.md).

| Part | Where |
|---|---|
| All the rules | `src/wall.css` |
| Wallpapers, paintings, pigs, card pictures, canvas grain and brush marks | `src/art/wallpapers/*.webp`, 18 images, 623KB in all |
| The code that paints them | `scripts/paint-wall.js`. `node scripts/wallpapers.mjs` makes them all again, and `node scripts/wallpapers.mjs willow` makes one. None of it is sent to a phone |
| Putting the paintings together: ovals, round frames, cups, coins, jar, cards | `src/art/gilt.js` |
| Pop-ups | `hungPicture()` in `src/ui/splash.js` |

- **The wallpaper belongs to the game**, and is chosen by `data-game`. Each game sets `--wallpaper`, `--ground` (its colour while the picture loads) and `--deep` (buttons and codes).
- **Colour and state**: a painted mount inside the main panel's frame, `--mount`. Green for your turn, slate for someone else's, brick for lost, gold for the winner.
- **Words never sit on the wallpaper.** They go in a gilt frame or on a cream label.
- **Players' colours** are a flat fill under one painted shading picture, so no image is needed per colour.
- **Pictures share sheets**: pigs, card pictures and pieces are each one image, cropped with a nested `<svg>`. Each crop needs `overflow: hidden`, or its neighbours show.
- **Figures** come from EB Garamond through `unicode-range`, because Goudy's 1 looks like an I.
- **Loading**: a game's own painting and wallpaper are fetched when it's chosen, so they're ready before the first pop-up.
- **A new game** needs a wallpaper and a painting: add them in `scripts/paint-wall.js`, then its three colours at the top of `src/wall.css`.

## Neon

Built and published on 28 December 2026. Its look, and what was chosen while building, is in [styles/neon.md](styles/neon.md).

| Part | Where |
|---|---|
| All the rules | `src/neon.css` |
| What stands behind the page, and which version a phone gets | `src/ui/backdrop.js` |
| The full scene, drawn on the graphics chip | `src/art/neon/scene.js`, 5KB, fetched only when Neon shows |
| The still version | `src/art/neon/*.webp`, 3 pictures, 109KB in all, made by `node scripts/neon-stills.mjs` |
| Tubes: pigs, cups, coins, jar, cards, signs | `src/art/tubes.js` |
| Pop-ups | `litSign()` in `src/ui/splash.js` |

- **Two versions, one layout.** `<html data-scene="full">` says the full scene is showing. A phone can change to the still one at any moment, so never let a size or position depend on it.
- **Anything that glows lights the wall** through the `LIGHTS` list in `backdrop.js`, and anything made of glass is in `PANELS`. A new part needs an entry there as well as its CSS.
- **Colour and state**: `--glow`, `--second` and `--top` on `.screen`.
- **Glow goes on headings and lit words only**, never on small text.
- **A new game** needs a cover in `src/art/tubes.js`, and its colour as `--own` on its `.game` card in `src/neon.css`.
- **Pictures**: `scripts/screens.mjs` takes `neon` and `neon-still`. A computer without a graphics chip draws the full scene slowly, so short pop-ups may close before their picture is taken. Use `neon-still` for those.

**HD styles** (decided): a few styles may be too heavy for older phones. They carry an "HD" tag where you pick a style, and the rule against heavy effects doesn't apply to them. The rules on reading, size and colour still do. A style changes every phone in the pub, so an HD style needs a lighter version for any older phone that joins.
