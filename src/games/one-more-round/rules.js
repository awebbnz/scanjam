// One More Round: pocket coins card by card, and go home before the landlord bars everyone.
// Pure functions. The rules, and why the numbers are what they are: docs/games/one-more-round.md
//
// The state:
//   night, nights     which one this is, and how many there are
//   beat              goes up at every step. Actions carry it, so late or double taps do nothing
//   deck              face down, the next card last. Never leaves the host's phone
//   card              the one showing, { name, plus }. plus is null for a warning
//   pocket, jar       what each person still in is holding, and the tips
//   inn, picks        who is still in, and what they've picked: null, 'go' or 'stay'
//   home              what each person took home tonight, or was left with
//   left              who has just gone home, [{ id, pocket, tips }]
//   callers, calls    who may still call the ending, and every call so far
//   cab               who has cab fare tonight
//   contenders        in an extra night, the players who are level. Otherwise null
export const PICK_MS = 15_000;
const OPENING_MS = 2_800; // a card nobody has to decide on
const STAY_MS = 2_200; // everyone stays
const LEAVE_MS = 5_000; // someone goes home, and gets to call the ending
const END_MS = 20_000; // then the next night starts by itself

export const WARNINGS = ['sing', 'spill', 'feet', 'dog', 'dart'];
export const PRIZES = ['quiz', 'raffle', 'tenner', 'crisps', 'board'];
export const COPIES = 3; // of each card
export const HOLIDAY = 3; // the last night pays this many times over

// warnings: how many kinds are in the deck. first, step: what the first good card pays, and how much
// more each one after it does. tips(plus): what a good card worth `plus` adds to the tip jar.
// alone: the jar only pays someone who leaves by themselves.
export const MODES = {
  classic: { name: 'Classic', warnings: 5, first: 2, step: 1, tips: () => 4 },
  sneak: { name: 'Sneak Out', warnings: 5, first: 2, step: 1, tips: (plus) => plus, alone: true },
  rowdy: { name: 'Rowdy', warnings: 4, first: 4, step: 2, tips: () => 4 },
};

export const settings = (mode, length) => ({ nights: { short: 3, medium: 5, long: 7 }[length] });
export const pays = (g) => (g.night === g.nights ? HOLIDAY : 1);
/** What a right call pays. In a bigger group someone nearly always gets barred, so "home" pays more. */
export const callPays = (g, call) => (call === 'home' && g.order.length > 3 ? 6 : 3) * pays(g);

const forAll = (ids, value) => Object.fromEntries(ids.map((id) => [id, value]));
const without = (record, id) => Object.fromEntries(Object.entries(record).filter(([key]) => key !== id));
const add = (scores, id, coins) => ({ ...scores, [id]: scores[id] + coins });

