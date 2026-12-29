# Scan ’N Jam

Phones out, pub’s open, pigs on the loose.

Party games for everyone in the room. Open a pub, scan the QR code, play.

Play it: https://awebbnz.github.io/scanjam/

- **Hogwash**: toss two pigs, and stop before they wipe you out.
- **One More Round**: collect coins at the pub, and go home before you're barred.
- **Spoof**: hide a few coins, and guess how many everyone's hiding.
- **Liar's Dice**: say how many dice there are. Bluff, or call out a liar.
- **Higher / Lower**: grab tiles to guess a number, then vote higher or lower.
- **Hot to Trot**: back a pig, then stick, double or switch at halfway.

## Working on it

```
npm install
npm run dev      # local site. Add ?sample to the address to see the template game too
npm test         # rules, room logic, and the checks every game must pass
npm run e2e      # real browsers playing each other
```

Pushing to `main` tests and publishes the site.

- [docs/HANDOFF.md](docs/HANDOFF.md): start here. How it fits together, how to add a game, what's next
- [docs/DESIGN.md](docs/DESIGN.md): decisions shared by every game
- [docs/THEMES.md](docs/THEMES.md): the visual styles
- [docs/games/](docs/games/): the design of each game
