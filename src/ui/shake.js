// Shake to roll. The detector is pure so it can be tested; the rest deals with browsers.

const HARD = 14; // m/s² without gravity: well above walking or picking the phone up
const CALM = 4;
const HITS = 3; // jolts needed...
const WINDOW_MS = 1000; // ...within this long
const GAP_MS = 90; // one jolt spans several readings
const REST_MS = 400; // stillness needed before another shake counts

/** Returns feed(strength, time), which is true once per shake. */
export function shakeDetector() {
  let hits = [];
  let ready = true;
  let calmSince = null;
  return (strength, time) => {
    if (!ready) {
      if (strength > CALM) calmSince = null;
      else calmSince ??= time;
      if (calmSince !== null && time - calmSince >= REST_MS) ready = true;
      return false;
    }
    if (strength < HARD || time - (hits.at(-1) ?? -Infinity) < GAP_MS) return false;
    hits = [...hits.filter((t) => time - t < WINDOW_MS), time];
    if (hits.length < HITS) return false;
    hits = [];
    ready = false;
    calmSince = null;
    return true;
  };
}

/** Movement without gravity. Some phones only report the two combined, so filter gravity out. */
export function strengthReader() {
  let gravity = null;
  return ({ acceleration: a, accelerationIncludingGravity: g }) => {
    if (typeof a?.x === 'number') return Math.hypot(a.x, a.y, a.z);
    if (typeof g?.x !== 'number') return null;
    gravity ??= { x: g.x, y: g.y, z: g.z };
    for (const k of ['x', 'y', 'z']) gravity[k] += (g[k] - gravity[k]) * 0.1;
    return Math.hypot(g.x - gravity.x, g.y - gravity.y, g.z - gravity.z);
  };
}

/**
 * The Tap / Shake setting. status: 'off' | 'waiting' (needs a tap so an iPhone can ask) | 'on' |
 * 'denied' | 'missing' (no sensor).
 */
export function shakeControl({ wanted, onChange, onShake }) {
  const Motion = window.DeviceMotionEvent;
  const mustAsk = typeof Motion?.requestPermission === 'function';
  const control = { status: 'off', on: turnOn, off: turnOff };
  let detect, read, noData;

  const setStatus = (status) => { control.status = status; onChange(status); };

  function heard(event) {
    const strength = read(event);
    if (strength === null) return;
    clearTimeout(noData);
    if (control.status !== 'on') setStatus('on');
    if (detect(strength, performance.now())) onShake();
  }

  function stop() {
    clearTimeout(noData);
    window.removeEventListener('devicemotion', heard);
  }

  function listen() {
    stop();
    detect = shakeDetector();
    read = strengthReader();
    window.addEventListener('devicemotion', heard);
    noData = setTimeout(() => { stop(); setStatus('missing'); }, 2000);
  }

  // Call from a tap: iPhones refuse to ask otherwise.
  async function turnOn() {
    if (!Motion) return setStatus('missing');
    setStatus('waiting');
    if (!mustAsk) return listen();
    let answer;
    try { answer = await Motion.requestPermission(); } catch { return undefined; } // not a tap: keep waiting
    if (control.status !== 'waiting') return undefined; // changed their mind meanwhile
    return answer === 'granted' ? listen() : setStatus('denied');
  }

  function turnOff() { stop(); setStatus('off'); }

  if (wanted) {
    if (!mustAsk) turnOn();
    else {
      control.status = 'waiting';
      // iPhones forget between visits, so ask again on this person's first tap.
      document.addEventListener('click', () => control.status === 'waiting' && turnOn(), { once: true, capture: true });
    }
  }
  return control;
}
