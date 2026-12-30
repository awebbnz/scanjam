// The one 3D canvas for the whole visit, because phones limit how many there can be. It's see-through and lies behind the page.
// It draws only when asked, so a game that's standing still costs nothing.
import { fit, THREE } from './toon.js';

const PATIENCE_MS = 3000; // how long to wait for graphics the phone has taken back
const SHARP = [2, 1.5, 1]; // how sharp to draw, best first
const canvas = document.createElement('canvas');
canvas.className = 'in3d'; // so scripts and tests can tell
canvas.setAttribute('aria-hidden', 'true');
const camera = new THREE.PerspectiveCamera(30, 1, 1, 200);
let renderer = null, lostAt = 0, sharp = 0, framed = null, wide = 0, high = 0;

/** Turns the graphics on, and gives the canvas. Null on a phone without WebGL2, or with ?scene=still in the address.
 * changed() is called when the phone takes the graphics back, or returns them: check ready() again then. */
export function open(changed) {
  if (renderer) return canvas;
  if (new URLSearchParams(location.search).get('scene') === 'still') return null;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, stencil: true, powerPreference: 'low-power' }); } catch { return null; }
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lostAt = performance.now(); setTimeout(changed, PATIENCE_MS + 50); });
  canvas.addEventListener('webglcontextrestored', () => { lostAt = 0; changed(); });
  return canvas;
}
/** False once the graphics have been gone too long to wait for. */
export const ready = () => !lostAt || performance.now() - lostAt < PATIENCE_MS;
/** Draws less sharply from now on, for a phone that can't keep up. False if it's already at the least. */
export const soften = () => { if (sharp === SHARP.length - 1) return false; sharp++; wide = 0; return true; };

/** Looks at `points` from a direction, as big as will fit in a box on the page. Call it before every drawing: it only works when something has changed. */
export function look(from, points, box) {
  const key = [innerWidth, innerHeight, sharp, box.left, box.top, box.width, box.height].join();
  if (key === framed || box.width < 20 || box.height < 20) return;
  framed = key;
  if (wide !== innerWidth || high !== innerHeight) {
    [wide, high] = [innerWidth, innerHeight];
    const ratio = Math.min(devicePixelRatio, SHARP[sharp]);
    renderer.setPixelRatio(ratio);
    renderer.setSize(wide, high, false);
    fit(wide, high, ratio);
  }
  const way = new THREE.Vector3(...from).normalize(), all = points.map((p) => new THREE.Vector3(...p));
  const middle = all.reduce((sum, p) => sum.add(p), new THREE.Vector3()).divideScalar(all.length);
  camera.aspect = wide / high;
  camera.clearViewOffset();
  let near = 4, far = 180, seen;
  for (let i = 0; i < 24; i++) { // halve the gap until it only just fits
    const d = (near + far) / 2;
    camera.position.copy(middle).addScaledVector(way, d);
    camera.lookAt(middle);
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    seen = [1e9, 1e9, -1e9, -1e9];
    for (const p of all) { const [x, y] = onPage(p); seen = [Math.min(seen[0], x), Math.min(seen[1], y), Math.max(seen[2], x), Math.max(seen[3], y)]; }
    if (seen[2] - seen[0] <= box.width && seen[3] - seen[1] <= box.height) far = d; else near = d;
  }
  camera.setViewOffset(wide, high, (seen[0] + seen[2]) / 2 - (box.left + box.width / 2), (seen[1] + seen[3]) / 2 - (box.top + box.height / 2), wide, high);
}
export function draw(scene) { if (!lostAt) renderer.render(scene, camera); }

/** Where a spot in the scene is on the page, in pixels. */
export function onPage({ x, y, z }) { const p = new THREE.Vector3(x, y, z).project(camera); return [(p.x * 0.5 + 0.5) * wide, (0.5 - p.y * 0.5) * high]; }
const ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
/** The spot on the ground under a point on the page, or null if there's none. */
export function onGround(x, y) { ray.setFromCamera(new THREE.Vector2((x / wide) * 2 - 1, 1 - (y / high) * 2), camera); return ray.ray.intersectPlane(ground, new THREE.Vector3()); }
