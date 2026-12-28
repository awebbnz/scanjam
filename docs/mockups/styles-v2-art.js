// Artwork for version 2 of Pop art, Pub board game and Plain, in styles-next.html. All drawn here, by code.
import { CUP, PIG, PINT, seeded } from './styles-next-art.js';

const uri = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
const box = (w, h, art, more = '') => uri(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" ${more}>${art}</svg>`);
const canvasOf = (w, h, scale) => { const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(w * scale), height: Math.round(h * scale) }), c = canvas.getContext('2d', { willReadFrequently: true }); c.scale(scale, scale); return [canvas, c]; };
const saved = (canvas) => `url(${canvas.toDataURL('image/webp', 0.9)})`;
const hexes = (list) => list.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const ramp = (colours) => { const list = hexes(colours), last = list.length - 1; return (t) => { const x = Math.max(0, Math.min(0.9999, t)) * last, i = Math.floor(x), f = x - i; return list[i].map((v, k) => v + (list[i + 1][k] - v) * f); }; };
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ================ Pub board game, version 2 ================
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
/** Burr walnut, cut so the left and right halves mirror each other, under a coat of polish. */
export function walnut(w = 430, h = 900) {
  const scale = 1.4, [canvas, c] = canvasOf(w, h, scale), image = c.createImageData(canvas.width, canvas.height), tone = ramp(['#160704', '#33140a', '#5a2811', '#7d421d', '#9c5c2b']);
  for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
    const u = Math.abs(x / scale - w / 2), v = y / scale, wx = fbm(u * 0.011, v * 0.008, 999, 999, 3) * 6, wy = fbm(u * 0.011 + 40, v * 0.008, 999, 999, 8) * 6;
    const field = fbm(u * 0.007 + wx, v * 0.005 + wy, 9999, 9999, 21, 5), ring = 0.5 + 0.5 * Math.sin(field * 46 + u * 0.02), pore = noise(u * 1.1 + wx * 9, v * 0.16 + wy * 5, 99999, 99999, 5);
    const knot = smooth(0.66, 0.8, fbm(u * 0.03 + wx, v * 0.03 + wy, 9999, 9999, 77, 3)), t = 0.2 + ring * 0.19 + field * 0.42 - (pore < 0.2 ? 0.12 : 0) - knot * 0.22, [r, g, b] = tone(t), i = (y * canvas.width + x) * 4;
    image.data.set([r, g, b, 255], i);
  }
  c.putImageData(image, 0, 0); return saved(canvas);
}
/** Goatskin with a pebbled grain. It tiles. */
export function leather(colours) {
  const size = 210, scale = 2, [canvas] = canvasOf(size, size, scale), W = canvas.width, n = 46, cell = W / n, heights = new Float32Array(W * W), tone = ramp(colours);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const gx = x / cell + noise(x / 26, y / 26, W / 26, W / 26, 2) * 0, gy = y / cell, i = Math.floor(gx), j = Math.floor(gy); let a = 9, b = 9;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const p = wrap(i + dx, n), q = wrap(j + dy, n), d = Math.hypot(i + dx + 0.15 + hash(p, q, 1) * 0.7 - gx, (j + dy + 0.15 + hash(p, q, 2) * 0.7 - gy) * 1.15); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    heights[y * W + x] = smooth(0, 0.42, b - a) * 2.1 + fbm(x / 30, y / 30, 14, 14, 9, 3) * 5;
  }
  relief(canvas, heights, 0.55, (nx, ny, nz, i, x, y) => { const light = nx * -0.45 + ny * -0.62 + nz * 0.64, shine = Math.max(0, nx * -0.25 + ny * -0.4 + nz * 0.88) ** 26; const [r, g, b] = tone(0.12 + light * 0.6 + (fbm(x / 60, y / 60, 7, 7, 31, 3) - 0.5) * 0.35); return [r + shine * 34, g + shine * 32, b + shine * 26]; });
  return saved(canvas);
}
const BRASS = ['#1c0f03', '#4d300c', '#8a5e1f', '#c4943f', '#ecca78', '#fff3c8'];
/** Brushed brass with age in it: fine lines along its length, and darker blooms. It tiles. */
export function brushed() {
  const w = 300, h = 90, scale = 2, [canvas, c] = canvasOf(w, h, scale), W = canvas.width, H = canvas.height, image = c.createImageData(W, H), tone = ramp(BRASS);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const line = noise(x / 60, y / 1.2, W / 60, H / 1.2, 4) * 0.6 + noise(x / 20, y / 2.5, W / 20, H / 2.5, 6) * 0.4, age = fbm(x / 50, y / 45, W / 50, H / 45, 12, 4); image.data.set([...tone(0.64 + (line - 0.5) * 0.13 - smooth(0.55, 0.85, age) * 0.09), 255], (y * W + x) * 4); }
  c.putImageData(image, 0, 0); return saved(canvas);
}
/** A border with a flourish in each corner: gold leaf pressed into leather, or lines cut into brass. */
export function tooling(kind) {
  const [line, edge, dx] = { gold: ['#e8c573', '#04100c', -0.7], cut: ['#3b2407', '#fff0b8', 0.8], ink: ['#7a1f1c', 'none', 0] }[kind];
  const corner = `<path d="M44 4H20A16 16 0 0 1 4 20V44M44 8.500H23.500A19 19 0 0 1 8.500 23.500V44"/><path d="M14 14C22 13 30 15 33 21C35 26 29 29 26.500 25.500C25 23 28 21.500 29 23M14 14C13 22 15 30 21 33C26 35 29 29 25.500 26.500C23 25 21.500 28 23 29"/><path d="M14 14C19 17 21 19 24 24C19 21 17 19 14 14Z" class="f"/><path d="M36 19C39 15 42 15 44 17M19 36C15 39 15 42 17 44" /><circle cx="8" cy="8" r="2.300" class="f"/><circle cx="37" cy="13.500" r="1.200" class="f"/><circle cx="13.500" cy="37" r="1.200" class="f"/>`;
  const all = [[1, 1, 0, 0], [-1, 1, 120, 0], [1, -1, 0, 120], [-1, -1, 120, 120]].map(([a, b, x, y]) => `<g transform="translate(${x} ${y}) scale(${a} ${b})">${corner}</g>`).join('') + '<path d="M44 4H76M44 8.500H76M44 116H76M44 111.500H76M4 44V76M8.500 44V76M116 44V76M111.500 44V76"/>';
  const draw = (colour, t = '') => `<g fill="none" stroke="${colour}" stroke-width="1.250" stroke-linecap="round" style="color:${colour}" ${t}>${all.replaceAll('class="f"', `fill="${colour}" stroke="none"`)}</g>`;
  return box(120, 120, `${edge === 'none' ? '' : draw(edge, `transform="translate(${dx} ${dx})" opacity=".8"`)}${draw(line)}`);
}
/** Engine turning: the fine waves cut under good enamel. It tiles. */
export function engineTurned(colour = '#fff') { const lines = Array.from({ length: 21 }, (_, i) => { const k = i - 3; let d = ''; for (let x = -4; x <= 64; x += 4) d += `${d ? 'L' : 'M'}${x} ${(k * 4 + 2 + 2.6 * Math.sin((2 * Math.PI * x) / 60 + (k * 4 * Math.PI) / 15)).toFixed(2)}`; return `<path d="${d}"/>`; }).join(''); return box(60, 60, `<g fill="none" stroke="${colour}" stroke-width=".9">${lines}</g>`); }
/** Marquetry banding for the edge of the table: brass lines either side of light and dark wood. */
export const banding = () => { const strip = Array.from({ length: 10 }, (_, i) => `<path d="M${20 + i * 8} 3h4l4 5h-4z" fill="${i % 2 ? '#d8b27a' : '#b98549'}"/>`).join(''), side = `<rect x="0" y="1" width="120" height="9" fill="#1d0a05"/>${strip}<path d="M0 1.700H120M0 9.400H120" stroke="#d9b05e" stroke-width="1.300"/>`; return box(120, 120, `${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a} 60 60)">${side}</g>`).join('')}${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a} 60 60)"><rect x=".600" y=".600" width="14" height="14" fill="#1d0a05" stroke="#d9b05e" stroke-width="1.200"/>${Array.from({ length: 6 }, (_, i) => `<path d="M1 1L${(1 + 14 * Math.cos((i * Math.PI) / 12)).toFixed(1)} ${(1 + 14 * Math.sin((i * Math.PI) / 12)).toFixed(1)}L${(1 + 14 * Math.cos(((i + 1) * Math.PI) / 12)).toFixed(1)} ${(1 + 14 * Math.sin(((i + 1) * Math.PI) / 12)).toFixed(1)}Z" fill="${i % 2 ? '#7a4520' : '#dcb981'}"/>`).join('')}</g>`).join('')}`); };

