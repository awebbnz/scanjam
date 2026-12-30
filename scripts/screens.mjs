// Pictures of every screen in the real game, in any style, at three phone sizes. Use it to look at a
// style, and to compare screens before and after changing something shared. It also checks what a
// machine can: sideways scrolling, small text, small buttons and cut-off words.
// Run: node scripts/screens.mjs <folder> <styles> [screens] [sizes] [scale]
//   node scripts/screens.mjs /tmp/after pop,pub,plain
//   node scripts/screens.mjs /tmp/cards cards spoof,lobby 390x844 2
// Neon has two versions. Ask for neon (the full scene) or neon-still. This computer draws the full one slowly, so allow a few seconds a picture.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { createServer } from 'vite';
import * as hilo from '../src/games/higher-lower/rules.js';
import * as hog from '../src/games/hogwash/rules.js';
import * as liars from '../src/games/liars-dice/rules.js';
import * as omr from '../src/games/one-more-round/rules.js';
import * as pigRace from '../src/games/hot-to-trot/rules.js';
import * as ice from '../src/games/pigs-on-ice/rules.js';
import * as spoof from '../src/games/spoof/rules.js';

const [folder, styles, wanted = '', sizes = '390x844,390x664,375x553', scale = 1] = process.argv.slice(2);
if (!folder || !styles) throw new Error('Say where to save the pictures, and which styles.');
const PORT = Number(process.env.PORT ?? 5211); // give each its own when running two at once
mkdirSync(folder, { recursive: true });

// ---- people and moments ----
const person = (i, name, colour, icon) => ({ id: `p${i + 1}`, token: `t${i}`, name, colour, icon, online: true });
const FIVE = [['Sam', 0, 5], ['Mia', 1, 2], ['Priya', 5, 3], ['Tom', 2, 6], ['Ava', 3, 7]].map((p, i) => person(i, ...p));
const EIGHT = ['Wilhelmina W', 'Maximilian', 'Priyadarshin', 'Tom', 'Annabelle Mo', 'Christopher', 'Jo', 'Bartholomew'].map((name, i) => person(i, name, i, i));
const ids = (list) => list.map((p) => p.id);
const PUB = 'The White Swan', LONG_PUB = 'The Wandering Woolly Mam';
const luck = (seed = 7) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const room = (screen, { players = FIVE, pub = PUB, game = null, state = null, mode = null } = {}) => ({
  code: 'K7PQ', pub, hostId: 'p1', nextId: 9, played: 0, length: 'medium', screen, players, choice: game && { game, mode }, game: state && { id: game, state },
});
const play = (game, rules, mode, length = 'medium') => (change, players = FIVE, more = {}) => {
  const start = rules.createGame(ids(players), { mode, length, random: luck(), first: 0 });
  return room('game', { players, game, mode, state: { ...start, ...(typeof change === 'function' ? change(start) : change) }, ...more });
};
const scores = (...list) => Object.fromEntries(list.map((n, i) => [`p${i + 1}`, n]));
const FIVE_SCORES = scores(21, 24, 18, 17, 15), EIGHT_SCORES = scores(21, 24, 18, 17, 15, 104, 9, 0);

