// Saves pictures of Higher / Lower, drawn by the real game, and checks that every screen fits every phone size.
// Run: node docs/mockups/higher-lower-mockups.mjs [folder]   (the pictures go in docs/mockups unless you name a folder). Add --check to only check, and --looks=pop,pub for some of the styles.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const here = fileURLToPath(new URL('.', import.meta.url)), args = process.argv.slice(2);
const out = args.find((a) => !a.startsWith('--')) ?? here;
const LOOKS = args.find((a) => a.startsWith('--looks='))?.slice(8).split(',') ?? ['pop', 'pub', 'cards', 'wall', 'neon', 'plain'], SIZES = [[375, 553], [390, 664], [390, 844], [486, 886]];
const ALL = ['empty', 'build', 'missed', 'full', 'done', 'built', 'vote', 'voted', 'hot', 'right', 'wrong', 'ended', 'sweep', 'ready', 'level', 'watch', 'still', 'settled', 'late', 'latevote'];
const server = await createServer({ root: fileURLToPath(new URL('../..', import.meta.url)), server: { port: 5211 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch(), phone = await browser.newContext({ deviceScaleFactor: 2, reducedMotion: 'reduce' });
const open = async () => {
  const page = await phone.newPage();
  page.on('pageerror', (e) => console.log(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}docs/mockups/higher-lower-mockups.html`, { timeout: 30000 });
  await page.waitForSelector('body[data-ready]');
  await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important; }' });
  return page;
};
const show = async (page, screen, look, [width, height], players, long = false) => {
  await page.setViewportSize({ width, height });
  await page.evaluate(async (a) => { window.show(...a); await document.fonts.ready; await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))); }, [screen, look, players, long]);
};

const every = LOOKS.flatMap((look) => SIZES.flatMap((size) => [3, 5, 8].flatMap((players) => [false, true].flatMap((long) => ALL.map((screen) => [screen, look, size, players, long])))));
const bad = (await Promise.all([0, 1, 2, 3].map(async (n) => {
  const page = await open(), found = [];
  for (const one of every.filter((_, i) => i % 4 === n)) {
    await show(page, ...one);
    const [wide, tall, small, cut] = await page.evaluate(() => {
      const count = (query, test) => [...document.querySelectorAll(query)].filter(test).length;
      return [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight, count('button', (b) => { const r = b.getBoundingClientRect(); return r.width < 43.9 || r.height < 43.9; }),
        count('.board > *, .board h1, .hilo-was b, .answer, .hilo-guesses span, .hilo-guesses em', (e) => { const r = e.getBoundingClientRect(), p = e.closest('.board').getBoundingClientRect(); return r.right > p.right - 3 || r.left < p.left + 3 || r.bottom > p.bottom; })
          + count('.hilo-pool button, .hilo-slots button, .hilo-guesses span', (e) => { const t = document.createRange(); t.selectNodeContents(e.firstChild.nodeType === 3 ? e.firstChild : e.childNodes[1] ?? e); const r = t.getBoundingClientRect(), p = e.getBoundingClientRect(); return r.width > p.width - 1; })
          + count('.actions .btn', (e) => { const t = document.createRange(); t.selectNodeContents(e); const r = t.getBoundingClientRect(), p = e.getBoundingClientRect(); return r.right > p.right + 1 || r.left < p.left - 1 || r.bottom > p.bottom + 1; })];
    });
    if (wide > 0 || tall > 0 || small || cut) found.push(`${one[1]} ${one[0]} ${one[3]}p${one[4] ? ' long words' : ''} at ${one[2].join('x')}: ${wide}px too wide, ${tall}px too tall, ${small} small buttons, ${cut} cut off`);
  }
  await page.close();
  return found;
}))).flat();
console.log(bad.length ? `${bad.join('\n')}\n${bad.length} of ${every.length} don't fit.` : `All ${every.length} fit, and every button is at least 44px.`);

async function sheet(name, rows) {
  const phonePage = await open(), page = await browser.newPage({ viewport: { width: 100, height: 100 }, deviceScaleFactor: 1.5 }), drawn = [];
  for (const row of rows) { drawn.push([]); for (const one of row) { await show(phonePage, ...one); drawn.at(-1).push([one[2][0], (await phonePage.screenshot({ fullPage: one[0] === 'guide' })).toString('base64')]); } }
  await page.setContent(`<style>body{margin:0;background:#555;padding:8px;width:max-content}div{display:flex;gap:8px;align-items:flex-start}div+div{margin-top:8px}</style>${drawn.map((row) => `<div>${row.map(([width, image]) => `<img width="${width}" src="data:image/png;base64,${image}">`).join('')}</div>`).join('')}`);
  await page.locator('body').screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 86 });
  await Promise.all([page.close(), phonePage.close()]);
}
const MAIN = SIZES[1], CARD = [390, 230];
if (!args.includes('--check')) await Promise.all([
  sheet('higher-lower-game-1-a-round', [['build', 'missed', 'built', 'vote'], ['voted', 'right', 'hot', 'ended']].map((row) => row.map((s) => [s, 'pop', MAIN, 5]))),
  sheet('higher-lower-game-2-styles', [LOOKS.map((look) => ['build', look, MAIN, 5]), LOOKS.map((look) => ['voted', look, MAIN, 5])]),
  sheet('higher-lower-game-3-smallest-phone', [['build', 'built', 'vote', 'ended', 'level'].map((s) => [s, 'plain', SIZES[0], 8])]),
  sheet('higher-lower-game-4-covers-and-winners', [LOOKS.map((look) => ['card', look, CARD, 5]), LOOKS.map((look) => ['over', look, SIZES[2], 5])]),
  sheet('higher-lower-game-5-rules', [LOOKS.map((look) => ['guide', look, MAIN, 5])]),
]);
await browser.close();
await server.close();
