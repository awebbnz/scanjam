// Plays the three ideas as a person would, checks every screen fits, saves labelled pictures, and packs the playable one into a single file.
// Run: node docs/mockups/pigs-3d/pictures.mjs [play, fit, end or pack]
// This draws WebGL in software, so it can check pictures and errors, not how smooth a phone is.
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { build, createServer } from 'vite';

const root = fileURLToPath(new URL('../../..', import.meta.url)), out = `${root}docs/mockups`, only = process.argv[2];
const GAMES = [['ice', 'Pigs on Ice'], ['golf', 'Hog in One'], ['fly', 'Pigs Might Fly']], SIZES = [[375, 553], [390, 664], [390, 844], [486, 886]];
if (only !== 'pack') {
  const server = await createServer({ root, server: { port: 0, hmr: false }, logLevel: 'error', cacheDir: `${tmpdir()}/pigs-3d-${only ?? 'all'}` });
  await server.listen();
  const address = `${server.resolvedUrls.local[0]}docs/mockups/pigs-3d/play.html`;
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const open = async (size, n, { scale = 1, seed = 7, more = {} } = {}) => {
    const page = await browser.newPage({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: scale, hasTouch: true, ...more });
    page.on('pageerror', (e) => { console.log('ERROR', e.message); process.exitCode = 1; });
    await page.goto(`${address}?seed=${seed}&n=${n}`); await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 });
    return page;
  };
  const start = (page, id, n) => page.evaluate(([a, b]) => window.mock.start(a, b), [id, n]);
  const snap = async (page) => (await page.screenshot()).toString('base64');
  /** A pull or a flick with a real touch, through the browser's own touch input. */
  const touch = async (page, dx, dy, { hold, ms = 60 } = {}) => {
    const cdp = await page.context().newCDPSession(page), b = await page.locator('.stage').boundingBox(), x = b.x + b.width / 2, y = b.y + b.height * (dy > 0 ? 0.45 : 0.8);
    const send = (type, at) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: at ? [{ x: at[0], y: at[1] }] : [] });
    await send('touchStart', [x, y]);
    for (let i = 1; i <= 5; i++) { await send('touchMove', [x + (dx * i) / 5, y + (dy * i) / 5]); await page.waitForTimeout(ms / 5); }
    const held = hold ? (await page.waitForTimeout(400), await hold()) : null;
    await send('touchEnd');
    return held;
  };
  /** A flick with its times written in, because drawing in software is too slow to time a real one. */
  const flick = (page, slope, speed) => page.locator('.stage').evaluate((el, [lean, fast]) => {
    const b = el.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height * 0.85;
    const send = (type, k) => { const e = new PointerEvent(type, { pointerId: 9, clientX: x + lean * k * 150, clientY: y - k * 150 }); Object.defineProperty(e, 'timeStamp', { value: 1000 + (k * 150 * 1000) / (fast * innerHeight) }); el.dispatchEvent(e); };
    send('pointerdown', 0); for (let i = 1; i <= 8; i++) send('pointermove', i / 8); send('pointerup', 1);
  }, [slope, speed]);
  const tip = (page) => page.locator('.tip, .plaque h1').first().innerText();

  if (!only || only === 'play') {
    const sheets = { ice: [], golf: [], fly: [] };
    for (const [id] of GAMES) {
      const page = await open([390, 664], 5, { scale: 2 }), keep = async (label) => sheets[id].push([label, await snap(page)]);
      await start(page, id, 5); await page.waitForTimeout(900);
      if (id === 'fly') {
        await keep('1. Flick your pig at the board');
        await page.waitForTimeout(2500); await flick(page, 0.03, 2.7); await page.waitForTimeout(150); await keep('2. It flies'); await page.waitForTimeout(1500);
        await flick(page, -0.2, 2.1); await page.waitForTimeout(1600); await flick(page, 0.12, 3.6); await page.waitForTimeout(700); await keep('3. Everyone throws at once');
        await page.waitForSelector('.tip:has-text("this round")', { timeout: 40000 }); await page.waitForTimeout(400); await keep('4. The scores');
      } else {
        const ice = id === 'ice';
        sheets[id].push(['1. Pull back to aim', await touch(page, ice ? -6 : -46, ice ? 95 : 120, { hold: () => snap(page) })]);
        if (ice) { // a picture as often as the software can draw one, then the moving one and the one with the most going on
          await page.waitForSelector('.tip:has-text("Look out")', { timeout: 20000 });
          const slide = []; while ((await tip(page)).toLowerCase().includes('look out')) slide.push([await snap(page), await page.locator('.pow').count()]);
          const loud = slide.reduce((a, b, i) => (b[1] >= slide[a][1] ? i : a), 1); sheets[id].push(['2. Everyone goes at once', slide[Math.min(1, loud - 1)][0]], ['3. They bump, and some fall in', slide[loud][0]]);
        } else { await page.waitForTimeout(900); await keep('2. Let go, and it rolls'); }
        if (ice) { await page.waitForSelector('.whosin small:has-text("+")', { timeout: 20000 }); await page.waitForTimeout(150); await keep('4. Points for where you stop'); }
        else { await page.waitForTimeout(5500); await keep('3. Everyone plays at once'); await page.evaluate(() => window.mock.golfAt(2)); await page.waitForTimeout(5500); await keep('4. Another hole'); }
      }
      await page.close();
    }
    const people = await Promise.all(GAMES.flatMap(([id, name]) => [[SIZES[0], 8], [SIZES[2], 2]].map(async ([size, n]) => { const page = await open(size, n, { scale: 2 }); await start(page, id, n); await page.waitForTimeout(3500); const s = await snap(page); await page.close(); return [`${name}, ${n} players, ${size.join('x')}`, s, size[0]]; })));
    const save = async (file, title, row) => {
      const paper = await browser.newPage({ viewport: { width: 100, height: 100 }, deviceScaleFactor: 1.4 });
      await paper.setContent(`<style>body{margin:0;background:#3a3d44;color:#fff;font:700 19px system-ui,sans-serif;padding:20px;width:max-content}h1{font-size:28px;margin:0 0 14px}div{display:flex;gap:16px;align-items:flex-start}figure{margin:0}figcaption{padding-bottom:8px}</style><h1>${title}</h1><div>${row.map(([label, image, w = 390]) => `<figure><figcaption>${label}</figcaption><img width="${w}" src="data:image/png;base64,${image}"></figure>`).join('')}</div>`);
      await paper.locator('body').screenshot({ path: `${out}/${file}.jpg`, type: 'jpeg', quality: 84 }); await paper.close();
    };
    for (const [i, [id, name]] of GAMES.entries()) await save(`pigs-3d-${i + 1}-${id}`, name, sheets[id]);
    await save('pigs-3d-4-sizes', 'The smallest phone with 8 players, and a tall one with 2', people);
    console.log('Pictures saved.');
  }
  if (!only || only === 'fit') {
    const bad = []; let checked = 0;
    await Promise.all(SIZES.map(async (size) => { for (const n of [2, 8]) for (const id of ['menu', 'ice', 'golf', 'fly']) {
      const page = await open(size, n); if (id !== 'menu') { await start(page, id, n); await page.waitForTimeout(500); }
      const r = await page.evaluate(() => ({ wide: document.documentElement.scrollWidth - innerWidth, tall: document.documentElement.scrollHeight - innerHeight, small: [...document.querySelectorAll('button')].filter((b) => { const q = b.getBoundingClientRect(); return q.width < 43.9 || q.height < 43.9; }).length, cut: [...document.querySelectorAll('.tip, .bar span')].filter((e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1).map((e) => e.textContent.trim()) }));
      if (id !== 'menu') { await touch(page, 20, 60); r.moved = await page.evaluate(() => scrollY || visualViewport.scale !== 1); }
      checked++; if (r.wide > 0 || (id !== 'menu' && r.tall > 0) || r.small || r.cut.length || r.moved) bad.push(`${id} ${n}p ${size.join('x')}: ${JSON.stringify(r)}`);
      await page.close();
    } }));
    // Stopping when nothing moves, losing the graphics and getting them back, less motion, and no 3D at all.
    const page = await open(SIZES[1], 2); await start(page, 'golf', 2); await page.waitForTimeout(1000);
    const still = await page.evaluate(async () => { const a = window.mock.stats.drawn; await new Promise((r) => setTimeout(r, 350)); return window.mock.stats.drawn - a; });
    const back = await page.evaluate(async () => { const gl = document.querySelector('.scene').getContext('webgl2'), x = gl.getExtension('WEBGL_lose_context'); x.loseContext(); await new Promise((r) => setTimeout(r, 300)); const a = window.mock.stats.drawn; x.restoreContext(); await new Promise((r) => setTimeout(r, 1500)); return [window.mock.stats.drawn > a, gl.isContextLost()]; });
    writeFileSync(`${tmpdir()}/pigs-3d-restored.png`, await page.screenshot());
    const flat = await browser.newPage({ viewport: { width: 375, height: 553 } }); await flat.goto(`${address}?flat`); await flat.waitForSelector('h1:has-text("No 3D")');
    console.log(bad.length ? `${bad.join('\n')}\n${bad.length} of ${checked} don't fit.` : `All ${checked} fit.`, `Frames drawn in 350ms with nothing moving: ${still}. Drawn again after losing the graphics: ${back[0]}, still lost: ${back[1]}.`);
  }
  if (!only || only === 'end') { // every game to its winner, playing badly but honestly, with less motion so it's quick
    await Promise.all(GAMES.map(async ([id]) => {
      const page = await open([375, 553], 3, { more: { reducedMotion: id === 'fly' ? 'no-preference' : 'reduce' } }); await start(page, id, 3);
      const until = Date.now() + 200000; let most = 0;
      while (Date.now() < until && !(await page.locator('.plaque').count())) { if (/Pull back|Hit \d|Flick|^\+|Missed/.test(await tip(page).catch(() => ''))) await touch(page, Math.random() * 40 - 20, id === 'fly' ? -130 : 60 + Math.random() * 70).catch(() => {}); most = Math.max(most, await page.evaluate(() => window.mock.info().triangles)); await page.waitForTimeout(400); }
      console.log(id, 'ended with:', (await tip(page)).replace(/\s+/g, ' '), `after ${Math.round((Date.now() - until + 200000) / 1000)}s. Most triangles in a picture: ${most}.`);
      if (!(await page.locator('.plaque').count())) process.exitCode = 1;
    }));
  }
  await browser.close(); await server.close();
}
if (!only || only === 'pack') {
  const pack = async (input, dir) => { await build({ root, base: './', logLevel: 'error', build: { outDir: dir, emptyOutDir: true, assetsInlineLimit: 1e8, modulePreload: false, rollupOptions: { output: { inlineDynamicImports: true }, input } } }); };
  const dist = `${tmpdir()}/pigs-3d-play`; await pack(`${root}docs/mockups/pigs-3d/play.html`, dist);
  const files = readdirSync(`${dist}/assets`), all = (end) => files.filter((f) => f.endsWith(end)).map((f) => readFileSync(`${dist}/assets/${f}`, 'utf8'));
  writeFileSync(`${out}/pigs-3d-play.html`, `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>3D pig games mock-up</title><meta name="claude:search" content="A playable mock-up of three small 3D party games with cartoon pigs in a pop art comic style: sliding pigs on ice, pig golf and flying-pig darts. Pull back or flick to play against pretend players. It resembles curling, crazy golf and darts."><style>${all('.css').join('\n')}</style></head><body><div id="app"></div><script type="module">${all('.js').join('\n').replaceAll('</script', '<\\/script')}</script></body></html>`);
  // What the 3D alone would add to the site: everything the scenes import from Three.js, and nothing else.
  const only3d = `${tmpdir()}/pigs-3d-three`; await pack(`${root}docs/mockups/pigs-3d/toon-size.html`, only3d);
  const js = readdirSync(`${only3d}/assets`).filter((f) => f.endsWith('.js')).map((f) => readFileSync(`${only3d}/assets/${f}`)), size = js.reduce((s, f) => s + f.length, 0), zipped = js.reduce((s, f) => s + gzipSync(f).length, 0);
  console.log(`Packed. Three.js and the pigs: ${Math.round(size / 1000)}KB, or ${Math.round(zipped / 1000)}KB zipped, which is what a phone downloads.`);
}
