// Paints the wallpapers, pictures, pigs, card pictures and gilt pieces of the wallpaper style, stroke by stroke.
// It runs in a browser page opened by scripts/wallpapers.mjs, which saves each one as an image, so phones never do.
// All of it is our own. Nothing is traced or copied from another wallpaper.
import { DOWN, UP } from '/src/art/arrow-shape.js';
import { PAIR } from '/src/art/dice-shape.js';
import { flatPicture, flatTrophy } from '/src/art/flat.js';

const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const PIG = {
  body: 'M37 60C42 38 66 27 100 27C140 25 169 37 174 62C177 80 171 94 160 101L158 127H142L139 108C122 112 98 112 83 108L80 127H64L61 101C52 97 47 92 43 85C34 87 23 85 18 79C16 74 16 66 18 61C24 55 32 56 37 60Z',
  ear: 'M55 45C48 30 55 20 64 17C74 26 77 38 70 50C65 51 59 49 55 45Z', tail: 'M174 60C187 58 192 45 183 42C174 41 176 55 190 54', eye: [46, 62], lines: 'M23 68V74M29 67V73M27 81C34 83 39 81 42 77M83 108C80 100 80 94 82 88M139 108C143 100 144 94 143 88',
};
const PINT = { glass: 'M58 30H142L131 130H69Z', beer: 'M61 48H139L130 126H70Z', foam: 'M54 44C46 30 60 20 70 25C74 11 94 9 100 19C110 8 130 12 130 25C146 20 154 34 146 45C140 54 132 48 126 50C120 60 110 52 104 50C96 56 90 50 84 50C74 58 58 54 54 44Z', lines: 'M78 64L82 112M100 64V112M122 64L118 112' };
const CUP = { body: 'M75 10Q76 2 84 2H116Q124 2 125 10L135 84H65Z', rim: 'M62 82H138Q145 82 145 89T138 96H62Q55 96 55 89T62 82Z', coins: [[139, 94], [158, 112], [130, 121]] };

