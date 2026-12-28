# Neon (HD)

Status: **look approved and built on 28 December 2026, on the branch `claude/neon`. Not live.** Aidan hasn't said to publish it, and it hasn't run on a real phone. Parts marked Proposed are built as described, but Aidan hasn't approved them.

![Neon](../mockups/styles-next-c-neon.jpg)
![The style picker, with the HD tag](../mockups/styles-next-c-neon-picker.jpg)

Neon signs on a raw steel wall at night, in the rain. Aidan's brief: gritty dark metal, neon, dirty glass, "raw metal shadows, and wet surfaces". Only the look. No screens, code, grids or other technology in the artwork.

It may be too heavy for older phones, and that's accepted. It carries an "HD" tag where you pick a style.

| | |
|---|---|
| Id, name, note | `neon`, "Neon", "Wet steel. For newer phones" |
| Extra field in `THEMES` | `hd: true`, which draws the tag |
| Stylesheet | `src/neon.css` |
| Headings | Tilt Neon 400 (`@fontsource/tilt-neon`) |
| Text | Barlow Condensed 600, 700 for the tag (`@fontsource/barlow-condensed`) |
| Drawings to move from the mock-up | `tube`, `neonArt`, `tubeFrame`, and the scene in `styles-next-neon.js` |

## Chosen while building

| Choice | Why |
|---|---|
| Rain and ripples are light CSS layers over a still picture. The scene isn't redrawn 20 times a second | Far less work for the phone. Only the lobby and the winner's screen move, as proposed |
| Pop-up pages (`dialog`) use the same scene, with the page behind hidden | One wall everywhere, and no second background to keep in step |
| The scene is timed over three draws. The faster of the last two counts | One slow draw shouldn't cost a good phone the full scene |
| The still version shows until the full one is ready | Nobody waits for a blank screen |
| Up to 12 glass panels, not 10 | The list of game types needs them |
| Tubes glow with wide, faint lines. Nothing is blurred with a filter | Blurred layers are slow on phones |
| The title's cable and clips go on phones up to 600px tall | To make room |
| A losing headline has its first letter out. A losing pop-up has more out | A headline has to be read quickly |
| The floor's height comes from the buttons, on every screen | Nothing to set by hand |

To force a version, add `?scene=full` or `?scene=still` to the address, or save it as `scanjam.scene` on the phone. "full" is never timed. A phone that was too slow saves `still` there itself, so delete that to have it timed again. The code is in `src/ui/backdrop.js` and `src/art/neon/`, and `node scripts/neon-stills.mjs` makes the three saved pictures again (109KB in all).

The rest of this page is the plan it was built from. Where they differ, the table above is what was built.

## How the scene works

One picture is drawn behind the whole screen by a WebGL2 shader. It reads where the signs, panels and buttons are on the page and treats each neon tube as a real light. That light falls on the steel, shines in the water on it, bends through drops on the glass, and reflects in the wet floor. The words and buttons are ordinary HTML on top.

- `neonScene(screen, tubes, floorY, time)`: `tubes` is up to 16 of `[selector, colour, strength, corner, inset]`. The list for the mock-up is at the bottom of `styles-next.html`.
- Up to 10 panels (`.face`, `.btn`) are drawn as framed glass.
- `floorY` is where the wall meets the floor. The mock-up sets it by hand for each screen. In the app, set it from the top of `.actions`, less about 60px, and at least 70% of the way down.
- The code is about 6KB when compressed. Load it with `import()` only when Neon is picked.

### In the real app

- **When to draw**: once after a screen appears, and again when the layout changes (new screen, size change, a lit button moves). Watch with a `ResizeObserver` and draw at most once a frame. In the mock-up the canvas is rebuilt each time. The app must keep one canvas and one program for the whole visit, because phones limit how many there can be.
- **Pages that scroll** (rules, long lists): fix the scene to the window, light it from the title only, and draw the panels in CSS.
- **Pop-up pages** (`dialog`) sit above everything, so give them a CSS background.
- **Movement** (Proposed): rain and ripples at 20 frames a second, drawn at 1x size, and only on the lobby and winner screens. A play screen is a still picture. Everything is still when less motion is asked for, or when the page is hidden.
- **Sharpness**: draw at 1.5x at most, not the phone's full 3x.

