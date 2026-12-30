import '@fontsource/bangers/latin-400.css';
import '@fontsource-variable/nunito/wght.css';
import '/src/style.css';
import '/src/pop.css';
import './style.css';
import { heading } from '/src/kit/index.js';
import { showTheme, startThemes } from '/src/themes.js';
import * as fly from './fly.js';
import * as golf from './golf.js';
import * as ice from './ice.js';
import { html, paint } from './shell.js';
import { info, open, stats } from './stage.js';

const IDEAS = [['ice', ice, 'Pigs on Ice', 'Fling your pig at the middle. Everyone goes at once, and everyone bumps.', 'About 2½ minutes'], ['golf', golf, 'Hog in One', 'Roll your pig round the course. Everyone plays the hole at once.', '3 holes, about 2 minutes'], ['fly', fly, 'Pigs Might Fly', 'Darts, with flying pigs. Flick them at the board.', '3 rounds, about 1 minute']];
let count = +new URLSearchParams(location.search).get('n') || 5;
function menu() {
  if (!open()) { paint(html`<main class="screen yellow">${heading('No 3D here', 'mid')}<div class="card coach long"><h2>This needs WebGL2</h2><p>The mock-up can’t draw 3D on this phone. The real game would show a flat version.</p></div></main>`); return; }
  paint(html`<main class="screen yellow ideas">${heading('Pick an idea', 'mid')}
    <ul class="modes">${IDEAS.map(([, game, name, text, long]) => html`<li><button class="card" @click=${() => game.start(count, menu)}><h2>${name}</h2><p>${text}</p><p><small class="tag">${long}</small></p></button></li>`)}</ul>
    <fieldset class="toss"><legend>Players</legend><div class="options"><i aria-hidden="true">Players</i>${[2, 5, 8].map((n) => html`<label><input type="radio" name="n" .checked=${n === count} @click=${() => { count = n; }}><span>${n}</span></label>`)}</div></fieldset>
    <p>A mock-up. The others are pretend.</p></main>`);
}
startThemes();
showTheme('pop', { id: 'pigs-3d', name: 'Pigs' });
window.mock = { stats, info, golfAt: golf.jump, start: (id, n) => IDEAS.find(([key]) => key === id)[1].start(n, menu) };
Promise.all([document.fonts.load('40px Bangers'), document.fonts.load('700 16px "Nunito Variable"')]).then(() => { menu(); document.body.dataset.ready = 'yes'; });