const mix = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const x = p(a), y = p(b); return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`; };
/** One brush stroke: a few bristles side by side, some of them running dry. */
function brush(c, r, [x0, y0], [x1, y1], [x2, y2], width, colour, alpha = 0.5) {
  const n = Math.max(3, Math.round(width / 0.9)), a = Math.atan2(y2 - y0, x2 - x0) + Math.PI / 2;
  c.strokeStyle = colour; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const d = (i / (n - 1) - 0.5) * width, dx = Math.cos(a) * d, dy = Math.sin(a) * d, end = 0.75 + r() * 0.25;
    c.globalAlpha = alpha * (0.35 + r() * 0.65); c.lineWidth = 0.6 + r() * 1.1;
    c.beginPath(); c.moveTo(x0 + dx * 0.4, y0 + dy * 0.4); c.quadraticCurveTo(x1 + dx, y1 + dy, x0 + (x2 - x0) * end + dx * 0.5, y0 + (y2 - y0) * end + dy * 0.5); c.stroke();
  }
  c.globalAlpha = 1;
}
/** A leaf in gouache: flat colour, a shaded half, strokes out from the middle, then a loaded highlight. */
function leaf(c, r, x, y, angle, length, width, { dark, mid, light, glow, rib }, lobes = 0) {
  const bend = (r() - 0.5) * 0.5, N = 26, left = [], right = [], spine = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, w = (lobes ? (0.55 + 0.45 * Math.abs(Math.sin(t * Math.PI * lobes))) * Math.sin(Math.PI * Math.min(1, t * 0.94 + 0.05)) ** 0.6 : Math.sin(Math.PI * t ** 0.82) ** 0.9) * width / 2 * (0.95 + r() * 0.08);
    const px = t * length, py = bend * length * t * t * 0.7; spine.push([px, py]); left.push([px, py - w]); right.push([px, py + w]);
  }
  const shape = (list) => { const p = new Path2D(); list.forEach(([a, b], i) => (i ? p.lineTo(a, b) : p.moveTo(a, b))); p.closePath(); return p; };
  c.save(); c.translate(x, y); c.rotate(angle);
  const whole = shape([...left, ...right.slice().reverse()]);
  c.fillStyle = mid; c.fill(whole); c.save(); c.clip(whole);
  c.fillStyle = dark; c.globalAlpha = 0.75; c.fill(shape([...spine, ...right.slice().reverse()])); c.globalAlpha = 1;
  for (let i = 1; i < 11; i++) for (const side of [-1, 1]) {
    const t = i / 11.5, k = Math.floor(t * N), [sx, sy] = spine[k], reach = width * 0.55;
    brush(c, r, [sx, sy], [sx + length * 0.08, sy + side * reach * 0.5], [sx + length * 0.2, sy + side * reach], length * 0.05, side < 0 ? (r() < 0.6 ? light : mid) : (r() < 0.5 ? mid : dark), 0.55);
  }
  if (r() < 0.75) brush(c, r, [length * 0.16, -width * 0.12], [length * 0.45, -width * 0.36], [length * 0.86, bend * length * 0.5 - width * 0.06], width * 0.2, glow, 0.75);
  c.strokeStyle = rib ?? light; c.globalAlpha = 0.8; c.lineWidth = Math.max(0.8, width * 0.045); c.beginPath(); spine.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.stroke();
  if (width > 15) { c.lineWidth *= 0.6; for (let i = 1; i < 6; i++) for (const s of [-1, 1]) { const [a, b] = spine[Math.floor(i / 6.5 * N)]; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + length * 0.06, b + s * width * 0.2, a + length * 0.13, b + s * width * 0.34); c.stroke(); } }
  c.restore(); c.restore(); c.globalAlpha = 1;
}
function stem(c, r, points, width, dark, light) {
  const line = (dx, w, colour, alpha) => { c.globalAlpha = alpha; c.strokeStyle = colour; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x + dx, y) : c.moveTo(x + dx, y))); c.stroke(); c.globalAlpha = 1; };
  line(0, width, dark, 1); line(-width * 0.2, width * 0.35, light, 0.8);
}
function acorn(c, r, x, y, a, s) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  const nut = new Path2D('M-9 0C-10 16-4 25 0 29C4 25 10 16 9 0Z'), cap = new Path2D('M-12 1C-12-10 12-10 12 1C8 5-8 5-12 1Z');
  c.fillStyle = '#a8773f'; c.fill(nut); c.save(); c.clip(nut); for (let i = 0; i < 9; i++) brush(c, r, [-8 + i * 2, 0], [-9 + i * 2.2, 12], [-3 + i * 0.8, 28], 2, ['#6d4526', '#8b5c30', '#c79554', '#e9c78c'][Math.min(3, Math.floor((8 - i) / 2.3))], 0.6); c.restore();
  c.fillStyle = '#6a4a37'; c.fill(cap); for (let i = 0; i < 26; i++) { c.fillStyle = r() < 0.5 ? '#937059' : '#4a3126'; c.globalAlpha = 0.8; c.beginPath(); c.arc(-10 + r() * 20, -6 + r() * 8, 1.2, 0, 7); c.fill(); } c.restore(); c.globalAlpha = 1;
}
function hop(c, r, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (let row = 6; row >= 0; row--) { const w = [7, 11, 13, 13, 11, 8, 4][row], n = [2, 3, 4, 4, 3, 2, 1][row]; for (let i = 0; i < n; i++) { const px = n > 1 ? -w + (2 * w * i) / (n - 1) : 0; leaf(c, r, px * 0.6, row * 6 - 4, Math.PI / 2 - px * 0.035, 15, 11, { dark: '#7d8a3a', mid: '#a9b155', light: '#d3d387', glow: '#f3ecb4', rib: '#8c9340' }); } }
  c.restore();
}
function barley(c, r, x, y, a, s) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); const p = { dark: '#9a6a22', mid: '#c8963a', light: '#e8c26a', glow: '#fff0bd', rib: '#a87830' };
  c.strokeStyle = '#d9b05c'; c.lineWidth = 0.8; for (let i = 0; i < 9; i++) for (const d of [-1, 1]) { c.beginPath(); c.moveTo(i * 7, d * 4); c.quadraticCurveTo(i * 7 + 24, d * 9, i * 7 + 46, d * 14); c.stroke(); }
  for (let i = 0; i < 9; i++) for (const d of [-1, 1]) leaf(c, r, i * 7, 0, d * 0.42, 17, 7, p);
  c.restore();
}
/** Honesty, the money plant: papery seed pods like silver coins. */
function pod(c, r, x, y, a, s) {
  c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.lineTo(8 * s, 0); c.strokeStyle = '#c9b483'; c.lineWidth = 1.6; c.stroke(); c.translate(24 * s, 0); c.scale(s, s);
  const p = new Path2D(); p.ellipse(0, 0, 17, 15, 0, 0, 7); c.fillStyle = '#ddd5bd'; c.globalAlpha = 0.86; c.fill(p); c.save(); c.clip(p);
  for (let i = 0; i < 18; i++) { const t = -16 + r() * 32; brush(c, r, [t, -14], [t + 5, 0], [t, 14], 5, ['#fbf6e6', '#eee6cf', '#d8cfb4', '#c3c9c6', '#fffdf5'][Math.floor(r() * 5)], 0.36); } c.restore();
  c.globalAlpha = 1; c.strokeStyle = '#a58c55'; c.lineWidth = 1.3; c.stroke(p); c.beginPath(); c.moveTo(17, 0); c.lineTo(21, 0); c.stroke();
  for (const [sx, sy] of [[-6, -4], [3, 5], [5, -5]]) { c.fillStyle = '#a8946a'; c.globalAlpha = 0.5; c.beginPath(); c.ellipse(sx, sy, 2.2, 1.6, 0.4, 0, 7); c.fill(); } c.restore(); c.globalAlpha = 1;
}
/** Fills a shape with strokes that follow a direction, from shadow to light. */
function paint(c, r, path, box, base, colours, angle, size, count, alpha = 0.5) {
  const p = new Path2D(path); c.fillStyle = base; c.fill(p); c.save(); c.clip(p); const [x, y, w, h] = box;
  for (let i = 0; i < count; i++) { const px = x + r() * w, py = y + r() * h, t = (py - y) / h + (r() - 0.5) * 0.35, a = typeof angle === 'function' ? angle((px - x) / w, (py - y) / h) : angle + (r() - 0.5) * 0.4, l = size * (1.5 + r());
    brush(c, r, [px, py], [px + Math.cos(a) * l * 0.5, py + Math.sin(a) * l * 0.5 + 1.5], [px + Math.cos(a) * l, py + Math.sin(a) * l], size * 0.5, colours[Math.max(0, Math.min(colours.length - 1, Math.floor(t * colours.length)))], alpha); }
  c.restore();
}
function paintPig(c, r, x, y, s, flip = false) {
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); c.translate(-100, -75);
  c.strokeStyle = '#a8645c'; c.lineWidth = 5; c.lineCap = 'round'; c.stroke(new Path2D(PIG.tail)); c.strokeStyle = '#e2a596'; c.lineWidth = 2; c.stroke(new Path2D(PIG.tail));
  const flank = ['#fbe0cd', '#f5cab6', '#e9ae9c', '#d79184', '#b9716b', '#8e5254'];
  paint(c, r, PIG.body, [14, 24, 164, 104], '#e0a294', flank, (u, v) => (v - 0.35) * 1.6 + (u - 0.5) * 0.9, 9, 330, 0.5);
  c.save(); c.clip(new Path2D(PIG.body)); for (let i = 0; i < 16; i++) brush(c, r, [70 + r() * 80, 33 + r() * 8], [90 + r() * 60, 30], [100 + r() * 60, 38 + r() * 6], 5, '#fff3e4', 0.4); for (let i = 0; i < 12; i++) brush(c, r, [78 + r() * 8, 66 + r() * 30], [76, 90], [82, 112], 4, '#9a5a58', 0.28); for (const lx of [64, 142]) { c.fillStyle = '#5d3a3a'; c.globalAlpha = 0.85; c.fillRect(lx - 2, 119, 22, 10); c.globalAlpha = 1; } c.restore();
  paint(c, r, PIG.ear, [48, 16, 28, 34], '#cf8a80', ['#f7d2c0', '#dc9a8e', '#a9625f'], 1.2, 7, 40, 0.55);
  c.strokeStyle = '#8a4a4a'; c.lineWidth = 1.6; c.globalAlpha = 0.65; c.stroke(new Path2D(PIG.lines)); c.stroke(new Path2D(PIG.ear)); c.globalAlpha = 1;
  c.fillStyle = '#2b1a1a'; c.beginPath(); c.ellipse(46, 62, 3.4, 3, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(45, 60.8, 1.1, 0, 7); c.fill(); c.restore();
}
const CLOTH = 'M66 38C84 31 107 31 125 38C131 62 131 88 126 113C107 119 84 119 65 113C61 88 61 62 66 38Z';
/** The same pig facing the other way, in a racing cloth with a 1 on it. */
function paintRacer(c, r, x, y, s) {
  paintPig(c, r, x, y, s, true);
  c.save(); c.translate(x, y); c.scale(s, s); c.translate(-100, -75);
  paint(c, r, CLOTH, [60, 30, 72, 92], '#e9dcc0', ['#fffaf0', '#fbf1dc', '#efe2c6', '#d5c19c', '#b89f78'], (u, v) => 1.5 + (u - 0.5) * 0.5, 9, 170, 0.45);
  c.strokeStyle = '#2b1c18'; c.lineJoin = c.lineCap = 'round'; c.lineWidth = 3; c.stroke(new Path2D(CLOTH)); c.lineWidth = 8; c.stroke(new Path2D('M84 60L98 50V98M84 98H112')); c.restore();
}
/** Three round leaves with a pale mark across each, as on lucky clover. */
function clover(c, r, a, s, p) {
  for (const d of [-1.9, 0, 1.9]) { c.save(); c.rotate(a + d); c.scale(s, s); leaf(c, r, 0, 0, 0, 25, 25, p); c.strokeStyle = p.glow; c.globalAlpha = 0.75; c.lineWidth = 1.8; c.beginPath(); c.moveTo(12, -8); c.quadraticCurveTo(18, 0, 12, 8); c.stroke(); c.restore(); }
}
/** A clover flower: a ball of small petals. */
function blossom(c, r, s) {
  c.save(); c.scale(s, s); for (const [n, length] of [[15, 19], [11, 14], [7, 9]]) for (let i = 0; i < n; i++) leaf(c, r, 0, 0, i * 6.283 / n + n, length, 6, { dark: '#a44a55', mid: '#c9727a', light: '#e5a3a0', glow: '#fde3d6' }); c.restore();
}
/** A winner's rosette: a pleated ribbon with two tails. */
function rosette(c, r, s) {
  c.save(); c.scale(s, s);
  for (const d of [0.32, -0.32]) { c.save(); c.rotate(d); paint(c, r, 'M-8 8H8V52L0 45L-8 52Z', [-8, 8, 16, 44], '#9c3428', ['#d9694f', '#b8452f', '#7d2620'], 1.57, 8, 40, 0.5); c.restore(); }
  for (let i = 0; i < 16; i++) { c.save(); c.rotate(i * 0.3927); paint(c, r, 'M0 0L24 -5.500Q27 0 24 5.500Z', [0, -6, 26, 12], '#a83a2c', ['#e58468', '#c4523c', '#7d2620'], 0, 7, 14, 0.5); c.restore(); }
  paint(c, r, 'M-12 0a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z', [-12, -12, 24, 24], '#ecd9ae', ['#fff8e4', '#f0dfb6', '#c4a263'], 0.4, 6, 40, 0.5); c.strokeStyle = '#7d5a20'; c.lineWidth = 1.2; c.stroke(new Path2D('M-12 0a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z')); c.restore();
}
/** A pair of bone dice with gilt edges, one of them showing its pig. */
function paintDice(c, r, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.translate(-104, -76); c.lineJoin = c.lineCap = 'round';
  const line = (d, colour, width) => { c.strokeStyle = colour; c.lineWidth = width; c.stroke(new Path2D(d)); };
  for (const [d, box] of [[PAIR[1], [102, 48, 80, 80]], [PAIR[0], [18, 14, 100, 100]]]) {
    c.save(); c.translate(4, 6); c.globalAlpha = 0.4; c.fillStyle = '#120a04'; c.fill(new Path2D(d.body)); c.restore();
    paint(c, r, d.body, box, '#efe0bd', ['#fffaf0', '#fbf1dc', '#f0e2c2', '#d9c49a', '#b3976a'], (u, v) => 0.7 + (u - v) * 0.5, 10, 210, 0.45);
    line(d.body, '#6e5122', 5); line(d.body, '#d9b565', 2.6);
    for (const p of d.pips ?? []) { c.fillStyle = '#2f4a3a'; c.fill(new Path2D(p)); }
    if (d.head) {
      paint(c, r, `${d.ears}Z`, [28, 20, 80, 40], '#cf8a80', ['#f0c0b0', '#cf8a80', '#a9625f'], 1.2, 6, 30, 0.5); line(d.ears, '#6b3434', 2.4);
      paint(c, r, d.head, [40, 38, 60, 60], '#e2a698', ['#fbe0cd', '#f5cab6', '#e9ae9c', '#d08a7e', '#b0685f'], 0.6, 8, 110, 0.5); line(d.head, '#6b3434', 2.4);
      paint(c, r, d.muzzle, [55, 62, 34, 24], '#f0c2b2', ['#fbe3d6', '#efbfae', '#d3958a'], 0.2, 6, 34, 0.5); line(d.muzzle, '#6b3434', 2.2);
      c.fillStyle = '#2b1a1a'; for (const p of [...d.eyes, ...d.nostrils]) c.fill(new Path2D(p));
    }
  }
  c.restore();
}
/** Two painted wooden arrows with gilt edges: up, with its pig, and down. */
function paintArrows(c, r, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.translate(-101, -70); c.lineJoin = c.lineCap = 'round';
  const line = (d, colour, width) => { c.strokeStyle = colour; c.lineWidth = width; c.stroke(new Path2D(d)); };
  for (const [d, box, base, colours] of [[DOWN, [108, 40, 86, 86], '#a8432f', ['#d9826a', '#bf5a42', '#a8432f', '#7f2c22']], [UP, [6, 4, 130, 130], '#4d7a5c', ['#a9cba4', '#7ba884', '#5a8a69', '#3f6a50', '#2e5140']]]) {
    c.save(); c.translate(4, 6); c.globalAlpha = 0.4; c.fillStyle = '#120a04'; c.fill(new Path2D(d.body)); c.restore();
    paint(c, r, d.body, box, base, colours, (u, v) => 1.5 + (u - v) * 0.3, 10, 230, 0.45); line(d.body, '#6e5122', 5); line(d.body, '#d9b565', 2.6);
  }
  paint(c, r, `${UP.ears}Z`, [40, 38, 60, 40], '#cf8a80', ['#f0c0b0', '#cf8a80', '#a9625f'], 1.2, 6, 30, 0.5); line(UP.ears, '#6b3434', 2.4);
  paint(c, r, UP.head, [44, 52, 58, 58], '#e2a698', ['#fbe0cd', '#f5cab6', '#e9ae9c', '#d08a7e', '#b0685f'], 0.6, 8, 110, 0.5); line(UP.head, '#6b3434', 2.4);
  paint(c, r, UP.muzzle, [56, 76, 34, 24], '#f0c2b2', ['#fbe3d6', '#efbfae', '#d3958a'], 0.2, 6, 34, 0.5); line(UP.muzzle, '#6b3434', 2.2);
  c.fillStyle = '#2b1a1a'; for (const p of [...UP.eyes, ...UP.nostrils]) c.fill(new Path2D(p));
  c.restore();
}
/** Wisteria: a hanging bunch, wide at the top and pointed at the bottom, paler where it's newest. */
function wisteria(c, r, s, lean = 0) {
  c.save(); c.scale(s, s); c.rotate(lean); stem(c, r, [[0, -58], [1, -20], [0, 30], [2, 66]], 2.4, '#6b7a4c', '#a9b880');
  const buds = [];
  for (let i = 0; i < 13; i++) { const t = i / 12, wide = 25 * (1 - t) ** 0.75 + 2; for (let k = 0; k < Math.max(1, Math.round(wide / 6)); k++) buds.push([(k - (Math.max(1, Math.round(wide / 6)) - 1) / 2) * 11.5 + (i % 2 ? 3 : -3) + (r() - 0.5) * 3, -52 + i * 9.6, t]); }
  for (const [x, y, t] of buds) {
    const k = 0.92 - t * 0.42; c.save(); c.translate(x, y); c.rotate((r() - 0.5) * 0.6); c.scale(k, k);
    paint(c, r, 'M0 -8C8 -10 13 -3 10 4C7 9 -7 9 -10 4C-13 -3 -8 -10 0 -8Z', [-12, -10, 24, 20], '#a79bd0', ['#ded7f2', '#c0b5e2', '#9f92cb'], 1.2, 6, 14, 0.55);
    paint(c, r, 'M0 0C6 0 8 6 5 11C2 14 -2 14 -5 11C-8 6 -6 0 0 0Z', [-8, 0, 16, 14], '#6f5fae', ['#8f80c6', '#6f5fae', '#54468f'], 1.5, 5, 9, 0.55);
    c.fillStyle = '#f3e3a8'; c.beginPath(); c.arc(0, -1, 2, 0, 7); c.fill(); c.restore();
  }
  c.restore();
}
/** A foxglove: a spire of bells, biggest at the bottom, all hanging to one side or the other. */
function foxglove(c, r, s, flip = 1) {
  c.save(); c.scale(s * flip, s); stem(c, r, [[0, 60], [2, 10], [0, -40], [4, -84]], 3, '#5e7a4c', '#a9c088');
  for (let i = 0; i < 4; i++) { c.fillStyle = '#8fa86c'; c.beginPath(); c.ellipse(4 + (i % 2 ? 3 : -3), -76 - i * 4, 3.4 - i * 0.4, 4.6 - i * 0.6, 0, 0, 7); c.fill(); }
  for (let i = 0; i < 11; i++) {
    const k = 0.45 + i * 0.065; c.save(); c.translate(1 + (i % 2 ? 2 : -2), -72 + i * 10.5); c.rotate((i % 2 ? -1 : 1) * (0.72 - i * 0.012)); c.scale(k, k);
    paint(c, r, 'M-4 0C-9 10-9 20-14 33C-10 40 10 40 14 33C9 20 9 10 4 0Z', [-14, 0, 28, 38], '#c5709a', ['#8f4574', '#b55e8c', '#d488ab', '#efb6c8'], 1.57, 9, 34, 0.55);
    c.fillStyle = '#f7dfe2'; c.beginPath(); c.ellipse(0, 33.500, 11.5, 4, 0, 0, 7); c.fill(); c.fillStyle = '#7d2f5c'; for (const [a, b] of [[-5, 33], [1, 35], [5, 32.5]]) { c.beginPath(); c.arc(a, b, 1.3, 0, 7); c.fill(); }
    c.fillStyle = '#6f8b58'; c.beginPath(); c.ellipse(0, 0, 5.5, 3.6, 0, 0, 7); c.fill(); c.restore();
  }
  c.restore();
}
function magpie(c, r, x, y, s, flip) {
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s);
  paint(c, r, 'M-20 8C-50 22-84 44-104 66C-98 72-88 70-80 64C-56 50-26 36-4 24Z', [-104, 5, 104, 66], '#12202e', ['#1e4a63', '#123b4a', '#0d1a26', '#2b6b74'], 2.6, 10, 90, 0.6);
  paint(c, r, 'M-26 12C-24-12 4-26 26-22C38-12 34 14 18 28C2 38-22 34-26 12Z', [-26, -24, 64, 60], '#efe8d8', ['#fffaf0', '#f4ecdc', '#d8cdb8', '#aea48f'], 2.2, 8, 110, 0.5);
  paint(c, r, 'M10-18C8-36 26-46 40-40C50-36 52-26 48-20C42-8 32-2 20-4C8 0 6-10 10-18Z', [6, -46, 48, 46], '#0e151f', ['#2c4a66', '#141f2d', '#0a0f17', '#1c3040'], 2.4, 7, 70, 0.55);
  c.fillStyle = '#1a1a1e'; c.beginPath(); c.moveTo(48, -34); c.quadraticCurveTo(62, -33, 68, -26); c.quadraticCurveTo(58, -25, 48, -24); c.fill();
  paint(c, r, 'M12-8C-8-14-34 0-50 24C-30 30-6 24 8 10C16 4 18-4 12-8Z', [-50, -14, 68, 44], '#17263a', ['#fbf5e8', '#3c78a0', '#1f4a72', '#0f1d2e'], 2.7, 9, 100, 0.6);
  c.strokeStyle = '#0a1019'; c.lineWidth = 1.2; c.globalAlpha = 0.7; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(6 - i * 4, 4 + i * 2); c.quadraticCurveTo(-18 - i * 3, 14 + i, -44 + i * 5, 23 + i * 0.6); c.stroke(); } c.globalAlpha = 1;
  c.fillStyle = '#f6efdf'; c.beginPath(); c.arc(38, -31, 2.7, 0, 7); c.fill(); c.fillStyle = '#0b0b0d'; c.beginPath(); c.arc(38.4, -31, 1.7, 0, 7); c.fill();
  c.strokeStyle = '#2a2320'; c.lineWidth = 2; for (const lx of [-2, 8]) { c.beginPath(); c.moveTo(lx, 30); c.lineTo(lx + 2, 44); c.stroke(); } c.restore();
}
function coin(c, r, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); const p = new Path2D(); p.arc(0, 0, 14, 0, 7); c.fillStyle = '#c4902f'; c.fill(p); c.save(); c.clip(p); for (let i = 0; i < 22; i++) { const t = -13 + r() * 26; brush(c, r, [t, -13], [t + 3, 0], [t - 5, 13], 4, t < -3 ? '#fbe6a4' : t < 5 ? '#e0b14c' : '#8d5f1c', 0.5); } c.restore(); c.strokeStyle = '#7b5319'; c.lineWidth = 1.4; c.stroke(p); c.beginPath(); c.arc(0, 0, 10, 0, 7); c.globalAlpha = 0.6; c.stroke(); c.restore(); c.globalAlpha = 1; }

const W = 390, H = 560;
const PAPERS = {
  // Hot to Trot: clover, rosettes and pigs in racing cloths, on straw.
  clover: { ground: '#ecd6a2', draw(add) {
    const r = seeded(83), P = { dark: '#5a7a3a', mid: '#7a9850', light: '#a9bd74', glow: '#e6ecb8' }, Q = { dark: '#7c8a45', mid: '#9ca75c', light: '#c3c883', glow: '#f1efc4' };
    vines(add, r, [[78, 28, 0.5], [272, 30, 3.4]], ['#7a7a3c', '#b9b56a'], (x, y, a, i) => { const p = r() < 0.6 ? P : Q; add(x, y, (c, q) => (i % 4 === 1 ? blossom(c, q, 1) : clover(c, q, a, 0.95 + q() * 0.25, p))); });
    add(176, 165, (c, q) => paintRacer(c, q, 0, 0, 0.72)); add(356, 440, (c, q) => paintRacer(c, q, 0, 0, 0.72));
    for (const [x, y] of [[352, 170], [170, 420]]) add(x, y, (c, q) => rosette(c, q, 0.95));
  } },
  // Liar's Dice: foxgloves, for slyness, and dice, on aubergine.
  foxglove: { ground: '#33263d', draw(add) {
    const r = seeded(71), P = { dark: '#3d5a48', mid: '#567660', light: '#87a585', glow: '#c9d8b4' }, Q = { dark: '#4c4668', mid: '#655d85', light: '#9389ab', glow: '#cdc4d8' };
    vines(add, r, [[92, 26, 2.2], [288, 30, 5.1]], ['#5e6b4c', '#a5b088'], (x, y, a) => { const p = r() < 0.55 ? P : Q; add(x, y, (c, q) => leaf(c, q, 0, 0, a, 44 + q() * 12, 21, p)); });
    for (const [x, y, s, flip] of [[36, 130, 0.95, 1], [196, 300, 1.05, -1], [364, 330, 0.95, 1], [236, 40, 0.95, 1], [110, 500, 1, -1]]) add(x, y, (c, q) => foxglove(c, q, s, flip));
    add(172, 158, (c, q) => paintDice(c, q, 0, 0, 0.62)); add(330, 475, (c, q) => paintDice(c, q, 0, 0, 0.62));
  } },
  // Higher / Lower: wisteria, which climbs up and hangs down, and arrows, on pale duck-egg blue.
  wisteria: { ground: '#cddcd8', draw(add) {
    const r = seeded(59), P = { dark: '#5f7f4c', mid: '#7f9f62', light: '#a9c084', glow: '#e3ecc2' }, Q = { dark: '#7f9a78', mid: '#9cb592', light: '#bfd0b0', glow: '#ecf2da' };
    vines(add, r, [[96, 28, 1.1], [290, 26, 4.2]], ['#7d6a4a', '#b8a278'], (x, y, a) => { const p = r() < 0.6 ? P : Q; add(x, y, (c, q) => leaf(c, q, 0, 0, a, 42 + q() * 12, 17, p)); });
    for (const [x, y, s, lean] of [[40, 120, 1, 0.05], [204, 292, 1.1, -0.05], [364, 322, 1, 0.04], [232, 44, 0.95, 0.03], [112, 486, 1.05, -0.04]]) add(x, y, (c, q) => wisteria(c, q, s, lean));
    add(176, 158, (c, q) => paintArrows(c, q, 0, 0, 0.62)); add(330, 474, (c, q) => paintArrows(c, q, 0, 0, 0.62));
  } },
  // Everywhere outside a game: willow and small flowers, in two greens on cream.
  willow: { ground: '#f1ead7', draw(add) {
    const r = seeded(41), placed = [], flow = (x, y) => Math.sin((2 * Math.PI * x) / W + 1) * 0.9 + Math.sin((2 * Math.PI * y) / H * 2) * 0.8 - 1.1;
    const far = (x, y, d) => placed.every(([a, b, e]) => { const dx = Math.min(Math.abs(a - x), W - Math.abs(a - x)), dy = Math.min(Math.abs(b - y), H - Math.abs(b - y)); return dx * dx + dy * dy > ((d + e) / 2) ** 2; });
    for (let i = 0; i < 30; i++) { const x = r() * W, y = r() * H; if (!far(x, y, 60)) continue; placed.push([x, y, 25]); add(x, y, (c, q) => { for (let k = 0; k < 5; k++) { const a = k * 1.257 + 0.3; leaf(c, q, Math.cos(a) * 2, Math.sin(a) * 2, a, 11, 10, { dark: '#c98f86', mid: '#e2b3a5', light: '#f3d6c8', glow: '#fff5ea' }); } c.fillStyle = '#c79a3e'; c.beginPath(); c.arc(0, 0, 3, 0, 7); c.fill(); }); }
    const A = { dark: '#5f7f6b', mid: '#7f9c83', light: '#a5bb9d', glow: '#d3dcc0' }, B = { dark: '#93a06c', mid: '#aeb98a', light: '#cbd2ab', glow: '#ecedd2' };
    for (let i = 0; i < 6000; i++) { const x = r() * W, y = r() * H, a = flow(x, y) + (r() < 0.5 ? 0.45 : -0.45), mx = x + Math.cos(a) * 17, my = y + Math.sin(a) * 17; if (!far(mx, my, 17)) continue; placed.push([mx, my, 17]); const l = 34 + r() * 12, p = r() < 0.6 ? A : B; add(x, y, (c, q) => leaf(c, q, 0, 0, a, l, 10.5, p)); }
  } },
  // Hogwash: pigs under an oak, in plum and blush.
  oak: { ground: '#dccbc7', draw(add) {
    const r = seeded(12), P = { dark: '#6d3f4b', mid: '#8b5966', light: '#b58690', glow: '#efdcd6' }, Q = { dark: '#96656c', mid: '#b48489', light: '#d0a9a8', glow: '#f8ebe4' };
    vines(add, r, [[70, 26, 0], [265, 30, 2.6]], ['#7a4c54', '#b58a88'], (x, y, a, i) => { const p = r() < 0.55 ? P : Q; add(x, y, (c, q) => leaf(c, q, 0, 0, a, 50 + q() * 16, 32, p, 3.5)); if (i % 3 === 0) add(x, y, (c, q) => acorn(c, q, Math.cos(a + 0.9) * 14, Math.sin(a + 0.9) * 14, 0.2, 0.8)); });
    add(168, 150, (c, q) => paintPig(c, q, 0, 0, 0.72)); add(352, 420, (c, q) => paintPig(c, q, 0, 0, 0.72, true));
  } },
  // One More Round: hops and barley at night.
  hops: { ground: '#1d3a35', draw(add) {
    const r = seeded(29), P = { dark: '#2f5a3e', mid: '#4b7a4c', light: '#86a765', glow: '#cddb98' }, Q = { dark: '#1f4c45', mid: '#2f665a', light: '#5a9080', glow: '#a5c9b0' };
    for (const [x, y, a] of [[40, 200, -1], [240, 60, -2.1], [190, 420, -0.9], [370, 330, -2]]) add(x, y, (c, q) => { stem(c, q, [[-Math.cos(a) * 60, -Math.sin(a) * 60], [0, 0]], 2.4, '#8b6a2a', '#d9b05c'); barley(c, q, 0, 0, a, 1.15); });
    vines(add, r, [[95, 34, 0.8], [292, 28, 3.6]], ['#54733c', '#a4b868'], (x, y, a, i) => { const p = r() < 0.6 ? P : Q; add(x, y, (c, q) => { for (const d of [-0.75, 0.75, 0]) leaf(c, q, 0, 0, a + d, d ? 32 : 46, d ? 19 : 25, p); }); if (i % 2) add(x, y, (c, q) => hop(c, q, Math.cos(a + 1.3) * 20, Math.sin(a + 1.3) * 14 + 8, 0.95)); });
  } },
  // Spoof: magpies, coins, and honesty, whose seed pods look like money.
  honesty: { ground: '#24394f', draw(add) {
    const r = seeded(57), P = { dark: '#2c5a5c', mid: '#427676', light: '#76a398', glow: '#bcd4bf' };
    vines(add, r, [[60, 30, 1.6], [262, 34, 4.4]], ['#8a7445', '#d6c08a'], (x, y, a, i) => { if (i % 4 === 1) add(x, y, (c, q) => leaf(c, q, 0, 0, a, 46, 25, P)); else add(x, y, (c, q) => pod(c, q, 0, 0, a, 0.95 + q() * 0.3)); });
    add(176, 175, (c, q) => magpie(c, q, 0, 0, 0.95)); add(345, 455, (c, q) => magpie(c, q, 0, 0, 0.95, true));
    for (const [x, y] of [[250, 146], [150, 330], [30, 440], [262, 418], [205, 520]]) add(x, y, (c, q) => coin(c, q, 0, 0, 0.85));
  } },
};
/** Climbing stems with sprigs to each side, that join up top to bottom. */
function vines(add, r, stems, [dark, light], tip) {
  for (const [x0, sway, phase] of stems) {
    const at = (y) => x0 + sway * Math.sin((2 * Math.PI * y) / H + phase) + sway * 0.4 * Math.sin((4 * Math.PI * y) / H);
    add(0, 0, (c, q) => stem(c, q, Array.from({ length: 81 }, (_, i) => { const y = (i / 80) * (H + 4) - 2; return [at(y), y]; }), 4.2, dark, light));
    for (let i = 0; i < 9; i++) {
      const y = (i + 0.5) * (H / 9), side = i % 2 ? 1 : -1, x = at(y), a = -Math.PI / 2 + side * (0.95 + r() * 0.3), l = 46 + r() * 26;
      const pts = Array.from({ length: 13 }, (_, k) => { const t = k / 12, b = a + side * t * 0.55; return [x + Math.cos(b) * l * t, y + Math.sin(b) * l * t]; });
      add(0, 0, (c, q) => stem(c, q, pts, 2.2, dark, light));
      for (const [k, d] of [[5, -side], [8, side], [12, 0]]) tip(pts[k][0], pts[k][1], a + side * k / 12 * 0.55 + d * 0.95, i * 3 + (k > 5) + (k > 8));
    }
  }
}
/** Paints one wallpaper, which tiles both ways. */
export function wallpaper(name) {
  const { ground, draw } = PAPERS[name], scale = 2, canvas = Object.assign(document.createElement('canvas'), { width: W * scale, height: H * scale }), c = canvas.getContext('2d');
  c.scale(scale, scale); c.fillStyle = ground; c.fillRect(0, 0, W, H);
  const r = seeded(5); for (let i = 0; i < 900; i++) { const x = r() * W, y = r() * H; brush(c, r, [x, y], [x + 14, y + 2], [x + 30, y + r() * 4 - 2], 5, r() < 0.5 ? mix(ground, '#ffffff', 0.12) : mix(ground, '#000000', 0.07), 0.16); }
  let n = 1; draw((x, y, paintIt) => { const seed = 1000 + n++ * 7919; for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) { c.save(); c.translate(x + dx, y + dy); paintIt(c, seeded(seed)); c.restore(); } });
  return canvas;
}
/** One painted picture on its own, for a frame. */
export function painting(name, w, h, zoom = 1) {
  const canvas = Object.assign(document.createElement('canvas'), { width: w * 3, height: h * 3 }), c = canvas.getContext('2d'), r = seeded(77); c.scale(3, 3);
  const g = c.createRadialGradient(w * 0.4, h * 0.3, 5, w / 2, h / 2, w * 0.75), [a, b] = { pig: ['#c9b58c', '#4f4a33'], pint: ['#6d6a48', '#1b2a22'], cup: ['#7d8f94', '#1c2b3a'], racer: ['#b4bd86', '#35492f'], dice: ['#a995b4', '#2c2136'], arrows: ['#9fb6c4', '#27405a'] }[name];
  g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < w * h / 45; i++) { const x = r() * w, y = r() * h, t = Math.hypot(x / w - 0.4, y / h - 0.3) + (r() - 0.5) * 0.2, k = r() * 6.3; brush(c, r, [x, y], [x + Math.cos(k) * 6, y + Math.sin(k) * 6], [x + Math.cos(k) * 13, y + Math.sin(k) * 13], 5, mix(a, b, Math.max(0, Math.min(1, t * 1.2))), 0.4); }
  for (let i = 0; i < w / 2; i++) { const x = r() * w; brush(c, r, [x, h * 0.86 + r() * h * 0.14], [x + 12, h * 0.9], [x + 26, h * 0.88 + r() * h * 0.1], 5, r() < 0.5 ? '#5b3f25' : '#7a5a35', 0.5); }
  c.translate(w / 2, h * 0.54); c.scale(zoom, zoom);
  c.fillStyle = '#120a04'; c.globalAlpha = 0.35; c.beginPath(); c.ellipse(4, 52, 78, 9, 0, 0, 7); c.fill(); c.globalAlpha = 1;
  if (name === 'pig') paintPig(c, r, 0, 0, 1);
  else if (name === 'racer') paintRacer(c, r, 0, 0, 1);
  else if (name === 'dice') paintDice(c, r, 0, 0, 1);
  else if (name === 'arrows') paintArrows(c, r, 0, 0, 1);
  else { c.translate(-100, -75);
    if (name === 'pint') {
      paint(c, r, PINT.beer, [58, 46, 84, 84], '#b06d1c', ['#ffd67a', '#e9a83c', '#c57f22', '#8a4d14'], 1.55, 10, 150, 0.5); c.save(); c.clip(new Path2D(PINT.beer)); for (let i = 0; i < 8; i++) brush(c, r, [70 + i, 54], [73, 90], [77 + i * 0.6, 124], 3, '#fff1c4', 0.4); for (let i = 0; i < 9; i++) brush(c, r, [126 + i, 54], [124 + i, 90], [120 + i * 0.6, 124], 3, '#5a2c0a', 0.4); c.restore();
      paint(c, r, PINT.foam, [50, 10, 102, 48], '#efe3c6', ['#fffdf3', '#fbf1d8', '#e0cda3', '#b99f6e'], (u, v) => v * 3 + u * 3, 7, 130, 0.5); c.strokeStyle = '#fff'; c.globalAlpha = 0.5; c.lineWidth = 1.6; c.stroke(new Path2D(PINT.glass)); c.globalAlpha = 1;
    } else {
      c.save(); c.translate(-12, 24); paint(c, r, CUP.body, [62, 0, 76, 86], '#a8443c', ['#e08a70', '#c4574a', '#9a3a37', '#6b2529'], 1.6, 10, 150, 0.5); c.save(); c.clip(new Path2D(CUP.body)); for (let i = 0; i < 8; i++) brush(c, r, [82 + i, 8], [78 + i, 44], [73 + i, 82], 3, '#ffe0cc', 0.4); for (let i = 0; i < 14; i++) brush(c, r, [112 + i, 6], [116 + i, 44], [122 + i, 84], 4, '#3f1519', 0.35); c.restore();
      paint(c, r, CUP.rim, [55, 82, 90, 14], '#b9862e', ['#fbe6a4', '#d9a742', '#8a5c1a'], 0.05, 9, 60, 0.6); c.restore();
      for (const [x, y] of CUP.coins) coin(c, r, x, y + 4, 1.05);
    } }
  return canvas;
}
/** A piece of a wallpaper at three quarters of its size, for the edge of a game's card in the list. */
export function strip(name) {
  const w = 118, h = 260, zoom = 0.75, canvas = Object.assign(document.createElement('canvas'), { width: w * 2, height: h * 2 }), c = canvas.getContext('2d');
  c.scale(2 * zoom, 2 * zoom); c.imageSmoothingQuality = 'high'; c.drawImage(wallpaper(name), 0, 0, W, H); return canvas;
}

// ---- textures: what the mock-up made with live noise ----
/** Speckled noise as an image: how dark it is, and where it shows. It tiles. */
async function noiseTile(freq, alpha, tone, size = 200, scale = 1.5) {
  const image = new Image(), px = size * scale;
  image.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${size} ${size}"><filter id="f" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="3" seed="6" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 ${tone}  0 0 0 0 ${tone}  0 0 0 0 ${tone}  ${alpha} 0 0 0 ${-alpha * 0.42}"/></filter><rect width="${size}" height="${size}" filter="url(#f)"/></svg>`)}`;
  await image.decode();
  const canvas = Object.assign(document.createElement('canvas'), { width: px, height: px }); canvas.getContext('2d').drawImage(image, 0, 0); return canvas;
}
export const canvasGrain = () => noiseTile('.7', 0.35, 0.25, 130, 1);
export const brushMarks = () => noiseTile('.02 .35', 0.9, 0.12, 200, 1);

// ---- pictures painted over flat shapes ----
const layerOf = (canvas) => { const l = Object.assign(document.createElement('canvas'), { width: canvas.width, height: canvas.height }); return [l, l.getContext('2d')]; };
/** Paints one shape. draw(c) fills it in flat colour. Strokes then follow a direction across it, from light at the top to
 * dark at the bottom of box, wherever the shape has been turned to, so the light always comes from above. */
function gouache(c, r, draw, hex, { box, angle = 0.3, size = 7, count = 60, alpha = 0.5, line = 0.55, lineWidth = 1.5, colours = [mix(hex, '#fff4dc', 0.62), mix(hex, '#fff4dc', 0.28), hex, mix(hex, '#3a1d14', 0.2), mix(hex, '#3a1d14', 0.42)] }) {
  const [layer, l] = layerOf(c.canvas), t = c.getTransform(), [x, y, w, h] = box;
  l.setTransform(t); l.fillStyle = l.strokeStyle = hex; l.lineCap = l.lineJoin = 'round'; draw(l);
  l.globalCompositeOperation = 'source-atop';
  const k = Math.hypot(t.a, t.b); // paint in upright units, whichever way the shape is turned
  const at = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, b]) => t.transformPoint(new DOMPoint(a, b))), x0 = Math.min(...at.map((p) => p.x)) / k, x1 = Math.max(...at.map((p) => p.x)) / k, y0 = Math.min(...at.map((p) => p.y)) / k, y1 = Math.max(...at.map((p) => p.y)) / k;
  l.setTransform(k, 0, 0, k, 0, 0);
  for (let i = 0; i < count; i++) {
    const px = x0 + r() * (x1 - x0), py = y0 + r() * (y1 - y0), u = (px - x0) / (x1 - x0), v = (py - y0) / (y1 - y0), a = typeof angle === 'function' ? angle(u, v) : angle + (r() - 0.5) * 0.5, n = size * (1.3 + r());
    brush(l, r, [px - Math.cos(a) * n * 0.5, py - Math.sin(a) * n * 0.5], [px, py + size * 0.12], [px + Math.cos(a) * n * 0.5, py + Math.sin(a) * n * 0.5], size * 0.55, colours[Math.max(0, Math.min(colours.length - 1, Math.floor((v * 0.8 + u * 0.2 + (r() - 0.5) * 0.35) * colours.length)))], alpha);
  }
  if (line) { l.setTransform(t); l.globalAlpha = line; l.strokeStyle = colours.at(-1); l.lineWidth = lineWidth * 2; l.lineJoin = 'round'; if (draw.d) l.stroke(new Path2D(draw.d)); }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(layer, 0, 0); c.restore();
}
const fill = (d) => Object.assign((c) => c.fill(new Path2D(d)), { d });
const stroke = (d, width) => (c) => { c.lineWidth = width; c.stroke(new Path2D(d)); };
const round = (x, y, rx, ry = rx) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0z`;
const boxOf = (() => { const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); document.body.append(svg); return (d) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); svg.append(p); const { x, y, width, height } = p.getBBox(); p.remove(); return [x, y, width, height]; }; })();

