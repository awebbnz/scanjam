// Ways to draw hidden coins in Spoof, for the owner to choose from. Mock-ups only.
// drawHand(design, look, hex, coins): design is one of DESIGNS below, and coins is null while hidden.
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

// The covers all leave their coins in a row on the table, and a dashed ring where there are none.
const row = (s, look, n, y) => spread(n, [[50, y]], [[33, y], [67, y]], [[18, y], [50, y], [82, y]]).map(([x]) => coin(s, look, x, y, 13)).join('');
const nothing = '<ellipse cx="50" cy="82" rx="26" ry="9" fill="none" stroke="currentColor" stroke-width="3.500" stroke-dasharray="7 6" opacity=".75"/>';
const shine = (d, look) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="${look === 'pub' ? 0.45 : 0.8}"/>`;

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
  // mark puts the player's icon on it: { how: 'print' or 'label', art }, where art is drawn in a 24 by 24 box.
  cup(s, look, hex, n, mark) {
    const label = mark?.how === 'label';
    const sign = mark ? `${label ? `<circle cx="50" cy="47" r="19" fill="${s.cuff}" stroke="${s.ink}" stroke-width="${s.width * 0.7}"/>` : ''}<svg x="${label ? 37 : 34}" y="${label ? 34 : 30}" width="${label ? 26 : 32}" height="${label ? 26 : 32}" viewBox="0 0 24 24" fill="${s.ink}" color="${s.ink}">${mark.art}</svg>` : '';
    const cup = (move) => `<g class="${n === null ? '' : 'lid'}" transform="${move}">${solid(s, look, [tag('M31 22Q32 16 38 16H62Q68 16 69 22L77 76H23Z'), bar(18, 74, 64, 12, 6)], hex, tag('M24 74H76'), 'cup-lit')}<path d="M37 27L32 63" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="${look === 'pub' ? 0.45 : 0.8}"/>${sign}</g>`;
    if (n === null) return cup(mark === undefined ? 'translate(0 4)' : 'translate(-8 -10) scale(1.16)');
    return cup(mark === undefined ? 'translate(20 -11) rotate(14 50 50) scale(.62)' : 'translate(4 -12) rotate(10 50 50) scale(.68)') + (n ? row(s, look, n, 78) : nothing);
  },
  // A serving dome, as if for a pub lunch. The plate stays put, so an empty one says 0.
  dome(s, look, hex, n) {
    const plate = solid(s, look, [bar(4, 85, 92, 8, 4)], s.cuff);
    const dome = (move) => `<g transform="${move}">${solid(s, look, [tag('M13 74C13 36 32 23 50 23C68 23 87 36 87 74Z'), '<circle cx="50" cy="16" r="7"/>', bar(7, 71, 86, 10, 5)], hex, tag('M14 71H86'))}${shine('M25 61C26 47 32 39 40 35', look)}</g>`;
    return n === null ? plate + dome('translate(0 2)') : dome('translate(20 -9) rotate(10 50 50) scale(.58)') + plate + row(s, look, n, 70);
  },
  // A cap, left on the bar.
  cap(s, look, hex, n) {
    const cap = (move) => `<g transform="${move}">${solid(s, look, [tag('M8 72C4 44 28 25 54 28C78 31 88 47 87 66C62 62 34 66 8 72Z'), tag('M44 66C62 56 88 59 99 74C101 80 94 82 87 80C73 76 58 76 46 78Z'), '<circle cx="50" cy="27" r="4.5"/>'], hex, `${tag('M45 67C60 61 76 61 87 66')}${tag('M49 31C37 40 31 52 30 65M53 31C64 38 70 48 71 59')}`)}</g>`;
    return n === null ? cap('translate(-2 14)') : cap('translate(20 -12) rotate(-8 50 50) scale(.62)') + (n ? row(s, look, n, 78) : nothing);
  },
  // A drawstring pouch, turned upside down to empty it.
  pouch(s, look, hex, n) {
    const pouch = (move) => `<g transform="${move}">${solid(s, look, [tag('M34 36C10 52 4 92 50 92C96 92 90 52 66 36Z'), tag('M33 37L25 13L39 19L50 11L61 19L75 13L67 37Z')], hex, tag('M41 47C38 52 36 57 35 62M59 47C62 52 64 57 65 62'))}${solid({ ...s, edge: 0 }, 'plain', [bar(28, 31, 44, 8, 4)], look === 'pop' ? '#f0242e' : look === 'pub' ? '#e9c46a' : '#fff')}</g>`;
    return n === null ? pouch('translate(0 0)') : pouch('translate(23 -7) rotate(168 27 27) scale(.54)') + (n ? row(s, look, n, 78) : nothing);
  },
  // A beer mat laid over the coins. The question mark says nobody knows yet.
  mat(s, look, hex, n) {
    const mat = (move) => `<g transform="${move}">${solid(s, look, [bar(12, 14, 76, 76, 11)], hex)}<circle cx="50" cy="52" r="28" fill="${s.cuff}" stroke="${s.ink}" stroke-width="${s.width}"/>
      <path d="M41 44C41 32 60 32 60 44C60 52 50 51 50 60" fill="none" stroke="${s.ink}" stroke-width="7.500" stroke-linecap="round"/><circle cx="50" cy="71" r="4.600" fill="${s.ink}"/></g>`;
    return n === null ? mat('') : mat('translate(23 -9) rotate(-12 27 27) scale(.54)') + (n ? row(s, look, n, 78) : nothing);
  },
};
export const COVERS = { cup: 'C. Upturned cup', dome: 'D. Serving dome', cap: 'E. Cap', pouch: 'F. Coin pouch', mat: 'G. Beer mat' };
export const drawHand = (design, look, hex, coins, cls = '', mark = undefined) => `<svg class="hand ${cls}" viewBox="-4 -6 108 110" role="img" aria-label="${coins === null ? 'Hidden' : `${coins} coins`}">${DESIGNS[design](STYLE[look], look, hex, coins, mark)}</svg>`;