function shuffle(cards, random) {
  const deck = [...cards];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

/** The bottom half, from the second night. Never anyone in the lead. */
function cabFare({ night, order, scores }) {
  if (night === 1) return [];
  const sorted = order.map((id) => scores[id]).sort((a, b) => a - b);
  const cut = sorted[Math.ceil(order.length / 2) - 1];
  return order.filter((id) => scores[id] <= cut && scores[id] < sorted.at(-1));
}

export const createGame = (ids, { mode, length, random = Math.random }) => startNight({
  mode, ...settings(mode, length), order: ids, scores: forAll(ids, 0), night: 0, beat: 0, contenders: null, best: null, winner: null,
}, random);

function startNight(g, random) {
  const kinds = [...WARNINGS.slice(0, MODES[g.mode].warnings), ...PRIZES];
  const night = g.night + 1;
  return turnOver({
    ...g, night, cab: g.contenders ? [] : cabFare({ ...g, night }), inn: g.contenders ?? g.order,
    deck: shuffle(kinds.flatMap((name) => Array(COPIES).fill(name)), random),
    card: null, seen: [], prizes: 0, pocket: 0, jar: 0, home: {}, left: [], callers: [], calls: {}, picks: {}, called: [], dropped: [], ready: [],
  });
}

function turnOver(g) {
  if (!g.inn.length) return endNight(g, 'home');
  const { first, step, tips } = MODES[g.mode];
  const deck = [...g.deck];
  let name = deck.pop();
  while (name && !g.pocket && g.seen.includes(name)) name = deck.pop(); // nothing to lose yet, so it's thrown back
  const next = { ...g, deck, beat: g.beat + 1, left: [], picks: forAll(g.inn, null) };
  if (!name) return leave(next); // out of cards: closing time, and everyone gets home
  if (PRIZES.includes(name)) {
    const plus = (first + step * g.prizes) * pays(g);
    return { ...next, phase: 'picking', card: { name, plus }, prizes: g.prizes + 1, pocket: g.pocket + plus, jar: g.jar + tips(first + step * g.prizes) * pays(g) };
  }
  const card = { name, plus: null };
  if (g.seen.includes(name)) return endNight({ ...next, card }, 'barred');
  return { ...next, card, seen: [...g.seen, name], phase: g.pocket ? 'picking' : 'opening' };
}

/** Everyone has picked, or run out of time. Whoever didn't say "stay" goes home. */
function leave(g) {
  const going = g.inn.filter((id) => g.picks[id] !== 'stay');
  const inn = g.inn.filter((id) => !going.includes(id));
  const paid = going.length && (!MODES[g.mode].alone || going.length === 1);
  const tips = paid ? Math.floor(g.jar / going.length) : 0;
  const coins = g.pocket + tips;
  const next = {
    ...g, inn, beat: g.beat + 1, phase: 'reveal', picks: {},
    jar: paid ? g.jar % going.length : g.jar,
    left: going.map((id) => ({ id, pocket: g.pocket, tips })),
    scores: going.reduce((scores, id) => add(scores, id, coins), g.scores),
    home: { ...g.home, ...forAll(going, coins) },
    callers: inn.length ? going : [], calls: { ...g.calls, ...(inn.length ? forAll(going, null) : {}) },
    best: going.length && coins > (g.best?.coins ?? 0) ? { id: going[0], coins, night: g.night, alone: going.length === 1, shared: going.length > 1 } : g.best,
  };
  return inn.length ? next : endNight(next, 'home');
}

function endNight(g, phase) {
  const next = { ...g, phase, beat: g.beat + 1, callers: [], picks: {}, ready: [] };
  if (phase === 'barred') {
    next.dropped = g.inn.map((id) => {
      const kept = g.cab.includes(id) ? Math.floor(g.pocket / 2) : 0;
      return { id, kept, lost: g.pocket - kept };
    });
    for (const { id, kept } of next.dropped) {
      next.scores = add(next.scores, id, kept);
      next.home = { ...next.home, [id]: kept };
    }
  }
  next.called = Object.entries(g.calls).filter(([, call]) => call === phase).map(([id]) => ({ id, coins: callPays(g, phase) }));
  for (const { id, coins } of next.called) next.scores = add(next.scores, id, coins);
  return next;
}

const leaders = ({ contenders, order, scores }) => {
  const ids = contenders ?? order;
  const top = Math.max(...ids.map((id) => scores[id]));
  return ids.filter((id) => scores[id] === top);
};
/** After this night: another 'night', an 'extra' one because the lead is shared, or it's 'over'. */
export const upNext = (g) => (g.night < g.nights ? 'night' : leaders(g).length > 1 ? 'extra' : 'over');

function goOn(g, random) {
  const next = upNext(g);
  if (next === 'over') return { ...g, phase: 'over', beat: g.beat + 1, winner: leaders(g)[0] };
  return startNight(next === 'extra' ? { ...g, contenders: leaders(g) } : g, random);
}

const everyonePicked = (g) => g.inn.every((id) => g.picks[id]);
const ended = (g) => g.phase === 'barred' || g.phase === 'home';

export function act(g, player, action, at, random = Math.random) {
  if (!g.order.includes(player)) return g;
  if (action === 'call:barred' || action === 'call:home') {
    // Open from when they leave until everyone has picked on the next card. Free to change until then.
    const call = action.slice(5);
    if (!g.callers.includes(player) || !(at <= g.beat && at >= g.beat - 1) || g.calls[player] === call) return g;
    return { ...g, calls: { ...g.calls, [player]: call } };
  }
  if (at !== g.beat) return g;
  if ((action === 'go' || action === 'stay') && g.phase === 'picking' && g.picks[player] === null) {
    const next = { ...g, picks: { ...g.picks, [player]: action } };
    return everyonePicked(next) ? leave(next) : next;
  }
  if (action === 'next' && ended(g) && !g.ready.includes(player)) {
    const next = { ...g, ready: [...g.ready, player] };
    return g.order.every((id) => next.ready.includes(id)) ? goOn(next, random) : next;
  }
  return g;
}

export function skip(g, random = Math.random) {
  if (g.phase === 'over') return g;
  if (ended(g)) return goOn(g, random);
  if (g.phase === 'picking') return leave(g);
  return turnOver(g);
}

export function remove(g, player, random = Math.random) {
  if (g.phase === 'over' || !g.order.includes(player)) return g;
  const not = (id) => id !== player;
  const next = {
    ...g, order: g.order.filter(not), inn: g.inn.filter(not), callers: g.callers.filter(not), cab: g.cab.filter(not), ready: g.ready.filter(not),
    contenders: g.contenders?.filter(not) ?? null, picks: without(g.picks, player), calls: without(g.calls, player),
    left: g.left.filter(({ id }) => not(id)), dropped: g.dropped.filter(({ id }) => not(id)), called: g.called.filter(({ id }) => not(id)),
    best: g.best?.id === player ? null : g.best,
  };
  const last = next.order.length === 1 ? next.order[0] : next.contenders?.length === 1 && next.contenders[0];
  if (last) return { ...next, phase: 'over', winner: last };
  if (g.phase === 'picking' && everyonePicked(next)) return leave(next);
  if (ended(g) && next.order.every((id) => next.ready.includes(id))) return goOn(next, random);
  return next;
}

export const waitingOn = () => []; // every step has a deadline

/** Hides the deck, and what anyone else has picked or called. */
export function visible(g, player) {
  const { deck, ...shown } = g;
  const hide = (record) => Object.fromEntries(Object.entries(record).map(([id, choice]) => [id, id === player || choice === null ? choice : 'in']));
  return { ...shown, picks: hide(g.picks), calls: hide(g.calls) };
}

export const deadline = (g) => (g.phase === 'over' ? null : {
  key: `${g.phase}${g.beat}`, then: skip,
  ms: { opening: OPENING_MS, picking: PICK_MS, reveal: g.left.length ? LEAVE_MS : STAY_MS }[g.phase] ?? END_MS,
});