const SHAPES = {
  pig: { body: [PIG.body, PIG.ear], tail: PIG.tail, cut: [PIG.lines], eye: PIG.eye, at: [100, 74] },
  pint: { body: [PINT.beer, PINT.glass, PINT.foam], cut: [PINT.lines, 'M66 36C72 30 78 34 78 38M98 30C104 24 112 28 112 34M124 38C130 32 138 36 136 40', 'M62 52C80 58 120 58 138 52'], at: [100, 72] },
  cup: { body: [CUP.body, CUP.rim], coins: CUP.coins, cut: ['M68 72H132M78 14 72 66'], at: [106, 66], move: [-8, 16] },
};
/** A struck brass medal with the picture standing out from it. words go round the rim. */
export function medal(kind, size, words = []) {
  const scale = 2.4, [canvas] = canvasOf(size, size, scale), W = canvas.width, R = W / 2, shape = SHAPES[kind], big = size > 150, zoom = (big ? 0.62 : 0.76) * W / 200;
  const layer = (blur, draw) => { const [k, c] = canvasOf(W, W, 1); c.filter = blur ? `blur(${blur * W / 240}px)` : 'none'; c.save(); c.translate(R, R); c.scale(zoom, zoom); c.translate(-shape.at[0], -shape.at[1]); c.fillStyle = c.strokeStyle = '#fff'; c.lineCap = c.lineJoin = 'round'; draw(c); c.restore(); const { data } = c.getImageData(0, 0, W, W); return (i) => data[i * 4 + 3] / 255; };
  const all = (c, n) => { c.save(); if (shape.move) c.translate(...shape.move); for (const p of shape.body.slice(0, n)) c.fill(new Path2D(p)); c.restore(); if (shape.tail) { c.lineWidth = 6; c.stroke(new Path2D(shape.tail)); } if (n === undefined && shape.coins) for (const [x, y] of shape.coins) { c.beginPath(); c.arc(x + 2, y, 15, 0, 7); c.fill(); } };
  const tight = layer(1.2, all), mid = layer(5, all), wide = layer(13, all), top = layer(1.6, (c) => { const list = shape.coins ? [] : shape.body.slice(-1); for (const p of list) c.fill(new Path2D(p)); if (shape.coins) { c.save(); c.translate(...shape.move); c.fill(new Path2D(CUP.rim)); c.restore(); for (const [x, y] of shape.coins) { c.beginPath(); c.arc(x + 2, y, 14, 0, 7); c.fill(); } } });
  const cuts = layer(0.7, (c) => { if (shape.move) c.translate(...shape.move); c.lineWidth = 2.6; for (const p of shape.cut) c.stroke(new Path2D(p)); if (shape.move) c.translate(-shape.move[0], -shape.move[1]); if (shape.coins) for (const [x, y] of shape.coins) { c.lineWidth = 1.8; c.beginPath(); c.arc(x + 2, y, 9, 0, 7); c.stroke(); } if (shape.eye) { c.beginPath(); c.arc(...shape.eye, 3.6, 0, 7); c.fill(); } });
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
  return `<img class="medal" alt="" width="${size}" height="${size}" src="${canvas.toDataURL('image/webp', 0.92)}">`;
}
let n = 0;
/** A pawn turned on a lathe, lacquered, with a brass collar and foot. */
export function turnedPawn({ hex }, face) {
  const id = `t${n++}`, g = (name, list, more = 'x1="0" x2="1"') => `<linearGradient id="${id}${name}" ${more}>${list.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
  const brass = `url(#${id}b)`, turn = (d) => `<path d="${d}" fill="${hex}"/><path d="${d}" fill="url(#${id}s)"/>`;
  return `<svg class="piece" viewBox="0 0 60 82"><defs>${g('b', [[0, '#3d2407'], [0.16, '#c4943f'], [0.32, '#fff3c8'], [0.46, '#d9ac52'], [0.72, '#8a5e1f'], [0.9, '#4d300c'], [1, '#a87a30']])}${g('s', [[0, '#1c0703', 0.62], [0.2, '#fff', 0.12], [0.33, '#fff', 0.72], [0.44, '#fff', 0.05], [0.7, '#1c0703', 0.2], [0.92, '#1c0703', 0.7], [1, '#fff', 0.15]])}
    <radialGradient id="${id}h" cx=".36" cy=".24" r=".82"><stop stop-color="#fff" stop-opacity=".95"/><stop offset=".13" stop-color="#fff" stop-opacity=".5"/><stop offset=".3" stop-color="#fff" stop-opacity=".06"/><stop offset=".68" stop-color="#1c0703" stop-opacity=".1"/><stop offset=".93" stop-color="#1c0703" stop-opacity=".62"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></radialGradient></defs>
    <ellipse cx="35" cy="76" rx="26" ry="6" fill="#000" opacity=".55"/>${turn('M22 42C23 54 19 60 11 66H49C41 60 37 54 38 42Z')}<path d="M8 66H52Q55 66 55 69V74Q30 82 5 74V69Q5 66 8 66Z" fill="${brass}" stroke="#2a1703" stroke-width=".7"/><path d="M6 70.500Q30 77 54 70.500" fill="none" stroke="#2a1703" stroke-width=".9" opacity=".7"/>
    <path d="M17 39H43Q46 39 46 41.500T43 44H17Q14 44 14 41.500T17 39Z" fill="${brass}" stroke="#2a1703" stroke-width=".7"/>${turn('M21 44H39L38 47H22Z')}<circle cx="30" cy="21" r="19.500" fill="${hex}"/><circle cx="30" cy="21" r="19.500" fill="url(#${id}h)"/><svg x="18" y="9.500" width="24" height="24" viewBox="0 0 24 24" fill="#1d0c06" color="#1d0c06">${face}</svg></svg>`;
}
/** Two brass corners that hold a card down. */
export const photoCorner = (turn) => box(34, 34, `<g transform="rotate(${turn} 17 17)"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff0bd"/><stop offset=".3" stop-color="#cf9f48"/><stop offset=".55" stop-color="#8a5e1f"/></linearGradient></defs><path d="M0 0H31Q27 6 21 7Q15 9 14 14Q9 15 7 21Q6 27 0 31Z" fill="#3b2407" opacity=".4" transform="translate(1.200 1.800)"/><path d="M0 0H31Q27 6 21 7Q15 9 14 14Q9 15 7 21Q6 27 0 31Z" fill="url(#a)" stroke="#3b2407" stroke-width=".8"/><path d="M4 4H22Q12 7 11 11Q7 12 4 22Z" fill="none" stroke="#3b2407" stroke-width=".8" opacity=".75"/><circle cx="7.500" cy="7.500" r="1.600" fill="#3b2407"/></g>`);

// ================ Pop art, version 2 ================
const INK = '#111';
/** Halftone that grows: big dots where size(u, v) is 1, none where it's 0. */
const halftone = (w, h, step, colour, size) => { let d = ''; for (let row = 0; row * step * 0.5 <= h + step; row++) for (let col = 0; col * step <= w + step; col++) { const x = col * step + (row % 2 ? step / 2 : 0), y = row * step * 0.5, r = Math.max(0, Math.min(1, size(x / w, y / h))) * step * 0.52; if (r > 0.45) d += `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0`; } return `<path d="${d}" fill="${colour}"/>`; };
const beams = (cx, cy, count, colour, reach, r, share = 0.5) => { let d = ''; for (let i = 0; i < count; i++) { const a = ((i + r() * 0.3) / count) * 2 * Math.PI, b = a + (2 * Math.PI * share * (0.7 + r() * 0.6)) / count; d += `M${cx} ${cy}L${(cx + reach * Math.cos(a)).toFixed(0)} ${(cy + reach * Math.sin(a)).toFixed(0)}L${(cx + reach * Math.cos(b)).toFixed(0)} ${(cy + reach * Math.sin(b)).toFixed(0)}Z`; } return `<path d="${d}" fill="${colour}"/>`; };
/** Ink lines rushing in from the edges, as in a comic when something happens. */
const speed = (cx, cy, count, from, reach, r, colour = INK) => { let d = ''; for (let i = 0; i < count; i++) { const a = ((i + r() * 0.9) / count) * 2 * Math.PI, start = from * (1 + r() * 0.55), w = 0.004 + r() * 0.014; d += `M${(cx + start * Math.cos(a)).toFixed(1)} ${(cy + start * 1.35 * Math.sin(a)).toFixed(1)}L${(cx + reach * Math.cos(a - w)).toFixed(1)} ${(cy + reach * Math.sin(a - w)).toFixed(1)}L${(cx + reach * Math.cos(a + w)).toFixed(1)} ${(cy + reach * Math.sin(a + w)).toFixed(1)}Z`; } return `<path d="${d}" fill="${colour}"/>`; };
const jag = (cx, cy, rx, ry, points, r, inner = 0.7) => Array.from({ length: points * 2 }, (_, i) => { const a = (Math.PI * i) / points + 0.15, k = i % 2 ? inner * (0.92 + r() * 0.14) : 0.86 + r() * 0.3; return `${(cx + rx * k * Math.sin(a)).toFixed(1)},${(cy - ry * k * Math.cos(a)).toFixed(1)}`; }).join(' ');
/** A burst: printed twice, slightly out of line, with a bold ink edge. */
export const burst = (cx, cy, rx, ry, points, colour, under, seed = 3, line = 5, inner) => { const at = jag(cx, cy, rx, ry, points, seeded(seed), inner); return `<polygon points="${at}" fill="${INK}" transform="translate(6 7)"/><polygon points="${at}" fill="${under}" stroke="${INK}" stroke-width="${line}" stroke-linejoin="round"/><polygon points="${at}" fill="${colour}" transform="translate(${cx} ${cy}) scale(.86) translate(${-cx} ${-cy})"/>`; };
export function popScene(kind, w = 430, h = 900, low = 0) {
  const r = seeded(9), [base, ray, dot, cx, cy] = { menu: ['#ffe500', '#ffb400', '#ff6a00', 215, 150], turn: ['#33bdf7', '#7fdcff', '#0a5fc4', 60, 330], win: ['#ff4fa3', '#ff8cc6', '#8a1180', 215, 215] }[kind];
  const slab = { menu: ['#f0242e', '#a50f2a'], turn: ['#ffe500', '#ff9a00'], win: ['#33bdf7', '#0a5fc4'] }[kind], top = low || (kind === 'win' ? 690 : 735);
  return box(w, h, `<rect width="${w}" height="${h}" fill="${base}"/>${beams(cx, cy, kind === 'win' ? 22 : 16, ray, 1200, r)}${halftone(w, h, 13, dot, (u, v) => (kind === 'turn' ? 1.15 - Math.hypot((1 - u) * 0.9, v * 1.4) * 1.1 : Math.abs(v - 0.28) * 1.25 + Math.abs(u - 0.5) * 0.7 - 0.45))}
    ${speed(cx, cy, kind === 'win' ? 88 : 64, kind === 'win' ? 250 : 330, 1100, r)}<path d="M-10 ${top + 34}L440 ${top - 16}V${h + 10}H-10Z" fill="#fff"/><path d="M-10 ${top + 44}L440 ${top - 6}V${h + 10}H-10Z" fill="${INK}"/><path d="M-10 ${top + 49}L440 ${top - 1}V${h + 10}H-10Z" fill="${slab[0]}"/><clipPath id="s"><path d="M-10 ${top + 49}L440 ${top - 1}V${h + 10}H-10Z"/></clipPath><g clip-path="url(#s)">${halftone(w, h, 11, slab[1], (u, v) => (v - 0.86) * 4 + u * 0.55)}</g>`, 'preserveAspectRatio="none"');
}
/** The picture's shape filled off-register, shaded in dots, then inked with a line that swells. */
const INKED = {
  pig: { shapes: [[PIG.body, '#ff86c0'], [PIG.ear, '#f0247f']], lines: PIG.lines, tail: PIG.tail, shade: '#d4127a', shine: 'M72 38C96 30 132 32 152 42C134 38 98 38 76 46Z' },
  pint: { shapes: [[PINT.glass, '#bfeeff'], [PINT.beer, '#ffb400'], [PINT.foam, '#fff']], lines: 'M66 36C72 30 78 34 78 38M98 30C104 24 112 28 112 34M124 38C130 32 138 36 136 40', shade: '#f0540a', shine: 'M72 62L77 114H85L81 62Z' },
  cup: { shapes: [[CUP.body, '#f0242e'], [CUP.rim, '#ffe500']], lines: 'M69 74H131', shade: '#8a0b2a', shine: 'M82 12L76 66H85L90 12Z', move: 'translate(-12 14)' },
};
export function popArt(kind) {
  const id = `p${n++}`, { shapes, lines, tail = '', shade, shine, move = '' } = INKED[kind], all = shapes.map(([d]) => d).join('');
  const coins = kind === 'cup' ? [[139, 92], [162, 108], [132, 118], [178, 52, 1], [30, 40, 1]].map(([x, y, fly]) => `${fly ? `<path d="M${x + (x > 100 ? -26 : 26)} ${y + 26}L${x + (x > 100 ? -10 : 10)} ${y + 11}M${x + (x > 100 ? -14 : 14)} ${y + 32}L${x + (x > 100 ? -3 : 3)} ${y + 17}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` : ''}<circle cx="${x + 2}" cy="${y + 3}" r="14" fill="${INK}"/><circle cx="${x}" cy="${y}" r="13" fill="#ffe500" stroke="${INK}" stroke-width="4"/><path d="M${x - 6} ${y - 4}A7.500 7.500 0 0 1 ${x + 2} ${y - 8}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M${x - 3} ${y + 7.500}A8 8 0 0 0 ${x + 7.500} ${y - 2}" fill="none" stroke="#ff8a00" stroke-width="3.500" stroke-linecap="round"/>`).join('') : '';
  const extras = { pig: `<path d="M44 53Q48 48 53 52" fill="none" stroke="${INK}" stroke-width="3.500" stroke-linecap="round"/><ellipse cx="46" cy="62" rx="6" ry="7" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="44" cy="63" r="3.200" fill="${INK}"/><path d="M61 119H81V128H61ZM141 119H159V128H141Z" fill="${INK}"/>`, pint: `<g fill="#fff" stroke="${INK}" stroke-width="3.500"><path d="M34 22C28 12 40 6 44 14C48 24 40 28 34 22Z"/><path d="M162 12C158 2 172-2 174 8C174 17 166 18 162 12Z"/><circle cx="24" cy="44" r="5"/><circle cx="180" cy="32" r="5"/></g>`, cup: '' }[kind];
  const whole = `<g transform="${move}">${tail && `<path d="${tail}" fill="none" stroke-width="STROKE"/>`}<path d="${all}"/></g>`;
  return `<svg class="inked" viewBox="0 0 200 140"><defs><clipPath id="${id}"><path d="${all}"/></clipPath></defs>
    <g fill="${INK}" stroke="${INK}" stroke-width="21" stroke-linejoin="round" stroke-linecap="round" transform="translate(6 7)">${whole.replace('STROKE', 25)}</g><g fill="#fff" stroke="#fff" stroke-width="21" stroke-linejoin="round" stroke-linecap="round">${whole.replace('STROKE', 25)}</g><g fill="${INK}" stroke="${INK}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">${whole.replace('STROKE', 14)}</g>
    <g transform="${move}">${tail && `<path d="${tail}" fill="none" stroke="#f0247f" stroke-width="5" stroke-linecap="round"/>`}${shapes.map(([d, c]) => `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`).join('')}<g clip-path="url(#${id})">${halftone(200, 140, 6.2, shade, (u, v) => (v - 0.5) * 1.9 + (u - 0.5) * 0.7)}<path d="${shine}" fill="#fff"/></g><path d="${all}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="${lines}" fill="none" stroke="${INK}" stroke-width="3.500" stroke-linecap="round"/>${extras}</g>${coins}</svg>`;
}
/** The panel behind a game's picture in the list. */
export const popPanel = (kind) => { const r = seeded(4), [base, ray, dot] = { pig: ['#33bdf7', '#8fe2ff', '#0a5fc4'], pint: ['#ff4fa3', '#ff9fcf', '#a3127a'], cup: ['#7be04a', '#c4f58a', '#0f8f52'] }[kind]; return box(350, 150, `<rect width="350" height="150" fill="${base}"/>${beams(74, 74, 18, ray, 420, r)}${halftone(160, 150, 9, dot, (u, v) => v * 1.2 - 0.35 - u * 0.2)}${speed(74, 74, 40, 74, 260, r)}`, 'preserveAspectRatio="xMinYMid slice"'); };
export const popBurst = (colour, under, points = 13, inner) => box(200, 200, burst(98, 98, 88, 88, points, colour, under, 5, 6, inner));
export const shadowDots = box(7, 7, `<circle cx="1.750" cy="1.750" r="1.900" fill="${INK}"/><circle cx="5.250" cy="5.250" r="1.900" fill="${INK}"/>`);
export const popFade = (colour, h = 70, step = 8) => box(360, h, halftone(360, h, step, colour, (u, v) => (u - 0.45) * 1.7 + (v - 0.5) * (h > 70 ? 1.2 : 0.4)), 'preserveAspectRatio="none"');
export function popPiece({ hex }, face, on) {
  const id = `q${n++}`;
  return `<svg class="piece" viewBox="0 0 60 60"><defs><clipPath id="${id}"><circle cx="30" cy="30" r="21"/></clipPath></defs>${on ? `<g transform="translate(-6 -6)">${burst(36, 36, 33, 33, 12, '#ffe500', '#f0242e', 8, 2.5, 0.84)}</g>` : ''}<circle cx="33" cy="34" r="24" fill="${INK}"/><circle cx="30" cy="30" r="25" fill="#fff"/><circle cx="30" cy="30" r="21" fill="${hex}"/><g clip-path="url(#${id})">${halftone(60, 60, 5, '#11111166', (u, v) => (u + v - 1.05) * 1.5)}<path d="M14 27A17 17 0 0 1 28 13.500" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g><circle cx="30" cy="30" r="21" fill="none" stroke="${INK}" stroke-width="3.500"/><svg x="18.500" y="18.500" width="23" height="23" viewBox="0 0 24 24" fill="${INK}" color="${INK}">${face}</svg></svg>`;
}
/** Lettering with a thick side, like a comic's title. Sizes are in ems, so it follows the text. */
export function blockLetters(side, deep = 0.12) {
  const ring = (radius, colour, x = 0, y = 0) => Array.from({ length: 14 }, (_, i) => `${(x + radius * Math.cos((i * Math.PI) / 7)).toFixed(3)}em ${(y + radius * Math.sin((i * Math.PI) / 7)).toFixed(3)}em 0 ${colour}`);
  return [...ring(0.05, INK), ...[0.33, 0.66, 1].flatMap((t) => ring(0.05, side, deep * t * 0.7, deep * t)), ...[0, 0.5, 1].flatMap((t) => ring(0.095, INK, deep * t * 0.7, deep * t))].join(',');
}

// ================ Plain, version 2 ================
const FLAT = {
  pig: `<path d="${PIG.tail}" fill="none" stroke="#f0729c" stroke-width="7" stroke-linecap="round"/><path d="${PIG.body}" fill="#ff9ebd"/><path d="M39 78C60 100 130 106 175 72C176 86 170 95 160 101L158 127H142L139 108C122 112 98 112 83 108L80 127H64L61 101C52 97 46 92 43 85Z" fill="#f583a8"/><path d="${PIG.ear}" fill="#f0729c"/><path d="M18 61C24 56 31 57 35 62C38 70 36 79 31 83C25 84 20 82 18 79C16 73 16 66 18 61Z" fill="#ffc2d5"/><path d="M23 68V74M29 68V74" stroke="#2a1230" stroke-width="3.500" stroke-linecap="round"/><circle cx="47" cy="61" r="4" fill="#2a1230"/>`,
  pint: `<path d="${PINT.glass}" fill="#e9f6fb"/><path d="M63 56H137L130 126H70Z" fill="#ffb52e"/><path d="M104 56H137L130 126H108Z" fill="#f59a13"/><path d="${PINT.foam}" fill="#fff"/><path d="M54 44C70 52 128 54 147 42C140 54 132 48 126 50C120 60 110 52 104 50C96 56 90 50 84 50C74 58 58 54 54 44Z" fill="#e6e0ea"/>`,
  cup: `<g transform="translate(-12 18)"><path d="${CUP.body}" fill="#ff6b4a"/><path d="M104 2H116Q124 2 125 10L135 84H110Z" fill="#e9502f"/><path d="${CUP.rim}" fill="#ff8d72"/></g>${CUP.coins.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" fill="#ffc21f"/><circle cx="${x}" cy="${y}" r="8.500" fill="#ffd968"/>`).join('')}`,
};
export const flatArt = (kind) => `<svg viewBox="0 0 200 140">${FLAT[kind]}</svg>`;
export const flatPiece = ({ hex }, face) => `<svg class="piece" viewBox="0 0 52 52"><circle cx="26" cy="26" r="25" fill="${hex}"/><path d="M8.300 43.700A25 25 0 0 0 43.700 8.300A32 32 0 0 1 8.300 43.700Z" fill="#2a1230" opacity=".1"/><circle cx="26" cy="26" r="24.250" fill="none" stroke="#2a1230" stroke-opacity=".16" stroke-width="1.500"/><svg x="13.500" y="13.500" width="25" height="25" viewBox="0 0 24 24" fill="#2a1230" color="#2a1230">${face}</svg></svg>`;
