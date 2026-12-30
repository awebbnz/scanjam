# Pigs on Ice

Status: **built, 30 December 2026. Not published, and not yet tried on a real phone.** It's on the branch `claude/pig-action-3d`.

Pictures, drawn by the real game: [a go](../mockups/pigs-on-ice-1-a-go.jpg), [other sizes and the flat version](../mockups/pigs-on-ice-2-sizes-and-flat.jpg).

## In one sentence

Fling your pig at the middle of the ice, all at once, and still be there when everyone stops.

## Decided by the owner

- A simple action game in 3D with Three.js, cel-shaded, in the Pop art style and no other. Every character is a pig.
- Pigs on Ice, chosen from [three ideas](pigs-3d.md) after playing the mock-ups.

## Rules

For 2 to 8 players. A game is 6, 10 or 15 goes, by the length the host picks.

1. **Aim**, 12 seconds. Pull back anywhere on the ice and let go. Your pig goes the opposite way, and further back is faster. You're told who has gone, but not which way. A fling can't be changed. "Stay put", or running out of time, leaves you where you are.
2. **Everyone goes at once**, as soon as the last person is in. Pigs bump each other about.
3. **Points for where you stop**: 5 in the middle, then 3, then 1.
4. **You stay there** for the next go. Go over the edge and you score nothing, then climb out at your own place on the edge, or the nearest free spot.
5. **The last go is worth double.** Most points wins.
6. **A tie at the top?** Those players start again from the edge, alone on the ice, for one more go. The closest to the middle wins. After three that settle nothing, it's luck.

## Settled while building

All by Claude.

| Question | Answer | Why |
|---|---|---|
| Ties | One more go, closest to the middle | "Closest" almost never ties again, so it's over in one go |
| Where you see it from | Everyone's own place on the edge is at the bottom of their phone | Your pig starts nearest you |
| Which pig is yours | A yellow ring round it, and a bigger yellow tag | Colours alone are hard to follow with 8 |
| Someone leaves | Their pig goes, and nobody waits for them | |
| Someone joins partway | They watch, and play the next game | As in every game |
| A page opened, or reloaded, during a slide | It goes straight to where they stopped | |
| The pub's style is another one | Every phone changes to Pop art for this game, and the rules say so | That's how the launcher already treats a game with fewer styles |

## How it works

- **The host's phone works out the slide once.** `slide.js` keeps only the moments a pig's path changed, and phones draw straight lines between them, slowing evenly. So every phone shows the same thing and none works out a bump. The most in one go was about 2KB with 8 players.
- **One set of poses, two ways to draw them.** `replay.js` says where every pig is at any moment. `scene.js` draws that in 3D and `flat.js` draws it from straight above.
- **The flat version** shows on a phone without WebGL2, if the 3D can't be fetched, while it's still on its way after 0.6 seconds, or if the phone takes the graphics back for 3 seconds. The rules and the control are the same. To see it, add `?scene=still` to the address.
- **Download**: the 3D is 149KB zipped, about as much as the rest of the game's code. It's fetched when the rules of this game are opened, and never for any other game.
- **Drawing stops when nothing moves.** A browser test checks this. If a slide runs slower than 25 pictures a second, the next ones are drawn less sharply.
- **Less motion**: pigs go straight to where they stop.

## What the simulation says

From `node scripts/simulate-pigs-on-ice.mjs 200`, with the real rules. How well the pretend people aim, and how long they take, are guesses. So this finds bad numbers. It isn't a forecast.

| 10 goes | 2 | 3 | 5 | 8 |
|---|---|---|---|---|
| Minutes | 2.1 | 2.3 | 2.6 | 2.9 |
| Points each | 26 | 22 | 15 | 11 |
| First to last, in points | 5 | 9 | 13 | 18 |
| Fall in, each go | 0.4 | 0.6 | 1.4 | 3.2 |
| Goes when someone holds the middle | 30% | 41% | 42% | 42% |
| Needs a tie-break | 5% | 9% | 10% | 6% |
| Wins for someone who thinks ahead | 83% | 52% | 27% | 19% |
| Wins by luck alone | 50% | 33% | 20% | 13% |

6 goes take about 1.2 to 1.7 minutes, and 15 about 3.1 to 4.3. That's much shorter than the other games. If it feels too short, change `GOES` in `rules.js`.

## Only a real phone, and real people, can tell

The computer that made this has no graphics chip, so **smoothness and feel are unproven**.

1. Whether it's smooth, above all on an older phone, and whether the phone gets warm.
2. Whether pulling back feels right, and whether 150 pixels for full power is too much or too little (`PULL` in `ice.js`).
3. Whether 12 seconds is enough to aim, and 2.6 seconds enough to read the points.
4. Whether you can follow your own pig in a crowd of 8.
5. Whether so much luck with 8 people is fun.
6. Safari on an iPhone. Only Chrome has drawn it so far.
7. Whether the 3D arrives in time on a slow connection, and whether the change from flat to 3D is a jolt.
