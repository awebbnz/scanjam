// Three ways to draw hidden coins in Spoof, for the owner to choose from. Mock-ups only.
// drawHand(design, look, hex, coins): design is 'palm', 'glove' or 'cup', and coins is null while hidden.
// Each picture is one clean outline round the whole shape, then the coins on top with a rim of their own.
const tag = (d, more = '') => `<path d="${d}" ${more}/>`;
const bar = (x, y, w, h, r, turn = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${turn ? `transform="rotate(${turn} ${x + w / 2} ${y + h / 2})"` : ''}/>`;
const STYLE = {
  pop: { ink: '#111', width: 4, edge: 4, cuff: '#fff', cuffInk: '#111', coin: ['#ff8a1f', '#ffe500'], halo: '#fff' },
  pub: { ink: '#24120a', width: 2.5, edge: 0, cuff: '#f1e3c2', coin: ['#8d5c14', '#f7cf62'], halo: '#24120a' },
  plain: { ink: '#2a1230', width: 3.5, edge: 0, cuff: '#fff', coin: ['#f29a00', '#ffd13b'], halo: '#fff' },
};
export const HAND_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="hand-lit" gradientUnits="userSpaceOnUse" x1="25" y1="10" x2="70" y2="98"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1a0600" stop-opacity=".6"/></linearGradient>
  <linearGradient id="cup-lit" gradientUnits="userSpaceOnUse" x1="20" y1="0" x2="80" y2="0"><stop offset="0" stop-color="#1a0600" stop-opacity=".35"/><stop offset=".28" stop-color="#fff" stop-opacity=".6"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1a0600" stop-opacity=".6"/></linearGradient>
  <radialGradient id="gold" cx=".34" cy=".26" r=".9"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffdc73"/><stop offset="1" stop-color="#c98a1c"/></radialGradient></defs></svg>`;

let cuts = 0; // the light is cut to the whole shape, so overlapping parts don't darken twice
/** One silhouette from several shapes: an outline round them all, then flat colour, then light and creases. */
function solid(s, look, shapes, hex, creases = '', light = 'hand-lit') {
  const all = shapes.join('');
  const ring = (colour, width, more = '') => `<g fill="${colour}" stroke="${colour}" stroke-width="${width}" stroke-linejoin="round" ${more}>${all}</g>`;
  return `${s.edge ? ring('#1e0019', s.width * 2 + s.edge * 2, 'opacity=".22" transform="translate(2.5 4)"') + ring('#fff', s.width * 2 + s.edge * 2) : ''}${ring(s.ink, s.width * 2)}<g fill="${hex}">${all}</g>${
    look === 'pub' ? `<clipPath id="hand-cut${++cuts}">${all}</clipPath><rect x="-10" y="-10" width="120" height="120" fill="url(#${light})" clip-path="url(#hand-cut${cuts})"/>` : ''}<g fill="none" stroke="${s.ink}" stroke-width="${s.width * 0.85}" stroke-linecap="round" stroke-linejoin="round">${creases}</g>`;
}
function coin(s, look, x, y, r) {
  const shade = look === 'pub' ? `<ellipse cx="${x + 2}" cy="${y + 4}" rx="${r + 2}" ry="${r + 1}" fill="#0c0300" opacity=".45"/>` : '';
  return `${shade}<circle cx="${x}" cy="${y}" r="${r + 3.5}" fill="${s.halo}"/><circle cx="${x}" cy="${y}" r="${r + 1.2}" fill="${s.ink}"/><circle cx="${x}" cy="${y}" r="${r - 1}" fill="${look === 'pub' ? 'url(#gold)' : s.coin[0]}"/>
    <circle cx="${x}" cy="${y}" r="${r * 0.66}" fill="${look === 'pub' ? 'none' : s.coin[1]}" stroke="${look === 'pub' ? s.coin[0] : 'none'}" stroke-width="1.6"/>
    <path d="M${x - r * 0.5} ${y - r * 0.12}A${r * 0.52} ${r * 0.52} 0 0 1 ${x - r * 0.02} ${y - r * 0.52}" fill="none" stroke="#fff" stroke-width="${r * 0.17}" stroke-linecap="round"/>`;
}
const spread = (n, one, two, three) => [[], one, two, three][n];

const DESIGNS = {
  // A hand held out from the side. The coins sit above it, clear of the colour.
  palm(s, look, hex, n) {
    if (n === null) {
      const fist = [bar(24, 40, 62, 46, 20), ...[0, 1, 2, 3].map((i) => bar(29 + i * 14.5, 33 + [3, 0, 1, 5][i], 15.5, 34, 7.7)), bar(28, 62, 44, 17, 8.5, -7)];
      return solid(s, look, [bar(6, 48, 18, 38, 5)], s.cuff) + solid(s, look, fist, hex, `${tag('M44 42V60M58.500 41V59M73 43V58')}${tag('M34 66C44 61 58 59 66 60C74 61 74 73 66 74C56 75 46 77 38 79')}`);
    }
    const open = [tag('M20 62C30 59 38 64 47 67C58 70 68 66 77 60C84 55 93 52 96 57C99 62 91 68 85 74C76 84 63 90 47 90C36 90 27 89 20 87Z'), tag('M34 70C30 60 24 54 29 49C34 45 41 51 45 59C48 65 50 70 46 73Z')];
    return solid(s, look, [bar(4, 56, 17, 35, 5)], s.cuff) + solid(s, look, open, hex, `${tag('M33 60C36 66 40 71 47 74')}${tag('M66 77C74 74 81 69 86 64M62 84C69 82 76 78 80 75')}`)
      + spread(n, [[62, 46]], [[53, 47], [81, 39]], [[52, 47], [81, 39], [64, 21]]).map(([x, y]) => coin(s, look, x, y, 13)).join('');
  },
  // A cartoon glove from the front, with three big fingers, and coins as wide as the palm.
  glove(s, look, hex, n) {
    const cuff = solid(s, look, [bar(28, 82, 42, 13, 6)], s.cuff);
    if (n === null) {
      const fist = [bar(17, 26, 64, 54, 24), ...[0, 1, 2].map((i) => bar(19 + i * 20, 14 + [3, 0, 3][i], 21, 44, 10.5)), bar(14, 48, 50, 20, 10, 6)];
      return cuff + solid(s, look, fist, hex, `${tag('M40 24V43M60 24V46')}${tag('M22 49C34 46 50 50 58 53C68 56 66 70 56 70C46 70 34 67 24 64')}`);
    }
    const open = [bar(20, 40, 56, 42, 21), bar(17, 8, 19, 52, 9.5, -12), bar(38, 2, 19, 54, 9.5), bar(59, 9, 19, 52, 9.500, 13), bar(70, 40, 18, 38, 9, 48)];
    return cuff + solid(s, look, open, hex, tag('M66 50C61 55 60 62 63 69')) + spread(n, [[48, 59]], [[33, 59], [64, 59]], [[31, 65], [65, 65], [48, 41]]).map(([x, y]) => coin(s, look, x, y, 14)).join('');
  },
  // An upturned cup in the player's colour. It lifts, and the coins are on the table.
  cup(s, look, hex, n) {
    const cup = (move) => `<g transform="${move}">${solid(s, look, [tag('M31 22Q32 16 38 16H62Q68 16 69 22L77 76H23Z'), bar(18, 74, 64, 12, 6)], hex, tag('M24 74H76'), 'cup-lit')}<path d="M37 27L32 63" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="${look === 'pub' ? 0.45 : 0.8}"/></g>`;
    if (n === null) return cup('translate(0 4)');
    const table = n ? spread(n, [[50, 78]], [[33, 78], [67, 78]], [[18, 78], [50, 78], [82, 78]]).map(([x, y]) => coin(s, look, x, y, 13)).join('')
      : `<ellipse cx="50" cy="82" rx="26" ry="9" fill="none" stroke="currentColor" stroke-width="3.500" stroke-dasharray="7 6" opacity=".75"/>`;
    return cup('translate(20 -11) rotate(14 50 50) scale(.62)') + table;
  },
};
export const drawHand = (design, look, hex, coins, cls = '') => `<svg class="hand ${cls}" viewBox="-4 -6 108 110" role="img" aria-label="${coins === null ? 'Hidden' : `${coins} coins`}">${DESIGNS[design](STYLE[look], look, hex, coins)}</svg>`;
