// The pigs, made of a few round shapes. They follow the flat pop art pig: long snout, folded dark ears, a curl of a tail, ink hooves, one bold eye.
import { coat } from './coats.js';
import { INK, join, piece, shadow, solid, THREE } from './toon.js';

const ball = (r, a = 24, b = 16) => new THREE.SphereGeometry(r, a, b), can = (r1, r2, h, n = 16) => new THREE.CylinderGeometry(r1, r2, h, n);

/** A pig in one piece. mood: 'happy' or 'ouch'. */
function pigShape(hex, mood) {
  const [skin, dark, pale, shade] = coat(hex), up = 1.02, parts = [];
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
      add(can(0.23, 0.2, 0.62, 12), skin, { at: [s * 0.48, 0.34, f * 0.52 - 0.1], shade }); add(can(0.215, 0.215, 0.2, 12), INK, { at: [s * 0.48, 0.09, f * 0.52 - 0.1], shade: null });
    }
  }
  const curl = new THREE.CatmullRomCurve3(Array.from({ length: 14 }, (_, i) => new THREE.Vector3(Math.sin(i * 0.75) * 0.17, Math.cos(i * 0.75) * 0.17, -i * 0.032)));
  add(new THREE.TubeGeometry(curl, 18, 0.065, 6), dark, { at: [0, up + 0.22, -1.22], shade });
  return join(parts);
}
const crownShape = () => join([piece(can(0.4, 0.36, 0.26, 20), '#ffe500', { shade: '#ff8a00' }), ...Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * 2 * Math.PI; return piece(new THREE.ConeGeometry(0.15, 0.36, 8), '#ffe500', { at: [Math.cos(a) * 0.32, 0.26, Math.sin(a) * 0.32], shade: '#ff8a00' }); })]);

const shapes = new Map(), kept = (key, make) => { if (!shapes.has(key)) shapes.set(key, make()); return shapes.get(key); }; // pigs of one colour share a shape
/** A pig ready for the scene: { group, spin, shade, crown, mood() }. Move `group` and turn `spin`. shade is its shadow, and crown is for whoever's winning. */
export function makePig(hex) {
  const group = new THREE.Group(), spin = new THREE.Group(), faces = {};
  for (const mood of ['happy', 'ouch']) { faces[mood] = solid(kept(`${hex} ${mood}`, () => pigShape(hex, mood)), { line: 2, halo: 3.2 }); spin.add(faces[mood]); }
  const crown = solid(kept('crown', crownShape), { line: 1.6 });
  crown.position.set(0, 1.98, 0.05);
  spin.add(crown);
  const shade = shadow(2.85);
  shade.position.y = 0.03;
  group.add(spin, shade);
  return { group, spin, shade, crown, mood: (m) => { faces.happy.visible = m === 'happy'; faces.ouch.visible = m === 'ouch'; } };
}
