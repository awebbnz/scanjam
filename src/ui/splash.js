// The pop-up when a roll lands: a comic's splash page, with the words in block letters over a burst.
// In the pub board game look it's a struck medal on a ribbon, or an engraved plate for bad news, in the deck of cards look a card turns over, in the wallpaper look a framed painting drops in on its wire, and in the neon look a sign flickers on. Plain has none. It never takes taps, so the game underneath stays usable, and it is
// hidden from screen readers because the headline already says the same thing.
import { blast, burst } from '../art/comic.js';
import { bigCrown, jester } from '../art/court-cards.js';
import { portrait } from '../art/gilt.js';
import { look } from './look.js';

const FULL_MS = 1500; // matches .splash in pop.css
const MINI_MS = 700;
const TONES = { // the page, its rays and dots, the burst and its edge
  small: ['#33bdf7', '#7fdcff', '#0a5fc4', '#fff', '#ffe500'],
  good: ['#ff4fa3', '#ff8cc6', '#8a1180', '#ffe500', '#ff8a00'],
  great: ['#ffe500', '#ffb400', '#ff6a00', '#33bdf7', '#fff'],
  bad: ['#f0242e', '#ff5a4d', '#8e0a1c', '#ffe500', '#fff'],
  awful: ['#2a2a2a', '#4a4a4a', '#000', '#f0242e', '#ffe500'],
  mini: [null, null, null, '#ffe500', '#ff8a00'],
};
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
const drawing = (cls, box, art, fit) => {
  const holder = el('div', cls);
  holder.innerHTML = `<svg viewBox="${box}" preserveAspectRatio="${fit}">${art}</svg>`;
  return holder;
};

/** lines: the big words. note: the points underneath. tone: one of TONES. */
export function splash({ lines, note = '', tone }) {
  const show = { pop: splashPage, pub: honours, cards: turnedCard, wall: hungPicture, neon: litSign }[look()];
  if (!show) return;
  hideSplash();
  const mini = tone === 'mini';
  if (mini && show === honours) return; // a medal is for a whole roll
  if (show === hungPicture && (mini || tone === 'small')) return; // and a picture is for a good one, or a disaster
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

/** Wallpaper: the game's painting drops in on a picture wire, with the words on a card in its frame. When points are lost, it hangs crooked. */
function hungPicture({ lines, note, tone }) {
  const picture = portrait(document.documentElement.dataset.game), art = el('div', 'art');
  if (picture) art.style.backgroundImage = `url(${picture})`;
  const words = el('b', '', ...lines.flatMap((text, i) => [...(i ? [el('br', '')] : []), text]));
  const holder = el('div', `splash picture ${tone}`, el('div', 'hanging', drawing('wire', '0 0 200 60', '<path d="M12 60 100 6 188 60"/><circle cx="100" cy="6" r="5"/>', 'xMidYMax meet'), el('div', 'frame', art, el('div', 'words', words, ...(note ? [el('em', '', note)] : [])))));
  holder.setAttribute('aria-hidden', 'true');
  return holder;
}

/** Neon: a sign over the darkened page flickers twice, then stays on. When points are lost, half the letters are out. */
function litSign({ lines, note, tone, mini }) {
  const bad = tone === 'bad' || tone === 'awful';
  const words = lines.map((text) => el('b', '', ...[...text].map((letter, i) => el('i', bad && i % 2 ? 'out' : '', letter))));
  const holder = el('div', `splash lit ${tone}`, el('div', 'tubes', ...words, ...(note ? [el('em', '', note)] : [])));
  holder.style.setProperty('--chars', Math.max(mini ? 5 : 6, ...lines.map((l) => l.length)));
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

/** Pop art: a burst with the words on it, on a page of its own. "Split!" is torn in two, straight through the word. */
function splashPage({ lines, note, tone, mini }) {
  const [page, ray, dot, front, edge] = TONES[tone];
  const star = (cls, size, points, inner, seed, colours) => drawing(`layer ${cls}`, '-230 -260 460 520', burst(0, 0, 214 * size, 244 * size, points, ...colours, { seed, inner, line: 7, drop: [9, 11] }), 'none');
  const poster = () => el('div', 'poster', ...(mini ? [] : [star('pop1', 1, 17, 0.74, 8, ['#fff', '#fff'])]), star('pop2', mini ? 1 : 0.86, mini ? 11 : 15, mini ? 0.72 : 0.76, 5, [front, edge]),
    el('div', 'words pop3', ...lines.map((line) => el('b', '', line)), ...(note ? [el('em', 'pop4', note)] : [])));
  const holder = el('div', `splash comic ${tone}`);
  holder.setAttribute('aria-hidden', 'true');
  holder.style.setProperty('--letters', Math.max(mini ? 5 : 6, ...lines.map((l) => l.length)));
  if (!mini) holder.append(drawing('sky', '-500 -500 1000 1000', blast(page, ray, dot), 'xMidYMid slice'));
  if (tone === 'bad') holder.append(el('div', 'rip top', poster()), el('div', 'rip bottom', poster()));
  else holder.append(poster());
  return holder;
}
