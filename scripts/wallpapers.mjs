// Paints the wallpaper style's wallpapers, pictures, pigs and gilt pieces, and saves them as images in
// src/art/wallpapers. The painting is in paint-wall.js. Only needed again if a picture changes, or for a new game.
// Run: node scripts/wallpapers.mjs [names]
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const IMAGES = { // what to paint, what with, and the quality
  ...Object.fromEntries(['willow', 'oak', 'hops', 'honesty', 'clover', 'foxglove', 'wisteria'].map((name) => [name, ['wallpaper', [name], 0.72]])),
  ...Object.fromEntries(['oak', 'hops', 'honesty', 'clover', 'foxglove', 'wisteria'].map((name) => [`strip-${name}`, ['strip', [name], 0.8]])),
  'portrait-hogwash': ['painting', ['pig', 210, 178, 0.98], 0.85], 'portrait-one-more-round': ['painting', ['pint', 210, 178, 1.05], 0.85], 'portrait-spoof': ['painting', ['cup', 210, 178, 1.05], 0.85], 'portrait-hot-to-trot': ['painting', ['racer', 210, 178, 0.98], 0.85], 'portrait-liars-dice': ['painting', ['dice', 210, 178, 0.98], 0.85], 'portrait-higher-lower': ['painting', ['arrows', 210, 178, 0.98], 0.85],
  'cover-hogwash': ['painting', ['pig', 130, 130, 0.62], 0.8], 'cover-one-more-round': ['painting', ['pint', 130, 130, 0.78], 0.8], 'cover-spoof': ['painting', ['cup', 130, 130, 0.78], 0.8], 'cover-hot-to-trot': ['painting', ['racer', 130, 130, 0.62], 0.8], 'cover-liars-dice': ['painting', ['dice', 130, 130, 0.62], 0.8], 'cover-higher-lower': ['painting', ['arrows', 130, 130, 0.62], 0.8],
  grain: ['canvasGrain', [], 0.3], brush: ['brushMarks', [], 0.3], pigs: ['pigs', [], 0.8], cards: ['cards', [], 0.78], pieces: ['pieces', [], 0.75],
};
const only = process.argv[2]?.split(',');

mkdirSync('src/art/wallpapers', { recursive: true });
const server = await createServer({ server: { port: 5213, hmr: false }, optimizeDeps: { entries: ['index.html'] }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch();
let total = 0;
for (const [name, [paint, using, quality]] of Object.entries(IMAGES).filter(([key]) => !only || only.includes(key))) {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log(name, e.message));
  await page.goto('http://localhost:5213/icon.svg').catch(() => {});
  await page.goto('http://localhost:5213/scripts/paint-wall.js');
  const url = await page.evaluate(async ([how, more, q]) => {
    document.fonts.add(await new FontFace('Goudy', 'url(/node_modules/@fontsource/goudy-bookletter-1911/files/goudy-bookletter-1911-latin-400-normal.woff2)').load());
    return (await (await import('/scripts/paint-wall.js'))[how](...more)).toDataURL('image/webp', q);
  }, [paint, using, quality]);
  const bytes = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(`src/art/wallpapers/${name}.webp`, bytes);
  total += bytes.length;
  console.log(name, `${Math.round(bytes.length / 1024)} KB`);
  await page.close();
}
console.log('all of these', `${Math.round(total / 1024)} KB`);
await browser.close();
await server.close();
