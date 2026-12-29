# Deck of cards

Status: **live since 28 December 2026.** Aidan approved the look, then every part from pictures of the real game. How the code fits is in [THEMES.md](../THEMES.md#deck-of-cards).

![Deck of cards](../mockups/styles-next-a-cards.jpg)

Everything is a playing card on a table covered in engraved card backs. Classic colours, corner letters and suits, a faint linen weave, and a few corners curling up.

| | |
|---|---|
| Id, name, note | `cards`, "Deck of cards", "Red backs and court cards" |
| Stylesheet | `src/cards.css` |
| Headings | Abril Fatface 400 (`@fontsource/abril-fatface`) |
| Text | Source Serif 4, 600 (`@fontsource-variable/source-serif-4`) |
| Drawings | `src/art/court.js` and the `court-*.js` files beside it |

Both fonts have open licences. All the artwork is small SVG, so there are no images to make.

## Colours

| Use | Value |
|---|---|
| Ink | `#17120f` |
| Suit red, and main buttons | `#bd1a30` |
| Card face | `#fffef9` to `#f8f1e1` to `#e9dcc0`, under the linen |
| Card edge | `#cfc3a8`, then `#a8987a` |
| Court-card inks | red `#c4162c`, gold `#f2b829`, blue `#1f4f96`, black `#17120f` |

| State | Card back behind the screen | Ground, line | |
|---|---|---|---|
| Menus | Red | `#b3142b`, `#f7e9d2` | Approved |
| Your turn | Green | `#0f5a45`, `#f1ead2` | Approved |
| Winner | Gold | `#b5811c`, `#fff3d0` | Approved |
| Someone else's turn | Blue | `#1d3f78`, `#eef0e6` | Approved |
| Lost | Black | `#26211f`, `#e9dcc0` | Approved |

## Parts

| Part | How it looks |
|---|---|
| Background | The card back, tiled at 84px. Lighter at the top, darker at the edges |
| Panels | A card: linen, 13px corners, a double ink line 7px in, and a thick edge below |
| Corner marks | A letter over a suit, top left, and upside down at bottom right. Hidden from screen readers |
| Curled corner | Bottom right, on at most two panels a screen. It replaces that corner's mark. Never on the QR card's code, or on something you press |
| Main button | A strip of red card back with the label on a plain red plate in the middle |
| Second button | A plain card with one ink line |
| Round buttons | Small cards with a red symbol |
| Players | A small card in their colour with their icon. The active one is pulled up out of the row, with its name in red |
| Number buttons | Small cards, alternating red and black. Taken numbers are face down. Yours is black and gold, lifted and tilted. Someone's guess is in their colour, with their icon |
| Clock | A red striped bar on card |
| Winner | A king, drawn both ways up: the game's picture and "Mia wins!", mirrored across a chequered band. Then the scores on a card. The upside-down half is hidden from screen readers |

**Suits by game**: hearts for Hogwash, clubs for One More Round, diamonds for Spoof, spades for Hot to Trot. Liar's Dice shares clubs with One More Round, and its L tells them apart. Higher / Lower shares diamonds with Spoof, and its H tells them apart. Spades are also for the pub itself. The letter is the game's first letter. Hogwash, Hot to Trot and Higher / Lower share an H, so the suit tells them apart.

A face-down number shows no figure. Keep "taken" in its label for screen readers.

## Chosen while building

Where the build settles a gap between the picture and this page. Aidan was shown these and approved.

- The pub's sign carries A and a **heart**, as in the picture. The line above says spades for the pub.
- Panels in a game carry the game's own letter and suit (S and a diamond for Spoof). The picture showed 5 and a spade.
- Cards in the game list have no curled corner, because you press them.
- Upside-down and leaning pigs have dropped their crown, which helps show the pose. The black spot is in front of the coat.
- On short phones the double line becomes a single one, then the smallest lose some corner marks.

## The rest of the parts

- **Pop-up**: one large card flips over in the middle of the screen. Good news is a red court card, spot on is an ace, and lost points are the joker in black. For the small tone, two number cards fan out. The card turns in 250ms. With less motion, it appears face up.
- **Hogwash**: the pigs lie on a plain card. They're woodcuts like the one in `courtArt('pig')`: ink outline, red and gold coat, hatched shadow. The peach pig wears blue and gold. The coat must not hide which way up a pig is, so test all six poses at 100px. The black spot on `sideSpot` has to sit clear of the coat, because it decides the score.
- **Hogwash bets and pot**: `.choices` are small cards that lift when chosen. The pot is a stack of cards with the figure on top.
- **One More Round**: this style suits it best. `.pubcard` is a real playing card, red for good news and black for warnings, with the ten pictures redrawn as woodcuts. The deck uses the red back. Home and Barred mats become two larger cards. `.spaces` is a row of face-down cards that turn over as rounds pass.
- **Coins, jar and cup**: gold with a suit on each coin and ink outlines. Cups are in the player's colour with their icon where the diamond is in the picture.
- **Forms**: text boxes are plain cards with an ink line. Colour swatches are the small player cards.

## Watch for

- The pattern is busy. Words never sit straight on it: use a card, or the dark plate used for the length.
- The mock-up puts a `drop-shadow` filter on every panel. Use `box-shadow` instead, except on a panel with a curl, where the cut corner needs the filter. Never put it on something that moves.
- Three gradients and patterns per card add up in long lists. If scrolling the rules is slow, drop the linen there first.
- Abril Fatface is wide. "One More Round" and long pub names need a smaller size below 390px.
- The active player's name in red is only a hint. The words "Your turn" still have to say it.
