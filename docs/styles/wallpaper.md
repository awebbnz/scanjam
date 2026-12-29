# Wallpaper

Status: **live since 28 December 2026.** Aidan approved the look, then publishing it after seeing pictures of the real game. How the code fits is in [THEMES.md](../THEMES.md#wallpaper).

![Wallpaper](../mockups/styles-next-b-wallpaper.jpg)
![The four wallpapers](../mockups/styles-next-b-wallpapers.jpg)

A room papered in a hand-painted pattern, hung with gilt frames. Each game has its own wallpaper. Pictures are small paintings with visible brush strokes.

| | |
|---|---|
| Id, name, note | `wall`, "Wallpaper", "Painted leaves and gilt frames" |
| Stylesheet | `src/wall.css` |
| Headings | Goudy Bookletter 1911 (`@fontsource/goudy-bookletter-1911`) |
| Text | EB Garamond 600, and 600 italic for small notes (`@fontsource/eb-garamond`) |
| Drawings | `src/art/gilt.js`, with images from `scripts/paint-wall.js` |

**Don't use `paper` as the id.** The mock-up does, but "paper" meant Pop art's cut paper until version 2, and older notes still say so.

All patterns are our own. Aidan sent photos of traditional wallpapers for direction only. They aren't in the repository, and nothing should be traced from them.

## Wallpapers

| Name | Where | Pattern | Deep colour (buttons, code) |
|---|---|---|---|
| `willow` | Everything outside a game | Willow leaves and pink flowers on cream | `#3f6250` |
| `oak` | Hogwash | Plum oak leaves, acorns and pigs on pale pink | `#6d3445` |
| `hops` | One More Round | Hops and vines on dark green | `#8a5a17` |
| `honesty` | Spoof | Silver seed heads, magpies and coins on navy | `#1f4660` |
| `clover` | Hot to Trot | Clover, rosettes and pigs in racing cloths on straw | `#8c3a24` |
| `wisteria` | Higher / Lower | Wisteria, and arrows with a pig on, on pale duck-egg blue | `#46508a` |
| `foxglove` | Liar's Dice | Foxgloves, pigs and dice on dark plum | `#5b3a6b` |

A new game needs one new wallpaper: a plant, one animal or object from the game, a ground colour, and a deep colour that takes white text.

### Save them as images

The mock-up paints in the browser, which took 240 to 690ms a wallpaper on a computer. Phones would be slower, so paint them once:

1. Write `scripts/wallpapers.mjs`, like `scripts/textures.mjs`: open a page, run the painting code, save `src/art/wallpapers/<name>.webp`. The painting code moves to `scripts/`, so it's never sent to a phone.
2. Each tile is 390x560, saved at twice that. They came to 83 to 153KB each, 433KB for all four.
3. Load `willow` when the style is picked, and a game's own when that game is chosen. Keep the ground colour behind it so words can be read before it arrives.
4. Save the oval paintings the same way (about 21KB each at winner size), plus the canvas grain and brush marks. The mock-up makes those two with live noise filters, which are slow on phones.

## Colours

| Use | Value |
|---|---|
| Ink | `#2d231a` |
| Canvas (panels) | `#fbf4e2` to `#f2e6cc` to `#dcc9a3` |
| Gilt frame | `linear-gradient(135deg, #7c5a24, #f4dea0 18%, #b98b3c 34%, #fdf0bd 50%, #94692a 66%, #ecd08a 84%, #6d4c1c)` |
| Active player | `#96151c`, with a red glow round the oval |

### Showing whose turn it is

The wallpaper belongs to the game, so it can't change with the state. **Proposed**: a painted mount, 6px wide, between the gilt frame and the canvas of the main panel. Green `#3f6250` for your turn, slate blue `#51687a` for someone else's, brick `#8e3a2c` for lost, gold for the winner. The words say it too, as they do in Pub board game.

## Parts

| Part | How it looks |
|---|---|
| Panels | Canvas in a 9px gilt frame, with a shadow on the wall |
| Small labels, round buttons, length | Cream card with a thin gilt edge |
| Main button | Painted in the deep colour, brush marks showing, with a fine gold line |
| Second button | The same in cream |
| Players | An oval miniature in a gilt frame, in their colour, with their icon |
| Number buttons | Cream tiles with a line in the deep colour. Yours is painted in the deep colour with a gilt edge. Taken ones fade |
| Game cards | A strip of that game's wallpaper on the left, with its painting in a round frame |
| Winner | The game's painting in a large oval frame. The name is on its own framed panel, then the scores |

## Chosen while building

- **Cup icons are dark, not cream.** Cream can't be seen on the white, grey and other pale cups.
- **No pop-up for a small score or a single pig**, only for a good score or a loss. The other styles with pop-ups do more.
- **All figures come from EB Garamond**, not only scores and codes, so headings such as "8 coins!" match.
- **Short phones**: frames get thinner, and the round "How will it end?" buttons become plain rectangles.
- **Card pictures** are the flat ones repainted with brush strokes, in quieter colours.
- **Size**: 623KB for 18 images. That's under the 700KB aim, and each loads only when it's needed.
- **The state mount, pop-up, pigs, cards and cups** follow the proposals below.

## Proposed before building

- **Pop-up**: a framed painting drops in on a picture wire. Lost points hang crooked. No small tone.
- **Hogwash**: pigs painted by `paintPig` in six poses and two colours, twelve images at 300px wide, on a cream painted ground. The mock-up has only one standing pose. Each pose needs its own shape, and the spot must be plain to see.
- **One More Round**: the ten card pictures as small paintings on cream card, about 5KB each. Warnings have a brick line, good news a green one. The deck's back is the hops wallpaper.
- **Spoof**: cups painted in the player's colour with the icon in cream. Colours are set by the player, so tint one painted cup rather than saving one per colour.
- **Coins, jar, winner's cup**: painted once each.
- **Total size**: aim for under 700KB for the whole style, loaded only when it's picked.

## Watch for

- Old-style figures. Both fonts have figures that dip below the line, and "1" can look like a capital I ("I" and "II" for 1 and 11). In the approved picture, that hurts the number grid. Goudy has no other figures. EB Garamond does, so set scores, codes and number buttons in EB Garamond with `font-variant-numeric: lining-nums`. (Pub codes already leave out lookalikes such as 1 and I.)
- Goudy Bookletter has one weight and is thin. Keep it at 22px or more.
- Dark papers (`hops`, `honesty`) need words on a panel, never on the wall.
- The active oval's glow is a filter. Use `box-shadow` on a round element instead.
