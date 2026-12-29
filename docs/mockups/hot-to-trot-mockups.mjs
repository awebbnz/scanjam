// Saves pictures of every moment of Hot to Trot, drawn by the real game, and checks that every screen fits every phone size.
// Run: node docs/mockups/hot-to-trot-mockups.mjs [folder]   (the pictures go in docs/mockups unless you name a folder)
//      add --check to only check, --pictures to only save, or --types to only save the newer types
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const flags = process.argv.slice(2).filter((a) => a.startsWith('--')), [out = fileURLToPath(new URL('.', import.meta.url))] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const LOOKS = { pop: 'Pop art', pub: 'Pub board game', cards: 'Deck of cards', wall: 'Wallpaper', neon: 'Neon', plain: 'Plain' };
const MOMENTS = { back: '1. Back a pig', race: '2. The race', half: '3. Halfway', switch: '4. If you switch', run: '5. The run home', finish: '6. The finish', over: '7. The winner', card: 'In the game list', guide: 'The rules', decider: 'Level at the end', away: 'Sitting out', backed: 'Waiting' };
const CLASSIC = ['back', 'backed', 'race', 'half', 'switch', 'chosen', 'run', 'finish', 'away', 'level', 'decider'];
const SCREENS = { classic: CLASSIC, tricks: ['half', 'switch', 'chosen', 'trip', 'run', 'finish'], share: ['back', 'backed', 'race', 'half', 'switch', 'chosen', 'run', 'finish'] };
const SMALL = [375, 553], MAIN = [390, 664], TALL = [390, 844], WIDE = [486, 886];
const server = await createServer({ root: fileURLToPath(new URL('../..', import.meta.url)), server: { port: 5209 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch();
const URL_ = 'http://localhost:5209/docs/mockups/hot-to-trot-mockups.html?scene=still';

async function open(size, scale) {
  const page = await browser.newPage({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: scale, reducedMotion: 'no-preference' });
  await page.addInitScript(() => addEventListener('DOMContentLoaded', () => document.head.insertAdjacentHTML('beforeend', '<style>*, *::before, *::after { animation: none !important; transition: none !important; }</style>')));
  page.on('pageerror', (e) => console.log(`Error on the page: ${e.message}`));
  await page.goto(URL_);
  await page.waitForSelector('body[data-ready]');
  return page;
}
async function show(page, screen, look, players, mode = 'classic') {
  await page.evaluate(async (args) => {
    window.show(...args);
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  }, [screen, look, players, mode]);
}

// ---- does everything fit? ----
async function check(size) {
  const page = await open(size, 1), bad = [];
  let count = 0;
  for (const look of Object.keys(LOOKS)) for (const players of [2, 3, 4, 5, 6, 7, 8]) for (const [mode, screens] of Object.entries(SCREENS)) for (const screen of screens) {
    await show(page, screen, look, players, mode);
    count++;
    const found = await page.evaluate(() => {
      const say = [], wide = document.documentElement.scrollWidth - innerWidth, tall = document.documentElement.scrollHeight - innerHeight;
      if (wide > 0) say.push(`${wide}px too wide`);
      if (tall > 0) say.push(`${tall}px too tall`);
      for (const b of document.querySelectorAll('button')) { const r = b.getBoundingClientRect(); if (r.width < 44 || r.height < 44) say.push(`small button: ${b.textContent.trim().slice(0, 20)}`); }
      for (const e of document.querySelectorAll('.who, .btn small, .whosin small, .bar > span')) if (e.scrollWidth > e.clientWidth + 1) say.push(`cut off: ${e.textContent.trim().slice(0, 24)}`);
      for (const b of document.querySelectorAll('.btn')) { // the words themselves, because some styles draw outside the button
        const words = document.createRange(), box = b.getBoundingClientRect(); words.selectNodeContents(b); const w = words.getBoundingClientRect();
        if (w.left < box.left || w.right > box.right || w.top < box.top || w.bottom > box.bottom) say.push(`spills out: ${b.textContent.trim().slice(0, 16)}`);
      }
      return [...new Set(say)];
    });
    if (found.length) bad.push(`${mode} ${look} ${screen} ${players}p at ${size.join('x')}: ${found.join(', ')}`);
  }
  await page.close();
  return { bad, count };
}
if (!flags.includes('--pictures')) {
  const all = await Promise.all([SMALL, MAIN, TALL, WIDE].map(check)), bad = all.flatMap((a) => a.bad);
  console.log(bad.length ? bad.join('\n') : `All ${all.reduce((n, a) => n + a.count, 0)} fit, and every button is at least 44px.`);
}

// ---- pictures ----
/** One picture of several phones, each with a label. shots: rows of [screen, look, size, players, label, mode]. */
async function sheet(name, title, rows) {
  if (flags.includes('--types') && !name.endsWith('types')) return;
  const pictures = [];
  for (const row of rows) {
    const done = [];
    for (const [screen, look, size, players, label, mode] of row) {
      const page = await open(size, 2);
      await show(page, screen, look, players, mode);
      await page.waitForTimeout(look === 'neon' ? 400 : 120);
      done.push({ label, width: size[0], src: (await page.screenshot({ fullPage: screen === 'guide' })).toString('base64') });
      await page.close();
    }
    pictures.push(done);
  }
  const page = await browser.newPage({ viewport: { width: 100, height: 100 }, deviceScaleFactor: 2 });
  await page.setContent(`<style>body{margin:0;background:#3b3f45;color:#fff;padding:22px;width:max-content;font:600 21px system-ui,sans-serif}h1{font-size:30px;margin:0 0 14px}div{display:flex;gap:20px;align-items:flex-start}div+div{margin-top:22px}figure{margin:0}figcaption{padding:0 0 8px}img{display:block;border-radius:10px}</style>
    <h1>${title}</h1>${pictures.map((row) => `<div>${row.map(({ label, width, src }) => `<figure><figcaption>${label}</figcaption><img width="${width}" src="data:image/png;base64,${src}"></figure>`).join('')}</div>`).join('')}`);
  await page.locator('body').screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 84 });
  await page.close();
}
if (!flags.includes('--check')) {
  const styles = Object.entries(LOOKS);
  await Promise.all([
    sheet('hot-to-trot-6-types', 'Dirty Tricks and Share the Prize', [
      ['half', 'switch', 'trip', 'finish', 'guide'].map((s, i) => [s, styles[i][0], MAIN, 5, `Dirty Tricks: ${styles[i][1]}`, 'tricks']),
      ['back', 'half', 'run', 'finish', 'guide'].map((s, i) => [s, styles[5 - i][0], MAIN, 5, `Share the Prize: ${styles[5 - i][1]}`, 'share']),
    ]),
    sheet('hot-to-trot-1-a-race', 'Hot to Trot: one race, 5 players, Pop art', [['back', 'race', 'half', 'switch'], ['run', 'finish', 'over', 'guide']].map((row) => row.map((s) => [s, 'pop', MAIN, 5, MOMENTS[s]]))),
    sheet('hot-to-trot-2-styles', 'The run home, in every style', [styles.slice(0, 3), styles.slice(3)].map((row) => row.map(([look, label]) => ['run', look, MAIN, 5, label]))),
    sheet('hot-to-trot-5-covers', 'In the game list, and the winner', ['card', 'over'].map((s) => styles.map(([look, label]) => [s, look, s === 'card' ? [390, 250] : MAIN, 5, label]))),
    sheet('hot-to-trot-3-eight-players', '8 players on the smallest phone, 375x553', [['pop', ['back', 'race', 'half', 'finish']], ['pub', ['back', 'race', 'half', 'finish']]].map(([look, row]) => row.map((s) => [s, look, SMALL, 8, `${LOOKS[look]}: ${MOMENTS[s].slice(3)}`]))),
    sheet('hot-to-trot-4-two-players', '2 players. Sam is last, so halfway is free', [['back', 'half', 'finish'].map((s) => [s, 'plain', MAIN, 2, MOMENTS[s].slice(3)])]),
  ]);
}
await browser.close();
await server.close();