const pigs = play('hogwash', hog, 'classic'), bets = play('hogwash', hog, 'scratchings');
const roll = (a, b, touching) => { const s = hog.scoreRoll(a, b, touching); return { ...s, pigs: [a, b], touching, times: 1 }; };
const night = play('one-more-round', omr, 'classic'), alone = play('one-more-round', omr, 'sneak');
const cups = play('spoof', spoof, 'classic');
const bluff = play('liars-dice', liars, 'classic'), bluffLong = play('liars-dice', liars, 'classic', 'long');
/** Partway through: Ava is out, and Mia said something. */
const HANDS = { dice: { p1: [1, 5], p2: [2, 5, 5], p3: [2, 4, 6], p4: [5], p5: [] }, hand: scores(2, 3, 3, 1, 0), total: 9, round: 9 };
const doubted = (count, dice = HANDS) => (g) => liars.act({ ...g, ...dice, turn: 'p3', said: { id: 'p2', count, face: 5, late: false } }, 'p3', 'liar', g.beat);
const guess = play('higher-lower', hilo, 'classic');
/** Some tiles each, then as far as a vote, with the votes of whoever is named. */
const HELD = [['4', 'hundred'], ['3', '8', 'thousand'], ['2', 'million'], [], ['9', 'billion'], ['7'], ['5', '6'], ['1', 'thousand']];
const held = (g) => ({ ...g, tiles: Object.fromEntries(g.order.map((id, i) => [id, HELD[i]])), scores: Object.fromEntries(g.order.map((id, i) => [id, [21, 24, 18, 17, 15, 104, 9, 0][i]])) });
const votes = (step, right, more = {}) => (g) => { const v = { ...hilo.skip(hilo.skip(held(g))), step, ...more }, up = hilo.truth(v); return { ...v, votes: Object.fromEntries(g.order.slice(1).map((id) => [id, right.includes(id) ? up : 'late'])) }; };
const races = play('hot-to-trot', pigRace, 'classic');
/** A race as far as its halfway stop, its finish or an extra race, with everyone on a pig in turn. */
const raced = (steps, players = FIVE, more = {}) => (g) => {
  const random = luck(11), done = players === FIVE ? FIVE_SCORES : EIGHT_SCORES;
  let s = { ...g, race: 3, beat: 9, scores: Object.fromEntries(g.order.map((id) => [id, done[id]])), picks: Object.fromEntries(g.order.map((id, i) => [id, i % 4])), ...more };
  for (let i = 0; i < steps; i++) s = pigRace.skip(s, random);
  return s;
};
const onIce = play('pigs-on-ice', ice, 'classic');
/** Partway through: a few goes by themselves, then whatever is wanted. */
const slid = (goes, more = {}, seed = 5) => (g) => {
  const random = luck(seed);
  const fling = (s, id) => { const { x, z } = s.spots[id], a = Math.atan2(-z, -x) / (2 * Math.PI) + (random() - 0.5) * 0.12; return `fling:${Math.round(((a + 1) % 1) * ice.TURN) % ice.TURN}:${Math.round(350 + random() * 450)}`; };
  let s = { ...g, go: 11 - Math.ceil(goes) - 1, scores: Object.fromEntries(g.order.map((id, i) => [id, [21, 24, 18, 17, 15, 104, 9, 0][i]])), ...more };
  for (let i = 0; i < goes; i++) { for (const id of g.order) s = ice.act(s, id, fling(s, id), s.beat); if (i + 1 <= goes) s = ice.skip(s); }
  return s;
};
const on = { night: 3, beat: 9, scores: FIVE_SCORES, seen: ['sing', 'dog'], prizes: 2, pocket: 9, jar: 12, card: { name: 'raffle', plus: 5 } };
const picks = (...list) => Object.fromEntries(list.map((p, i) => [`p${i + 1}`, p]));
const total = (players) => (g) => ({ coins: scores(...ids(players).map((_, i) => [2, 0, 3, 1, 2, 3, 0, 1][i])), round: 3, scores: players === FIVE ? FIVE_SCORES : EIGHT_SCORES, beat: 9, opened: 5, order: g.order, line: g.order });
const count = (players, guesses, more = {}) => (g) => {
  const base = { ...g, ...total(players)(g), phase: 'guessing', target: 'p2', reads: { p1: 0 }, guesses, turn: players.length - 1, ...more };
  return spoof.skip({ ...base, line: g.order }, luck());
};

