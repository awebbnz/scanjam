// The pop art style's tools: a comic page in motion. Rays, dots that grow, ink lines rushing in, bursts,
// and pictures with a bold outline, a white edge and a solid shadow. All of it is drawn by code.

export const INK = '#111';
export const RED = '#f0242e', YELLOW = '#ffe500', BLUE = '#33bdf7';
const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const image = (w, h, art, more = '') => `url("data:image/svg+xml,${`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" ${more}>${art}</svg>`.replaceAll('"', "'").replace(/[%#<>\n]/g, encodeURIComponent)}")`;

/** Printer's dots that grow: full size where size(u, v) is 1, none where it's 0. Dots of one size share a path, which keeps this short. */
export function halftone(w, h, step, colour, size) {
  const sizes = new Map();
  for (let row = 0; row * step * 0.5 <= h + step; row++) for (let col = 0; col * step <= w + step; col++) {
    const x = col * step + (row % 2 ? step / 2 : 0), y = row * step * 0.5;
    const wide = Math.round(Math.max(0, Math.min(1, size(x / w, y / h))) * step * 2.6) / 2.5;
    if (wide > step * 0.08) sizes.set(wide, `${sizes.get(wide) ?? ''}M${+x.toFixed(1)} ${+y.toFixed(1)}h.01`);
  }
  return `<g fill="none" stroke="${colour}" stroke-linecap="round">${[...sizes].map(([wide, d]) => `<path stroke-width="${wide}" d="${d}"/>`).join('')}</g>`;
}
const point = (cx, cy, far, a) => `${(cx + far * Math.cos(a)).toFixed(1)} ${(cy + far * Math.sin(a)).toFixed(1)}`;
export const beams = (cx, cy, count, colour, reach, r = seeded(9)) => `<path fill="${colour}" d="${Array.from({ length: count }, (_, i) => {
  const a = ((i + r() * 0.3) / count) * 2 * Math.PI, b = a + (Math.PI * (0.7 + r() * 0.6)) / count;
  return `M${cx} ${cy}L${point(cx, cy, reach, a)}L${point(cx, cy, reach, b)}Z`;
}).join('')}"/>`;
/** Ink lines rushing in from the edges. */
export const speed = (cx, cy, count, from, reach, r = seeded(9), tall = 1.35) => `<path fill="${INK}" d="${Array.from({ length: count }, (_, i) => {
  const a = ((i + r() * 0.9) / count) * 2 * Math.PI, start = from * (1 + r() * 0.55), thin = 0.004 + r() * 0.014;
  return `M${(cx + start * Math.cos(a)).toFixed(1)} ${(cy + start * tall * Math.sin(a)).toFixed(1)}L${point(cx, cy, reach, a - thin)}L${point(cx, cy, reach, a + thin)}Z`;
}).join('')}"/>`;
/** A jagged burst with a bold ink edge, in two colours and a solid shadow. */
export function burst(cx, cy, rx, ry, points, colour, under, { seed = 3, line = 5, inner = 0.7, drop = [6, 7] } = {}) {
  const r = seeded(seed), at = Array.from({ length: points * 2 }, (_, i) => {
    const a = (Math.PI * i) / points + 0.15, k = i % 2 ? inner * (0.92 + r() * 0.14) : 0.86 + r() * 0.3;
    return `${(cx + rx * k * Math.sin(a)).toFixed(1)},${(cy - ry * k * Math.cos(a)).toFixed(1)}`;
  }).join(' ');
  return `<polygon points="${at}" fill="${INK}" transform="translate(${drop.join(' ')})"/><polygon points="${at}" fill="${under}" stroke="${INK}" stroke-width="${line}" stroke-linejoin="round"/><polygon points="${at}" fill="${colour}" transform="translate(${cx} ${cy}) scale(.86) translate(${-cx} ${-cy})"/>`;
}

/** What fills the screen behind a pop-up: rays from the middle, dots that grow outwards, and ink lines. */
export const blast = (base, ray, dot) => `<rect x="-500" y="-500" width="1000" height="1000" fill="${base}"/>${beams(0, 0, 18, ray, 900)}<g transform="translate(-500 -500)">${halftone(1000, 1000, 22, dot, (u, v) => Math.hypot(u - 0.5, v - 0.5) * 2.6 - 0.6)}</g>${speed(0, 0, 80, 300, 900, seeded(5), 1.25)}`;

