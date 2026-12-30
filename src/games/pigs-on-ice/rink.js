// The ice and the players' tags, drawn with a pen. The 3D lays these pictures in its scene, and the flat version draws them as they are.
import { iconShape } from '../../art/icons.js';
import { RINGS, RINK } from './rules.js';

export const INK = '#111', MINE = '#ffe500'; // yellow marks your own pig
const ICE = [['#ffe500', '#ffb400'], ['#ff8a00', '#f0540a'], ['#f0242e', '#a50f2a']]; // outside in: each ring and its dots

export function disc(x, r, colour, [cx, cy] = [0, 0]) { x.fillStyle = colour; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
const circle = (x, r, wide) => { x.lineWidth = wide; x.strokeStyle = INK; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); };
/** Printer's dots inside a circle, growing where size(x, y) nears 1. */
function dots(x, r, step, colour, size) {
  x.save();
  x.beginPath(); x.arc(0, 0, r, 0, 7); x.clip();
  x.fillStyle = colour; x.beginPath();
  for (let row = 0; row * step * 0.5 < r * 2; row++) for (let col = 0; col * step < r * 2; col++) {
    const px = col * step - r + (row % 2 ? step / 2 : 0), py = row * step * 0.5 - r, dot = Math.max(0, Math.min(1, size(px, py))) * step * 0.52;
    if (dot > step * 0.05) { x.moveTo(px + dot, py); x.arc(px, py, dot, 0, 7); }
  }
  x.fill();
  x.restore();
}
export const words = (x, text, [cx, cy], size, colour = '#fff') => {
  x.font = `${size}px Bangers, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  x.lineWidth = size * 0.2; x.strokeStyle = INK; x.strokeText(text, cx, cy); x.fillStyle = colour; x.fillText(text, cx, cy);
};

/** The ice from above, with the middle at 0, 0. */
export function drawRink(x) {
  disc(x, RINK, '#e9fbff');
  dots(x, RINK - 0.1, 0.42, '#7fdcff', (a, b) => (Math.hypot(a, b) - 5) / 3.4);
  [...RINGS].reverse().forEach(([r], i) => { disc(x, r, ICE[i][0]); dots(x, r, 0.34, ICE[i][1], (a, b) => (b / r) * 0.9 - 0.1); circle(x, r, 0.13); });
  RINGS.forEach(([r, points], i) => {
    const at = i && (r + RINGS[i - 1][0]) / 2;
    for (const side of at ? [-1, 1] : [1]) words(x, points, [at * side, 0.1], i ? 1.5 : 2.2);
  });
  x.strokeStyle = '#33bdf7'; x.lineCap = 'round'; x.lineWidth = 0.1; // scratches
  for (let i = 0; i < 16; i++) { const a = i * 2.4; x.beginPath(); x.arc(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 5.6 + (i % 4) * 0.35, a, a + 0.16 + (i % 3) * 0.07); x.stroke(); }
}

/** A round tag with a player's icon, 24 across with its middle at 0, 0. Yours is yellow. */
export function drawTag(x, { icon, name }, mine) {
  disc(x, 12, INK); disc(x, 10.2, mine ? MINE : '#fff'); x.fillStyle = INK;
  const shape = iconShape(icon);
  if (!shape) { x.font = '16px Bangers, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText([...name][0]?.toUpperCase() ?? '?', 0, 1); return; }
  x.save(); x.scale(0.6, 0.6); x.translate(-12, -12);
  for (const [, d] of shape.matchAll(/ d="([^"]+)"/g)) {
    if (d.startsWith('M6.5 9h10')) { x.strokeStyle = '#fff'; x.lineWidth = 1.8; x.stroke(new Path2D(d)); } else x.fill(new Path2D(d)); // the white line on a pint
  }
  for (const [, cx, cy, r] of shape.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g)) {
    x.beginPath(); x.arc(cx, cy, r, 0, 7);
    if (r > 5) { x.lineWidth = 2.6; x.strokeStyle = INK; x.stroke(); } else x.fill(); // the rings of a dartboard
  }
  x.restore();
}
