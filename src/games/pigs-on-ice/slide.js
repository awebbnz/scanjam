// How pigs slide, bump and stop. The host works out a go once and keeps only the knots: the moments a pig's path
// changed. Every phone draws the same slide from those few numbers, and never works out a bump itself.
const LONGEST = 8, REST = 0.05, STEP = 1 / 240;
export const SLOW = 7; // how fast sliding pigs slow down

/** Where a pig is at time t after a knot: a straight line, slowing evenly. A knot is [t, x, z, vx, vz]. */
export function along([t0, x, z, vx, vz], t) {
  const v = Math.hypot(vx, vz);
  if (v < REST) return { x, z, vx: 0, vz: 0 };
  const dt = Math.max(0, Math.min(t - t0, v / SLOW)), far = dt - (SLOW * dt * dt) / (2 * v), left = 1 - (SLOW * dt) / v;
  return { x: x + vx * far, z: z + vz * far, vx: vx * left, vz: vz * left };
}
export const knotAt = (knots, t) => { let i = knots.length - 1; while (i && knots[i][0] > t) i--; return knots[i]; };

/** Runs a go. pigs is [{ x, z, vx, vz }], r their size, and edge how far from the middle the ice ends. lively is how much of a knock comes back.
 * Gives { paths, bumps: [[t, x, z, how hard]], ends: [{ x, z, off }], time }. off is when a pig went over the edge, or 0. */
export function slide(pigs, { r, edge, lively, step = STEP }) {
  const paths = pigs.map((p) => [[0, p.x, p.z, p.vx, p.vz]]), off = pigs.map(() => 0), bumps = [];
  let t = 0;
  const turn = (i, p) => paths[i].push([t, p.x, p.z, p.vx, p.vz]);
  while (t < LONGEST) {
    t += step;
    const now = paths.map((path, i) => (off[i] ? null : along(path.at(-1), t)));
    if (!now.some((p) => p && (p.vx || p.vz))) break;
    now.forEach((p, i) => { if (p && Math.hypot(p.x, p.z) > edge) off[i] = t; });
    for (let i = 0; i < now.length; i++) for (let j = i + 1; j < now.length; j++) {
      const a = now[i], b = now[j];
      if (!a || !b || off[i] || off[j]) continue;
      const dx = b.x - a.x, dz = b.z - a.z, far = Math.hypot(dx, dz);
      if (far >= 2 * r || !far) continue;
      const nx = dx / far, nz = dz / far, into = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
      if (into <= 0.01) continue; // already parting
      const push = (into * (1 + lively)) / 2; // equal pigs, so half each way
      a.vx -= push * nx; a.vz -= push * nz; b.vx += push * nx; b.vz += push * nz;
      turn(i, a); turn(j, b);
      bumps.push([t, a.x + nx * r, a.z + nz * r, into]);
    }
  }
  return { paths, bumps, time: t, ends: paths.map((path, i) => { const { x, z } = along(path.at(-1), off[i] || t); return { x, z, off: off[i] }; }) };
}
