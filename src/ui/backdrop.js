// What stands behind the page in the neon style: a wet steel wall and floor, lit by whatever is glowing on the page.
// A phone that can manage it gets the full scene, drawn by src/art/neon/scene.js. Any other gets the still version: saved pictures,
// tinted by src/neon.css. Both have the same layout, so a phone can change over at any moment. There's one canvas for the whole
// visit, because phones limit how many there can be.
//
// <html data-scene="full"> says which is showing. The full scene draws the glass panels too, except on a page that scrolls
// (data-scrolls), where the wall stays put and the stylesheet draws them.
// To force one: add ?scene=full or ?scene=still to the address, or save it as scanjam.scene on the phone. "full" is never timed.
import { look } from './look.js';

const SLOW_MS = 100; // a first guess, to be set after testing on real phones
const SHARPEST = 1.5; // enough behind glass and rain, and a quarter of the work of a phone's full 3
const KEY = 'scanjam.scene';

/** What glows: [selector, the variable or colour it glows in, how strongly, how round, and how far inside the element it sits]. The first that match win. */
const LIGHTS = [
  ['.sign h1, :scope > h1:not(.logo)', '--second', 1, 18, 5, 5], ['.sign h1, :scope > h1:not(.logo)', '--glow', 0.75, 20, 30, 20], ['.logo', '--glow', 0.9, 20, 14, 14],
  ['.actions .btn:not(.light, :disabled), :scope > .btn:not(.light, :disabled), form > .btn:not(:disabled)', '--glow', 1, 11, 2, 2],
  ['.portrait', '--sign', 1.25, 90, 34, 34], ['.pig.hero, .pig.side', '--sign', 1, 60, 34, 34], ['.pink .plaque h1', '--glow', 0.9, 20, 14, 14],
  ['.game', '--own', 0.55, 40, 34, 34], ['[aria-checked=true]', '--glow', 0.7, 10, 4, 4], ['.modes .card', '--second', 0.3, 40, 34, 24],
  ['.board h1', '--glow', 0.45, 12, 9, 9], ['.headline .huge, .hide .headline h1', '--glow', 0.7, 16, 14, 10], ['.hide > .hider', '--who', 0.8, 40, 20, 20],
  ['main > .pigs:not(.solo) .pig', '--sign', 0.5, 40, 24, 24], ['.numbers [aria-pressed=true]', '--glow', 0.4, 6, 0, 0], ['.whosin .active .dot', '--glow', 0.6, 25, 4, 4],
  ['.invite b', '--second', 0.35, 10, 9, 9], [':scope > .clock', '--second', 0.45, 4, 3, 3],
];
/** What's drawn as wet glass in a steel frame. The frame is the element's border. */
const PANELS = '.sign h1, :scope > h1:not(.logo), .invite, .crowd, .game, .board, .ranks, .coach, .modes .card, .themes .card, .bet, .readit, .call, .card.centre:not(.note), .hide .headline, .btn:not(.light)';
const MOVES = '.invite, .pigs.solo'; // rain falls in the lobby and for the winner. While people play, it's a still picture

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
let holder = null, canvas = null, draw = null, page = null, lastKey = '', later = 0, started = false, busy = true;
let watcher = null;

const asked = () => { try { return new URLSearchParams(location.search).get('scene') ?? localStorage.getItem(KEY); } catch { return null; } };

function build() {
  const make = (cls, ...inside) => { const e = document.createElement('div'); e.className = cls; e.append(...inside); return e; };
  canvas = document.createElement('canvas');
  canvas.hidden = true;
  holder = make('backdrop', canvas, make('weather', make('rain far'), make('rain near'), ...Array.from({ length: 7 }, () => make('ring'))));
  holder.setAttribute('aria-hidden', 'true');
  document.body.prepend(holder);
  watcher = new ResizeObserver(() => (find() === page ? soon() : update())); // a pop-up page that opens or closes shows here first
  addEventListener('resize', () => soon());
  document.fonts.addEventListener?.('loadingdone', () => soon());
  calm.addEventListener('change', () => soon());
  // Some phones empty the canvas while the page is out of sight.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { lastKey = ''; soon(); } });
  canvas.addEventListener('webglcontextlost', () => goStill());
}

const find = () => document.querySelector('dialog[open]') ?? document.querySelector('main.screen');

function goStill(remember = false) {
  draw = null;
  if (remember) try { localStorage.setItem(KEY, 'still'); } catch { /* it will be timed again next visit */ }
  if (canvas) canvas.hidden = true;
  update();
}