const SCREENS = {
  home: { hash: '' }, code: { hash: '', click: ['Join a pub'] }, profile: { hash: '', click: ['Open a pub'] },
  lobby: room('lobby'), 'lobby-guest': { ...room('lobby'), guest: true }, 'lobby-two': room('lobby', { players: FIVE.slice(0, 2) }), 'lobby-eight': room('lobby', { players: EIGHT, pub: LONG_PUB }),
  styles: { ...room('lobby'), click: ['Style'] }, 'browse-games': { ...room('lobby', { players: FIVE.slice(0, 1) }), click: ['Browse the games'] }, 'browse-types': { ...room('lobby', { players: FIVE.slice(0, 1) }), click: ['Browse the games', 'Look at Hogwash'] }, 'browse-rules': { ...room('lobby', { players: FIVE.slice(0, 1) }), click: ['Browse the games', 'Look at Liar’s Dice'] }, 'lobby-one': room('lobby', { players: FIVE.slice(0, 1) }), games: room('pick'), 'games-guest': { ...room('pick'), guest: true },
  'modes-hogwash': room('modes', { game: 'hogwash' }), 'modes-round': room('modes', { game: 'one-more-round' }), 'modes-spoof': room('modes', { game: 'spoof' }), 'modes-pigs': room('modes', { game: 'hot-to-trot' }),
  'rules-hogwash': room('rules', { game: 'hogwash', mode: 'scratchings' }), 'rules-round': room('rules', { game: 'one-more-round', mode: 'sneak' }), 'rules-pigs': room('rules', { game: 'hot-to-trot', mode: 'classic' }), 'rules-spoof': room('rules', { game: 'spoof', mode: 'classic' }), 'rules-dice': room('rules', { game: 'liars-dice', mode: 'classic' }), 'rules-hilo': room('rules', { game: 'higher-lower', mode: 'classic' }), 'rules-ice': room('rules', { game: 'pigs-on-ice', mode: 'classic' }), 'rules-dice-eight': room('rules', { game: 'liars-dice', mode: 'classic' }, EIGHT),

  'spoof-hide': cups({ round: 3, scores: FIVE_SCORES }), 'spoof-hidden': cups({ round: 3, scores: FIVE_SCORES, coins: scores(2, 1, null, null, 3) }),
  'spoof-guess': { ...cups((g) => ({ ...total(FIVE)(g), phase: 'guessing', line: ['p2', 'p1', 'p3', 'p4', 'p5'], turn: 1, target: 'p2', guesses: { p2: 10 } })), click: ['8'] },
  'spoof-guess-eight': { ...cups((g) => ({ ...total(EIGHT)(g), phase: 'guessing', line: ['p2', 'p3', 'p4', 'p1', 'p5', 'p6', 'p7', 'p8'], turn: 3, target: 'p2', guesses: { p2: 10, p3: 12, p4: 14 } }), EIGHT, { pub: LONG_PUB }), click: ['8'] },
  'spoof-read': cups((g) => ({ ...total(FIVE)(g), phase: 'guessing', line: ['p2', 'p3', 'p1', 'p4', 'p5'], turn: 1, target: 'p2', reads: { p1: 1 }, guesses: { p2: 10 } })),
  'spoof-read-eight': cups((g) => ({ ...total(EIGHT)(g), phase: 'guessing', line: ['p2', 'p3', 'p1', 'p4', 'p5', 'p6', 'p7', 'p8'], turn: 1, target: 'p2', guesses: { p2: 10 } }), EIGHT),
  'spoof-wait': cups((g) => ({ ...total(FIVE)(g), phase: 'guessing', line: ['p2', 'p1', 'p3', 'p4', 'p5'], turn: 2, target: null, guesses: { p2: 10, p1: 8 } })),
  'spoof-spot-on': cups(count(FIVE, { p1: 8, p2: 10, p3: 6, p4: 7 })), 'spoof-closest': cups(count(FIVE, { p1: 12, p2: 9, p3: 5, p4: 11 })), 'spoof-result-eight': cups(count(EIGHT, { p1: 13, p2: 9, p3: 11, p4: 16, p5: 14, p6: 15, p7: 17 }), EIGHT),
  'spoof-result-two': cups(count(FIVE.slice(0, 2), { p1: 2 }), FIVE.slice(0, 2)), 'spoof-over': cups({ phase: 'over', winner: 'p2', scores: scores(21, 34, 18, 17, 15) }), 'spoof-over-eight': cups({ phase: 'over', winner: 'p1', round: 6, scores: EIGHT_SCORES }, EIGHT, { pub: LONG_PUB }),
  'spoof-guide': { ...cups({ round: 3, scores: FIVE_SCORES, coins: scores(2, 1, null, null, 3) }), click: ['How scoring works'] },

  'dice-first': { ...bluff({ turn: 'p1' }), click: ['Three 5s'] }, 'dice-higher': { ...bluff({ ...HANDS, turn: 'p1', said: { id: 'p5', count: 2, face: 3, late: true } }), click: ['Three 5s'] }, 'dice-most': bluffLong({ turn: 'p1', said: { id: 'p3', count: 4, face: 2, late: false } }, FIVE.slice(0, 3)),
  'dice-wait': bluff({ ...HANDS, turn: 'p2', said: { id: 'p1', count: 3, face: 4, late: false } }), 'dice-out': bluff({ ...HANDS, dice: { ...HANDS.dice, p1: [] }, hand: scores(0, 3, 3, 1, 1), turn: 'p2' }), 'dice-seen': bluff({ ...HANDS, dice: { ...HANDS.dice, p1: [] }, hand: scores(0, 3, 3, 1, 1), back: ['p1'], turn: 'p2' }),
  'dice-back': bluff((g) => doubted(3, { ...HANDS, dice: { ...HANDS.dice, p1: [], p5: [1, 5] }, hand: scores(0, 3, 3, 1, 2) })(g)), 'dice-true': bluff((g) => liars.skip(doubted(5)(g))), 'dice-lie': bluff((g) => liars.act(doubted(6)(g), 'p5', 'pick:lie', g.beat + 1)),
  'dice-over': bluff({ phase: 'over', winner: 'p2', scores: scores(17, 17, 13, 9, 6) }), 'dice-guide': { ...bluff({ turn: 'p1' }), click: ['How scoring works'] },

  'hilo-build': guess(held), 'hilo-build-eight': guess(held, EIGHT), 'hilo-missed': guess((g) => ({ ...held(g), missed: { p1: { tile: 'thousand', n: 3 } } })), 'hilo-done': guess((g) => ({ ...held(g), done: ['p1', 'p2'] })),
  'hilo-built': guess((g) => hilo.skip(held(g))), 'hilo-built-eight': guess((g) => hilo.skip(held(g)), EIGHT), 'hilo-vote': guess(votes(1, ['p2'])), 'hilo-vote-eight': guess(votes(6, ['p2'], { round: 4 }), EIGHT),
  'hilo-seen': guess((g) => hilo.skip(votes(1, ['p2', 'p3', 'p4'])(g))), 'hilo-ended': guess((g) => hilo.skip(votes(6, ['p2'])(g))), 'hilo-ended-eight': guess((g) => hilo.skip(votes(6, ['p2'], { round: 4 })(g)), EIGHT), 'hilo-level': guess(votes(1, [], { level: ['p2', 'p3'] })),
  'hilo-over': guess({ phase: 'over', winner: 'p2', best: 7, scores: FIVE_SCORES }), 'hilo-over-eight': guess({ phase: 'over', winner: 'p6', best: 9, scores: EIGHT_SCORES }, EIGHT, { pub: LONG_PUB }), 'hilo-guide': { ...guess(held), click: ['How scoring works'] },

  'pigs-back': races({ race: 3, scores: FIVE_SCORES }), 'pigs-back-eight': races({ race: 7, scores: EIGHT_SCORES }, EIGHT), 'pigs-backed': races({ race: 3, scores: FIVE_SCORES, picks: picks(1, 2, null, null, 0) }),
  'pigs-half': races(raced(1)), 'pigs-half-eight': races(raced(1, EIGHT), EIGHT), 'pigs-half-free': races(raced(1, FIVE, { free: ['p1'] })), 'pigs-switch': { ...races(raced(1)), click: ['Switch Pay 3 New pig'] },
  'pigs-away': races(raced(1, FIVE, { picks: picks(null, 1, 2, 3, 0), missed: picks(2, 0, 0, 0, 0) })), 'pigs-finish': races(raced(2)), 'pigs-finish-eight': races(raced(2, EIGHT), EIGHT),
  'pigs-level': races((g) => ({ ...raced(2)(g), race: 7, scores: scores(40, 40, 18, 17, 15) })), 'pigs-extra': races((g) => pigRace.skip({ ...raced(2)(g), race: 7, scores: scores(40, 40, 18, 17, 15) }, luck())),
  'pigs-over': races((g) => pigRace.skip({ ...raced(2)(g), race: 7 })), 'pigs-over-eight': races((g) => pigRace.skip({ ...raced(2, EIGHT)(g), race: 7 }), EIGHT, { pub: LONG_PUB }),
  'pigs-guide': { ...races({ race: 3, scores: FIVE_SCORES }), click: ['How scoring works'] },

  'ice-start': onIce({}), 'ice-aim': onIce(slid(2)), 'ice-aim-two': onIce(slid(2), FIVE.slice(0, 2)), 'ice-aim-eight': onIce(slid(2), EIGHT), 'ice-in': onIce((g) => ['p1', 'p3'].reduce((s, id) => ice.act(s, id, 'stay', s.beat), slid(2)(g))),
  'ice-points': onIce(slid(1.5)), 'ice-points-eight': onIce(slid(1.5), EIGHT), 'ice-fell': onIce((g) => ice.skip(ice.act({ ...g, scores: FIVE_SCORES, go: 4 }, 'p1', 'fling:900:900', g.beat))), 'ice-last': onIce(slid(2, { go: 8 })),
  'ice-tie': onIce((g) => ice.skip(ice.skip({ ...g, go: 10, scores: scores(20, 20, 18, 17, 15) }))), 'ice-tie-watch': onIce((g) => ice.skip(ice.skip({ ...g, go: 10, scores: scores(12, 20, 20, 17, 15) }))),
  'ice-late': onIce(() => ice.createGame(['p2', 'p3', 'p4', 'p5'], { mode: 'classic', length: 'medium' })),
  'ice-over': onIce({ phase: 'over', winner: 'p2', scores: FIVE_SCORES }), 'ice-over-eight': onIce({ phase: 'over', winner: 'p6', tries: 1, scores: EIGHT_SCORES }, EIGHT, { pub: LONG_PUB }), 'ice-guide': { ...onIce({}), click: ['How scoring works'] },

  'round-opening': night({ phase: 'opening', beat: 2, seen: ['dog'], prizes: 0, pocket: 0, jar: 0, card: { name: 'dog', plus: null } }),
  'round-pick': night({ ...on, phase: 'picking', inn: ['p1', 'p2', 'p3', 'p5'], home: { p4: 7 }, picks: picks(null, 'in', null, null, null) }),
  'round-pick-eight': night({ ...on, scores: EIGHT_SCORES, phase: 'picking', inn: ids(EIGHT), picks: scores(null, null, null, null, null, null, null, null), cab: ['p1'] }, EIGHT),
  'round-warning': night({ ...on, phase: 'picking', seen: ['sing', 'dog', 'dart'], card: { name: 'dart', plus: null }, inn: ['p1', 'p2', 'p3'], home: { p4: 7, p5: 12 }, picks: picks('stay', null, null) }),
  'round-call': night({ ...on, phase: 'picking', inn: ['p2', 'p3', 'p5'], home: { p1: 12, p4: 7 }, callers: ['p1'], calls: { p1: 'barred' }, picks: { p2: null, p3: null, p5: null } }),
  'round-stay': night({ ...on, phase: 'reveal', inn: ids(FIVE), left: [] }),
  'round-left': night({ ...on, phase: 'reveal', inn: ['p1', 'p3', 'p5'], home: { p2: 15, p4: 15 }, left: [{ id: 'p2', pocket: 9, tips: 6 }, { id: 'p4', pocket: 9, tips: 6 }] }),
  'round-left-many': night({ ...on, scores: EIGHT_SCORES, phase: 'reveal', inn: ['p1', 'p3'], home: {}, left: ['p2', 'p4', 'p5', 'p6', 'p7', 'p8'].map((id) => ({ id, pocket: 9, tips: 2 })) }, EIGHT),
  'round-barred': night({ ...on, phase: 'barred', card: { name: 'dog', plus: null }, inn: ['p1', 'p3', 'p5'], home: { p2: 9, p4: 7 }, dropped: [{ id: 'p1', kept: 0, lost: 9 }, { id: 'p3', kept: 0, lost: 9 }, { id: 'p5', kept: 4, lost: 5 }], called: [{ id: 'p2', coins: 3 }] }),
  'round-home': night({ ...on, phase: 'home', inn: [], home: scores(12, 9, 7, 7, 12), left: [{ id: 'p1', pocket: 9, tips: 6 }, { id: 'p5', pocket: 9, tips: 6 }], called: [{ id: 'p2', coins: 6 }] }),
  'round-over': night({ phase: 'over', winner: 'p2', scores: scores(41, 87, 66, 17, 32), best: { id: 'p2', coins: 33, night: 5, alone: true } }), 'round-over-eight': night({ phase: 'over', winner: 'p6', scores: EIGHT_SCORES, best: { id: 'p1', coins: 33, night: 5 } }, EIGHT, { pub: LONG_PUB }),
  'round-guide': { ...alone({ ...on, phase: 'picking', picks: picks(null, null, null, null, null) }), click: ['How scoring works'] },

  'hog-start': pigs({ scores: scores(0, 0, 0, 0, 0) }), 'hog-half': pigs((g) => ({ scores: FIVE_SCORES, first: 'sideSpot', phase: 'half', rollId: 3, pot: 6 })),
  'hog-score': pigs({ scores: FIVE_SCORES, last: roll('nose', 'feet'), pot: 15, rollId: 3 }), 'hog-split': pigs({ scores: FIVE_SCORES, phase: 'lost', last: roll('sideSpot', 'sidePlain'), lost: 11, rollId: 3 }), 'hog-pile': pigs({ scores: FIVE_SCORES, phase: 'lost', last: roll('sideSpot', 'back', true), lost: 32, rollId: 3 }),
  'hog-other': pigs({ scores: FIVE_SCORES, turn: 1, last: roll('cheek', 'back'), pot: 20, rollId: 3 }), 'hog-other-lost': pigs({ scores: FIVE_SCORES, turn: 1, phase: 'lost', last: roll('sidePlain', 'sideSpot'), lost: 8, rollId: 3 }), 'hog-eight': pigs({ scores: EIGHT_SCORES, last: roll('sideSpot', 'cheek'), pot: 15, rollId: 3 }, EIGHT, { pub: LONG_PUB }),
  'hog-bet': bets({ scores: FIVE_SCORES, turn: 1, first: 'sideSpot', phase: 'betting', rollId: 3, bets: { p1: null, p3: null, p4: { on: 'back', stake: 2 }, p5: null } }), 'hog-betting': bets({ scores: FIVE_SCORES, first: 'back', phase: 'betting', rollId: 3, bets: { p2: null, p3: null, p4: { on: 'back', stake: 2 }, p5: null } }),
  'hog-results': bets({ scores: FIVE_SCORES, turn: 1, last: roll('sideSpot', 'back'), pot: 5, rollId: 3, results: [{ id: 'p1', on: 'back', change: 7 }, { id: 'p3', on: 'split', change: -2 }, { id: 'p4', on: 'same', change: 0 }] }),
  'hog-over': pigs({ phase: 'over', winner: 'p2', scores: scores(87, 104, 66, 41, 32) }), 'hog-over-eight': pigs({ phase: 'over', winner: 'p6', scores: EIGHT_SCORES }, EIGHT, { pub: LONG_PUB }),
  ...Object.fromEntries([['mini', ['Bonk!']], ['small', ['Back', 'Flop'], '+5'], ['good', ['Nose', 'Dive'], '+10'], ['great', ['Spot', 'on!'], '+5'], ['bad', ['Split!'], '−11'], ['awful', ['Pig Pile!'], '−32']]
    .map(([tone, lines, note = '']) => [`pop-${tone}`, { ...pigs({ scores: FIVE_SCORES, last: roll('nose', 'feet'), pot: 15, rollId: 3 }), splash: { tone, lines, note } }])),
};

