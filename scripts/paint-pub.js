// Paints the walnut, leather, brass, medals and pigs of the pub board game style, one dot at a time.
// It runs in a browser page opened by scripts/textures.mjs, which saves each one as an image, so phones never do.
import { DOWN, UP } from '/src/art/arrow-shape.js';
import { PAIR } from '/src/art/dice-shape.js';

const PIG = {
  body: 'M37 60C42 38 66 27 100 27C140 25 169 37 174 62C177 80 171 94 160 101L158 127H142L139 108C122 112 98 112 83 108L80 127H64L61 101C52 97 47 92 43 85C34 87 23 85 18 79C16 74 16 66 18 61C24 55 32 56 37 60Z',
  ear: 'M55 45C48 30 55 20 64 17C74 26 77 38 70 50C65 51 59 49 55 45Z', tail: 'M174 60C187 58 192 45 183 42C174 41 176 55 190 54', eye: [46, 62], lines: 'M23 68V74M29 67V73M27 81C34 83 39 81 42 77M83 108C80 100 80 94 82 88M139 108C143 100 144 94 143 88',
};
const PINT = { glass: 'M58 30H142L131 130H69Z', beer: 'M61 48H139L130 126H70Z', foam: 'M54 44C46 30 60 20 70 25C74 11 94 9 100 19C110 8 130 12 130 25C146 20 154 34 146 45C140 54 132 48 126 50C120 60 110 52 104 50C96 56 90 50 84 50C74 58 58 54 54 44Z', lines: 'M78 64L82 112M100 64V112M122 64L118 112' };
const CUP = { body: 'M75 10Q76 2 84 2H116Q124 2 125 10L135 84H65Z', rim: 'M62 82H138Q145 82 145 89T138 96H62Q55 96 55 89T62 82Z', coins: [[139, 94], [158, 112], [130, 121]] };
const canvasOf = (w, h, scale) => { const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(w * scale), height: Math.round(h * scale) }), c = canvas.getContext('2d', { willReadFrequently: true }); c.scale(scale, scale); return [canvas, c]; };
const hexes = (list) => list.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const ramp = (colours) => { const list = hexes(colours), last = list.length - 1; return (t) => { const x = Math.max(0, Math.min(0.9999, t)) * last, i = Math.floor(x), f = x - i; return list[i].map((v, k) => v + (list[i + 1][k] - v) * f); }; };
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const hash = (x, y, s) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const wrap = (v, n) => ((v % n) + n) % n;
/** Smooth noise that repeats every (nx, ny) steps. */
const noise = (x, y, nx, ny, s) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j), at = (a, b) => hash(wrap(a, nx), wrap(b, ny), s); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
const fbm = (x, y, nx, ny, s, octaves = 4) => { let sum = 0, a = 0.5; for (let o = 0; o < octaves; o++) { sum += a * noise(x, y, nx, ny, s + o); x *= 2; y *= 2; nx *= 2; ny *= 2; a *= 0.5; } return sum / (1 - 0.5 ** octaves); };
/** Lights a height map, one dot at a time. shade(nx, ny, nz, i, x, y) gives [r, g, b, a]. */
function relief(canvas, heights, steep, shade) {
  const { width: w, height: h } = canvas, c = canvas.getContext('2d'), image = c.createImageData(w, h), d = image.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, dx = (heights[y * w + (x + 1) % w] - heights[y * w + (x + w - 1) % w]) * steep, dy = (heights[((y + 1) % h) * w + x] - heights[((y + h - 1) % h) * w + x]) * steep, l = 1 / Math.hypot(dx, dy, 1);
    const [r, g, b, a = 255] = shade(-dx * l, -dy * l, l, i, x, y); d[i * 4] = r; d[i * 4 + 1] = g; d[i * 4 + 2] = b; d[i * 4 + 3] = a;
  }
  c.putImageData(image, 0, 0);
}
/** Burr walnut, cut so the left and right halves mirror each other. The foot melts into the top, so it tiles both ways. */
export function walnut(w = 430, h = 900) {
  const scale = 1.4, melt = 130, [canvas, c] = canvasOf(w, h, scale), image = c.createImageData(canvas.width, canvas.height), tone = ramp(['#160704', '#33140a', '#5a2811', '#7d421d', '#9c5c2b']);
  const at = (u, v) => {
    const wx = fbm(u * 0.011, v * 0.008, 999, 999, 3) * 6, wy = fbm(u * 0.011 + 40, v * 0.008, 999, 999, 8) * 6;
    const field = fbm(u * 0.007 + wx, v * 0.005 + wy, 9999, 9999, 21, 5), ring = 0.5 + 0.5 * Math.sin(field * 46 + u * 0.02), pore = noise(u * 1.1 + wx * 9, v * 0.16 + wy * 5, 99999, 99999, 5);
    const knot = smooth(0.66, 0.8, fbm(u * 0.03 + wx, v * 0.03 + wy, 9999, 9999, 77, 3));
    return 0.2 + ring * 0.19 + field * 0.42 - (pore < 0.2 ? 0.12 : 0) - knot * 0.22;
  };
  for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
    const u = Math.abs(x / scale - w / 2), v = y / scale, k = smooth(h - melt, h, v);
    image.data.set([...tone(k ? at(u, v) * (1 - k) + at(u, v - h) * k : at(u, v)), 255], (y * canvas.width + x) * 4);
  }
  c.putImageData(image, 0, 0); return canvas;
}
/** Goatskin with a pebbled grain, in grey. The stylesheet lays it over a colour with hard-light, where mid grey changes nothing. It tiles. */
export function leather() {
  const size = 210, scale = 2, [canvas] = canvasOf(size, size, scale), W = canvas.width, n = 46, cell = W / n, heights = new Float32Array(W * W), tone = ramp(['#0c0c0c', '#424242', '#808080', '#a4a4a4']);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const gx = x / cell, gy = y / cell, i = Math.floor(gx), j = Math.floor(gy); let a = 9, b = 9;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const p = wrap(i + dx, n), q = wrap(j + dy, n), d = Math.hypot(i + dx + 0.15 + hash(p, q, 1) * 0.7 - gx, (j + dy + 0.15 + hash(p, q, 2) * 0.7 - gy) * 1.15); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    heights[y * W + x] = smooth(0, 0.42, b - a) * 2.1 + fbm(x / 30, y / 30, 14, 14, 9, 3) * 5;
  }
  relief(canvas, heights, 0.55, (nx, ny, nz, i, x, y) => { const light = nx * -0.45 + ny * -0.62 + nz * 0.64, shine = Math.max(0, nx * -0.25 + ny * -0.4 + nz * 0.88) ** 26; const [r, g, b] = tone(0.12 + light * 0.6 + (fbm(x / 60, y / 60, 7, 7, 31, 3) - 0.5) * 0.35); return [r + shine * 34, g + shine * 32, b + shine * 26]; });
  return canvas;
}
const BRASS = ['#1c0f03', '#4d300c', '#8a5e1f', '#c4943f', '#ecca78', '#fff3c8'];
/** Brushed brass with age in it: fine lines along its length, and darker blooms. It tiles. */
export function brushed() {
  const w = 300, h = 90, scale = 2, [canvas, c] = canvasOf(w, h, scale), W = canvas.width, H = canvas.height, image = c.createImageData(W, H), tone = ramp(BRASS);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const line = noise(x / 60, y / 1.2, W / 60, H / 1.2, 4) * 0.6 + noise(x / 20, y / 2.5, W / 20, H / 2.5, 6) * 0.4, age = fbm(x / 50, y / 45, W / 50, H / 45, 12, 4); image.data.set([...tone(0.64 + (line - 0.5) * 0.13 - smooth(0.55, 0.85, age) * 0.09), 255], (y * W + x) * 4); }
  c.putImageData(image, 0, 0); return canvas;
}
/** A drawing facing the other way, in a box 200 wide. */
const mirror = (d) => d.replace(/([MLCQHV])([^A-Z]*)/g, (_, how, numbers) => { let i = 0; return how + numbers.replace(/-?[\d.]+/g, (n) => ((how === 'H' || (how !== 'V' && i++ % 2 === 0)) ? 200 - n : n)); });
const CLOTH = 'M66 38C84 31 107 31 125 38C131 62 131 88 126 113C107 119 84 119 65 113C61 88 61 62 66 38Z';
const SHAPES = {
  pig: { body: [PIG.body, PIG.ear], tail: PIG.tail, cut: [PIG.lines], eye: PIG.eye, at: [100, 74] },
  racer: { body: [mirror(PIG.body), mirror(PIG.ear), CLOTH], tail: mirror(PIG.tail), cut: [mirror(PIG.lines), CLOTH, 'M84 60L98 50V98M84 98H112'], eye: [200 - PIG.eye[0], PIG.eye[1]], at: [100, 74] },
  pint: { body: [PINT.beer, PINT.glass, PINT.foam], cut: [PINT.lines, 'M66 36C72 30 78 34 78 38M98 30C104 24 112 28 112 34M124 38C130 32 138 36 136 40', 'M62 52C80 58 120 58 138 52'], at: [100, 72] },
  dice: { body: PAIR.map((d) => d.body), cut: [PAIR[0].ears, PAIR[0].head, PAIR[0].muzzle, ...PAIR[0].eyes, ...PAIR[0].nostrils], holes: PAIR[1].pips, at: [104, 72] },
  arrows: { body: [DOWN.body, UP.body], cut: [UP.ears, UP.head, UP.muzzle, ...UP.eyes, ...UP.nostrils], at: [101, 68] },
  cup: { body: [CUP.body, CUP.rim], coins: CUP.coins, cut: ['M68 72H132M78 14 72 66'], at: [106, 66], move: [-8, 16] },
};
/** A struck brass medal with the picture standing out from it, or none. words go round the rim. */
export function medal(kind, size, words = []) {
  const scale = 2.4, [canvas] = canvasOf(size, size, scale), W = canvas.width, R = W / 2, shape = SHAPES[kind] ?? { body: [], cut: [], at: [100, 74] }, big = size > 150, zoom = (big ? 0.62 : 0.76) * W / 200;
  const layer = (blur, draw) => { const [k, c] = canvasOf(W, W, 1); c.filter = blur ? `blur(${blur * W / 240}px)` : 'none'; c.save(); c.translate(R, R); c.scale(zoom, zoom); c.translate(-shape.at[0], -shape.at[1]); c.fillStyle = c.strokeStyle = '#fff'; c.lineCap = c.lineJoin = 'round'; draw(c); c.restore(); const { data } = c.getImageData(0, 0, W, W); return (i) => data[i * 4 + 3] / 255; };
  const all = (c, n) => { c.save(); if (shape.move) c.translate(...shape.move); for (const p of shape.body.slice(0, n)) c.fill(new Path2D(p)); c.restore(); if (shape.tail) { c.lineWidth = 6; c.stroke(new Path2D(shape.tail)); } if (n === undefined && shape.coins) for (const [x, y] of shape.coins) { c.beginPath(); c.arc(x + 2, y, 15, 0, 7); c.fill(); } };
  const tight = layer(1.2, all), mid = layer(5, all), wide = layer(13, all), top = layer(1.6, (c) => { const list = shape.coins ? [] : shape.body.slice(-1); for (const p of list) c.fill(new Path2D(p)); if (shape.coins) { c.save(); c.translate(...shape.move); c.fill(new Path2D(CUP.rim)); c.restore(); for (const [x, y] of shape.coins) { c.beginPath(); c.arc(x + 2, y, 14, 0, 7); c.fill(); } } });
  const cuts = layer(0.7, (c) => { if (shape.move) c.translate(...shape.move); c.lineWidth = 2.6; for (const p of shape.cut) c.stroke(new Path2D(p)); if (shape.move) c.translate(-shape.move[0], -shape.move[1]); if (shape.coins) for (const [x, y] of shape.coins) { c.lineWidth = 1.8; c.beginPath(); c.arc(x + 2, y, 9, 0, 7); c.stroke(); } if (shape.holes) for (const p of shape.holes) c.fill(new Path2D(p)); if (shape.eye) { c.beginPath(); c.arc(...shape.eye, 3.6, 0, 7); c.fill(); } });
  const text = (() => { const [k, c] = canvasOf(W, W, 1); c.fillStyle = '#fff'; c.font = `800 ${W * 0.066}px Cinzel`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.filter = `blur(${W / 700}px)`; words.forEach((word, k2) => { const wide2 = [...word].map((l) => c.measureText(l).width / (R * 0.755) + 0.035), span = wide2.reduce((x, y) => x + y); let gone = 0; [...word].forEach((l, i) => { const a = (k2 ? -1 : 1) * (gone + wide2[i] / 2 - span / 2); gone += wide2[i]; c.save(); c.translate(R, R); c.rotate(a); c.translate(0, (k2 ? 1 : -1) * R * 0.755); c.fillText(l, 0, 0); c.restore(); }); }); const { data } = c.getImageData(0, 0, W, W); return (i) => data[i * 4 + 3] / 255; })();
  const heights = new Float32Array(W * W), inner = big && words.length ? 0.655 : 0.82;
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, dx = (x - R) / R, dy = (y - R) / R, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), ring = (at, wide2) => Math.max(0, 1 - ((r - at) / wide2) ** 2) ** 0.5;
    let h = 9 * ring(0.945, 0.05) + 3.4 * ring(inner + 0.03, 0.014);
    const beads = big ? 90 : 52, bead = ((a / (2 * Math.PI)) * beads % 1 + 1) % 1 - 0.5; h += 4.6 * Math.max(0, 1 - ((r - 0.875) / 0.026) ** 2 - (bead / 0.42) ** 2) ** 0.5;
    if (r < inner) h += 0.42 * Math.sin(a * (big ? 72 : 48) + 7 * Math.sin(r * 16)) * smooth(0.05, 0.3, r) * (1 - mid(i)) ;
    h += tight(i) * 7 + mid(i) * 11 + wide(i) * 4 + top(i) * 5 - cuts(i) * 6 + text(i) * 6 + noise(x / 2, y / 2, 9999, 9999, 3) * 0.25;
    heights[i] = h * W / 560;
  }
  const soft = (() => { const [k, c] = canvasOf(W, W, 1), im = c.createImageData(W, W); heights.forEach((v, i) => { const g = Math.min(255, v * 8.4 * 560 / W * 1.0); im.data.set([g, g, g, 255], i * 4); }); c.putImageData(im, 0, 0); const [k2, c2] = canvasOf(W, W, 1); c2.filter = `blur(${W / 60}px)`; c2.drawImage(k, 0, 0); const { data } = c2.getImageData(0, 0, W, W); return (i) => (im.data[i * 4] - data[i * 4]) / 255; })();
  const tone = ramp(BRASS);
  relief(canvas, heights, 0.62, (nx, ny, nz, i, x, y) => {
    const r = Math.hypot(x - R, y - R) / R; if (r > 0.995) return [0, 0, 0, 0];
    const up = -ny * 0.72 - nx * 0.5, band = 0.5 + 0.5 * Math.sin((nx * 1.4 - ny * 2.2 + (x + y) / W * 1.1) * 2.6), dirt = Math.max(0, -soft(i)) * 2.6;
    const field = r < 0.85 ? (1 - Math.min(1, tight(i) + text(i) * 1.2)) * 0.2 : 0, [R2, G, B] = tone(0.56 - field + up * 0.66 + (band - 0.5) * 0.2 * nz - dirt + Math.max(0, soft(i)) * 0.35), shine = Math.max(0, nx * -0.42 + ny * -0.56 + nz * 0.71) ** 40 * 70; return [R2 + shine, G + shine * 0.95, B + shine * 0.75, 255 * smooth(0.995, 0.98, r)];
  });
  return canvas;
}