/** Loads the scene, draws it three times and keeps it if this phone is quick enough. The still version shows meanwhile. */
async function start() {
  started = busy = true;
  const wish = asked();
  try {
    if (wish === 'still') return;
    const { startScene } = await import('../art/neon/scene.js');
    const drawn = await startScene(canvas);
    if (!page) { started = false; return; } // they changed style meanwhile: start again if they come back
    if (!drawn) return;
    if (wish !== 'full') {
      const { plan } = measure();
      const timed = () => { const from = performance.now(); drawn(plan, true); return performance.now() - from; };
      timed(); // the first one includes getting ready
      const ms = Math.min(timed(), timed());
      holder.dataset.ms = Math.round(ms);
      if (ms > SLOW_MS) return void goStill(true);
    }
    draw = drawn;
    lastKey = '';
    canvas.hidden = false;
    update();
  } catch { goStill(); } finally { busy = false; soon(); }
}

/** Where everything is on the page now, in whole pixels. */
function measure() {
  const pop = page.tagName === 'DIALOG', width = innerWidth, height = innerHeight;
  const scrolls = (pop ? page : root).scrollHeight > height + 1, down = scrolls ? (pop ? page.scrollTop : scrollY) : 0;
  const css = getComputedStyle(page), actions = page.querySelector('.actions');
  const colourOf = (el, name) => getComputedStyle(el).getPropertyValue(name).trim();
  const boxOf = (el, x, y) => { const b = el.getBoundingClientRect(); return [b.left + b.width / 2, b.top + (el.closest('.actions') ? 0 : down) + b.height / 2, Math.max(2, b.width / 2 - x), Math.max(2, b.height / 2 - y)].map(Math.round); };
  const inside = (el) => { const b = el.getBoundingClientRect(), edge = el.clientLeft, whole = el.classList.contains('btn') ? 0 : edge; return [b.left + b.width / 2, b.top + b.height / 2, b.width / 2 - whole, b.height / 2 - whole].map((n) => Math.round(n * 2) / 2); };
  const lights = [];
  for (const [query, name, strength, corner, x, y] of LIGHTS) for (const el of page.querySelectorAll(query)) {
    if (lights.length === 16) break;
    const box = boxOf(el, x, y), colour = colourOf(el, name);
    if (box[1] < height + 40 && /^#[0-9a-f]{6}$/.test(colour)) lights.push({ box, colour, strength: el.closest('.lilac') ? strength * 0.7 : strength, corner });
  }
  // The wall meets the floor just above the buttons.
  const above = actions ? actions.getBoundingClientRect().top - 60 : height * 0.84;
  const floor = Math.round(Math.max(height * 0.7, Math.min(height * 0.86, above)));
  const panels = scrolls ? [] : [...page.querySelectorAll(PANELS)].slice(0, 12).map(inside);
  const moving = !calm.matches && Boolean(page.querySelector(MOVES));
  return { scrolls, moving, tint: ['--glow', '--second', '--top'].map((name) => `${name}:${css.getPropertyValue(name)};`).join(''),
    plan: { width, height, scale: Math.min(devicePixelRatio, SHARPEST), floor, rain: !moving, lights, panels } };
}

function update() {
  clearTimeout(later);
  later = 0;
  if (look() !== 'neon' || !(page = find())) return;
  const { scrolls, moving, tint, plan } = measure();
  const { width, height, floor, panels } = plan;
  holder.style.cssText = `${tint}--floor:${floor}px`;
  holder.toggleAttribute('data-moving', moving);
  // Rain falls behind the glass
  if (moving) holder.lastChild.style.clipPath = `path(evenodd, "M0 0H${width}V${height}H0Z${panels.map(([x, y, w, h]) => `M${x - w - 7} ${y - h - 7}h${2 * w + 14}v${2 * h + 14}h${-2 * w - 14}z`).join('')}")`;
  if (draw) {
    const key = JSON.stringify(plan);
    if (key !== lastKey) draw(plan);
    lastKey = key;
  }
  root.toggleAttribute('data-scrolls', scrolls);
  if (draw) root.dataset.scene = 'full'; else delete root.dataset.scene;
  if (!busy) delete holder.dataset.stale; // for scripts/screens.mjs: what's on the page is what's lit
}
/** After the page has shown, so a tap is answered before the wall behind it is lit again. */
function soon() {
  if (later || !holder) return;
  holder.dataset.stale = '';
  later = setTimeout(update, 40);
}

/** Call after every change to the page. It does nothing in any other style. */
export function lightPage() {
  if (look() !== 'neon') { page = null; delete root.dataset.scene; delete root.dataset.scrolls; return; }
  if (!holder) build();
  const now = find();
  if (!now) return;
  // A new screen is lit at once, so it never shows over the last one's wall
  const fresh = now !== page || now.dataset.lit !== now.className;
  now.dataset.lit = now.className;
  watcher.disconnect();
  for (const el of new Set([now, ...now.children, ...document.querySelectorAll('dialog')])) watcher.observe(el);
  if (fresh) update(); else soon();
  if (!started) start();
}
