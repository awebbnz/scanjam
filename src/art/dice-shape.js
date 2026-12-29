// The shape of a die with a pig for its 1, as paths, for the pictures drawn from outlines: the neon sign, and the
// medal and paintings in scripts/paint-pub.js and paint-wall.js. The dice in play are in dice.js.
export const PIPS = {
  2: [[28, 72], [72, 28]], 3: [[26, 74], [50, 50], [74, 26]], 4: [[29, 29], [71, 29], [29, 71], [71, 71]],
  5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]], 6: [[29, 25], [71, 25], [29, 50], [71, 50], [29, 75], [71, 75]],
};
/** A die drawn in a 100 by 100 box, then sized, turned and moved to a middle point. */
export function dieShape(n, cx, cy, size, turn = 0) {
  const a = (turn * Math.PI) / 180, k = size / 100, f = (v) => +v.toFixed(1);
  const at = (x, y) => [f(cx + ((x - 50) * Math.cos(a) - (y - 50) * Math.sin(a)) * k), f(cy + ((x - 50) * Math.sin(a) + (y - 50) * Math.cos(a)) * k)];
  const p = (x, y) => at(x, y).join(' ');
  const oval = (x, y, rx, ry = rx) => `M${p(x - rx, y)}A${f(rx * k)} ${f(ry * k)} ${turn} 1 0 ${p(x + rx, y)}A${f(rx * k)} ${f(ry * k)} ${turn} 1 0 ${p(x - rx, y)}Z`;
  const body = `M${p(20, 2)}L${p(80, 2)}Q${p(98, 2)} ${p(98, 20)}L${p(98, 80)}Q${p(98, 98)} ${p(80, 98)}L${p(20, 98)}Q${p(2, 98)} ${p(2, 80)}L${p(2, 20)}Q${p(2, 2)} ${p(20, 2)}Z`;
  if (n !== 1) return { body, pips: PIPS[n].map(([x, y]) => oval(x, y, 9)) };
  return {
    body, ears: `M${p(22, 38)}L${p(20, 15)}L${p(42, 25)}M${p(78, 38)}L${p(80, 15)}L${p(58, 25)}`, head: oval(50, 53, 31), muzzle: oval(50, 63, 16, 11),
    eyes: [oval(38, 45, 3.5), oval(62, 45, 3.5)], nostrils: [oval(44, 63, 3), oval(56, 63, 3)],
  };
}
/** The pair on the game's cover, in a 200 by 140 box. */
export const PAIR = [dieShape(1, 68, 64, 82, -11), dieShape(5, 142, 88, 64, 13)];
