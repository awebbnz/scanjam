// Renders the wood, leather and card stock of the pub board game style to small images that tile.
// They're saved in src/art/textures, so phones never run the noise filters. Only needed again if a
// material changes. Run: node scripts/textures.mjs
import { writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const noise = (id, frequency, octaves, seed, matrix) => `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${frequency}" numOctaves="${octaves}" seed="${seed}" stitchTiles="stitch"/><feColorMatrix values="${matrix}"/></filter>`;
const plank = (x) => `<path d="M${x} 0V520" stroke="#1d0a04" stroke-width="2.5" opacity=".75"/><path d="M${x + 2} 0V520" stroke="#d99a60" opacity=".3"/>`;
const speckle = (frequency, strength) => [160, 160, `<defs>${noise('n', frequency, 3, 4, `0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${1.8 * strength} 0 0 0 ${-0.62 * strength}`)}</defs><rect width="160" height="160" filter="url(#n)"/>`, 0.5];

const TEXTURES = { // width, height, drawing, quality
  wood: [260, 520, `<defs>${noise('f', '.09 .004', 4, 7, '0 0 0 0 .13  0 0 0 0 .05  0 0 0 0 .02  2.4 0 0 0 -.92')}${noise('s', '.5 .012', 2, 3, '0 0 0 0 1  0 0 0 0 .7  0 0 0 0 .42  1.5 0 0 0 -.82')}</defs>
    <rect width="260" height="520" fill="#613319"/><rect width="260" height="520" filter="url(#f)"/><rect width="260" height="520" filter="url(#s)" opacity=".5"/>${plank(129)}${plank(257)}`, 0.6],
  leather: speckle(0.55, 0.3),
  stock: speckle(0.9, 0.13),
};

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, [width, height, art, quality]] of Object.entries(TEXTURES)) {
  const url = await page.evaluate(async ([w, h, svg, q]) => {
    const image = new Image();
    image.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${svg}</svg>`)}`;
    await image.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: w * 1.5, height: h * 1.5 });
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/webp', q);
  }, [width, height, art, quality]);
  const bytes = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(`src/art/textures/${name}.webp`, bytes);
  console.log(name, `${Math.round(bytes.length / 1024)} KB`);
}
await browser.close();
