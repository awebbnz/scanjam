// Two arrows, one up with a pig's face and one down, as paths. They're for Higher / Lower's pictures drawn from outlines: the
// neon sign, and the medal and paintings in scripts/paint-pub.js and paint-wall.js. The coloured ones are in arrows.js.
/** An arrow drawn in a 100 by 100 box, then sized, turned and moved to a middle point. */
export function arrowShape(cx, cy, size, turn = 0) {
  const a = (turn * Math.PI) / 180, k = size / 100, f = (v) => +v.toFixed(1);
  const at = (x, y) => [f(cx + ((x - 50) * Math.cos(a) - (y - 50) * Math.sin(a)) * k), f(cy + ((x - 50) * Math.sin(a) + (y - 50) * Math.cos(a)) * k)];
  const p = (x, y) => at(x, y).join(' ');
  const oval = (x, y, rx, ry = rx) => `M${p(x - rx, y)}A${f(rx * k)} ${f(ry * k)} ${turn} 1 0 ${p(x + rx, y)}A${f(rx * k)} ${f(ry * k)} ${turn} 1 0 ${p(x - rx, y)}Z`;
  return {
    body: `M${p(43, 5)}Q${p(50, -2)} ${p(57, 5)}L${p(99, 50)}Q${p(103, 57)} ${p(95, 59)}L${p(70, 59)}L${p(70, 92)}Q${p(70, 99)} ${p(63, 99)}L${p(37, 99)}Q${p(30, 99)} ${p(30, 92)}L${p(30, 59)}L${p(5, 59)}Q${p(-3, 57)} ${p(1, 50)}Z`,
    ears: `M${p(35, 38)}L${p(34, 23)}L${p(47, 30)}M${p(65, 38)}L${p(66, 23)}L${p(53, 30)}`, head: oval(50, 47, 19), muzzle: oval(50, 53, 10, 6.8),
    eyes: [oval(42.5, 42, 2.5), oval(57.5, 42, 2.5)], nostrils: [oval(46.3, 53, 1.9), oval(53.7, 53, 1.9)],
  };
}
/** The pair on the game's cover, in a 200 by 140 box. */
export const UP = arrowShape(72, 68, 122, -8), DOWN = arrowShape(153, 82, 82, 188);
