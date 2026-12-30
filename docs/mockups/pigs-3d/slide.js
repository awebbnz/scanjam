// How a pig slides, bumps and stops. The host works out one shot once and keeps only the knots: the moments a
// pig's path changed. Any phone can then draw the same slide from those few numbers, with no physics of its own.
const LONGEST = 8, REST = 0.05;

/** Where a pig is at time t after a knot: a straight line, slowing evenly. A knot is [t, x, z, vx, vz, slow]. */
export function along([t0, x, z, vx, vz, slow], t) {
  const v = Math.hypot(vx, vz);
  if (v < REST) return { x, z, vx: 0, vz: 0 };
  const dt = Math.min(t - t0, v / slow), k = dt - (slow * dt * dt) / (2 * v), left = 1 - (slow * dt) / v;
  return { x: x + vx * k, z: z + vz * k, vx: vx * left, vz: vz * left };
}
export const knotAt = (knots, t) => { let i = knots.length - 1; while (i && knots[i][0] > t) i--; return knots[i]; };

/** Runs a shot. pigs is [{ x, z, vx, vz }]. The rest says what's in the way:
 * edge: fall in past this far from the middle. walls: [[x1, z1, x2, z2]]. posts: [[x, z, r]], which bounce harder.
 * mud: [[x, z, r]], which is slow. cup: [x, z, r], where a slow enough pig drops in. lively: how much of a knock comes back when pigs bump.
 * Gives { paths, bumps: [[t, x, z, how hard]], ends: [{ x, z, off, sunk }], time }. */
export function slide(pigs, { r = 1, slow = 7, edge, walls = [], posts = [], mud = [], cup, cupSpeed = 9, bounce = 0.8, lively = 0.9, step = 1 / 240 }) {
  const paths = pigs.map((p) => [[0, p.x, p.z, p.vx, p.vz, slow]]), out = pigs.map(() => null), bumps = [];
  const inMud = pigs.map(() => false);
  let t = 0;
  const turn = (i, at, vx, vz) => { paths[i].push([t, at.x, at.z, vx, vz, inMud[i] ? slow * 5 : slow]); };
  while (t < LONGEST) {
    t += step;
    const now = paths.map((path, i) => (out[i] ? null : along(path.at(-1), t)));
    if (!now.some((p) => p && (p.vx || p.vz))) break;
    now.forEach((p, i) => {
      if (!p || !(p.vx || p.vz)) return;
      if (edge && Math.hypot(p.x, p.z) > edge) { out[i] = { x: p.x, z: p.z, off: true, at: t }; paths[i].push([t, p.x, p.z, p.vx, p.vz, slow]); return; }
      if (cup && Math.hypot(p.x - cup[0], p.z - cup[1]) < cup[2] && Math.hypot(p.vx, p.vz) < cupSpeed) { out[i] = { x: cup[0], z: cup[1], sunk: true, at: t }; paths[i].push([t, cup[0], cup[1], 0, 0, slow]); return; }
      const muddy = mud.some(([x, z, wide]) => Math.hypot(p.x - x, p.z - z) < wide);
      if (muddy !== inMud[i]) { inMud[i] = muddy; turn(i, p, p.vx, p.vz); }
      const hit = (nx, nz, back) => {
        const into = p.vx * nx + p.vz * nz;
        if (into >= 0) return;
        p.vx -= (1 + back) * into * nx; p.vz -= (1 + back) * into * nz;
        turn(i, p, p.vx, p.vz);
        bumps.push([t, p.x - nx * r, p.z - nz * r, -into]);
      };
      for (const [x1, z1, x2, z2] of walls) {
        const dx = x2 - x1, dz = z2 - z1, k = Math.max(0, Math.min(1, ((p.x - x1) * dx + (p.z - z1) * dz) / (dx * dx + dz * dz)));
        const nx = p.x - x1 - k * dx, nz = p.z - z1 - k * dz, far = Math.hypot(nx, nz);
        if (far < r && far > 0) hit(nx / far, nz / far, bounce);
      }
      for (const [x, z, wide] of posts) { const nx = p.x - x, nz = p.z - z, far = Math.hypot(nx, nz); if (far < r + wide && far > 0) hit(nx / far, nz / far, 1.1); }
    });
    for (let i = 0; i < now.length; i++) for (let j = i + 1; j < now.length; j++) {
      const a = now[i], b = now[j];
      if (!a || !b || out[i] || out[j]) continue;
      const dx = b.x - a.x, dz = b.z - a.z, far = Math.hypot(dx, dz);
      if (far >= 2 * r || !far) continue;
      const nx = dx / far, nz = dz / far, into = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
      if (into <= 0.01) continue;
      const push = (into * (1 + lively)) / 2; // equal pigs, so half each way
      a.vx -= push * nx; a.vz -= push * nz; b.vx += push * nx; b.vz += push * nz;
      turn(i, a, a.vx, a.vz); turn(j, b, b.vx, b.vz);
      bumps.push([t, a.x + nx * r, a.z + nz * r, into]);
    }
  }
  return { paths, bumps, time: t, ends: paths.map((path, i) => out[i] ?? (({ x, z }) => ({ x, z }))(along(path.at(-1), t))) };
}
