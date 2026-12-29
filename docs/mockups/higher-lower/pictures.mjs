// Saves pictures of the Higher / Lower mock-up, checks it fits, and packs the playable one into a single file.
// Run: node docs/mockups/higher-lower/pictures.mjs [folder]
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { build, createServer } from 'vite';

const root = fileURLToPath(new URL('../../..', import.meta.url)), out = process.argv[2] ?? `${root}docs/mockups`;
const LOOKS = ['pop', 'pub', 'cards', 'wall', 'neon', 'plain'], SIZES = [[375, 553], [390, 664], [390, 844], [486, 886]], MOMENTS = ['build', 'built', 'vote', 'right', 'hot', 'end'];
const server = await createServer({ root, server: { port: 5211, hmr: false }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch(), page = await browser.newPage({ deviceScaleFactor: 2, reducedMotion: 'reduce' });
page.on('pageerror', (e) => console.log(e.message));
await page.goto('http://localhost:5211/docs/mockups/higher-lower/stills.html?scene=still');
await page.waitForSelector('body[data-ready]', { state: 'attached' });
await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important; }' });
const show = async (screen, look, [width, height], players) => {
  await page.setViewportSize({ width, height });
  await page.evaluate(async (a) => { window.show(...a); await document.fonts.ready; await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))); }, [screen, look, players]);
};
const bad = []; let checked = 0;
for (const look of LOOKS) for (const size of SIZES) for (const players of [3, 5, 8]) for (const screen of MOMENTS) {
  await show(screen, look, size, players); checked++;
  const [wide, tall, small] = await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight, [...document.querySelectorAll('button')].filter((b) => { const r = b.getBoundingClientRect(); return r.width < 43.9 || r.height < 43.9; }).length]);
  if (wide > 0 || tall > 0 || small) bad.push(`${look} ${screen} ${players}p ${size.join('x')}: ${wide} wide, ${tall} tall, ${small} small`);
}
console.log(bad.length ? `${bad.join('\n')}\n${bad.length} of ${checked} don't fit.` : `All ${checked} fit.`);
async function sheet(name, rows) {
  const drawn = [];
  for (const row of rows) { drawn.push([]); for (const one of row) { await show(...one); drawn.at(-1).push([one[2][0], (await page.screenshot()).toString('base64')]); } }
  const paper = await browser.newPage({ viewport: { width: 100, height: 100 }, deviceScaleFactor: 1.5 });
  await paper.setContent(`<style>body{margin:0;background:#555;padding:8px;width:max-content}div{display:flex;gap:8px}div+div{margin-top:8px}</style>${drawn.map((r) => `<div>${r.map(([w, i]) => `<img width="${w}" src="data:image/png;base64,${i}">`).join('')}</div>`).join('')}`);
  await paper.locator('body').screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 86 });
  await paper.close();
}
await sheet('higher-lower-1-a-round', [['build', 'built', 'vote'], ['right', 'hot', 'end']].map((r) => r.map((s) => [s, 'pop', SIZES[1], 5])));
await sheet('higher-lower-2-styles', [LOOKS.map((l) => ['build', l, SIZES[1], 5]), LOOKS.map((l) => ['vote', l, SIZES[1], 5])]);
await browser.close();
await server.close();
const dist = `${tmpdir()}/higher-lower-play`;
await build({ root, base: './', logLevel: 'error', build: { outDir: dist, emptyOutDir: true, assetsInlineLimit: 1e8, modulePreload: false, rollupOptions: { output: { inlineDynamicImports: true }, input: `${root}docs/mockups/higher-lower/play.html` } } });
const files = readdirSync(`${dist}/assets`), all = (end) => files.filter((f) => f.endsWith(end)).map((f) => readFileSync(`${dist}/assets/${f}`, 'utf8'));
console.log('packed:', files.join(', '));
writeFileSync(`${out}/higher-lower-play.html`, `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Higher / Lower mock-up</title><style>${all('.css').join('\n')}</style></head><body><div id="app"></div><script type="module">${all('.js').join('\n').replaceAll('</script', '<\\/script')}</script></body></html>`);
