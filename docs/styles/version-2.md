# Version 2 of the three live styles

Status: **look approved 28 December 2026.** Plain and Pub board game are live. Pop art is built and waiting for approval. Do the shared work in [README.md](README.md) alongside.

The pictures show shared parts only, at 390x844. Anything marked **Proposed** hasn't been seen, so show Aidan before release. Pop art's values are in `docs/mockups/styles-v2.css`, its drawings in `styles-v2-art.js`, and [README.md](README.md) says how to run them. Plain and Pub board game are in `src/`, so only their pictures are kept here. Each replaces its live style and keeps the same id, so nobody's saved choice is lost.

## Pop art

![Pop art, version 2](../mockups/styles-v2-pop.jpg)

A comic page in motion, where version 1 was flat posters.

Status: **built, not live.** Everything marked Proposed below is in the real game now, for Aidan to approve from pictures. How it's made is in [THEMES.md](../THEMES.md#pop-art).

| Part | Now | Version 2 |
|---|---|---|
| Background | Flat colour with dots | Rays, dots that grow towards the bottom, and speed lines |
| Behind the buttons | Nothing | A slanted slab in a second colour |
| Titles | Cut-out letters | Solid 3D letters, tilted, in white and red |
| Panels | Cut paper | Comic panels: black line, white gap, dotted shadow |
| Game pictures | Sit in the card | Burst out of their panel, each on its own scene |
| Your number | Filled | In a burst |
| Coach | A card | A speech balloon |
| Winner | A poster | The pig bursts out, with a shout |

| State | Background, rays, dots | Slab behind the buttons | |
|---|---|---|---|
| Menus | `#ffe500`, `#ffb400`, `#ff6a00` | Red `#f0242e` | Approved |
| Your turn | `#33bdf7`, `#7fdcff`, `#0a5fc4` | Yellow `#ffe500` | Approved. Blue, as now |
| Winner | `#ff4fa3`, `#ff8cc6`, `#8a1180` | Blue `#33bdf7` | Approved |
| Someone else's turn | `#ff94cb`, `#ffc2e1`, `#ff5fae` | White | Proposed. Today's pink, kept paler than the winner's |
| Lost | `#ff4a4d`, `#ff7a6d`, `#c4121f` | Yellow `#ffe500` | Proposed. Today's red |

- Lettering (Bangers, Nunito) stays. Ink is `#111`.
- **Drawings to move**: `popScene`, `popArt`, `popPanel`, `popBurst`, `burst`, `shadowDots`, `popFade`, `popPiece`, `blockLetters`.
- **Pop-ups** (Proposed): the same scene with the words in block letters over a burst, using today's six tones and times.
- **Hogwash** (Proposed): pigs in the style of `popArt('pig')`, in six poses and two colours, with a white edge so they stand out on any scene. The board behind them is a plain panel, not rays.
- **One More Round** (Proposed): card pictures burst out of their panels, on blue for good news and red for warnings.
- **Spoof** (Proposed): cups as in the game list, in each player's colour. Coins fly out with short motion lines when the cups lift.
- **Movement** (Proposed): rays turn slowly on the lobby and winner only, titles slam in once, the burst pops when you choose a number. None when less motion is asked for.
- **Replaced** the cut paper in `src/ui/paper.js` (its pictures are still in `docs/mockups/paper-*.jpg`), Pop art's drawings and the `DEPTH` setting. All Pop art's drawings change: pigs, cards, coins, cups and posters. This is the largest rebuild of the three.
- **Trade-off**: it's louder. A long list or the rules need a calmer page: plain dots, no speed lines.
- **Changed while building**:
  - The backdrop is still drawn on the phone, not saved as an image. Five images came to about 790KB to download. The drawing was rewritten, so each is about 50 to 80KB of text made on the phone, against 300KB in the mock-up.
  - The speech balloon becomes a rounded box when there's a lot to say.
  - Loose words sit in white caption boxes or on black strips, because the page is too busy to read over.
  - "One more" and "Roll again" are blue, so the two choices look different.
  - In the lobby and in Hogwash's scores, five players fit on one row.

## Pub board game

![Pub board game, version 2](../mockups/styles-v2-pub.jpg)

A fine old games table, where version 1 was a pub table with enamel signs.

Status: **live.** Aidan approved the rest from pictures of the real game on 28 December 2026, so everything marked Proposed below is approved too. How it's made is in [THEMES.md](../THEMES.md#pub-board-game).

