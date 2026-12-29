import '@fontsource/lilita-one/latin-400.css';
import '@fontsource-variable/nunito/wght.css';
import '@fontsource/bangers/latin-400.css';
import '@fontsource/cinzel/latin-700.css';
import '@fontsource/cinzel/latin-800.css';
import '@fontsource/alegreya-sans/latin-700.css';
import '@fontsource/abril-fatface/latin-400.css';
import '@fontsource-variable/source-serif-4/wght.css';
import '@fontsource/goudy-bookletter-1911/latin-400.css';
import '@fontsource/eb-garamond/latin-600.css';
import '@fontsource/eb-garamond/latin-600-italic.css';
import '@fontsource/tilt-neon/latin-400.css';
import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '/src/style.css';
import '/src/pop.css';
import '/src/pub.css';
import '/src/cards.css';
import '/src/wall.css';
import '/src/neon.css';
import '/src/plain.css';
import './style.css';
import { count, draw, dress, fresh } from './game.js';
import { buildPoints, closest } from './rules.js';

const HANDS = [['4', '0', '0', 'thousand'], ['2', 'million'], ['3', 'hundred', 'thousand'], ['9', '0', 'thousand'], ['1', 'million'], ['5', '0', 'thousand'], ['7', '2', '5', 'thousand'], []];
window.show = (screen, look, players) => {
  dress(look);
  const g = fresh(players), by = (f) => Object.fromEntries(g.order.map((id, i) => [id, f(i)]));
  g.scores = by((i) => [21, 24, 18, 12, 15, 9, 20, 7][i]);
  const pool = { 1: 1, 2: 0, 3: 1, 4: 2, 5: 0, 6: 1, 7: 1, 8: 0, 9: 1, 0: 2, hundred: 2, thousand: 1, million: 0, billion: 3 };
  const votes = (right) => by((i) => (i < right ? 'higher' : 'lower'));
  const at = (step, more) => ({ ...g, phase: 'vote', step, votes: {}, gained: {}, ...more });
  const seen = (step, more) => count({ ...at(step), ...more });
  draw({
    rules: () => g,
    build: () => ({ ...g, phase: 'build', pool, tiles: by((i) => (i ? [] : ['4', 'hundred'])), done: ['p1', 'p3'], gained: {} }),
    built: () => { const tiles = by((i) => HANDS[i]), ranked = closest(tiles, 384_400); return { ...g, phase: 'built', tiles, ranked, gained: buildPoints(ranked) }; },
    vote: () => at(1, { votes: { p1: 'higher', p2: 'lower' } }),
    right: () => seen(1, { votes: votes(players - 1) }),
    hot: () => at(5, { votes: { p1: 'lower' } }),
    end: () => seen(4, { votes: votes(1) }),
  }[screen]());
};
document.fonts.ready.then(() => { document.body.dataset.ready = 'yes'; });
