// The poster that fills the screen when a roll lands: layers of cut paper that pop up one after
// another. In the pub board game look it's a struck medal on a ribbon, or an engraved plate for bad news, and in the deck of cards look a card turns over. Plain has none. It never takes taps, so the game underneath stays usable, and it is
// hidden from screen readers because the headline already says the same thing.
import { bigCrown, jester } from '../art/court-cards.js';
import { look, rays, star } from './paper.js';

const FULL_MS = 1500; // matches .splash in pop.css
const MINI_MS = 700;
const TONES = { // the sky, its rays, three layers of star from the back, and the lettering
  small: ['#3cbcf5', '#7fd6fb', '#fff', '#ff94cb', '#ffe500', '#f0242e'],
  good: ['#ff94cb', '#ffc2e1', '#f0242e', '#ff8a1f', '#ffe500', '#f0242e'],
  great: ['#ffe500', '#fff', '#3cbcf5', '#ff5fae', '#f0242e', '#ffe500'],
  bad: ['#f0242e', '#ff6a6d', '#fff', '#fff', '#ffe500', '#f0242e'],
  awful: ['#222', '#444', '#ffe500', '#f0242e', '#ff5fae', '#ffe500'],
  mini: ['', '', '#fff', '#fff', '#ffe500', '#f0242e'],
};
const EDGE = 'stroke="#111" stroke-width="6" stroke-linejoin="round"';
let node = null;
let timer = null;

export function hideSplash() {
  clearTimeout(timer);
  node?.remove();
  node = null;
}

const el = (tag, cls, ...inside) => {
  const e = document.createElement(tag);
  e.className = cls;
  e.append(...inside);
  return e;
};
const svg = (cls, viewBox, art, fit) => {
  const holder = el('div', cls);
  holder.innerHTML = `<svg viewBox="${viewBox}" preserveAspectRatio="${fit}">${art}</svg>`;
  return holder;
};
const cutLine = (tag, text) => el(tag, 'cut', ...text.split(' ').flatMap((word, i) => [
  ...(i ? [' '] : []), el('span', '', ...[...word].map((letter) => el('i', '', letter)))]));

/** lines: the big words. note: the points underneath. tone: one of TONES. */
export function splash({ lines, note = '', tone }) {
  const show = { pop: poster, pub: honours, cards: turnedCard }[look()];
  if (!show) return;
  hideSplash();
  const mini = tone === 'mini';
  if (mini && show === honours) return; // a medal is for a whole roll
  node = show({ lines, note, tone, mini });
  document.body.append(node);
  timer = setTimeout(hideSplash, mini ? MINI_MS : FULL_MS);
}

/** Pub board game: good news is a struck medal that drops in on its ribbon. Bad news is an engraved plate. */
function honours({ lines, note, tone }) {
  const bad = tone === 'bad' || tone === 'awful';
  const words = el('h1', '', ...lines.flatMap((text, i) => [...(i ? [el('br', '')] : []), text]), ...(note ? [el('em', '', note)] : []));
  const holder = el('div', `splash hung ${tone}`, el('div', bad ? 'sign red' : 'award', words));
  holder.style.setProperty('--chars', Math.max(6, ...lines.map((l) => l.length)));
  holder.setAttribute('aria-hidden', 'true');
  return holder;
}

/** Deck of cards: a card turns over. Good news is a court card, the best is an ace, and bad news is the joker. */
function turnedCard({ lines, note, tone, mini }) {
  const bad = tone === 'bad' || tone === 'awful';
  const card = (letter, ...inside) => el('div', 'turn', el('div', 'over', el('i', '', letter), el('i', '', letter), ...inside), el('div', 'under'));
  const words = () => el('b', '', ...lines.flatMap((text, i) => [...(i ? [el('br', '')] : []), text]));
  const points = () => (note ? [el('em', '', note)] : []);
  const picture = () => { if (tone === 'great') return el('span', 'ace'); const holder = el('span', ''); holder.innerHTML = bad ? jester : bigCrown; return holder.firstChild; };
  const holder = el('div', `splash turned ${tone}`, ...(mini ? [card('2', words())]
    : tone === 'small' ? [card('5', words()), card('5', ...points())]
      : [card(bad ? 'J' : tone === 'great' ? 'A' : 'K', picture(), words(), ...points())]));
  holder.setAttribute('aria-hidden', 'true');
  return holder;
}

function poster({ lines, note, tone, mini }) {
  const [sky, ray, back, middle, front, word] = TONES[tone];
  const layer = (n, points, inner, size, fill, edge) => svg(`layer pop${n}`, '-230 -300 460 600', star(points, inner, 226 * size, 296 * size, fill, 0, 0, edge), 'none');
  const sheets = () => el('div', 'poster',
    layer(1, mini ? 9 : 15, 0.68, 1, back, EDGE), ...(mini ? [] : [layer(2, 14, 0.7, 0.85, middle)]),
    layer(3, mini ? 9 : 13, mini ? 0.66 : 0.76, mini ? 0.8 : 0.71, front),
    el('div', 'words pop4', ...lines.map((line) => cutLine('b', line))));

  const node = el('div', `splash ${tone}`);
  node.setAttribute('aria-hidden', 'true');
  node.style.setProperty('--letters', Math.max(6, ...lines.map((l) => l.length)));
  node.style.setProperty('--word', word);
  if (!mini) {
    node.style.background = sky;
    node.append(svg('sky', '-500 -500 1000 1000', rays(0, 0, 12, ray, 900), 'xMidYMid slice'));
  }
  // A Split rips the poster in two, straight through the word.
  if (tone === 'bad') node.append(el('div', 'rip top', el('div', '', sheets())), el('div', 'rip bottom', el('div', '', sheets())));
  else node.append(sheets());
  if (note) node.append(el('div', 'note pop5', cutLine('em', note)));
  return node;
}