// ---- pigs in six poses ----
const COATS = { // from the light to the shade
  pink: { base: '#e7a598', flank: ['#ffeadb', '#f9d0be', '#edb2a2', '#da9488', '#bd736e', '#945457'], ear: ['#f7d2c0', '#dc9a8e', '#a9625f'], line: '#8a4a4a' },
  peach: { base: '#cf9048', flank: ['#ffeac0', '#f5cd8c', '#e2a75d', '#c5843f', '#9a602b', '#6f421d'], ear: ['#f0c98c', '#c78a48', '#86532a'], line: '#6b3f1c' },
};
const FAR_LEGS = 'M92 100 95 125H110L112 100ZM119 100 121 125H135L138 100Z', TROTTERS = 'M62 117 63 128H82L82 117ZM141 117 141 128H159L160 117Z', FAR_TROTTERS = 'M94 117 95 125H110L110 117ZM120 117 121 125H135L136 117Z';
const strokesOf = (c, colour, width, d, alpha = 0.8) => { c.save(); c.globalAlpha = alpha; c.strokeStyle = colour; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); c.restore(); };
/** The standing pig, whichever way up it has landed. */
function standing(c, r, coat, shut) {
  strokesOf(c, coat.line, 6, PIG.tail, 1); strokesOf(c, coat.flank[1], 2.4, PIG.tail, 1);
  const leg = { colours: coat.flank.slice(3), size: 5, count: 40, line: 0.4 };
  gouache(c, r, fill(FAR_LEGS), coat.flank[4], { ...leg, box: boxOf(FAR_LEGS) }); c.fillStyle = '#4a2c2c'; c.globalAlpha = 0.9; c.fill(new Path2D(FAR_TROTTERS)); c.globalAlpha = 1;
  gouache(c, r, fill(PIG.body), coat.base, { box: boxOf(PIG.body), colours: coat.flank, size: 9, count: 420, alpha: 0.5, angle: (u, v) => (v - 0.35) * 1.6 + (u - 0.5) * 0.9 });
  c.save(); c.clip(new Path2D(PIG.body)); c.fillStyle = '#4a2c2c'; c.globalAlpha = 0.88; c.fill(new Path2D(TROTTERS)); c.restore();
  gouache(c, r, fill('M18 61C24 56 31 57 35 62C38 70 36 79 31 83C25 84 20 82 18 79C16 73 16 66 18 61Z'), coat.flank[1], { box: [16, 57, 21, 27], size: 5, count: 26, line: 0.5, angle: 1.3, colours: coat.flank.slice(0, 4) });
  gouache(c, r, fill(PIG.ear), coat.ear[1], { box: boxOf(PIG.ear), colours: coat.ear, size: 6, count: 44, angle: 1.2 });
  strokesOf(c, coat.line, 1.8, PIG.lines); strokesOf(c, '#4a2424', 3, 'M23.500 68V74M29.500 67V73', 0.9);
  if (shut) strokesOf(c, '#2b1a1a', 3.6, 'M39 62q7-8 14 0', 1);
  else { c.fillStyle = '#2b1a1a'; c.beginPath(); c.ellipse(46, 62, 4.6, 4.8, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(44.6, 60.4, 1.6, 0, 7); c.fill(); }
}
/** On its side, facing us. The spot decides the score, so it's large, dark and clear of the legs. */
function lying(c, r, coat, spot) {
  const flank = 'M62 74C78 64 116 62 146 68C172 74 184 92 182 112C180 134 164 150 138 150H58Z', tail = 'M178 106C192 104 197 90 188 87C179 86 181 101 195 99';
  strokesOf(c, coat.line, 6, tail, 1); strokesOf(c, coat.flank[1], 2.4, tail, 1);
  gouache(c, r, fill(flank), coat.base, { box: boxOf(flank), colours: coat.flank, size: 9, count: 340, angle: (u, v) => (v - 0.3) * 1.2 + (u - 0.45) * 1.3 });
  if (spot) { const d = 'M124 71C137 70 146 78 145 90C144 102 136 108 123 107C110 107 102 99 103 88C104 77 111 72 124 71Z'; gouache(c, r, fill(d), '#2a201f', { box: boxOf(d), size: 6, count: 46, angle: 0.4, alpha: 0.4, line: 0, colours: ['#574743', '#3a2d2b', '#241a19', '#181110'] }); }
  for (const x of [106, 125, 144, 162]) { const d = `M${x - 8} 121A8 8 0 0 1 ${x + 8} 121V141A8 8 0 0 1 ${x - 8} 141Z`; gouache(c, r, fill(d), coat.flank[3], { box: boxOf(d), colours: coat.flank.slice(1), size: 5, count: 26, angle: 1.4, line: 0.7 }); c.save(); c.clip(new Path2D(d)); c.fillStyle = '#4a2c2c'; c.globalAlpha = 0.88; c.fillRect(x - 8, 139, 16, 12); c.restore(); }
  for (const d of ['M66 82C66 66 76 58 87 58C92 70 88 84 78 94Z', 'M30 90C18 82 14 70 21 58C34 61 44 70 46 80Z']) gouache(c, r, fill(d), coat.ear[1], { box: boxOf(d), colours: coat.ear, size: 6, count: 34, angle: 1.1 });
  gouache(c, r, fill(round(54, 112, 37)), coat.flank[2], { box: [17, 75, 74, 74], colours: coat.flank.slice(0, 5), size: 8, count: 150, angle: (u, v) => Math.atan2(v - 0.5, u - 0.5) + 1.57 });
  const snout = 'M47 108H61A14 14 0 0 1 61 136H47A14 14 0 0 1 47 108Z'; gouache(c, r, fill(snout), coat.flank[1], { box: boxOf(snout), colours: coat.flank.slice(0, 4), size: 5, count: 34, angle: 0.1, line: 0.8 });
  strokesOf(c, '#4a2424', 4, 'M48 119V125M60 119V125', 0.95); strokesOf(c, '#2b1a1a', 3.6, 'M28 101q6 6 12 0M67 101q6 6 12 0', 1);
}
// Turned so that whatever touches the table touches it at 150.
const POSES = {
  feet: { turn: (c) => c.translate(0, 23) }, back: { shut: true, turn: (c) => c.transform(1, 0, 0, -1, 0, 167) }, nose: { turn: (c) => spun(c, 10, 20, -42, 0.92) }, cheek: { shut: true, turn: (c) => spun(c, 12, -3, -128, 0.88) },
  sideSpot: { side: true, spot: true }, sidePlain: { side: true },
};
const spun = (c, x, y, a, k) => { c.translate(x, y); c.translate(100, 80); c.rotate((a * Math.PI) / 180); c.translate(-100, -80); c.scale(k, k); };
/** Every pose in both coats, in one image, 220 by 190 each: pink on the top row and ginger below. */
export function pigs(scale = 1.5) {
  const names = Object.keys(POSES), sheet = Object.assign(document.createElement('canvas'), { width: names.length * 220 * scale, height: 380 * scale }), s = sheet.getContext('2d');
  Object.values(COATS).forEach((coat, row) => names.forEach((name, i) => {
    const cell = Object.assign(document.createElement('canvas'), { width: 440, height: 380 }), c = cell.getContext('2d'), r = seeded(300 + i * 31 + row * 7), { side, spot, shut, turn } = POSES[name];
    c.scale(2, 2); c.translate(10, 30); turn?.(c); if (side) lying(c, r, coat, spot); else standing(c, r, coat, shut);
    s.imageSmoothingQuality = 'high'; s.drawImage(cell, i * 220 * scale, row * 190 * scale, 220 * scale, 190 * scale);
  }));
  return sheet;
}

// ---- small pictures, from Plain's flat drawings ----
const MUTED = { '#2a1230': '#3a2620', '#ffc21f': '#d9a540', '#ffd968': '#efd08a', '#f59a13': '#b87a26', '#ff6b4a': '#b14a3a', '#e9502f': '#8e3a2c', '#ff8d72': '#d58873', '#4fb4ea': '#5c8ba3', '#2f94cf': '#3a647c', '#35c284': '#6d9a72', '#1d9c64': '#456f57', '#c98a5a': '#b07c4e', '#a86a3f': '#7d5031', '#d5cbdb': '#cbc3b6', '#aa9db3': '#8d857b', '#fff6e2': '#f8edd4', '#e3f3fa': '#dbe4df', '#ffc2b3': '#e8b6a0', '#eadbc0': '#d9c8a4', '#58d09a': '#86b08a', '#d9f5e7': '#e6ecd2', '#8fe0ba': '#a9c6a0', '#8bd0f3': '#93b4c0', '#ffffff': '#fffaf0', '#fff': '#fffaf0' };
/** Repaints a flat drawing: every shape in turn, in quieter colours, with strokes over it. */
async function repaint(c, r, art, fine = 1) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.innerHTML = art; document.body.append(svg);
  for (const el of svg.querySelectorAll('path, circle, ellipse, rect, text')) {
    const get = (name) => el.getAttribute(name), m = el.getCTM(), b = el.getBBox(), fillOf = get('fill'), strokeOf = get('stroke'), hex = MUTED[(fillOf === 'none' ? strokeOf : fillOf) ?? '#2a1230'] ?? fillOf;
    c.save(); c.transform(m.a, m.b, m.c, m.d, m.e, m.f);
    if (get('opacity')) c.globalAlpha = Number(get('opacity'));
    if (el.tagName === 'text') { c.fillStyle = hex; c.font = `${get('font-size')}px Goudy`; c.textAlign = 'center'; c.fillText(el.textContent, get('x'), get('y')); c.restore(); continue; }
    const d = get('d') ?? (el.tagName === 'rect' ? `M${b.x} ${b.y}h${b.width}v${b.height}h${-b.width}z` : round(b.x + b.width / 2, b.y + b.height / 2, b.width / 2, b.height / 2)), w = Number(get('stroke-width') ?? 0), pad = fillOf === 'none' ? w / 2 : 0, box = [b.x - pad, b.y - pad, b.width + pad * 2 + 0.1, b.height + pad * 2 + 0.1];
    gouache(c, r, fillOf === 'none' ? stroke(d, w) : fill(d), hex, { box, size: 6 * fine, count: Math.round(14 + (box[2] * box[3]) / (22 * fine)), alpha: 0.45, angle: box[2] > box[3] * 1.6 ? 0.1 : 1.1, line: fillOf === 'none' ? 0 : 0.5, lineWidth: 0.9 * fine });
    c.restore();
  }
  svg.remove();
}
const NAMES = ['sing', 'spill', 'feet', 'dog', 'dart', 'quiz', 'raffle', 'tenner', 'crisps', 'board'];
/** The ten card pictures in one image, two rows of five, 100 by 80 each. */
export async function cards(scale = 2.4) {
  const sheet = Object.assign(document.createElement('canvas'), { width: 500 * scale, height: 160 * scale }), s = sheet.getContext('2d');
  for (const [i, name] of NAMES.entries()) {
    const cell = Object.assign(document.createElement('canvas'), { width: 400, height: 320 }), c = cell.getContext('2d'), r = seeded(900 + i * 13);
    c.scale(4, 4); await repaint(c, r, flatPicture(name).replace(/^<svg[^>]*>|<\/svg>$/g, ''), 0.7);
    s.imageSmoothingQuality = 'high'; s.drawImage(cell, (i % 5) * 100 * scale, Math.floor(i / 5) * 80 * scale, 100 * scale, 80 * scale);
  }
  return sheet;
}