// ---- the camera ----
process.env.VITE_PEER = JSON.stringify({ host: 'localhost', port: 9, path: '/', secure: false });
process.env.VITE_RELAYS = '["ws://localhost:9/mqtt"]';
// Everyone counts as here though no other phone is connected, and this phone can stand in for a guest's.
const pretend = { name: 'pretend', enforce: 'pre', transform(code, id) {
  if (id.endsWith('/src/net/host-room.js')) return code.replace('p.online = p.id === this.data.hostId', 'p.online = true');
  if (id.endsWith('/src/main.js')) {
    return code.replaceAll("isHost = app.role === 'host'", "isHost = !localStorage.getItem('guest')").replace("status: 'connecting' });\n  host.changed", "status: 'open', routes: { direct: true, relay: true } });\n  host.changed")
      .replace(/set\(\{ status: status === 'open' \? 'open' : 'offline', routes \}\)/, 'void routes');
  }
} };
const server = await createServer({ plugins: [pretend], server: { port: PORT, hmr: false }, optimizeDeps: { entries: ['index.html'] }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: styles.includes('neon') || !wanted || wanted.includes('ice') ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [] }); // Neon and 3D need graphics, drawn in software

/** What a machine can check, as a list of complaints. */
const audit = () => {
  const found = [], root = document.querySelector('dialog[open]') ?? document.getElementById('app');
  const say = (what, el) => found.push(`${what}: ${el.tagName.toLowerCase()}.${el.className?.baseVal ?? el.className} "${el.textContent.trim().slice(0, 30)}"`);
  if (document.documentElement.scrollWidth > innerWidth || root.scrollWidth > innerWidth) found.push('scrolls sideways');
  for (const el of root.querySelectorAll('*')) {
    const css = getComputedStyle(el), box = el.getBoundingClientRect();
    if (!box.width || css.visibility === 'hidden' || el.closest('svg, .splash')) continue;
    const text = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (text && parseFloat(css.fontSize) < 15 && parseFloat(css.fontSize) > 0) say(`text ${css.fontSize}`, el);
    if (text && !el.matches('.unseen') && css.overflowX === 'hidden' && el.scrollWidth > el.clientWidth + 1) say('cut', el);
    if (text && box.right > innerWidth + 1) say('off the side', el);
    if (el.tagName === 'BUTTON' && !el.closest('.links') && (box.height < 43.5 || box.width < 43.5)) say(`button ${Math.round(box.width)}x${Math.round(box.height)}`, el);
  }
  const over = (root.tagName === 'DIALOG' ? root : document.documentElement).scrollHeight - innerHeight;
  return { found, over };
};

