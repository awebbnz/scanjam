// The comic-book burst that fills the screen when a roll lands. Pop art look only. It never takes
// taps, so the game underneath stays usable, and it is hidden from screen readers because the
// headline already says the same thing.
const FULL_MS = 1500; // matches .splash in pop.css
const MINI_MS = 700;
let node = null;
let timer = null;

export function hideSplash() {
  clearTimeout(timer);
  node?.remove();
  node = null;
}

// A star with uneven points, stretched to fit whatever box it is given.
const star = (points, inner) => Array.from({ length: points * 2 }, (_, i) => {
  const reach = i % 2 ? inner : 44 + ((i * 7) % 3) * 3;
  const angle = (Math.PI * i) / points;
  return `${(50 + reach * Math.sin(angle)).toFixed(1)},${(50 - reach * Math.cos(angle)).toFixed(1)}`;
}).join(' ');

/** lines: the big words. note: the points underneath. tone: 'small' | 'good' | 'great' | 'bad' | 'awful' | 'mini'. */
export function splash({ lines, note = '', tone }) {
  if (document.documentElement.dataset.look !== 'pop') return;
  hideSplash();
  const mini = tone === 'mini';
  node = document.createElement('div');
  node.className = `splash ${tone}`;
  node.setAttribute('aria-hidden', 'true');
  node.innerHTML = `<div class="burst"><svg viewBox="0 0 100 100" preserveAspectRatio="none">
    <polygon class="under" points="${star(mini ? 9 : 14, 33)}"/><polygon class="over" points="${star(mini ? 9 : 14, 33)}"/></svg>
    <div class="words"></div></div>`;
  const words = node.querySelector('.words');
  words.style.setProperty('--letters', Math.max(6, ...lines.map((l) => l.length)));
  for (const [tag, text] of [...lines.map((l) => ['b', l]), ...(note ? [['em', note]] : [])]) {
    const line = document.createElement(tag);
    line.textContent = text;
    words.append(line);
  }
  document.body.append(node);
  timer = setTimeout(hideSplash, mini ? MINI_MS : FULL_MS);
}
