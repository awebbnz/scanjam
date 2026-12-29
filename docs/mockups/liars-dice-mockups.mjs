// Saves the mock-ups of Liar's Dice, and checks that every one fits every phone size.
// Run: node docs/mockups/liars-dice-mockups.mjs [folder]   (the pictures go in docs/mockups unless you name a folder). Add --check to only check.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const here = fileURLToPath(new URL('.', import.meta.url)), args = process.argv.slice(2);
const out = args.find((a) => !a.startsWith('--')) ?? here;
const LOOKS = ['pop', 'pub', 'cards', 'wall', 'neon', 'plain'], SCREENS = ['watch', 'bid', 'pick', 'result', 'out'], SIZES = [[375, 553], [390, 664], [390, 844], [486, 886]];
const server = await createServer({ root: fileURLToPath(new URL('../..', import.meta.url)), server: { port: 5211 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch(), phone = await browser.newContext({ deviceScaleFactor: 2, reducedMotion: 'reduce' });
const open = async () => {
  const page = await phone.newPage();
  await page.goto('http://localhost:5211/docs/mockups/liars-dice-mockups.html?scene=still', { timeout: 30000 });
  await page.waitForSelector('body[data-ready]');
  await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important; }' });
  return page;
};
const show = async (page, screen, look, [width, height], players, start = false) => {
  await page.setViewportSize({ width, height });
  await page.evaluate(async (a) => { window.show(...a); await document.fonts.ready; await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))); }, [screen, look, players, start]);
};

const every = LOOKS.flatMap((look) => SIZES.flatMap((size) => [3, 4, 5].flatMap((players) => [...SCREENS.map((screen) => [screen, look, size, players]), ...['watch', 'bid', 'result'].map((screen) => [screen, look, size, players, true])])));
const bad = (await Promise.all([0, 1, 2, 3].map(async (n) => {
  const page = await open(), found = [];
  for (const one of every.filter((_, i) => i % 4 === n)) {
    await show(page, ...one);
    const [wide, tall, small] = await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight,
      [...document.querySelectorAll('button')].filter((b) => { const r = b.getBoundingClientRect(); return r.width < 43.9 || r.height < 43.9; }).length]);
    if (wide > 0 || tall > 0 || small) found.push(`${one[1]} ${one[0]} ${one[3]}p${one[4] ? ' at the start' : ''} at ${one[2].join('x')}: ${wide}px too wide, ${tall}px too tall, ${small} small buttons`);
  }
  await page.close();
  return found;
}))).flat();
console.log(bad.length ? `${bad.join('\n')}\n${bad.length} of ${every.length} don't fit.` : `All ${every.length} fit, and every button is at least 44px.`);

async function sheet(name, rows) {
  const phonePage = await open(), page = await browser.newPage({ viewport: { width: 100, height: 100 }, deviceScaleFactor: 1.5 }), drawn = [];
  for (const row of rows) { drawn.push([]); for (const one of row) { await show(phonePage, ...one); drawn.at(-1).push([one[2][0], (await phonePage.screenshot()).toString('base64')]); } }
  await page.setContent(`<style>body{margin:0;background:#555;padding:8px;width:max-content}div{display:flex;gap:8px;align-items:flex-start}div+div{margin-top:8px}</style>${drawn.map((row) => `<div>${row.map(([width, image]) => `<img width="${width}" src="data:image/png;base64,${image}">`).join('')}</div>`).join('')}`);
  await page.locator('body').screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 86 });
  await Promise.all([page.close(), phonePage.close()]);
}
if (!args.includes('--check')) await Promise.all([
  sheet('liars-dice-1-a-round', [SCREENS.map((s) => [s, 'pop', SIZES[1], 5])]),
  sheet('liars-dice-2-styles', [LOOKS.slice(0, 3), LOOKS.slice(3)].map((looks) => looks.map((look) => ['bid', look, SIZES[1], 5]))),
  sheet('liars-dice-3-most-dice', [['watch', 'bid', 'result'].map((s) => [s, 'plain', SIZES[0], 3, true])]),
]);
await browser.close();
await server.close();