/** One worker's phone, used for one screen after another so it doesn't load everything each time. */
async function phone() {
  const context = await browser.newContext({ deviceScaleFactor: Number(scale), reducedMotion: 'reduce', hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (e) => console.log(`${page.now}: ERROR ${e.message}`));
  await page.goto(`http://localhost:${PORT}/icon.svg`);
  return page;
}

async function shoot(page, style, size, name) {
  const { hash = 'host', click = [], guest = false, splash, ...saved } = SCREENS[name];
  const [width, height] = size.split('x').map(Number);
  page.now = `${style} ${size} ${name}`;
  await page.goto(`http://localhost:${PORT}/icon.svg`); // the game has to be closed, or it saves over this
  await page.setViewportSize({ width, height });
  await page.evaluate(({ look, scene, room: r, guest: g }) => {
    localStorage.clear();
    const put = (key, value) => localStorage.setItem(`scanjam.${key}`, JSON.stringify(value));
    put('look', look); localStorage.setItem('scanjam.scene', scene); put('profile', { name: 'Sam', colour: 0, icon: 5 }); put('pub', 'The White Swan');
    if (g) localStorage.setItem('guest', 'yes');
    if (r.players) put('host', { v: 3, at: Date.now(), room: { ...r, look } });
  }, { look: style.replace('-still', ''), scene: style === 'neon' ? 'full' : 'still', room: saved, guest });
  await page.goto(`http://localhost:${PORT}/#${hash}`);
  await page.waitForSelector('main.screen');
  for (const button of click) await page.getByRole('button', { name: button, exact: true }).click();
  await page.evaluate(() => document.fonts.ready);
  if (splash) await page.evaluate(async (s) => { (await import('/src/ui/splash.js')).splash(s); }, splash);
  await page.waitForTimeout(splash ? 60 : 80);
  const settled = async () => { if (style.startsWith('neon')) { await page.waitForTimeout(60); await page.waitForSelector('.backdrop:not([data-stale])', { state: 'attached', timeout: 60000 }); await page.waitForTimeout(60); } }; // the wall is lit just after the page changes
  if (name.startsWith('ice-') && await page.locator('main.ice').count()) { await page.waitForSelector('canvas.in3d', { state: 'attached', timeout: 30000 }).catch(() => console.log(`${page.now}: no 3D`)); await page.waitForTimeout(700); }
  await settled();
  const { found, over } = await page.evaluate(audit);
  // A tall screen is saved whole, with its first page as people see it.
  await page.screenshot({ path: `${folder}/${name}.${style}.${size}.png` });
  if (over > 60) await page.evaluate(() => { const d = document.querySelector('dialog[open]'); if (d) d.style.height = `${d.scrollHeight}px`; });
  if (over > 60) { await page.setViewportSize({ width, height: height + over }); await settled(); await page.screenshot({ path: `${folder}/${name}.${style}.${size}.whole.png` }); }
  if (found.length || over > 0) console.log(`${style} ${size} ${name}:${over > 0 ? ` ${over}px too tall` : ''}${[...new Set(found)].map((f) => `\n    ${f}`).join('')}`);
}

const names = Object.keys(SCREENS).filter((name) => !wanted || wanted.split(',').some((w) => name.startsWith(w)));
const jobs = styles.split(',').flatMap((style) => sizes.split(',').flatMap((size) => names.map((name) => [style, size, name])));
const first = await phone();
await shoot(first, ...jobs[0]).catch(() => {}); // the first page is slow while Vite warms up
await Promise.all(Array.from({ length: 5 }, async (_, i) => {
  const page = i ? await phone() : first;
  for (let job; (job = jobs.shift());) await shoot(page, ...job).catch((e) => console.log(job.join(' '), e.message.split('\n')[0]));
}));
await browser.close();
await server.close();