// ---- gilt pieces ----
const giltOf = (c, x0, y0, x1, y1) => { const g = c.createLinearGradient(x0, y0, x1, y1); [[0, '#7c5a24'], [0.18, '#f4dea0'], [0.34, '#b98b3c'], [0.5, '#fdf0bd'], [0.66, '#94692a'], [0.84, '#ecd08a'], [1, '#6d4c1c']].forEach((s) => g.addColorStop(...s)); return g; };
/** Light and shade alone, in see-through strokes, to lay over a flat colour on the phone. */
function shading(c, r, shape, [x, y, w, h], size, count, angle) {
  c.save(); c.clip(shape);
  for (let i = 0; i < count; i++) {
    const u = r(), v = r(), px = x + u * w, py = y + v * h, t = u * 0.62 + v * 0.38 + (r() - 0.5) * 0.3, a = angle(u, v), n = size * (1.4 + r());
    brush(c, r, [px, py - n * 0.4], [px + Math.cos(a) * n * 0.5, py + Math.sin(a) * n * 0.5 - n * 0.4], [px + Math.cos(a) * n, py + Math.sin(a) * n - n * 0.4], size * 0.55, t < 0.3 ? '#fffaf0' : t < 0.5 ? '#ffe9cf' : '#3c1c10', t < 0.3 ? 0.42 : t < 0.5 ? 0.16 : 0.07 + (t - 0.5) * 0.36);
  }
  c.restore();
}
const PIECES = [ // each is 130 by 130, drawn at its own size. src/art/gilt.js has the same list
  ['oval', 2.1, (c, r) => { // 50 by 60: a frame and brush marks, clear in the middle for a player's colour
    const ring = new Path2D(`${round(25, 30, 24, 28.5)}M5.500 30a19.500 24 0 1 1 39 0a19.500 24 0 1 1 -39 0z`);
    const face = new Path2D(); face.ellipse(25, 30, 19.6, 24.1, 0, 0, 7); shading(c, r, face, [3, 4, 44, 52], 7, 190, () => 0.1 + (r() - 0.5) * 0.5);
    const edge = c.createRadialGradient(25, 31, 14, 25, 30, 25); edge.addColorStop(0, '#2d160600'); edge.addColorStop(1, '#2d1606a0'); c.fillStyle = edge; c.fill(face);
    c.fillStyle = giltOf(c, 4, 4, 46, 56); c.fill(ring, 'evenodd'); c.strokeStyle = '#4d350f'; c.lineWidth = 0.9; c.stroke(ring); const bead = new Path2D(); bead.ellipse(25, 30, 21.9, 26.4, 0, 0, 7); c.lineWidth = 0.6; c.globalAlpha = 0.6; c.stroke(bead); }],
  ['coin', 1.95, (c, r) => { c.translate(32, 32); c.scale(2.05, 2.05); coin(c, r, 0, 0, 1); }],
  ['cup', 1.25, (c, r) => { // 100 by 100, over a cup in the player's colour
    const body = new Path2D('M31 22Q32 16 38 16H62Q68 16 69 22L77 76H23Z'), rim = new Path2D('M23 74H77Q82 74 82 80T77 86H23Q18 86 18 80T23 74Z');
    shading(c, r, body, [20, 14, 60, 64], 8, 250, () => 1.57 + (r() - 0.5) * 0.35); c.save(); c.clip(body); for (let i = 0; i < 7; i++) brush(c, r, [37 + i, 18], [34 + i, 46], [30 + i, 74], 3, '#fffaf0', 0.42); for (let i = 0; i < 12; i++) brush(c, r, [58 + i, 18], [61 + i, 46], [65 + i, 76], 4, '#2d120a', 0.26); c.restore();
    c.strokeStyle = '#2d1a10'; c.globalAlpha = 0.7; c.lineWidth = 1.3; c.stroke(body); c.globalAlpha = 1; c.fillStyle = '#c4902f'; c.fill(rim); c.save(); c.clip(rim); for (let i = 0; i < 46; i++) { const x = 16 + r() * 64, y = 74 + r() * 12; brush(c, r, [x, y], [x + 6, y + 0.5], [x + 13, y], 3, y < 78 ? '#fbe6a4' : y < 82 ? '#dfae4b' : '#8a5c1a', 0.6); } c.restore(); c.strokeStyle = '#5e3c14'; c.lineWidth = 1.2; c.stroke(rim); }],
  ['pile', 1.35, (c, r) => { c.translate(0, 2); for (const [x, y, count] of [[8, 60, 3], [50, 60, 4], [28, 65, 6]]) for (let i = 0; i < count; i++) { const a = x + (i % 2) * 2, b = y - i * 7, side = `M${a} ${b - 6}v6a17 6 0 0 0 34 0v-6z`; gouache(c, r, fill(side), '#b98132', { box: [a, b - 6, 34, 12], size: 4, count: 22, angle: 1.57, line: 0.8, lineWidth: 0.8, colours: ['#f0d089', '#d6a344', '#a87328', '#74490f'] }); const top = round(a + 17, b - 6, 17, 6); gouache(c, r, fill(top), '#e2b552', { box: [a, b - 12, 34, 12], size: 5, count: 20, angle: 0.1, line: 0.7, lineWidth: 0.7, colours: ['#fdf0bd', '#f0cf7c', '#dcae4c', '#c08e33'] }); } }],
  ['jar', 1.6, (c, r) => { // 70 by 77: glass, over coins
    const glass = new Path2D('M14 16h42v6c6 4 8 8 8 13v27c0 6-4 9-9 9H15c-5 0-9-3-9-9V35c0-5 2-9 8-13z'); c.fillStyle = '#dfeee6'; c.globalAlpha = 0.24; c.fill(glass); c.globalAlpha = 1; c.save(); c.clip(glass);
    for (let i = 0; i < 9; i++) brush(c, r, [11 + i, 27], [10 + i * 0.7, 46], [11 + i, 66], 3, '#ffffff', 0.5); for (let i = 0; i < 9; i++) brush(c, r, [55 + i, 26], [58 + i * 0.7, 46], [55 + i, 68], 3, '#35564e', 0.34); c.restore();
    c.strokeStyle = '#4c665d'; c.lineWidth = 1.8; c.globalAlpha = 0.85; c.stroke(glass); c.globalAlpha = 1; const lid = 'M13 7H57Q60 7 60 10V15Q60 18 57 18H13Q10 18 10 15V10Q10 7 13 7Z'; gouache(c, r, fill(lid), '#8e3a2c', { box: boxOf(lid), size: 5, count: 34, angle: 0.05, line: 0.7 }); }],
  ['trophy', 1.03, async (c, r) => { await repaint(c, r, flatTrophy(), 1.1); }],
];
/** The pieces in one row, each in a square of 130. */
export async function pieces(scale = 2) {
  const sheet = Object.assign(document.createElement('canvas'), { width: PIECES.length * 130 * scale, height: 130 * scale }), s = sheet.getContext('2d');
  for (const [i, [, size, draw]] of PIECES.entries()) {
    const cell = Object.assign(document.createElement('canvas'), { width: 520, height: 520 }), c = cell.getContext('2d'); c.scale(4 * size, 4 * size); c.translate(1, 1); await draw(c, seeded(500 + i * 17));
    s.imageSmoothingQuality = 'high'; s.drawImage(cell, i * 130 * scale, 0, 130 * scale, 130 * scale);
  }
  return sheet;
}
