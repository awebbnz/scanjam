# Scan ’N Jam

Phone party games joined by QR code. Read `docs/HANDOFF.md` before changing anything: it covers how the parts fit, what is shared, how to add a game, and what's next.

- Shared parts are built once. Check `src/kit/index.js` before writing anything in a game's folder, and move a part there when a second game needs it.
- Games use only `src/kit`, `src/art`, `src/lengths.js` and their own folder. Phone features outside `src/baseline.js` are off limits. `test/games.test.js` enforces both.
- Before pushing: `npm test` and `npm run e2e`. Pushing to `main` publishes the live site.
- Look at new screens at 375x553, 390x664, 390x844 and 486x886 (a wide Android phone), in every style the game supports.
- When a decision changes, update `docs/` in the same commit: shared ones in `DESIGN.md`, a game's own in `docs/games/`, and the state of play in `HANDOFF.md`.
- Wording in the game is plain and short. New players need no pub or gaming knowledge.