// ---- cast pigs ----
/** How far each dot is inside a shape, in dots. (Felzenszwalb's distance transform.) */
function depth(alpha, w, h) {
  const out = new Float32Array(w * h), far = 1e9;
  const pass = (f, n) => { const d = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1); let k = 0; z[0] = -far; z[1] = far; for (let q = 1; q < n; q++) { let s; do { const p = v[k]; s = (f[q] + q * q - f[p] - p * p) / (2 * q - 2 * p); } while (s <= z[k] && --k > -1); v[++k] = q; z[k] = s; z[k + 1] = far; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + f[v[k]]; } return d; };
  for (let i = 0; i < out.length; i++) out[i] = alpha(i) > 0.5 ? far : 0;
  for (let x = 0; x < w; x++) { const d = pass(Float32Array.from({ length: h }, (_, y) => out[y * w + x]), h); for (let y = 0; y < h; y++) out[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) out.set(pass(out.slice(y * w, y * w + w), w).map(Math.sqrt), y * w);
  return out;
}
const METALS = { brass: BRASS, bronze: ['#040201', '#150b07', '#301a11', '#5b3524', '#c08c62', '#ffe6c6'] };
const rect = (x, y, w, h, r) => (c) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const disc = (x, y, r) => (c) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const path = (d) => (c) => c.fill(new Path2D(d));
const bar = (d, width) => (c) => { c.lineWidth = width; c.stroke(new Path2D(d)); };
// Each part is how to draw it and how round it is, from the back to the front. Then the lines cut into it.
const STANDING = {
  parts: [[bar('M168 66q22-4 16-18t-14-2 14 10', 8), 4], [rect(82, 92, 21, 58, 7), 10], [rect(146, 92, 21, 58, 7), 10], [rect(38, 30, 138, 88, 44), 44], [rect(64, 100, 21, 50, 7), 10], [rect(128, 100, 21, 50, 7), 10],
    [disc(54, 66, 36), 36], [path('M58 40q2-26 26-28 6 24-8 38z'), 9], [rect(6, 60, 28, 32, 12), 12]],
  cut: ['M65 138H84M83 139H102M129 138H148M147 139H166'], holes: [[15, 76], [26, 76]],
};
const LYING = {
  parts: [[bar('M174 104q20-2 16-16t-14-2 12 10', 8), 4], [rect(44, 68, 136, 82, 41), 41], ...[170, 150, 128, 106].map((x) => [rect(x - 10, 114, 20, 34, 10), 10]), [path('M62 80q4-24 24-24 6 20-8 36z'), 9], [disc(54, 112, 38), 38], [path('M28 90q-14-20-2-34 20 6 22 26z'), 9], [rect(32, 109, 40, 28, 13), 12]],
  cut: ['M29 102q6 6 12 0M63 102q6 6 12 0', ...[170, 150, 128, 106].map((x) => `M${x - 9} 137q9 5 18 0`)], holes: [[46.5, 123], [57.5, 123]],
};
const turned = (x, y, a, k) => (c) => { c.translate(x, y); c.translate(100, 80); c.rotate((a * Math.PI) / 180); c.translate(-100, -80); c.scale(k, k); };
const POSES = {
  feet: { ...STANDING, eye: true }, back: { ...STANDING, turn: (c) => c.transform(1, 0, 0, -1, 0, 180) }, nose: { ...STANDING, eye: true, turn: turned(14, -2, -42, 0.92) },
  cheek: { ...STANDING, turn: turned(14, 0, -128, 0.88) }, sideSpot: { ...LYING, spot: true }, sidePlain: LYING,
};
/** One pig, solid and polished, in a 220 by 210 cell. The light stays above it whichever way up it lands. */
function castPig(pose, metal, scale) {
  const { parts, cut, holes, eye, spot, turn } = POSES[pose], cell = [220, 210], [canvas, c] = canvasOf(...cell, scale), W = canvas.width, H = canvas.height, tone = ramp(METALS[metal]);
  const into = (g) => { g.translate(10, 30); turn?.(g); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; };
  const at = (g, draw) => { g.save(); into(g); draw(g); g.restore(); };
  c.setTransform(1, 0, 0, 1, 0, 0);
  for (const [draw, round] of parts) {
    const [mask, m] = canvasOf(...cell, scale); at(m, draw);
    const { data } = m.getImageData(0, 0, W, H), R = round * scale, inside = depth((i) => data[i * 4 + 3] / 255, W, H), rough = new Float32Array(W * H), heights = new Float32Array(W * H);
    inside.forEach((d, i) => { const k = Math.min(1, d / R); rough[i] = Math.sqrt(1 - (1 - k) ** 2) * R * 0.8; });
    const reach = Math.max(1, Math.round(Math.min(R * 0.1, 2.2 * scale))); // softens the creases down the middle
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let sum = 0, count = 0; for (let b = -reach; b <= reach; b++) for (let a = -reach; a <= reach; a++) { const q = y + b, p = x + a; if (q >= 0 && p >= 0 && q < H && p < W) { sum += rough[q * W + p]; count++; } } heights[y * W + x] = sum / count; }
    const [skin] = canvasOf(...cell, scale);
    relief(skin, heights, 0.5, (nx, ny, nz, i, x, y) => {
      if (!data[i * 4 + 3]) return [0, 0, 0, 0];
      const up = -ny * 0.75 - nx * 0.42, floor = smooth(0.45, 0.95, ny) * 0.3, sky = smooth(0.12, 0.34, -ny - nx * 0.25) * (1 - smooth(0.62, 0.86, -ny)) * 0.13;
      const grit = (noise(x / 2.2, y / 2.2, 9999, 9999, 3) - 0.5) * 0.035 + (fbm(x / 40, y / 40, 999, 999, 5, 3) - 0.5) * 0.16, shine = Math.max(0, nx * -0.42 + ny * -0.6 + nz * 0.68) ** 46 * 105;
      const rgb = tone(0.5 + up * 0.52 + floor + sky * 1.5 + grit - (1 - nz) * 0.2); return [rgb[0] + shine, rgb[1] + shine * 0.95, rgb[2] + shine * 0.8, data[i * 4 + 3]];
    });
    // what's in front throws a shadow on what's behind
    c.save(); c.globalCompositeOperation = 'source-atop'; c.filter = `blur(${2.6 * scale}px) brightness(0)`; c.globalAlpha = 0.75; c.drawImage(mask, 1.2 * scale, 2.4 * scale); c.filter = `blur(${0.7 * scale}px) brightness(0)`; c.globalAlpha = 0.6; c.drawImage(mask, 0, 0); c.restore();
    c.drawImage(skin, 0, 0);
  }
  c.scale(scale, scale);
  at(c, (g) => {
    const engrave = (draw) => { g.save(); g.translate(0, pose === 'back' ? -1.3 : 1.3); g.strokeStyle = g.fillStyle = metal === 'bronze' ? '#ffe3bcc8' : '#fff0c480'; draw(); g.restore(); g.strokeStyle = g.fillStyle = '#150702'; draw(); };
    if (spot) { g.fillStyle = '#fff0b8'; g.beginPath(); g.ellipse(124, 92, 19.5, 17.5, 0, 0, 7); g.fill(); g.fillStyle = '#6d4714'; g.beginPath(); g.ellipse(124.6, 92.8, 18.4, 16.4, 0, 0, 7); g.fill(); const f = g.createRadialGradient(117, 84, 1, 124, 92, 18); f.addColorStop(0, '#8b8b94'); f.addColorStop(0.3, '#2c2b30'); f.addColorStop(1, '#070608'); g.fillStyle = f; g.beginPath(); g.ellipse(124, 92, 16.5, 14.5, 0, 0, 7); g.fill(); }
    g.lineWidth = 2; for (const d of cut.slice(pose.startsWith('side') ? 1 : 0)) engrave(() => g.stroke(new Path2D(d)));
    if (pose.startsWith('side')) { g.lineWidth = 3.6; engrave(() => g.stroke(new Path2D(cut[0]))); }
    for (const [x, y] of holes) engrave(() => { g.beginPath(); g.ellipse(x, y, 2.7, 4.2, 0, 0, 7); g.fill(); });
    if (eye) { engrave(() => { g.beginPath(); g.arc(46, 56, 6, 0, 7); g.fill(); }); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(44, 54, 2, 0, 7); g.fill(); } else if (!pose.startsWith('side')) { g.lineWidth = 3.8; engrave(() => g.stroke(new Path2D('M38 60q8-10 16 0'))); }
  });
  return canvas;
}
/** Every pose in both metals, in one image: brass on the top row and bronze below. */
export function pigs(scale = 1.8) {
  const names = Object.keys(POSES), [sheet, c] = canvasOf(220 * names.length, 420, scale);
  Object.keys(METALS).forEach((metal, row) => names.forEach((pose, i) => c.drawImage(castPig(pose, metal, scale), i * 220, row * 210, 220, 210)));
  return sheet;
}