| Part | Version 1 | Version 2 |
|---|---|---|
| Table | Varnished planks | Burr walnut, mirrored down the middle, with inlaid banding round the edge |
| Leather | Green everywhere | Grained and padded, tooled in gold. Its colour follows the screen: oxblood for menus, green for your turn, navy for the winner |
| Brass | Smooth plates | Brushed and engraved |
| Game pictures | On printed card | Struck brass medals |
| Notes and QR | Printed card | Ivory card held by brass corners |
| Buttons | Domed enamel | Enamel over engraved waves, in a brass rim |
| Players | Painted pawns | Turned pawns with brass collars |
| Lettering | Bevan, Bitter | Cinzel, Alegreya Sans (both open licence) |

| State | Leather, dark to light | Main button | |
|---|---|---|---|
| Menus | Oxblood `#1a0405`, `#4a1013`, `#7a2224`, `#a8413c`. The lobby's is green | `#7d1a20` | Approved |
| Your turn | Green `#03130e`, `#0d3529`, `#1d5a47`, `#3c806a` | `#0f5c45` | Approved |
| Winner | Navy `#040b16`, `#10243d`, `#21436a`, `#44699a` | `#7d1a20` | Approved |
| Someone else's turn | Tan `#140a04`, `#3a2110`, `#85552c`, `#9a6a3c` | `#1c3452` | Proposed |
| Lost | Black `#060505`, `#191513`, `#2f2825`, `#544843` | `#7d1a20` | Proposed |

- **Changed while building**: the tan is lighter than first planned (`#85552c`, not `#6b4222`), because it was too close to the walnut.
- Gold for words is `#f0d08a`, cream `#f7ead0`, ink `#2a1508`, oxblood ink `#7a1f1c`.
- **Pop-up** (Proposed): the sign on chains becomes a struck medal on a ribbon, or an engraved plate for lost points.
- **Hogwash** (Proposed): cast pigs on the leather, one polished brass and one dark bronze, so the two still differ.
- **One More Round** (Proposed): ivory cards with engraved pictures, on the leather. Mats are leather discs.
- **Spoof** (Proposed): turned cups in the player's colour with a brass rim, and brass coins. Coins must stand out from the leather.
- **Movement**: as in version 1. The medal or plate drops in, and pieces lie down.
- One grey leather, tinted by the stylesheet, does all five colours.
- **Trade-off**: darker and more formal. Cinzel has no true lower case, only small capitals, so it's kept to titles.
- The inlaid border takes about 12px from each side. It's dropped under 380 wide or 701 tall.

## Plain

![Plain, version 2](../mockups/styles-v2-plain.jpg)

The same simple style, tidied. Live since 28 December 2026, with every part approved.

- **Stays**: Lilita One and Nunito, flat colour, no pop-ups, no texture, no movement.
- **New**: one large circle in a lighter tone behind each screen. White cards with a thin edge in a darker tone of the background. The dark green board becomes white, so there's one kind of panel. Simple two-tone drawings on pale tiles. Your number is solid black. Spacing is even throughout.
- **Colours** (background, circle, card edge): menus `#ffd13b`, `#ffdb62`, `#e3ae12`. Your turn `#35c284`, `#58d09a`, `#1d9c64`. Winner `#ff9ebd`, `#ffb3cb`, `#e2779b`. Someone else's turn `#cdb8ff`, `#dccdff`, `#a08ad6`. Lost `#ff7a5c`, `#ff957c`, `#d9543a`.
- Ink `#2a1230`, pale tile `#f3eef5`. Game tiles: Hogwash `#ffe3ec`, One More Round `#d5effb`, Spoof `#fff0c4`.
- **Games**: pigs, cups, coins and the ten cards redrawn in the same two tones with no outline. The peach pig is `#ffc19a` with `#f28a4e`.
- It adds no images and no fonts, so it stays the lightest style. That makes it the safest choice for old phones.
- **Where it is**: `src/plain.css`, all under `[data-look=plain]` so it can't change another style, and `src/art/flat.js` for the drawings.
- **Added while building**: cards are pale green for good news and pale red for warnings, and the words say which too. The back is solid ink. The style list and rules are on white, with no circle. "Go home" is a white button, not red, so there are two kinds of button. Whatever you've picked is solid black everywhere, not only in Spoof.
