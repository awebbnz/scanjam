// Paints the walnut, leather, brass, medals and pigs of the pub board game style, and saves them as small
// images in src/art/textures. The painting is in paint-pub.js. Only needed again if a material changes.
// Run: node scripts/textures.mjs [names]
import { writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const WINNER = 'CHAMPION';
const IMAGES = { // what to paint, what with, and the quality
  walnut: ['walnut', [], 0.72], leather: ['leather', [], 0.6], brass: ['brushed', [], 0.8], pigs: ['pigs', [], 0.8],
  'medal-hogwash': ['medal', ['pig', 108], 0.85], 'medal-one-more-round': ['medal', ['pint', 108], 0.85], 'medal-spoof': ['medal', ['cup', 108], 0.85], 'medal-hot-to-trot': ['medal', ['racer', 108], 0.85], 'medal-liars-dice': ['medal', ['dice', 108], 0.85], 'medal-higher-lower': ['medal', ['arrows', 108], 0.85],
  'champion-hogwash': ['medal', ['pig', 232, ['HOGWASH', WINNER]], 0.8], 'champion-one-more-round': ['medal', ['pint', 232, ['ONE MORE ROUND', WINNER]], 0.8], 'champion-spoof': ['medal', ['cup', 232, ['SPOOF', WINNER]], 0.8], 'champion-hot-to-trot': ['medal', ['racer', 232, ['HOT TO TROT', WINNER]], 0.8], 'champion-liars-dice': ['medal', ['dice', 232, ['LIAR’S DICE', WINNER]], 0.8], 'champion-higher-lower': ['medal', ['arrows', 232, ['HIGHER / LOWER', WINNER]], 0.8],
  'medal-blank': ['medal', ['blank', 232], 0.8],
};
const only = process.argv[2]?.split(',');

const server = await createServer({ server: { port: 5212 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch();
await Promise.all(Object.entries(IMAGES).filter(([name]) => !only || only.includes(name)).map(async ([name, [paint, using, quality]]) => {
  const own = await browser.newPage();
  await own.goto('http://localhost:5212/scripts/paint-pub.js');
  const url = await own.evaluate(async ([how, more, q]) => {
    document.fonts.add(await new FontFace('Cinzel', 'url(/node_modules/@fontsource/cinzel/files/cinzel-latin-800-normal.woff2)', { weight: '800' }).load());
    return (await import('/scripts/paint-pub.js'))[how](...more).toDataURL('image/webp', q);
  }, [paint, using, quality]);
  const bytes = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(`src/art/textures/${name}.webp`, bytes);
  console.log(name, `${Math.round(bytes.length / 1024)} KB`);
}));
await browser.close();
await server.close();
