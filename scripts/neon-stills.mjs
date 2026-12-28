// Saves the three pictures behind the still version of Neon: the steel wall, the wet floor and wet glass. They're drawn by the same
// code as the full scene, in white light, and src/neon.css tints them. Run it again after changing src/art/neon/scene.js.
// Run: node scripts/neon-stills.mjs
import { chromium } from '@playwright/test';
import { statSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const swap = (code, from, to) => { if (!code.includes(from)) throw new Error(`Can't find ${from}`); return code.replace(from, to); };
// White light from everywhere at once, instead of from tubes. The floor keeps one real tube to reflect.
const daylight = { name: 'daylight', enforce: 'pre', transform(code, id) {
  if (!id.includes('/neon/scene.js')) return null;
  const even = 'vec3 lit(vec2 p, vec3 n, vec3 base, float gloss, float shine, float z){ if (floorY < 1000.) return tubes(p, n, base, gloss, shine, z); vec3 l = normalize(vec3(-.35, -.55, .75)); return vec3(.95)*(base*max(dot(n, l), 0.)*2.4 + shine*.8*pow(max(dot(n, normalize(l + vec3(0,0,1))), 0.), gloss)); }\nfloat panel(vec2 p)';
  let c = swap(swap(code, 'vec3 lit(vec2 p', 'vec3 tubes(vec2 p'), 'float panel(vec2 p)', even);
  c = swap(c, 'float s = panel(p - vec2(-3., 15.));', 'float s = 1e4;');
  c = swap(c, 'if (d < 0.) c = glass(p, -d);', 'if (d < 0.) c = glass(p, 14.);');
  return swap(c, 'vec2 u = p/res - .5; c *= 1. - .75*dot(u, u);', '');
} };
const server = await createServer({ plugins: [daylight], server: { port: 5213, hmr: false }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.log(e.message));
await page.route('**/blank.html', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html>' }));
await page.goto('http://localhost:5213/blank.html');
const tube = (box) => ({ box, colour: '#ffffff', strength: 1.1, corner: 12 });
const PICTURES = {
  steel: [{ width: 486, height: 780, scale: 1, floor: 9999, lights: [], panels: [] }, 0.55, [0, 780], 1.15],
  floor: [{ width: 486, height: 800, scale: 1, floor: 500, lights: [tube([243, 452, 230, 30]), tube([243, 330, 120, 30])], panels: [] }, 0.55, [500, 260], 1.3],
  glass: [{ width: 440, height: 440, scale: 1.25, floor: 9999, lights: [], panels: [[220, 220, 400, 400]] }, 0.5, [0, 440], 1],
};
for (const [name, [plan, quality, [top, tall], gain]] of Object.entries(PICTURES)) {
  const image = await page.evaluate(async ({ plan: p, quality: q, top: y, tall: h, gain: g }) => {
    const { startScene } = await import('/src/art/neon/scene.js'), canvas = document.createElement('canvas'), small = document.createElement('canvas');
    const draw = await startScene(canvas);
    draw({ ...p, rain: false }, true);
    Object.assign(small, { width: p.width * p.scale, height: h * p.scale });
    const c = small.getContext('2d');
    c.filter = `grayscale(1) brightness(${g})`;
    c.drawImage(canvas, 0, -y * p.scale);
    return small.toDataURL('image/webp', q);
  }, { plan, quality, top, tall, gain });
  const file = `src/art/neon/${name}.webp`;
  writeFileSync(file, Buffer.from(image.split(',')[1], 'base64'));
  console.log(file, `${Math.round(statSync(file).size / 1024)}KB`);
}
await browser.close();
await server.close();
