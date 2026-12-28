// Artwork for the style mock-ups in styles-next.html. Everything is drawn here, by code.
export const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const uri = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

// ---- three pictures as plain shapes, so each style can finish them its own way ----
export const PIG = {
  body: 'M37 60C42 38 66 27 100 27C140 25 169 37 174 62C177 80 171 94 160 101L158 127H142L139 108C122 112 98 112 83 108L80 127H64L61 101C52 97 47 92 43 85C34 87 23 85 18 79C16 74 16 66 18 61C24 55 32 56 37 60Z',
  ear: 'M55 45C48 30 55 20 64 17C74 26 77 38 70 50C65 51 59 49 55 45Z', tail: 'M174 60C187 58 192 45 183 42C174 41 176 55 190 54', eye: [46, 62], lines: 'M23 68V74M29 67V73M27 81C34 83 39 81 42 77M83 108C80 100 80 94 82 88M139 108C143 100 144 94 143 88',
};
export const PINT = { glass: 'M58 30H142L131 130H69Z', beer: 'M61 48H139L130 126H70Z', foam: 'M54 44C46 30 60 20 70 25C74 11 94 9 100 19C110 8 130 12 130 25C146 20 154 34 146 45C140 54 132 48 126 50C120 60 110 52 104 50C96 56 90 50 84 50C74 58 58 54 54 44Z', lines: 'M78 64L82 112M100 64V112M122 64L118 112' };
export const CUP = { body: 'M75 10Q76 2 84 2H116Q124 2 125 10L135 84H65Z', rim: 'M62 82H138Q145 82 145 89T138 96H62Q55 96 55 89T62 82Z', coins: [[139, 94], [158, 112], [130, 121]] };

