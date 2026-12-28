// The pop art pictures for the pub cards, inked like the rest of the comic. Same names and the same 100 by 80
// box as the engraved ones in pub-cards.js. Each piece is [shape, detail printed on it, its shade].
import { inked } from './comic.js';

const K = '#111', W = '#fff', R = '#f0242e', Y = '#ffe500', B = '#33bdf7', P = '#ff4fa3', O = '#ff8a00', G = '#2fbf71', D = '#c4501a', T = '#ffc37a';
const path = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const spiky = (points, inner, rx, ry, cx, cy) => Array.from({ length: points * 2 }, (_, i) => { const reach = i % 2 ? inner : [0.86, 1, 0.93][(i / 2) % 3], a = (Math.PI * i) / points; return `${(cx + reach * rx * Math.sin(a)).toFixed(1)},${(cy - reach * ry * Math.cos(a)).toFixed(1)}`; }).join(' ');
const line = (d, colour, width) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const disc = (x, y, r, fill, ry = r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${fill}"/>`;
const box = (x, y, w, h, fill, r = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const at = (how, art) => `<g transform="${how}">${art}</g>`;
const words = (x, y, size, text) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Bangers, sans-serif" font-size="${size}" fill="${K}">${text}</text>`;

const boot = (x, y, fill) => [[at(`translate(${x} ${y})`, path('M24 58V24l-3-9h22l-2 24 21 9c6 2 6 10 6 10z', fill)), at(`translate(${x} ${y})`, line('M41 33l-8 1M41 40l-8 1', W, 2.5))],
  [at(`translate(${x} ${y})`, box(23, 56, 46, 6, K, 2))]];
const dart = (x, y, turn, fill) => { const how = `translate(${x} ${y}) rotate(${turn})`; return [[at(how, line('M0-40v20', K, 2.5))], [at(how, box(-3.5, -26, 7, 20, Y, 2))], [at(how, path('M0-9-9 1v15l9-6 9 6V1z', fill)), at(how, line('M0-6V8', K, 1.5))]]; };
const wedge = (i) => { const p = (a) => `${(46 + 27 * Math.cos(a)).toFixed(1)} ${(42 + 27 * Math.sin(a)).toFixed(1)}`; const a = (i * Math.PI) / 5; return `M46 42 ${p(a)}A27 27 0 0 1 ${p(a + Math.PI / 10)}z`; };

const PICTURES = {
  sing: [[line('M72 52V20l19-6v32', P, 5) + disc(67, 53, 7, P, 5.5) + disc(86, 47, 7, P, 5.5)],
    [line('M15 71 42 42', B, 12), line('M20 66l6 5', K, 2)], [disc(50, 32, 18, Y), line('M37 25l24 20M44 18l22 18M36 37l12 11M61 19 42 46M67 28 53 48', K, 1.8)]],
  spill: [[path('M30 60c18-9 60-7 65 2s-22 13-52 11-28-7-13-13z', O), line('M50 66c10-3 22-3 32-1', Y, 3)],
    [at('translate(45 57) rotate(-104)', path('M0 0h28l-4 42H4z', O)), at('translate(45 57) rotate(-104)', line('M9 9l1 24M18 9l-1 24', Y, 3))],
    [at('translate(45 57) rotate(-104)', path('M-3-1c-3-8 8-13 13-8 5-6 16-2 17 5 6 2 5 10-1 11H0c-4 0-6-5-3-8z', W))], [disc(68, 44, 4.5, O) + disc(81, 50, 3.5, O)]],
  feet: [[box(16, 62, 7, 16, D) + box(78, 62, 7, 16, D)], [box(3, 58, 94, 11, T, 2), line('M12 64h24M58 63h28', D, 1.8)], ...boot(-8, -4, R), ...boot(26, -4, B)],
  dog: [[line('M70 58c10 0 15-7 13-17', D, 7)], [path('M32 66c-3-17 4-28 15-31l17-2c7 8 9 21 9 33z', T)],
    [path('M27 34c-8 0-12-4-12-9s6-6 11-7c4-8 10-12 18-12 11 0 18 8 18 17S53 41 42 41c-7 0-11-3-15-7z', T), disc(17, 24, 4.5, K) + disc(38, 20, 3, K) + line('M23 32c4 2 8 1 10-1', K, 2)],
    [path('M48 8c10-4 18 2 18 11s-3 16-8 15-6-9-10-14z', D)], [line('M37 43c7 4 16 2 22-3', R, 6), disc(47, 46, 3, Y)], [box(3, 63, 94, 13, O, 2), line('M12 70h26M56 69h30', D, 1.8)]],
  dart: [...dart(26, 57, 8, R), ...dart(52, 63, -4, B), ...dart(77, 55, -12, P), [box(3, 3, 94, 16, T, 2), line('M14 9h26M52 13h32', D, 1.8)]],
  quiz: [[path('M36 44 24 77l12-5 8 8 9-30zM64 44l12 33-12-5-8 8-9-30z', B)], [`<polygon points="${spiky(14, 0.84, 32, 31, 50, 32)}" fill="${R}"/>`], [disc(50, 32, 20, Y), words(50, 43, 31, '?')]],
  raffle: [[line('M62 28 80 12', W, 9) + disc(80, 7, 6, W) + disc(87, 14, 6, W)], [path('M70 21c11 13 6 36-13 46S15 75 12 59s8-29 25-37 26-9 33-1z', R), disc(60, 38, 5, P)],
    [at('rotate(-28 35 53)', disc(35, 53, 20, P, 15)), at('rotate(-28 35 53)', `<ellipse cx="35" cy="53" rx="14" ry="9.5" fill="none" stroke="${W}" stroke-width="2"/>`)], [disc(35, 53, 5, W)]],
  tenner: [[at('rotate(8 50 40)', box(10, 20, 80, 42, G, 2))], [at('rotate(-9 50 40)', path('M8 20c14-6 28 6 42 0s28-6 42 0v40c-14-6-28-6-42 0s-28 6-42 0z', '#7ddf9f')), at('rotate(-9 50 40)', line('M17 28v24M83 28v24', K, 2.5))],
    [disc(50, 40, 16, Y), at('rotate(-9 50 40)', words(50, 49, 24, '10'))]],
  crisps: [[path('M25 5h50l4 7-3 5c5 14 5 33 0 47l3 6-4 7H25l-4-7 3-6c-5-14-5-33 0-47l-3-5z', P), line('M25 17h50M25 64h50', K, 2)], [`<polygon points="${spiky(12, 0.8, 25, 20, 50, 41)}" fill="${R}"/>`],
    [path('M34 39c3-11 28-13 32-1s-8 15-17 14-17-4-15-13z', Y), line('M41 39c5 5 13 6 18 2', K, 2)]],
  board: [[disc(46, 42, 35, K)], [disc(46, 42, 27, W), Array.from({ length: 10 }, (_, i) => path(wedge(i), i % 2 ? R : B)).join('')], [disc(46, 42, 8, Y), disc(46, 42, 3.5, R)],
    [line('M47 41 70 20', O, 6)], [path('m69 21 5-15 7 7 10-1-6 10-14 3z', P)]],
};
export const comicCard = (name) => `<svg viewBox="-6 -5 114 92" aria-hidden="true">${inked(PICTURES[name], { edge: 10, line: 2, drop: [3, 3.5] })}</svg>`;
