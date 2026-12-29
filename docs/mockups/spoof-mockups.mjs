// Saves pictures of Spoof, drawn by the real game, and checks that every screen fits every phone size.
// Run: node docs/mockups/spoof-mockups.mjs [folder]   (the pictures go in docs/mockups unless you name a folder)
//      add --check to only check, or --types to only save the picture of the newer types
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const here = fileURLToPath(new URL('.', import.meta.url));
const flags = process.argv.slice(2).filter((a) => a.startsWith('--')), [out = here] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const LOOKS = ['pop', 'pub', 'plain']; // for the older pictures
const STYLES = { pop: 'Pop art', pub: 'Pub board game', cards: 'Deck of cards', wall: 'Wallpaper', neon: 'Neon', plain: 'Plain' };
const PLAY = ['hide', 'guess', 'watch', 'opening', 'result']; // for the pictures
const ALL = [...PLAY, 'hid', 'wait', 'miss', 'over'];
const server = await createServer({ root: fileURLToPath(new URL('../..', import.meta.url)), server: { port: 5207 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch();
const phone = await browser.newContext({ deviceScaleFactor: 2 }); // shared, so pages load from its cache

async function shoot(screen, look, [width, height], players = 5, mode = 'classic') {
  const page = await phone.newPage();
  await page.setViewportSize({ width, height });
  await page.goto(`http://localhost:5207/docs/mockups/spoof-mockups.html?screen=${screen}&look=${look}&players=${players}&mode=${mode}&scene=still`, { timeout: 8000 });
  await page.waitForSelector('body[data-ready]', { timeout: 8000 });
  const image = await page.screenshot({ fullPage: screen === 'guide' });
  await page.close();
  return { image };
}

/** One picture of several screens. rows: lists of { image, width }. */
async function sheet(name, rows) {
  const page = await browser.newPage({ viewport: { width: 100, height: 100 }, deviceScaleFactor: 1.5 });
  await page.setContent(`<style>body{margin:0;background:#555;padding:8px;width:max-content}div{display:flex;gap:8px;align-items:flex-start}div+div{margin-top:8px}</style>${rows.map((row) => `<div>${
    row.map(({ image, width }) => `<img width="${width}" src="data:image/png;base64,${image.toString('base64')}">`).join('')}</div>`).join('')}`);
  await page.locator('body').screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 86 });
  await page.close();
}

/** Runs the jobs six at a time, and gives back their results in order. */
async function together(jobs) {
  const results = [];
  let next = 0;
  await Promise.all(Array.from({ length: 6 }, async () => { while (next < jobs.length) { const i = next++; results[i] = await jobs[i](); } }));
  return results;
}
const row = (shots) => together(shots.map(([screen, look, size, players, mode]) => async () => ({ ...(await shoot(screen, look, size, players, mode)), width: size[0] })));

const MAIN = [390, 664], SMALL = [375, 553], TALL = [390, 844], WIDE = [486, 886];
const every = ['classic', 'together', 'old'].flatMap((mode) => Object.keys(STYLES).flatMap((look) => [SMALL, MAIN, TALL, WIDE].flatMap((size) => [2, 3, 4, 5, 6, 7, 8].flatMap((players) => ALL.map((screen) => [screen, look, size, players, mode])))));
await shoot('hide', 'pop', MAIN); // the first page is slow while Vite warms up

/** Checks its share of the combinations on one page. */
async function check(share) {
  const page = await phone.newPage(), bad = [];
  await page.addInitScript(() => addEventListener('DOMContentLoaded', () => document.head.insertAdjacentHTML('beforeend', '<style>*, *::before, *::after { animation: none !important; transition: none !important; }</style>')));
  await page.goto('http://localhost:5207/docs/mockups/spoof-mockups.html?scene=still', { timeout: 8000 });
  await page.waitForSelector('body[data-ready]', { timeout: 8000 });
  for (const [screen, look, [width, height], players, mode] of share) {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: screen === 'opening' ? 'no-preference' : 'reduce' }); // with less motion, the cups go straight up
    const { wide, tall, small, cut } = await page.evaluate(async (args) => {
      window.show(...args);
      await document.fonts.ready;
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const count = (query, test) => [...document.querySelectorAll(query)].filter(test).length;
      return { wide: document.documentElement.scrollWidth - innerWidth, tall: document.documentElement.scrollHeight - innerHeight,
        small: count('button', (b) => { const r = b.getBoundingClientRect(); return r.width < 44 || r.height < 44; }), cut: count('.numbers > :not([aria-pressed=true])', (e) => e.scrollWidth > e.clientWidth + 1) };
    }, [screen, look, players, mode]);
    if (wide > 0 || (tall > 0 && screen !== 'over') || small || cut) bad.push(`${mode} ${look} ${screen} ${players}p at ${width}x${height}: ${wide}px too wide, ${tall}px too tall, ${small} small buttons, ${cut} numbers cut off`); // every game's winner screen scrolls
  }
  await page.close();
  return bad;
}
if (!flags.includes('--types')) {
const bad = (await Promise.all([0, 1, 2, 3].map((n) => check(every.filter((_, i) => i % 4 === n))))).flat();
console.log(bad.length ? bad.join('\n') : `All ${every.length} fit, and every button is at least 44px.`);
}

if (!flags.includes('--check')) await sheet('spoof-6-types', [
  await row(['hide', 'guess', 'watch', 'result', 'guide'].map((s, i) => [s, Object.keys(STYLES)[i], MAIN, 5, 'together'])),
  await row(['hide', 'guess', 'watch', 'result', 'guide'].map((s, i) => [s, Object.keys(STYLES)[5 - i], MAIN, 5, 'old'])),
]);
if (!flags.length) {
for (const [i, look] of LOOKS.entries()) await sheet(`spoof-${i + 1}-${look}`, [await row(PLAY.map((screen) => [screen, look, MAIN]))]);
await sheet('spoof-4-eight-players', await Promise.all(LOOKS.map((look) => row(['guess', 'watch', 'result'].map((screen) => [screen, look, SMALL, 8])))));
await sheet('spoof-5-rules', [await row(LOOKS.map((look) => ['card', look, [390, 210]])), await row(LOOKS.map((look) => ['guide', look, MAIN]))]);
}
await browser.close();
await server.close();