## Phones that can't draw it

The style changes every phone in the pub, so an older one must still look right. Each phone decides for itself:

1. No WebGL2, or the scene fails to start: use the **still version**.
2. Time the first two draws. If the second takes more than 100ms, switch to the still version and remember it on that phone. That limit is a first guess. Set it after testing on real phones.
3. If the phone takes the graphics away (`webglcontextlost`), switch to the still version.

The still version is the same stylesheet over three saved pictures: steel wall, wet floor and wet glass, made by a script from the shader in grey and tinted with the state's colour. Aim for under 200KB. It's **Proposed**: mock it up beside the full one.

WebGL2 is a new phone feature. Add it to the optional list in `src/baseline.js`, with the still version as its fallback, and keep all use of it in shared code. No game may touch it.

## Colours

| State | Main light | Second light | |
|---|---|---|---|
| Menus | Pink `#ff3f8e` | Blue `#25c8ff` | Approved |
| Your turn | Green `#16e0a0` | Orange `#ff8a2a` | Approved |
| Winner | Amber `#ffa51f` | Red `#ff3f6e` | Approved |
| Someone else's turn | Blue-violet `#7d8cff` | Pink `#ff3f8e` | Proposed, and dimmer |
| Lost | Red `#ff3030` | Cold white `#dfe9ff` | Proposed. One tube has gone out |

Text is `#dfe6ea`, with white for headings and lit words. Games have their own colour in the list: Hogwash `#ff4f9a`, One More Round `#35d6ff`, Spoof `#3dffb0`.

## Parts

| Part | How it looks |
|---|---|
| Titles | A lit tube round wet glass, with clips and a black cable, and the words in neon |
| Panels | Dark wet glass in a worn steel frame. Clearer in the middle, so words can be read |
| Main button | A white-hot tube outline in the state's colour |
| Second button | Unlit steel |
| Players | A ring of tube in their colour round their icon. The active one is lit, the rest are dimmed |
| Number buttons | Steel keys. Yours is lit. A guess glows in that player's colour. Taken ones are dark holes |
| Clock | A tube that shortens |
| QR code | Black on white, as a lit panel. No glow over the code |
| Winner | The game's picture as a large neon sign, lighting the wall behind it |
| HD tag | "HD" in Barlow Condensed 700, 15px, in a thin box beside the name. It shows in every style, and screen readers hear "for newer phones" |

## Proposed, not seen yet

- **Pop-up**: a neon sign over a darkened screen flickers twice, then stays on. For lost points, half the letters are out. Flicker at most three times a second, for safety. With less motion, it's simply on.
- **Hogwash**: pigs as tubes in six poses, pink or orange. The spot is a filled red disc of light, because a dark spot can't show.
- **One More Round**: cards are backlit glass, green for good news and red for warnings, with pictures in two tube colours. Home is a green exit sign and Barred is a red one.
- **Spoof**: cups are tube outlines in the player's colour. Coins are amber rings. Check they're bright enough next to the cup.

## Watch for

- Glow makes small text blurry. Put glow on headings and lit words only, never on text under 20px.
- The mock-up uses `filter: blur` on tubes. Each one is a layer the phone has to hold. Use at most one blurred layer per sign, and none on parts that move.
- Test speed on real phones before building the games' screens. It has only been drawn by a computer, one still at a time. If a phone from about 2022 can't draw a screen in 100ms, cut the drops from three layers to two and the floor from 14 samples to 8.
- A dark screen in a dark pub is comfortable, but the same screen outdoors may not be. Check it in daylight.
