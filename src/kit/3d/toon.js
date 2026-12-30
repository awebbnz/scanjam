// Pop art in 3D. Flat colour, printer's dots where the light runs out, a hard white shine, an ink outline and a white edge.
// No shadow maps, no textures to fetch, and nothing that needs more than one pass over the scene.
// Only files in this folder may import Three.js (test/games.test.js checks). A game reaches it through its own scene.js,
// loaded with import() when the game is opened, so nobody else downloads it.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

THREE.ColorManagement.enabled = false; // colours come out exactly as written, to match the page
export const INK = 0x111111;
/** What every shape shares: how big a printer's dot is, how many real pixels to one of ours, and the size of the picture. */
const shared = { dot: { value: 7 }, px: { value: 2 }, size: { value: new THREE.Vector2(1, 1) } };
export const fit = (width, height, ratio) => { shared.size.value.set(width * ratio, height * ratio); shared.px.value = ratio; shared.dot.value = 5 * ratio; };

const paint = new THREE.ShaderMaterial({
  uniforms: { dotSize: shared.dot },
  vertexShader: 'attribute vec3 shade; attribute vec3 tint; attribute float shine; varying float vShine; varying vec3 vTint, vShade, vN; void main() { vShine = shine; vTint = tint; vShade = shade; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float dotSize; varying float vShine; varying vec3 vTint, vShade, vN;
    void main() {
      vec3 n = normalize(vN); float lit = n.x * -0.42 + n.y * 0.78 + n.z * 0.46;
      vec2 p = mat2(0.7071, -0.7071, 0.7071, 0.7071) * gl_FragCoord.xy / dotSize;
      float grow = clamp((0.55 - lit) * 0.7, 0.0, 0.74), edge = 0.7 / dotSize;
      float ink = 1.0 - smoothstep(grow - edge, grow + edge, length(fract(p) - 0.5));
      vec3 c = mix(vTint, vShade, grow > 0.02 ? ink : 0.0);
      if (lit > 0.95 && vShine > 0.5) c = vec3(1.0);
      gl_FragColor = vec4(c, 1.0);
    }`,
});
/** The outline is the shape again, inside out and a few pixels bigger, so it stays the same width at any distance. */
const swell = (colour, wide, more = {}) => new THREE.ShaderMaterial({
  uniforms: { size: shared.size, px: shared.px, wide: { value: wide }, colour: { value: new THREE.Color(colour) } }, side: THREE.BackSide,
  vertexShader: 'attribute vec3 out3; uniform vec2 size; uniform float px, wide; void main() { vec4 at = projectionMatrix * modelViewMatrix * vec4(position, 1.0); vec2 way = (projectionMatrix * modelViewMatrix * vec4(out3, 0.0)).xy * size; at.xy += normalize(way + 1e-5) * wide * px * 2.0 / size * at.w; gl_Position = at; }',
  fragmentShader: 'uniform vec3 colour; void main() { gl_FragColor = vec4(colour, 1.0); }', ...more,
});
const inks = new Map(), ink = (wide) => { if (!inks.has(wide)) inks.set(wide, swell(INK, wide)); return inks.get(wide); };

const shadeOf = (colour) => { const c = new THREE.Color(colour), h = {}; c.getHSL(h); return new THREE.Color().setHSL((h.h + 0.97) % 1, Math.min(1, h.s * 1.1 + 0.05), h.l * 0.62); };
/** One coloured piece of a shape. `shade` is the colour of its dots, and null means flat. `shine` 1 gives it the white patch. */
export function piece(geometry, colour, { at = [0, 0, 0], turn = [0, 0, 0], scale = [1, 1, 1], shade, shine = 0 } = {}) {
  let g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
  g.deleteAttribute('uv');
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)), new THREE.Vector3(...(Array.isArray(scale) ? scale : [scale, scale, scale]))));
  const { position, normal } = g.attributes, n = position.count, sums = new Map(), tint = new THREE.Color(colour), dark = shade === null ? tint : new THREE.Color(shade ?? shadeOf(colour));
  const key = (i) => `${position.getX(i).toFixed(3)},${position.getY(i).toFixed(3)},${position.getZ(i).toFixed(3)}`;
  for (let i = 0; i < n; i++) { const k = key(i), s = sums.get(k) ?? new THREE.Vector3(); s.add(new THREE.Vector3().fromBufferAttribute(normal, i)); sums.set(k, s); }
  const out = new Float32Array(n * 3), tints = new Float32Array(n * 3), shades = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const s = sums.get(key(i)).clone().normalize(); out.set([s.x, s.y, s.z], i * 3); tints.set([tint.r, tint.g, tint.b], i * 3); shades.set([dark.r, dark.g, dark.b], i * 3); }
  g.setAttribute('out3', new THREE.BufferAttribute(out, 3)); g.setAttribute('tint', new THREE.BufferAttribute(tints, 3)); g.setAttribute('shade', new THREE.BufferAttribute(shades, 3));
  g.setAttribute('shine', new THREE.BufferAttribute(new Float32Array(n).fill(shine), 1));
  return g;
}
export const join = (pieces) => mergeGeometries(pieces);
let stencil = 1;
/** Something solid with an ink outline. `halo` adds the white edge that the pop art pictures have, round the whole thing. */
export function solid(geometry, { line = 2.2, halo = 0 } = {}) {
  const group = new THREE.Group(), add = (material, order) => { const m = new THREE.Mesh(geometry, material); m.renderOrder = order; group.add(m); return m; };
  if (!halo) { add(paint, 1); if (line) add(ink(line), 1); return group; }
  const id = (stencil++ % 250) + 1, mark = { stencilWrite: true, stencilRef: id, stencilZPass: THREE.ReplaceStencilOp };
  const own = paint.clone(); own.uniforms = paint.uniforms; Object.assign(own, mark);
  add(own, 2); add(swell(INK, line, mark), 2);
  add(swell(0xffffff, line + halo, { stencilWrite: true, stencilRef: id, stencilFunc: THREE.NotEqualStencilFunc }), 3);
  return group;
}
/** Flat things that lie on the ground or stand up: a picture drawn on a canvas. */
export function picture(draw, wide, tall = wide, pixels = 512) {
  const c = document.createElement('canvas'); c.width = pixels; c.height = Math.round((pixels * tall) / wide);
  const x = c.getContext('2d'); x.scale(c.width / wide, c.height / tall); x.translate(wide / 2, tall / 2); draw(x);
  const map = new THREE.CanvasTexture(c); map.anisotropy = 4;
  return map;
}
/** That picture, as a sheet in the scene. */
export const flat = (map, wide, tall = wide, more = {}) => new THREE.Mesh(new THREE.PlaneGeometry(wide, tall), new THREE.MeshBasicMaterial({ map, transparent: true, ...more }));
/** Printer's dots on a canvas, growing where size(x, y) nears 1. */
export function dots(x, [left, top, wide, tall], step, colour, size) {
  x.fillStyle = colour;
  for (let row = 0; row * step * 0.5 < tall; row++) for (let col = 0; col * step < wide; col++) { const px = left + col * step + (row % 2 ? step / 2 : 0), py = top + row * step * 0.5, s = Math.max(0, Math.min(1, size(px, py))) * step * 0.52; if (s > step * 0.05) { x.beginPath(); x.arc(px, py, s, 0, 7); x.fill(); } }
}
/** The dotted shadow under a pig. One picture, shared. */
let shadowMap;
export function shadow(wide) {
  shadowMap ??= picture((x) => { x.beginPath(); x.arc(0, 0, 0.94, 0, 7); x.clip(); dots(x, [-1, -1, 2, 2], 0.17, '#111', (a, b) => 1.5 - Math.hypot(a, b) * 1.25); }, 2, 2, 256);
  const m = flat(shadowMap, wide, wide, { depthWrite: false, opacity: 0.62 }); m.rotation.x = -Math.PI / 2; m.renderOrder = 0.5;
  return m;
}
export { THREE };
