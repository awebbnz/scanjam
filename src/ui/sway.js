// The home screen's 3D effect in pop art: its layers slide past each other and turn a little as the phone tilts.
// Tilt is a nice-to-have. Without it the picture follows a mouse, or drifts slowly by itself. iPhones only share
// tilt after a tap and a pop-up, which isn't worth asking for here, so they drift. It never moves for anyone who asked for less motion.

// How far each layer slides at full tilt, in px. The page behind goes the other way.
const DEPTH = { squares: -11, burst: 6, jam: 11, pig: 19, title: 26 };
const TURN = 15; // degrees the picture turns at full tilt
const FULL = 0.3; // radians the phone tilts for the full effect, about 17 degrees
const LEVEL_MS = 4000; // how slowly a new way of holding the phone comes to count as level
const LOST_MS = 1000; // no tilt for this long: drift instead
const STIFF = 60, DAMP = 16; // how the picture follows: quick, with no overshoot

const clamp = (n) => Math.max(-1, Math.min(1, n));

/** Returns feed(event, time), which gives how far the phone is tilted from how it's usually held: [across, down], each -1 to 1. */
export function tiltReader() {
  let usual = null, last = 0;
  return ({ alpha, beta, gamma }, time) => {
    if (typeof beta !== 'number' || typeof gamma !== 'number') return null;
    // The three angles jump about when a phone is held upright. As one rotation (a quaternion) they don't.
    const half = Math.PI / 360, { sin, cos } = Math;
    const [a, b, g] = [(alpha ?? 0) * half, beta * half, gamma * half];
    let now = [cos(b) * cos(g) * cos(a) - sin(b) * sin(g) * sin(a), sin(b) * cos(g) * cos(a) - cos(b) * sin(g) * sin(a),
      cos(b) * sin(g) * cos(a) + sin(b) * cos(g) * sin(a), cos(b) * cos(g) * sin(a) + sin(b) * sin(g) * cos(a)];
    if (!usual || time - last > LOST_MS) usual = now;
    if (now.reduce((sum, n, i) => sum + n * usual[i], 0) < 0) now = now.map((n) => -n); // the same rotation, written the near way round
    const pull = 1 - Math.exp(-(time - last) / LEVEL_MS);
    last = time;
    usual = usual.map((n, i) => n + (now[i] - n) * pull);
    const size = Math.hypot(...usual);
    usual = usual.map((n) => n / size);
    const [w, x, y, z] = usual, [W, X, Y, Z] = now;
    return [clamp((2 * (w * Y + x * Z - y * W - z * X)) / FULL), clamp((2 * (w * X - x * W - y * Z + z * Y)) / FULL)];
  };
}

/** Where the picture leans when there's nothing to follow. */
export const drift = (time) => [Math.sin(time / 1800) * 0.5, Math.sin(time / 1200 + 1) * 0.35];

let page = null, stop = null;

function start(screen) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = screen.querySelector('.stage');
  const layers = Object.keys(DEPTH).map((name) => [name, screen.querySelector(`[data-layer=${name}]`)]);
  const read = tiltReader();
  const lean = { x: 0, y: 0, dx: 0, dy: 0 };
  let tilt = null, tiltAt = -Infinity, mouse = null, mouseAt = -Infinity, last = performance.now(), next = 0;

  const turned = (e) => { const now = performance.now(), got = read(e, now); if (got) { tilt = got; tiltAt = now; } };
  const moved = (e) => { if (e.pointerType === 'mouse') { mouse = [clamp((e.clientX / innerWidth) * 2 - 1), clamp((e.clientY / innerHeight) * 2 - 1)]; mouseAt = performance.now(); } };

  function frame(now) {
    const step = Math.min(0.04, Math.max(0, (now - last) / 1000));
    last = now;
    const [x, y] = now - tiltAt < LOST_MS ? tilt : now - mouseAt < 2500 ? mouse : drift(now);
    lean.dx += ((x - lean.x) * STIFF - lean.dx * DAMP) * step;
    lean.dy += ((y - lean.y) * STIFF - lean.dy * DAMP) * step;
    lean.x += lean.dx * step;
    lean.y += lean.dy * step;
    const turn = `perspective(700px) rotateY(${(lean.x * TURN).toFixed(2)}deg) rotateX(${(-lean.y * TURN).toFixed(2)}deg)`;
    for (const [name, el] of layers) {
      const slide = `translate3d(${(lean.x * DEPTH[name]).toFixed(2)}px,${(lean.y * DEPTH[name] * 0.8).toFixed(2)}px,0)`;
      const breathe = name === 'burst' ? ` rotate(${(Math.sin(now / 2600) * 2.4).toFixed(2)}deg) scale(${(1 + Math.sin(now / 1700) * 0.02).toFixed(4)})` : '';
      el.style.transform = name === 'squares' ? slide : `${turn} ${slide}${breathe}`;
    }
    next = requestAnimationFrame(frame);
  }
  const still = () => {
    cancelAnimationFrame(next);
    removeEventListener('deviceorientation', turned);
    removeEventListener('pointermove', moved);
  };
  const go = () => {
    still();
    if (calm.matches) { for (const [, el] of layers) el.style.transform = ''; return; }
    addEventListener('deviceorientation', turned);
    addEventListener('pointermove', moved);
    last = performance.now();
    next = requestAnimationFrame(frame);
  };

  // The rays turn round the middle of the burst, wherever this screen puts it. The pig's button needs the picture's size too.
  const size = new ResizeObserver(() => {
    const at = stage.getBoundingClientRect(), scale = Math.min(at.width / 390, at.height / 480);
    screen.style.setProperty('--unit', `${scale.toFixed(4)}px`);
    screen.style.setProperty('--mid', `${(at.top - screen.getBoundingClientRect().top + at.height / 2 - 60 * scale).toFixed(1)}px`);
  });
  size.observe(stage);
  size.observe(screen);
  calm.addEventListener('change', go);
  go();
  return () => { still(); size.disconnect(); calm.removeEventListener('change', go); };
}

/** Call after every change to the page. It runs only while the moving home screen is showing. */
export function swayPage() {
  const now = document.querySelector('main.home');
  if (now === page) return;
  stop?.();
  page = now;
  stop = now && start(now);
}
