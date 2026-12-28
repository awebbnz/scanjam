// Saves pictures of the three new styles, and of version 2 of Pop art, Pub board game and Plain. The fonts it needs are named at the top of styles-next.html.
// Run: node docs/mockups/styles-next.mjs [folder] [style]   (the pictures go in docs/mockups unless you name a folder; style is cards, paper, neon, pop, pub or plain)
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const here = fileURLToPath(new URL('.', import.meta.url)), out = process.argv[2] ?? here;
const server = await createServer({ root: fileURLToPath(new URL('../..', import.meta.url)), server: { port: 5208 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const phone = await browser.newContext({ deviceScaleFactor: 2 });

async function shoot(query, height = 844) {
  const page = await phone.newPage();
  page.on('pageerror', (e) => console.log(query, e.message));
  await page.setViewportSize({ width: 390, height });
  await page.goto(`http://localhost:5208/docs/mockups/styles-next.html?${query}`, { timeout: 20000 });
  await page.waitForSelector('body[data-ready]', { timeout: 30000 });
  const [wide, tall] = await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight]);
  if (wide > 0 || tall > 0) console.log(`${query}: ${wide}px too wide, ${tall}px too tall`);
  const image = (await page.screenshot()).toString('base64');
  await page.close();
  return image;
}
async function sheet(name, images) {
  const page = await browser.newPage({ viewport: { width: 100, height: 100 }, deviceScaleFactor: 1.6 });
  await page.setContent(`<!doctype html><style>body{align-items:flex-start;margin:0;background:#444;padding:10px;width:max-content;display:flex;gap:10px}</style>${images.map((i) => `<img width="390" src="data:image/png;base64,${i}">`).join('')}`);
  await page.locator('body').screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 86 });
  await page.close();
}
const only = process.argv[3], four = (style) => Promise.all(['lobby', 'games', 'play', 'win'].map((screen) => shoot(`style=${style}&screen=${screen}`)));
await shoot('style=cards'); // the first page is slow while Vite warms up
if (!only || only === 'cards') await sheet('styles-next-a-cards', await four('cards'));
if (!only || only === 'paper') {
  await sheet('styles-next-b-wallpaper', await four('paper'));
  await sheet('styles-next-b-wallpapers', await Promise.all(['willow', 'oak', 'hops', 'honesty'].map((wall) => shoot(`style=paper&screen=wall&wall=${wall}`))));
}
if (!only || only === 'neon') {
  await sheet('styles-next-c-neon', await four('neon'));
  await sheet('styles-next-c-neon-picker', [await shoot('style=neon&screen=pick')]);
}
for (const [style, name] of [['pop', 'styles-v2-pop'], ['pub', 'styles-v2-pub'], ['plain', 'styles-v2-plain']]) if (!only || only === style) await sheet(name, await four(style));
await browser.close();
await server.close();
