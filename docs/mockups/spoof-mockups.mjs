// Saves the Spoof mock-ups as pictures, and checks that every screen fits every phone size.
// Run: node docs/mockups/spoof-mockups.mjs [folder]   (the pictures go in docs/mockups unless you name a folder)
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.argv[2] ?? here;
const LOOKS = ['pop', 'pub', 'plain'];
const PLAY = ['hide', 'guess', 'watch', 'opening', 'result'];
const server = await createServer({ root: fileURLToPath(new URL('../..', import.meta.url)), server: { port: 5207 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch();
const phone = await browser.newContext({ deviceScaleFactor: 2, reducedMotion: 'reduce' }); // shared, so pages load from its cache

async function shoot(screen, look, [width, height], players = 5, picture = true, icon = 'print') {
  const page = await phone.newPage();
  await page.setViewportSize({ width, height });
  await page.goto(`http://localhost:5207/docs/mockups/spoof-mockups.html?screen=${screen}&look=${look}&players=${players}&icon=${icon}`);
  await page.waitForSelector('body[data-ready]', { timeout: 8000 });
  const over = await page.evaluate(() => {
    const wide = document.documentElement.scrollWidth - innerWidth, tall = document.documentElement.scrollHeight - innerHeight;
    const small = [...document.querySelectorAll('button')].filter((b) => { const r = b.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).length;
    return { wide, tall, small };
  });
  const image = picture && await page.screenshot({ fullPage: screen === 'guide' });
  await page.close();
  return { image, ...over };
}

/** One picture of several screens. rows: lists of { image, width }. */
async function sheet(name, rows) {
  const page = await browser.newPage({ viewport: { width: 100, height: 100 }, deviceScaleFactor: 1.5 });
  await page.setContent(`<style>body{margin:0;background:#555;padding:8px;width:max-content}div{display:flex;gap:8px;align-items:flex-start}div+div{margin-top:8px}</style>${rows.map((row) => `<div>${
    row.map(({ image, width }) => `<img width="${width}" src="data:image/png;base64,${image.toString('base64')}">`).join('')}</div>`).join('')}`);
  await page.locator('body').screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 86 });
  await page.close();
}

/** Runs the jobs four at a time, and gives back their results in order. */
async function together(jobs) {
  const results = [];
  let next = 0;
  await Promise.all(Array.from({ length: 4 }, async () => { while (next < jobs.length) { const i = next++; results[i] = await jobs[i](); } }));
  return results;
}
const row = (shots, picture) => together(shots.map(([screen, look, size, players, icon]) => async () => ({ ...(await shoot(screen, look, size, players, picture, icon)), width: size[0] })));

const MAIN = [390, 664], SMALL = [375, 553], TALL = [390, 844];
const every = LOOKS.flatMap((look) => [SMALL, MAIN, TALL].flatMap((size) => [5, 8].flatMap((players) => PLAY.map((screen) => [screen, look, size, players]))));
await shoot('hide', 'pop', MAIN); // the first page is slow while Vite warms up
const bad = (await row(every, false)).flatMap(({ wide, tall, small }, i) => {
  const [screen, look, size, players] = every[i];
  return wide > 0 || tall > 0 || small ? [`${look} ${screen} ${players}p at ${size.join('x')}: ${wide}px too wide, ${tall}px too tall, ${small} small buttons`] : [];
});
console.log(bad.length ? bad.join('\n') : `All ${every.length} fit, and every button is at least 44px.`);

for (const [i, look] of LOOKS.entries()) await sheet(`spoof-${i + 1}-${look}`, [await row(PLAY.map((screen) => [screen, look, MAIN]))]);
await sheet('spoof-4-eight-players', await Promise.all(LOOKS.map((look) => row(['guess', 'watch', 'result'].map((screen) => [screen, look, SMALL, 8])))));
await sheet('spoof-5-rules', [await row(LOOKS.map((look) => ['card', look, [390, 210]])), await row(LOOKS.map((look) => ['guide', look, MAIN]))]);
// Is an icon on the cup too busy? None, printed on, and on a label.
for (const look of LOOKS) await sheet(`spoof-icons-${look}`, await Promise.all([['opening', MAIN, 5], ['result', SMALL, 8]].map(([screen, size, players]) => row(['none', 'print', 'label'].map((icon) => [screen, look, size, players, true, icon].filter((x) => x !== true))))));
await browser.close();
await server.close();
