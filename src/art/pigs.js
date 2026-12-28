import { look } from '../ui/look.js';
import { comicPig } from './comic-pigs.js';
import { courtPig } from './court-pigs.js';
import { flatPig } from './flat.js';
import { paintedPig } from './gilt.js';
import { castPig } from './table.js';
import { tubePig } from './tubes.js';

// A pig in one of six poses. Every pose sits on y=150 in a 200x160 box.
const STYLED = { pop: comicPig, pub: castPig, cards: courtPig, wall: paintedPig, neon: tubePig }; // every other style gets Plain's

export const pigSVG = (pose, colour = 'pink', attrs = 'width="100%"', style = look()) => (STYLED[style] ?? flatPig)(pose, colour, attrs);