// ---- A: deck of cards ----
const LINE = { red: ['#b3142b', '#f7e9d2'], green: ['#0f5a45', '#f1ead2'], blue: ['#1d3f78', '#eef0e6'], gold: ['#b5811c', '#fff3d0'] };
const PIPS = { heart: 'M12 21C4 15 2 11.5 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 3.5-2 7-10 13z', diamond: 'M12 1.5 20 12 12 22.5 4 12z', club: 'M12 2.5a4.6 4.6 0 0 1 3.8 7.2A4.6 4.6 0 1 1 13.2 16l1.6 5.5H9.2L10.8 16a4.6 4.6 0 1 1-2.6-6.3A4.6 4.6 0 0 1 12 2.5z', spade: 'M12 1.5C15 6 21 9.5 21 14a4.5 4.5 0 0 1-7.8 3l1.6 5H9.2l1.6-5A4.5 4.5 0 0 1 3 14C3 9.5 9 6 12 1.5z' };
export const pip = (name, x = 0, y = 0, size = 24, fill = 'currentColor') => `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}"><path d="${PIPS[name]}"/></svg>`;
/** The back of a pack of cards: engraved lattice, rosettes and suits, on one flat colour. */
export function cardBack(colour) {
  const [ground, line] = LINE[colour], petals = Array.from({ length: 12 }, (_, i) => `<ellipse cx="0" cy="-8.5" rx="2.6" ry="6" transform="rotate(${i * 30})"/>`).join('');
  const rosette = (x, y) => `<g transform="translate(${x} ${y})"><circle r="17" fill="${ground}"/><circle r="16"/><circle r="13.8" stroke-dasharray="1.5 1.8"/>${petals}<circle r="2.5" fill="${line}"/></g>`;
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" width="84" height="84"><rect width="84" height="84" fill="${ground}"/><g fill="none" stroke="${line}" stroke-width=".9">
    ${[-4, 0, 4].map((d) => `<path d="M${d} 0L${84 + d} 84M${84 + d} 0L${d} 84" ${d ? 'opacity=".6"' : ''}/>`).join('')}
    <circle cx="42" cy="0" r="12"/><circle cx="42" cy="84" r="12"/><circle cx="0" cy="42" r="12"/><circle cx="84" cy="42" r="12"/>${rosette(42, 42)}${[[0, 0], [84, 0], [0, 84], [84, 84]].map((p) => rosette(...p)).join('')}</g>
    ${pip('heart', 35, -7, 14, line)}${pip('heart', 35, 77, 14, line)}${pip('spade', -7, 35, 14, line)}${pip('spade', 77, 35, 14, line)}</svg>`);
}
/** Linen finish, for the faint weave on a good card. */
export const linen = uri('<svg xmlns="http://www.w3.org/2000/svg" width="5" height="5"><path d="M0 .5H5M.5 0V5" stroke="#6b4a1e" stroke-opacity=".075"/><path d="M0 3H5M3 0V5" stroke="#fff" stroke-opacity=".5"/></svg>');
/** A corner of the card lifting off the table. Sits in the bottom right. */
export const curl = `<svg class="curl" viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="cu" x1="0" y1="0" x2="1" y2="1"><stop offset=".05" stop-color="#d8cbb0"/><stop offset=".2" stop-color="#fffdf6"/><stop offset=".34" stop-color="#f3ead6"/><stop offset=".45" stop-color="#b7a888"/><stop offset=".5" stop-color="#8d7e60"/></linearGradient></defs>
  <path d="M-3 38C2 26 1 12-3-3C12 1 26 2 38-3L40 0L0 40Z" fill="#3a2508" opacity=".22"/><path d="M0 40C8 30 8 15 4 4C15 8 30 8 40 0Z" fill="url(#cu)" stroke="#a3936f" stroke-width=".6"/></svg>`;
const hatch = (id, colour, gap = 3.2, turn = 45) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${turn})"><path d="M0 0H${gap}" stroke="${colour}" stroke-width="1.1"/></pattern>`;
/** Woodcut in the four court-card inks. */
export function courtArt(kind) {
  const ink = '#17120f', red = '#c4162c', gold = '#f2b829', blue = '#1f4f96', o = `stroke="${ink}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
  const defs = `<defs>${hatch(`h${kind}`, ink)}${hatch(`g${kind}`, gold, 5, -45)}</defs>`;
  const crown = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 22 -3 2 9 12 16-4 23 12 35 2 32 22Z" fill="${gold}" ${o}/><path d="M0 22H32V28H0Z" fill="${red}" ${o}/><circle cx="16" cy="-5" r="3" fill="${red}" ${o}/></g>`;
  const by = {
    pig: `<path d="${PIG.tail}" fill="none" ${o}/><path d="${PIG.body}" fill="#fbe3cf" ${o}/><path d="M92 28C88 60 90 90 94 110C112 112 126 110 139 108C146 84 146 50 138 28C122 25 106 26 92 28Z" fill="${red}" ${o}/><path d="M92 28C88 60 90 90 94 110C112 112 126 110 139 108C146 84 146 50 138 28C122 25 106 26 92 28Z" fill="url(#g${kind})"/><path d="M89 27V110M97 26V111M134 27C142 52 142 82 134 109" fill="none" stroke="${gold}" stroke-width="3"/><path d="M61 101L64 127H80L83 108C75 106 67 104 61 101ZM150 105 158 127 160 101Z" fill="url(#h${kind})"/><path d="${PIG.ear}" fill="${gold}" ${o}/><path d="${PIG.lines}" fill="none" ${o}/><circle cx="46" cy="62" r="3" fill="${ink}"/>${crown(58, 0, 0.72)}`,
    pint: `<path d="${PINT.glass}" fill="#fff" ${o}/><path d="${PINT.beer}" fill="${gold}" ${o}/><path d="M61 48H84L88 126H70Z" fill="url(#h${kind})" opacity=".55"/><path d="M72 78H128V104H72Z" fill="${red}" ${o}/>${pip('club', 88, 79, 24, '#fff')}<path d="${PINT.foam}" fill="#fff" ${o}/><path d="M66 36C72 30 78 34 78 38M98 30C104 24 112 28 112 34M124 38C130 32 138 36 136 40" fill="none" stroke="${ink}" stroke-width="1.6"/>`,
    cup: `<g transform="translate(-12 22)"><path d="${CUP.body}" fill="${red}" ${o}/><path d="M75 10 65 84H86L89 2H84Q76 2 75 10Z" fill="url(#h${kind})" opacity=".5"/><circle cx="101" cy="42" r="19" fill="#fff6e2" ${o}/>${pip('diamond', 88, 29, 26, red)}<path d="${CUP.rim}" fill="${gold}" ${o}/></g>${CUP.coins.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="${gold}" ${o}/><circle cx="${x}" cy="${y}" r="10" fill="none" stroke="${ink}" stroke-width="1.4" stroke-dasharray="2 2"/>${pip('diamond', x - 6, y - 6, 12, red)}`).join('')}`,
  };
  return `<svg viewBox="0 0 200 140" aria-hidden="true">${defs}${by[kind]}</svg>`;
}

// ---- B: painted wallpaper ----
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
export function paintPig(c, r, x, y, s, flip = false) {
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); c.translate(-100, -75);
  c.strokeStyle = '#a8645c'; c.lineWidth = 5; c.lineCap = 'round'; c.stroke(new Path2D(PIG.tail)); c.strokeStyle = '#e2a596'; c.lineWidth = 2; c.stroke(new Path2D(PIG.tail));
  const flank = ['#fbe0cd', '#f5cab6', '#e9ae9c', '#d79184', '#b9716b', '#8e5254'];
  paint(c, r, PIG.body, [14, 24, 164, 104], '#e0a294', flank, (u, v) => (v - 0.35) * 1.6 + (u - 0.5) * 0.9, 9, 330, 0.5);
  c.save(); c.clip(new Path2D(PIG.body)); for (let i = 0; i < 16; i++) brush(c, r, [70 + r() * 80, 33 + r() * 8], [90 + r() * 60, 30], [100 + r() * 60, 38 + r() * 6], 5, '#fff3e4', 0.4); for (let i = 0; i < 12; i++) brush(c, r, [78 + r() * 8, 66 + r() * 30], [76, 90], [82, 112], 4, '#9a5a58', 0.28); for (const lx of [64, 142]) { c.fillStyle = '#5d3a3a'; c.globalAlpha = 0.85; c.fillRect(lx - 2, 119, 22, 10); c.globalAlpha = 1; } c.restore();
  paint(c, r, PIG.ear, [48, 16, 28, 34], '#cf8a80', ['#f7d2c0', '#dc9a8e', '#a9625f'], 1.2, 7, 40, 0.55);
  c.strokeStyle = '#8a4a4a'; c.lineWidth = 1.6; c.globalAlpha = 0.65; c.stroke(new Path2D(PIG.lines)); c.stroke(new Path2D(PIG.ear)); c.globalAlpha = 1;
  c.fillStyle = '#2b1a1a'; c.beginPath(); c.ellipse(46, 62, 3.4, 3, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(45, 60.8, 1.1, 0, 7); c.fill(); c.restore();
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
const made = {};
/** Paints one wallpaper to an image that tiles, and gives its address. */
export function wallpaper(name) {
  if (made[name]) return made[name];
  const { ground, draw } = PAPERS[name], scale = 2, canvas = Object.assign(document.createElement('canvas'), { width: W * scale, height: H * scale }), c = canvas.getContext('2d');
  c.scale(scale, scale); c.fillStyle = ground; c.fillRect(0, 0, W, H);
  const r = seeded(5); for (let i = 0; i < 900; i++) { const x = r() * W, y = r() * H; brush(c, r, [x, y], [x + 14, y + 2], [x + 30, y + r() * 4 - 2], 5, r() < 0.5 ? mix(ground, '#ffffff', 0.12) : mix(ground, '#000000', 0.07), 0.16); }
  let n = 1; draw((x, y, paintIt) => { const seed = 1000 + n++ * 7919; for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) { c.save(); c.translate(x + dx, y + dy); paintIt(c, seeded(seed)); c.restore(); } });
  made[name] = canvas.toDataURL('image/webp', 0.85);
  return made[name];
}
/** One painted picture on its own, for a frame. */
export function painting(name, w, h, zoom = 1) {
  const canvas = Object.assign(document.createElement('canvas'), { width: w * 3, height: h * 3 }), c = canvas.getContext('2d'), r = seeded(77); c.scale(3, 3);
  const g = c.createRadialGradient(w * 0.4, h * 0.3, 5, w / 2, h / 2, w * 0.75), [a, b] = { pig: ['#c9b58c', '#4f4a33'], pint: ['#6d6a48', '#1b2a22'], cup: ['#7d8f94', '#1c2b3a'] }[name];
  g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < w * h / 45; i++) { const x = r() * w, y = r() * h, t = Math.hypot(x / w - 0.4, y / h - 0.3) + (r() - 0.5) * 0.2, k = r() * 6.3; brush(c, r, [x, y], [x + Math.cos(k) * 6, y + Math.sin(k) * 6], [x + Math.cos(k) * 13, y + Math.sin(k) * 13], 5, mix(a, b, Math.max(0, Math.min(1, t * 1.2))), 0.4); }
  for (let i = 0; i < w / 2; i++) { const x = r() * w; brush(c, r, [x, h * 0.86 + r() * h * 0.14], [x + 12, h * 0.9], [x + 26, h * 0.88 + r() * h * 0.1], 5, r() < 0.5 ? '#5b3f25' : '#7a5a35', 0.5); }
  c.translate(w / 2, h * 0.54); c.scale(zoom, zoom);
  c.fillStyle = '#120a04'; c.globalAlpha = 0.35; c.beginPath(); c.ellipse(4, 52, 78, 9, 0, 0, 7); c.fill(); c.globalAlpha = 1;
  if (name === 'pig') paintPig(c, r, 0, 0, 1);
  else { c.translate(-100, -75);
    if (name === 'pint') {
      paint(c, r, PINT.beer, [58, 46, 84, 84], '#b06d1c', ['#ffd67a', '#e9a83c', '#c57f22', '#8a4d14'], 1.55, 10, 150, 0.5); c.save(); c.clip(new Path2D(PINT.beer)); for (let i = 0; i < 8; i++) brush(c, r, [70 + i, 54], [73, 90], [77 + i * 0.6, 124], 3, '#fff1c4', 0.4); for (let i = 0; i < 9; i++) brush(c, r, [126 + i, 54], [124 + i, 90], [120 + i * 0.6, 124], 3, '#5a2c0a', 0.4); c.restore();
      paint(c, r, PINT.foam, [50, 10, 102, 48], '#efe3c6', ['#fffdf3', '#fbf1d8', '#e0cda3', '#b99f6e'], (u, v) => v * 3 + u * 3, 7, 130, 0.5); c.strokeStyle = '#fff'; c.globalAlpha = 0.5; c.lineWidth = 1.6; c.stroke(new Path2D(PINT.glass)); c.globalAlpha = 1;
    } else {
      c.save(); c.translate(-12, 24); paint(c, r, CUP.body, [62, 0, 76, 86], '#a8443c', ['#e08a70', '#c4574a', '#9a3a37', '#6b2529'], 1.6, 10, 150, 0.5); c.save(); c.clip(new Path2D(CUP.body)); for (let i = 0; i < 8; i++) brush(c, r, [82 + i, 8], [78 + i, 44], [73 + i, 82], 3, '#ffe0cc', 0.4); for (let i = 0; i < 14; i++) brush(c, r, [112 + i, 6], [116 + i, 44], [122 + i, 84], 4, '#3f1519', 0.35); c.restore();
      paint(c, r, CUP.rim, [55, 82, 90, 14], '#b9862e', ['#fbe6a4', '#d9a742', '#8a5c1a'], 0.05, 9, 60, 0.6); c.restore();
      for (const [x, y] of CUP.coins) coin(c, r, x, y + 4, 1.05);
    } }
  return canvas.toDataURL('image/webp', 0.88);
}

// ---- C: neon ----
/** Bent glass tube: a wide soft glow, the coloured gas, and a white-hot middle. Clips hold it to the wall. */
export function tube(paths, colour, width = 5) {
  const d = [].concat(paths).join(''), line = (w, stroke, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  return `${line(width, '#000', 'opacity=".6" transform="translate(3 6)"')}${line(width * 3.4, colour, 'opacity=".18" style="filter:blur(6px)"')}${line(width * 1.8, colour, 'opacity=".5" style="filter:blur(2.5px)"')}${line(width, colour)}${line(width * 0.36, '#fff', 'opacity=".92"')}`;
}
export const neonArt = (kind) => `<svg viewBox="0 0 200 140" aria-hidden="true">${{
  pig: tube([PIG.body, PIG.tail], '#ff4f9a') + tube(PIG.ear, '#ff9a3d', 4) + tube('M45 60v3M24 67v6M30 66v6', '#ffd76a', 4),
  pint: tube(PINT.glass, '#35d6ff') + tube(PINT.lines, '#ffa52e', 5) + tube(PINT.foam, '#fff1d0', 5),
  cup: `<g transform="translate(-14 20)">${tube(CUP.body, '#3dffb0')}${tube(CUP.rim, '#3dffb0')}</g>${CUP.coins.map(([x, y]) => tube(`M${x - 11} ${y}a11 11 0 1 0 22 0a11 11 0 1 0-22 0`, '#ffc23d', 4)).join('')}`,
}[kind]}</svg>`;
