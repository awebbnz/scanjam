# ScanJam

Party games for the phones already in the room. Start a room, scan the QR code, play.

Play it: https://awebbnz.github.io/scanjam/

First game: **Pop Pub Pigs**, a push-your-luck game with two tossed pigs. The design is in [docs/DESIGN.md](docs/DESIGN.md).

## Working on it

```
npm install
npm run dev      # local site
npm test         # rules and room logic
npm run e2e      # real browsers playing each other
```

Pushing to `main` tests and publishes the site. To add a game, copy the shape of `src/games/hogwash` and list it in `src/games/index.js`.
