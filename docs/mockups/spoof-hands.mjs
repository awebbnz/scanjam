// Saves the comparison of hand designs, two rounds of them, one picture for each style.
// Run: node docs/mockups/spoof-hands.mjs [folder]
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
const out = process.argv[2] ?? fileURLToPath(new URL('.', import.meta.url));
const server = await createServer({ root: fileURLToPath(new URL('../..', import.meta.url)), server: { port: 5208 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch();
await Promise.all(['hands', 'covers'].flatMap((set) => ['pop', 'pub', 'plain'].map(async (look) => {
  const page = await browser.newPage({ viewport: { width: 900, height: 620 }, deviceScaleFactor: 2 });
  page.on('pageerror', (e) => console.log(look, e.message));
  await page.goto(`http://localhost:5208/docs/mockups/spoof-hands.html?look=${look}&set=${set}`);
  await page.waitForSelector('body[data-ready]');
  await page.locator('main').screenshot({ path: `${out}/spoof-${set}-${look}.jpg`, type: 'jpeg', quality: 88 });
})));
await browser.close();
await server.close();
