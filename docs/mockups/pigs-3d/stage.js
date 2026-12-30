// The one 3D view: a see-through canvas behind the page, a camera that fits things into the free space, and drawing only when something moves.
import { fit, THREE } from './toon.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const canvas = document.createElement('canvas'); canvas.className = 'scene'; canvas.setAttribute('aria-hidden', 'true');
let renderer = null, scene = new THREE.Scene(), running = false, lost = false, last = 0, moving = [], before = null, frameOf = null;
export const camera = new THREE.PerspectiveCamera(30, 1, 1, 200);
export const stats = { drawn: 0 };

/** Turns the graphics on. False on a phone without WebGL2, which gets the flat version. */
export function open() {
  if (renderer) return true;
  if (location.search.includes('flat')) return false;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, stencil: true, powerPreference: 'low-power' }); } catch { return false; }
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.info.autoReset = true;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; wake(); });
  addEventListener('resize', () => { size(); wake(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  size();
  return true;
}
function size() {
  const ratio = Math.min(devicePixelRatio, 2), w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); fit(w, h, ratio);
}
export const info = () => renderer?.info.render;
/** Clears the last game's scene and starts another. each(dt) runs before every drawing. */
export function fresh(each) {
  scene.traverse((o) => { o.geometry?.dispose(); });
  scene = new THREE.Scene(); moving = []; before = each;
  return scene;
}
/** Looks at `points` from a direction, as big as will fit in the free space given by box(). */
export const look = (from, points, box) => { frameOf = { from: new THREE.Vector3(...from).normalize(), points: points.map((p) => new THREE.Vector3(...p)), box }; aim(); };
function aim() {
  if (!frameOf) return;
  const { from, points, box } = frameOf, r = box(), w = innerWidth, h = innerHeight;
  if (!(r.width > 20 && r.height > 20)) return;
  const middle = points.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(points.length);
  camera.aspect = w / h; camera.clearViewOffset(); camera.up.set(0, 1, 0);
  let near = 4, far = 180, seen;
  for (let i = 0; i < 24; i++) {
    const d = (near + far) / 2;
    camera.position.copy(middle).addScaledVector(from, d); camera.lookAt(middle); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
    seen = [1e9, 1e9, -1e9, -1e9];
    for (const p of points) { const q = p.clone().project(camera), x = (q.x * 0.5 + 0.5) * w, y = (0.5 - q.y * 0.5) * h; seen = [Math.min(seen[0], x), Math.min(seen[1], y), Math.max(seen[2], x), Math.max(seen[3], y)]; }
    if (seen[2] - seen[0] <= r.width && seen[3] - seen[1] <= r.height) far = d; else near = d;
  }
  camera.setViewOffset(w, h, (seen[0] + seen[2]) / 2 - (r.left + r.width / 2), (seen[1] + seen[3]) / 2 - (r.top + r.height / 2), w, h);
}
export const refit = () => { aim(); wake(); };
/** Runs step(k) with k from 0 to 1 over `ms`, then done(). With less motion it goes straight to the end. */
export function play(ms, step, done = () => {}, { always = false } = {}) {
  if (calm.matches && !always) { step(1); done(); wake(); return; }
  moving.push({ at: 0, ms, step, done }); wake();
}
export function wake() { if (!running && renderer) { running = true; last = 0; requestAnimationFrame(tick); } }
function tick(now) {
  const dt = last ? Math.min(100, now - last) : 0; last = now;
  for (const m of [...moving]) { m.at += dt; const k = Math.min(1, m.at / m.ms); m.step(k); if (k === 1) { moving.splice(moving.indexOf(m), 1); m.done(); } }
  before?.(dt / 1000);
  if (!lost) { renderer.render(scene, camera); stats.drawn++; }
  if (moving.length && !document.hidden) requestAnimationFrame(tick); else running = false;
}
/** Where a spot in the scene is on the page, in pixels. */
export function onPage(at) { const q = new THREE.Vector3(...at).project(camera); return [(q.x * 0.5 + 0.5) * innerWidth, (0.5 - q.y * 0.5) * innerHeight]; }
const ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
/** The spot on the ground under a point on the page. */
export function onGround(x, y) { ray.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), camera); return ray.ray.intersectPlane(ground, new THREE.Vector3()); }
/** A comic word that bursts at a spot in the scene. */
export function pow(text, at, tone = '') {
  const [x, y] = onPage(at), el = document.createElement('b'); el.className = `pow ${tone}`; el.textContent = text;
  el.style.left = `${Math.max(48, Math.min(innerWidth - 48, x))}px`; el.style.top = `${y}px`; document.body.append(el);
  setTimeout(() => el.remove(), 1100);
}
export const clearPows = () => document.querySelectorAll('.pow').forEach((el) => el.remove());
const dragging = new WeakMap();
/** Drags on the page. start says whether a drag may begin, and move and end get the pull so far in pixels, with every point and its time.
 * Call it on every draw: a drag already under way carries on, however often the page is drawn. */
export function drags(area, handlers) {
  if (dragging.has(area)) { dragging.get(area).on = handlers; return; }
  const me = { on: handlers }; dragging.set(area, me);
  let path = null, id = null;
  const add = (e) => { path.push([e.clientX, e.clientY, e.timeStamp]); return [e.clientX - path[0][0], e.clientY - path[0][1], path]; };
  area.addEventListener('pointerdown', (e) => { if (path || !me.on.start()) return; id = e.pointerId; path = []; add(e); try { area.setPointerCapture(id); } catch { /* the finger has already gone */ } });
  area.addEventListener('pointermove', (e) => { if (path && e.pointerId === id) me.on.move(...add(e)); });
  const over = (e) => { if (!path || e.pointerId !== id) return; const all = add(e); path = null; me.on.end(...(e.type === 'pointerup' ? all : [0, 0, all[2]])); };
  area.addEventListener('pointerup', over); area.addEventListener('pointercancel', over);
}
