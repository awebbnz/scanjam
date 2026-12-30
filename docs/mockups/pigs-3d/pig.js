// The pigs, made of a few round shapes. They follow the flat pop art pig: long snout, folded dark ears, a curl of a tail, ink hooves, one bold eye.
import { INK, join, piece, shadow, solid, THREE } from './toon.js';

const ball = (r, a = 24, b = 16) => new THREE.SphereGeometry(r, a, b), can = (r1, r2, h, n = 16) => new THREE.CylinderGeometry(r1, r2, h, n);
/** Bright 3D versions of the eight player colours, each with its dark ears and pale snout. */
const COATS = { '#ffffff': ['#ffffff', '#b9a9d6', '#ffe3ee', '#a99bd0'], '#ff9ebd': ['#ff86c0', '#f0247f', '#ffb3d7', '#d4127a'], '#7fd4ff': ['#4fc3ff', '#1277d8', '#b5e8ff', '#0a5fc4'], '#ffa65c': ['#ffa033', '#f0640a', '#ffd08a', '#d94a00'],
  '#cdb8ff': ['#b48cff', '#6b35d6', '#dccdff', '#5a22c4'], '#7be0b0': ['#4fdc95', '#0f9a58', '#b6f5d3', '#0b8049'], '#ff8b73': ['#ff6a52', '#c4182a', '#ffb8a6', '#b01024'], '#d9d2dc': ['#c4bccb', '#766c82', '#e9e4ec', '#6b6078'] };

/** pose: 'stand', 'belly' (legs out, for sliding) or 'fly' (wings, and a sucker on the snout). mood: 'happy' or 'ouch'. */
export function pigShape(hex, { pose = 'stand', mood = 'happy' } = {}) {
  const [skin, dark, pale, shade] = COATS[hex] ?? COATS['#ff9ebd'], up = pose === 'stand' ? 1.02 : 0.72, parts = [];
  const add = (...p) => parts.push(piece(...p));
  add(ball(1, 26, 18), skin, { at: [0, up, -0.12], scale: [0.95, 0.84, 1.14], shade, shine: 1 });
  add(can(0.4, 0.46, 0.46, 22), pale, { at: [0, up + 0.02, 1.1], turn: [Math.PI / 2, 0, 0], scale: [1.12, 1, 0.9], shade: dark });
  for (const s of [-1, 1]) {
    add(ball(0.1, 8, 6), INK, { at: [s * 0.17, up + 0.03, 1.33], scale: [0.75, 1.25, 0.4], shade: null });
    add(new THREE.ConeGeometry(0.36, 0.62, 14), dark, { at: [s * 0.58, up + 0.82, 0.42], turn: [0.75, 0, s * -0.5], scale: [1, 1, 0.45], shade });
    if (mood === 'happy') {
      add(ball(0.25, 12, 9), '#ffffff', { at: [s * 0.42, up + 0.42, 0.8], scale: [0.86, 1.08, 0.6], shade: null });
      add(ball(0.13, 8, 6), INK, { at: [s * 0.4, up + 0.44, 0.95], scale: [0.9, 1.15, 0.5], shade: null });
    } else for (const t of [-1, 1]) add(new THREE.CapsuleGeometry(0.055, 0.26, 3, 8), INK, { at: [s * 0.42, up + 0.46 + t * 0.075, 0.88], turn: [-0.5, 0, Math.PI / 2 + s * t * 0.55], shade: null });
    for (const f of [-1, 1]) {
      const foot = pose === 'stand' ? { at: [s * 0.48, 0.34, f * 0.52 - 0.1], hoof: [s * 0.48, 0.09, f * 0.52 - 0.1], turn: [0, 0, 0] } : { at: [s * 0.95, up - 0.3, f * 0.62 - 0.05], hoof: [s * 1.2, up - 0.38, f * 0.72 - 0.05], turn: [0, -s * f * 0.35, s * 1.25] };
      add(can(0.23, 0.2, 0.62, 12), skin, { at: foot.at, turn: foot.turn, shade }); add(can(0.215, 0.215, 0.2, 12), INK, { at: foot.hoof, turn: foot.turn, shade: null });
    }
  }
  const curl = new THREE.CatmullRomCurve3(Array.from({ length: 14 }, (_, i) => new THREE.Vector3(Math.sin(i * 0.75) * 0.17, Math.cos(i * 0.75) * 0.17, -i * 0.032)));
  add(new THREE.TubeGeometry(curl, 18, 0.065, 6), dark, { at: [0, up + 0.22, -1.22], shade });
  if (pose === 'fly') {
    add(can(0.16, 0.5, 0.3, 20), '#f0242e', { at: [0, up + 0.02, 1.5], turn: [-Math.PI / 2, 0, 0] });
    for (const s of [-1, 1]) [[0.95, 0.62, 0.06], [1.22, 0.5, -0.2], [1.32, 0.34, -0.48]].forEach(([out, long, back], i) => add(ball(0.5, 14, 10), '#ffffff', { at: [s * (0.62 + out * 0.42), up + 0.72 - i * 0.13, back - 0.1], turn: [0.2, 0, s * (0.75 - i * 0.28)], scale: [long * 1.35, 0.14, 0.4], shade: '#33bdf7' }));
  }
  return join(parts);
}
const crownShape = () => join([piece(can(0.4, 0.36, 0.26, 20), '#ffe500', { shade: '#ff8a00' }), ...Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * 2 * Math.PI; return piece(new THREE.ConeGeometry(0.15, 0.36, 8), '#ffe500', { at: [Math.cos(a) * 0.32, 0.26, Math.sin(a) * 0.32], shade: '#ff8a00' }); })]);

const shapes = new Map(), kept = (key, make) => { if (!shapes.has(key)) shapes.set(key, make()); return shapes.get(key); }; // every pig of one colour shares its shape
/** A pig ready for the scene: { group, spin, mood(), crown }. Turn `spin`, move `group`. */
export function makePig(hex, { pose = 'stand', size = 1, halo = 3.2, line = 2, ground = true } = {}) {
  const group = new THREE.Group(), spin = new THREE.Group(), faces = {};
  for (const mood of ['happy', 'ouch']) { faces[mood] = solid(kept(`${hex} ${pose} ${mood}`, () => pigShape(hex, { pose, mood })), { line, halo }); spin.add(faces[mood]); }
  const crown = solid(kept('crown', crownShape), { line: 1.6 }); crown.position.set(0, pose === 'stand' ? 1.98 : 1.68, 0.05); crown.visible = false; spin.add(crown);
  spin.scale.setScalar(size); group.add(spin);
  const shade = ground ? shadow(3.1 * size) : null;
  if (shade) { shade.position.y = 0.03; group.add(shade); }
  const mood = (m) => { faces.happy.visible = m === 'happy'; faces.ouch.visible = m === 'ouch'; };
  mood('happy');
  return { group, spin, mood, crown, shade };
}
