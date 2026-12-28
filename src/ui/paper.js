// Cut paper, for the pop art look. Everything casts its shadow down and to the right.
//
// DEPTH is how far the paper lifts off the page, for the whole game. It is the one thing to change:
// .5 is light, 1 is medium and 1.75 is deep. docs/mockups/paper-depth.jpg shows all three.
export const DEPTH = 0.5;

const INK = '#111';
const SHADE = '#1e0019';
export const look = () => document.documentElement.dataset.look; // the style now showing
export const isPaper = () => look() === 'pop';

/** Shadows as faint offset copies, not blur filters: cheap to draw, and sharp on every phone. */
export const shadows = (dx, dy, draw, strength = 0.42) => {
  const copies = Math.max(2, Math.ceil(DEPTH * 4));
  return Array.from({ length: copies }, (_, i) => {
    const far = (DEPTH * 1.25 * (i + 1)) / copies;
    return draw(`transform="translate(${(dx * far).toFixed(2)} ${(dy * far).toFixed(2)})" opacity="${(strength / copies).toFixed(3)}"`);
  }).join('');
};
/** The same shape twice: its shadow, then itself. shape(fill) returns SVG. */
const lifted = (shape, fill, dx = 5, dy = 8) => `${shadows(dx, dy, (attrs) => `<g ${attrs}>${shape(SHADE)}</g>`)}${shape(fill)}`;

/**
 * A picture cut from separate pieces of paper, stacked back to front inside a white cut edge.
 * Each piece is [shape, printed detail that casts no shadow]. `edge` and `ink` are the widths of the
 * white edge and the outline inside it. fall() turns the shadow, for a picture that will be turned.
 */
export function cutPaper(pieces, { edge, ink, lift, layer, fall = (x, y) => [x, y] }) {
  const flat = (svg, c) => svg.replace(/(fill|stroke)="(?!none)[^"]*"/g, `$1="${c}"`);
  const whole = pieces.map(([shape]) => shape).join('');
  const swollen = (c, width, more = '') => `<g stroke="${c}" stroke-width="${width}" stroke-linejoin="round" ${more}>${
    flat(whole, c).replace(/stroke-width="([\d.]+)"/g, (_, own) => `stroke-width="${+own + width * 0.9}"`)}</g>`;
  const stack = pieces.map(([shape, print = ''], i) => (i ? shadows(...fall(...layer), (a) => `<g ${a}>${flat(shape, SHADE)}</g>`, 0.5) : '') + shape + print).join('');
  return `${shadows(...fall(...lift), (a) => swollen(SHADE, edge, a), 0.4)}${swollen('#fff', edge)}${swollen(INK, ink)}${stack}`;
}

// A star with uneven points.
export const starPoints = (points, inner, rx, ry, cx = 0, cy = 0) => Array.from({ length: points * 2 }, (_, i) => {
  const reach = i % 2 ? inner : [0.86, 1, 0.93][(i / 2) % 3];
  const angle = (Math.PI * i) / points;
  return `${(cx + reach * rx * Math.sin(angle)).toFixed(1)},${(cy - reach * ry * Math.cos(angle)).toFixed(1)}`;
}).join(' ');
export const star = (points, inner, rx, ry, fill, cx, cy, edge = '') => {
  const at = starPoints(points, inner, rx, ry, cx, cy);
  return lifted((c) => `<polygon points="${at}" fill="${c}" ${edge}/>`, fill);
};
export const rays = (cx, cy, count, fill, reach = 1500) => lifted((c) => Array.from({ length: count }, (_, i) => {
  const at = (turn) => {
    const a = (2 * Math.PI * (i + turn)) / count;
    return `${(cx + reach * Math.sin(a)).toFixed(0)},${(cy - reach * Math.cos(a)).toFixed(0)}`;
  };
  return `<polygon points="${cx},${cy} ${at(0.04)} ${at(0.56)}" fill="${c}"/>`;
}).join(''), fill, 3, 5);

const image = (viewBox, art, attrs = '') => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" ${attrs}>${art}</svg>`)}")`;
// The top edge of a paper hill. Stretched to the width of the screen, with flat colour below it.
const hill = (fill, path) => image('0 0 430 60', lifted((c) => `<path d="${path}" fill="${c}"/>`, fill, -2, -6), 'preserveAspectRatio="none"');
const WAVES = ['M0 34C60 2 120 4 185 28S330 58 430 12V62H0Z', 'M0 16C80 -2 140 40 220 42S360 20 430 34V62H0Z'];

/** Hands the artwork to pop.css as custom properties. Called once, at the start. */
export function hangPaper() {
  const { style } = document.documentElement;
  const put = (name, value) => style.setProperty(`--${name}`, value);
  put('depth', DEPTH);
  // A rim round lettering: rings of text-shadow, in ems so they follow the size of the text.
  const ring = (r, colour) => Array.from({ length: 20 }, (_, i) => `${(r * Math.cos((i * Math.PI) / 10)).toFixed(4)}em ${(r * Math.sin((i * Math.PI) / 10)).toFixed(4)}em 0 ${colour}`).join(',');
  put('letter-rim', `${ring(0.058, INK)},${ring(0.085, '#fff')},${ring(0.112, '#fff')}`);
  put('rays', image('0 0 1000 1400', rays(500, 200, 13, '#fff6a0')));
  put('rays-pink', image('0 0 1000 1400', rays(500, 200, 13, '#ff94cb')));
  put('grain', image('0 0 180 180', '<filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="4" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .3 0 0 0 0 .25 0 0 0 0 .25 .4 0 0 0 -.15"/></filter><rect width="180" height="180" filter="url(#n)"/>', 'width="180" height="180"'));
  for (const [name, colour, wave] of [
    ['blue', '#3cbcf5', 1], ['yellow', '#ffe500', 1], ['orange', '#ff8a1f', 0], ['magenta', '#d42a86', 1],
    ['floor-green', '#1c93d6', 0], ['floor-lilac', '#ff5fae', 0], ['floor-tomato', '#c4121f', 0],
  ]) put(`hill-${name}`, hill(colour, WAVES[wave]));
  put('medal', image('-200 -200 400 400', `${star(16, 0.82, 190, 190, '#ff8a1f')}${lifted((c) => `<circle r="134" fill="${c}"/>`, '#fff')}${lifted((c) => `<circle r="118" fill="${c}"/>`, '#3cbcf5', 3, 5)}`));
  for (const [name, back, front] of [['good', '#3cbcf5', '#a5e3ff'], ['bad', '#f0242e', '#ff8a1f']]) {
    put(`burst-${name}`, image('-100 -136 200 272', `<rect x="-100" y="-136" width="200" height="272" fill="${back}"/>${star(13, 0.66, 104, 112, front)}`, 'preserveAspectRatio="none"'));
  }
  put('rosette', image('-200 -200 400 400', `${star(16, 0.8, 190, 170, '#ffe500')}${star(16, 0.84, 154, 138, '#ff8a1f')}`));
  const crown = 'M4 56L0 12 23 32 45 2 67 32 90 12 86 56Z';
  put('crown', image('-10 -10 112 80', `${lifted((c) => `<path d="${crown}" fill="${c}" stroke="${c}" stroke-width="14" stroke-linejoin="round"/>`, '#fff')}<path d="${crown}" fill="#ffe500" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="45" cy="42" r="6" fill="#f0242e"/><circle cx="22" cy="45" r="4.5" fill="#3cbcf5"/><circle cx="68" cy="45" r="4.5" fill="#3cbcf5"/>`));
}
