import { look } from '../ui/paper.js';
import { courtPig } from './court-pigs.js';
import { flatPig } from './flat.js';
import { paperPig } from './paper-pigs.js';
import { woodPig } from './wood-pigs.js';

// A pig in one of six poses. Every pose sits on y=150 in a 200x160 box.
const STYLED = { pop: paperPig, pub: woodPig, cards: courtPig }; // every other style gets Plain's

export const pigSVG = (pose, colour = 'pink', attrs = 'width="100%"', style = look()) => (STYLED[style] ?? flatPig)(pose, colour, attrs);
