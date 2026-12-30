// What a phone must be able to do. This is one list for the launcher and every game: if a phone
// passes here, it can run them all. Games may not need anything else (test/games.test.js checks).

/** The oldest browsers we build for: spring 2023, and December 2023 for Firefox. */
export const BROWSERS = ['safari16.4', 'chrome111', 'edge111', 'firefox121'];

const css = (test) => Boolean(globalThis.CSS?.supports?.(test));
const REQUIRED = {
  'secure random numbers and encryption': () => Boolean(globalThis.crypto?.subtle && crypto.getRandomValues), // fair rolls, and the relay
  'live connections': () => 'WebSocket' in window, // finding the pub; the relay
  'saved settings': () => { localStorage.setItem('scanjam.test', '1'); localStorage.removeItem('scanjam.test'); return true; }, // rejoining
  'pop-up pages': () => 'showModal' in HTMLDialogElement.prototype,
  'copying data': () => typeof structuredClone === 'function',
  'modern page layout': () => css('selector(:has(a))') && css('overflow: clip') && css('rotate: 1deg') && css('height: 1dvh'),
};

// Nice to have. The game must work fully without each of these, and only shared code may use them:
// direct connections (WebRTC) -> the relay takes over
// motion sensor -> tap instead of shake (src/ui/shake.js)
// tilt -> the home screen drifts by itself (src/ui/sway.js)
// drawing on the graphics chip (WebGL2) -> Neon shows saved pictures instead of its full scene (src/ui/backdrop.js)
// 3D, also WebGL2 -> Pigs on Ice is drawn flat, from above (src/kit/3d/stage.js)
// staying awake, vibration -> nothing happens

/** The names of anything this phone lacks. Empty means good to go. */
export const missing = () => Object.entries(REQUIRED)
  .filter(([, has]) => { try { return !has(); } catch { return true; } })
  .map(([name]) => name);