// ---- pictures ----
const flat = (art, colour) => art.replace(/(fill|stroke)="(?!none)[^"]*"/g, `$1="${colour}"`);
const swollen = (art, colour, wide) => `<g stroke="${colour}" stroke-width="${wide}" stroke-linejoin="round" stroke-linecap="round">${flat(art, colour).replace(/stroke-width="([\d.]+)"/g, (_, own) => `stroke-width="${+own + wide}"`)}</g>`;
/**
 * A picture, inked. Each piece is [shape, detail printed on it, its shade], from back to front, and the shade is
 * the id of a field of dots from COMIC_DEFS, or null for none. `line` is the outline, `edge` the white round it, and
 * `drop` where the shadow falls. `turn` turns the picture but not its shadow.
 */
export function inked(pieces, { edge, line, drop, turn = '', shade = 'comic-shade' }) {
  const whole = pieces.map(([shape]) => shape).join(''), turned = (art) => (turn ? `<g transform="${turn}">${art}</g>` : art);
  return `<g transform="translate(${drop.join(' ')})">${turned(swollen(whole, INK, edge))}</g>${turned(swollen(whole, '#fff', edge) + swollen(whole, INK, line * 2.4)
    + pieces.map(([shape, print = '', dots = shade]) => swollen(shape, INK, line * 1.4) + shape + (dots ? flat(shape, `url(#${dots})`) : '') + print).join(''))}`;
}
/** A field of dots, thicker towards the bottom right, to fill a shape with. */
export const field = (id, [x, y, w, h], step, colour, size) => `<pattern id="${id}" patternUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}">${halftone(w, h, step, colour, size)}</pattern>`;
const corner = (u, v) => (v - 0.5) * 1.9 + (u - 0.5) * 0.7;
/** Shared by the pictures, so hangPieces() puts one copy on the page. The pigs' own are in comic-pigs.js. */
export const COMIC_DEFS = field('comic-shade', [0, 0, 100, 90], 4.4, '#7a0030" stroke-opacity=".42', corner) + field('comic-disc', [0, 0, 60, 60], 5, '#111" stroke-opacity=".4', (u, v) => (u + v - 1.05) * 1.5)
  + [['red', '#8a0b2a'], ['amber', '#f0540a'], ['wide', '#111" stroke-opacity=".3']].map(([name, colour]) => field(`comic-${name}`, [0, 0, 200, 140], 6.2, colour, corner)).join('');

// ---- backgrounds ----
/** One for each state of the screen. The rays turn on some screens, so the dots and ink lines over them are a separate picture. */
const WIDE = 520, TALL = 1040;
const even = (u, v) => Math.abs(v - 0.28) * 1.25 + Math.abs(u - 0.5) * 0.7 - 0.45;
const SCENES = {
  menu: { ray: '#ffb400', dot: '#ff6a00', at: [260, 180], rays: 16, size: even },
  turn: { ray: '#7fdcff', dot: '#0a5fc4', at: [72, 380], rays: 16, size: (u, v) => 1.15 - Math.hypot((1 - u) * 0.9, v * 1.4) * 1.1 },
  wait: { ray: '#ffc2e1', dot: '#ff5fae', at: [430, 330], rays: 14, size: (u, v) => 1.15 - Math.hypot(u * 0.9, v * 1.4) * 1.1 },
  lost: { ray: '#ff7a6d', dot: '#c4121f', at: [260, 420], rays: 20, size: (u, v) => Math.hypot(u - 0.5, v - 0.4) * 1.9 - 0.45 },
  win: { ray: '#ff8cc6', dot: '#8a1180', at: [260, 250], rays: 22, lines: 88, from: 300, size: even },
};

/** The slanted slab behind the buttons: its edge, then flat colour with dots. */
const slab = (colour, dot) => `${image(450, 64, `<path d="M0 48L450 0V64H0Z" fill="#fff"/><path d="M0 56L450 8V64H0Z" fill="${INK}"/><path d="M0 61L450 13V64H0Z" fill="${colour}"/>`, 'preserveAspectRatio="none"')} top / 100% 64px no-repeat, ${
  image(520, 200, halftone(520, 200, 11, dot, (u, v) => (v - 0.45) * 0.9 + (u - 0.5) * 0.8))} 100% var(--dots-at, 100%) / 520px 200px repeat-x, linear-gradient(${colour}, ${colour}) 0 62px / 100% 100% no-repeat`;
const fade = (colour, h = 70, step = 8) => image(360, h, halftone(360, h, step, colour, (u, v) => (u - 0.45) * 1.7 + (v - 0.5) * (h > 70 ? 1.2 : 0.4)), 'preserveAspectRatio="none"');
const panel = (base, ray, dot) => image(180, 180, `<rect width="180" height="180" fill="${base}"/>${beams(78, 86, 18, ray, 320, seeded(4))}${halftone(180, 180, 9, dot, (u, v) => v * 1.2 - 0.35 - u * 0.2)}${speed(78, 86, 40, 84, 260, seeded(4), 1.1)}`, 'preserveAspectRatio="xMidYMid slice"');
/** Lettering with a thick side, like a comic's title. Sizes are in ems, so it follows the text. */
function blockLetters(side, deep = 0.12) {
  const ring = (radius, colour, far = 0) => Array.from({ length: 14 }, (_, i) => `${(deep * far * 0.7 + radius * Math.cos((i * Math.PI) / 7)).toFixed(3)}em ${(deep * far + radius * Math.sin((i * Math.PI) / 7)).toFixed(3)}em 0 ${colour}`);
  return [...ring(0.05, INK), ...[0.33, 0.66, 1].flatMap((t) => ring(0.05, side, t)), ...[0, 0.5, 1].flatMap((t) => ring(0.095, INK, t))].join(',');
}

let hung = false;
/** Hands the artwork to pop.css as custom properties, the first time the style shows. */
export function hangComic() {
  if (hung) return;
  hung = true;
  const put = (name, value) => document.documentElement.style.setProperty(`--${name}`, value);
  for (const [name, { ray, dot, at, rays, size, lines = 64, from = 395 }] of Object.entries(SCENES)) {
    put(`dots-${name}`, image(WIDE, TALL, halftone(WIDE, TALL, 13, dot, size) + speed(...at, lines, from, 1300)));
    put(`rays-${name}`, image(WIDE, TALL, beams(...at, rays, ray, 1400)));
  }
  for (const name of ['menu', 'win']) put(`wheel-${name}`, image(600, 600, beams(300, 300, SCENES[name].rays, SCENES[name].ray, 420)));
  for (const [name, colour, dot] of [['red', RED, '#a50f2a'], ['yellow', YELLOW, '#ff9a00'], ['blue', BLUE, '#0a5fc4'], ['white', '#fff', '#ffc2e1']]) put(`slab-${name}`, slab(colour, dot));
  for (const [name, ...how] of [['red', '#8e0a1c'], ['navy', '#07407f'], ['grey', '#c9c2d0'], ['blue', BLUE, 160], ['orange', '#ffb400', 290, 11]]) put(`fade-${name}`, fade(...how));
  for (const [name, ...colours] of [['hogwash', BLUE, '#8fe2ff', '#0a5fc4'], ['one-more-round', '#ff4fa3', '#ff9fcf', '#a3127a'], ['spoof', '#7be04a', '#c4f58a', '#0f8f52'], ['hot-to-trot', '#ffb400', '#ffe07a', '#e86a00'], ['liars-dice', '#a273ff', '#d3bbff', '#4a1fb0'], ['higher-lower', '#1fc9c0', '#8ff0e6', '#08747c'], ['pigs-on-ice', '#5b7cff', '#a9bcff', '#1f35b8'], ['bad', RED, '#ff7a3d', '#9a0a24']]) put(`panel-${name}`, panel(...colours));
  for (const [name, colour, under, points, inner] of [['boom', YELLOW, '#ff8a00', 15, 0.78], ['pick', RED, YELLOW, 11, 0.72], ['shout', '#fff', BLUE, 10, 0.78], ['active', YELLOW, RED, 12, 0.84]]) {
    put(name, image(200, 200, burst(98, 98, 88, 88, points, colour, under, { seed: 5, line: 6, inner }), 'preserveAspectRatio="none"'));
  }
  put('print', image(7, 7, `<circle cx="1.750" cy="1.750" r="1.900" fill="${INK}"/><circle cx="5.250" cy="5.250" r="1.900" fill="${INK}"/>`));
  put('block', blockLetters(RED));
  put('block-blue', blockLetters('#0a5fc4'));
}
