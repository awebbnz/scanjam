// The wallpaper style's own artwork: small paintings and gilt frames. All of it is images, painted by
// scripts/paint-wall.js and saved by scripts/wallpapers.mjs. The wallpapers themselves are named in src/wall.css.
import cardSheet from './wallpapers/cards.webp';
import coverHogwash from './wallpapers/cover-hogwash.webp';
import coverRound from './wallpapers/cover-one-more-round.webp';
import coverRacing from './wallpapers/cover-hot-to-trot.webp';
import coverSpoof from './wallpapers/cover-spoof.webp';
import coverArrows from './wallpapers/cover-higher-lower.webp';
import coverDice from './wallpapers/cover-liars-dice.webp';
import pieceSheet from './wallpapers/pieces.webp';
import pigSheet from './wallpapers/pigs.webp';
import portraitHogwash from './wallpapers/portrait-hogwash.webp';
import portraitRound from './wallpapers/portrait-one-more-round.webp';
import portraitRacing from './wallpapers/portrait-hot-to-trot.webp';
import portraitSpoof from './wallpapers/portrait-spoof.webp';
import portraitArrows from './wallpapers/portrait-higher-lower.webp';
import portraitDice from './wallpapers/portrait-liars-dice.webp';
import stripRacing from './wallpapers/strip-clover.webp';
import stripHogwash from './wallpapers/strip-oak.webp';
import stripRound from './wallpapers/strip-hops.webp';
import stripSpoof from './wallpapers/strip-honesty.webp';
import stripArrows from './wallpapers/strip-wisteria.webp';
import stripDice from './wallpapers/strip-foxglove.webp';

// ---- paintings ----
const PAINTINGS = { hogwash: [coverHogwash, portraitHogwash, stripHogwash], 'one-more-round': [coverRound, portraitRound, stripRound], spoof: [coverSpoof, portraitSpoof, stripSpoof], 'hot-to-trot': [coverRacing, portraitRacing, stripRacing], 'liars-dice': [coverDice, portraitDice, stripDice], 'higher-lower': [coverArrows, portraitArrows, stripArrows] };
/** A game's painting in a round frame. */
export const roundel = (game) => `<img class="roundel" src="${PAINTINGS[game][0]}" alt="">`;
/** The same on a strip of the game's own wallpaper, for its card in the list. */
export const papered = (game) => `<img class="strip" src="${PAINTINGS[game][2]}" alt="">${roundel(game)}`;
/** The address of a game's large painting, for its winner and the pop-up. A game without one gets null. */
export const portrait = (game) => PAINTINGS[game]?.[1] ?? null;
/** Fetches it early, so the first pop-up isn't blank on a slow connection. */
const ready = {};
export const readyPortrait = (game) => { if (portrait(game) && !ready[game]) { ready[game] = new Image(); ready[game].src = portrait(game); } };

// ---- painted pigs ----
// All of them are in one image, so every pose is ready once the first has shown: a column for each pose, and a row for each coat.
const COLUMNS = ['feet', 'back', 'nose', 'cheek', 'sideSpot', 'sidePlain'];
export const paintedPig = (pose, colour, attrs) => `<svg viewBox="-10 -30 220 190" ${attrs} style="display:block;overflow:visible" aria-hidden="true">
  <ellipse cx="106" cy="150" rx="84" ry="8" fill="#2d1606" opacity=".28"/><svg x="-10" y="-30" width="220" height="190" style="overflow:hidden" viewBox="${COLUMNS.indexOf(pose) * 220} ${colour === 'peach' ? 190 : 0} 220 190"><image href="${pigSheet}" width="1320" height="380"/></svg></svg>`;

// ---- card pictures: two rows of five ----
const PICTURES = ['sing', 'spill', 'feet', 'dog', 'dart', 'quiz', 'raffle', 'tenner', 'crisps', 'board'];
export const paintedPicture = (name) => { const i = PICTURES.indexOf(name); return `<svg viewBox="0 0 100 80" aria-hidden="true"><svg width="100" height="80" style="overflow:hidden" viewBox="${(i % 5) * 100} ${Math.floor(i / 5) * 80} 100 80"><image href="${cardSheet}" width="500" height="160"/></svg></svg>`; };

// ---- gilt pieces: six squares of 130 in a row, each painted this many times its own size ----
const PIECES = { oval: 2.1, coin: 1.95, cup: 1.25, pile: 1.35, jar: 1.6, trophy: 1.03 };
const piece = (name, x = 0, y = 0, k = 1) => { const size = (130 / PIECES[name]) * k; return `<svg x="${x - k}" y="${y - k}" width="${size}" height="${size}" style="overflow:hidden" viewBox="${Object.keys(PIECES).indexOf(name) * 130} 0 130 130"><image href="${pieceSheet}" width="780" height="130"/></svg>`; };

/** A player's miniature: their colour in a gilt oval, under brush marks. face is drawn in a 24 by 24 box. */
export const miniature = (hex, face) => `<svg class="piece" viewBox="1 1.500 48 57" aria-hidden="true"><ellipse cx="25" cy="30" rx="20" ry="24.500" fill="${hex}"/>${piece('oval')}<svg x="12.500" y="17.500" width="25" height="25" viewBox="0 0 24 24" fill="#35201a" color="#35201a">${face}</svg></svg>`;
/** An upturned cup in the player's colour, in the 100 by 100 box cups.js uses. One painting of light and shade does for every colour.
 * The icon is dark, because cream can't be seen on the paler colours. */
export const paintedCup = (hex, face) => `<path d="M31 22Q32 16 38 16H62Q68 16 69 22L77 76H23Z" fill="${hex}"/>${piece('cup')}<svg x="35" y="31" width="30" height="30" viewBox="0 0 24 24" fill="#2d1a14" color="#2d1a14">${face}</svg>`;
/** Coins are 30 across in their own square, from the middle at 32, 32. */
export const paintedMoney = (x, y, r) => { const k = (r + 1.5) / 28.7; return piece('coin', x - 32 * k, y - 32 * k, k); };
export const paintedCoin = (text) => `${paintedMoney(31, 31, 29)}<text x="31" y="38" text-anchor="middle" font-size="${String(text).length > 3 ? 17 : String(text).length > 2 ? 21 : 25}" fill="#3f2606" style="font-family:var(--display)">${text}</text>`;
export const paintedPile = () => piece('pile');
export const paintedJar = (tips) => tips.map(([x, y], i) => `<g transform="translate(${x * 0.94 + 2} ${y - 1}) rotate(${((i * 47) % 50) - 25}) scale(1 .64)">${paintedMoney(0, 0, 9)}</g>`).join('') + piece('jar');
export const paintedTrophy = () => piece('trophy');
