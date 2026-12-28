// Plays thousands of games of Spoof to check the design's scoring and order. It has its own small copy of
// the rules, because the game isn't built. Once it is, play the real rules.js instead.
// The players are guesses at how people behave: some bluff, some read others well, all are a bit off.
// Run: node scripts/simulate-spoof.mjs <games per line>
const GAMES = Number(process.argv[2]) || 4000;
const R = Math.random;
const sum = (list) => list.reduce((a, b) => a + b, 0);
const pct = (x) => `${Math.round(100 * x)}%`;
const clamp = (x) => Math.max(0, Math.min(3, x));
const shuffle = (list) => list.map((x) => [R(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);

export const SPOT_ON = 5, CLOSEST = 2, READ = 1, LAST = 2;
export const rounds = (n, length = 'medium') => ({ short: [5, 4, 3], medium: [8, 7, 5], long: [12, 10, 8] }[length][n < 5 ? 0 : n < 7 ? 1 : 2]);

/** One round. Returns what each person scored, and what happened. */
function round(order, people, { everyone = order, reads = order.length > 2 } = {}) {
  const n = everyone.length;
  const coins = Object.fromEntries(everyone.map((id) => [id, Math.floor(R() * 4)]));
  const total = sum(Object.values(coins));
  const guesses = new Map();
  const implied = {}; // what each guess seems to say about that person's hand
  for (const id of order) {
    const me = people[id];
    const rest = (trust) => sum(everyone.filter((o) => o !== id).map((o) => 1.5 + trust * ((implied[o] ?? 1.5) - 1.5)));
    const acting = R() < me.bluff ? Math.floor(R() * 4) : coins[id];
    const aim = acting + rest(me.trust) + (R() - 0.5) * 2 * me.wobble;
    const free = Array.from({ length: 3 * n + 1 }, (_, i) => i).filter((g) => ![...guesses.values()].includes(g) && g >= coins[id] && g <= coins[id] + 3 * (n - 1));
    if (!free.length) continue;
    const guess = free.sort((a, b) => Math.abs(a - aim) - Math.abs(b - aim))[0];
    implied[id] = clamp(guess - rest(0.6));
    guesses.set(id, guess);
  }
  const off = (id) => (guesses.has(id) ? Math.abs(guesses.get(id) - total) : 99);
  const best = Math.min(...order.map(off));
  const won = order.filter((id) => off(id) === best);
  const got = Object.fromEntries(everyone.map((id) => [id, 0]));
  for (const id of won) got[id] += best === 0 ? SPOT_ON : CLOSEST;
  let read = 0;
  if (reads) for (const id of order.slice(1)) {
    const says = R() < people[id].trust ? Math.round(implied[order[0]]) : Math.floor(R() * 4);
    if (says === coins[order[0]]) { got[id] += READ; read++; }
  }
  return { got, spot: best === 0, won, read, best };
}

const person = () => ({ bluff: R() * 0.6, trust: 0.2 + R() * 0.8, wobble: 0.3 + R() * 1.2 });

/** by: 'leader' (highest score guesses first) or 'turns' (the start moves round). */
function game(n, { by = 'leader', last = LAST, length = 'medium' }, t) {
  const ids = Array.from({ length: n }, (_, i) => i);
  const people = ids.map(person);
  const scores = ids.map(() => 0);
  const count = rounds(n, length);
  let before;
  for (let r = 0; r < count; r++) {
    const final = r === count - 1;
    if (final) before = [...scores];
    const order = by === 'turns' ? ids.map((_, i) => (i + r) % n) : shuffle(ids).sort((a, b) => scores[b] - scores[a]);
    const pays = final ? last : 1;
    const out = round(order, people);
    for (const id of ids) { scores[id] += out.got[id] * pays; t.zero += !out.got[id]; }
    order.forEach((id, i) => { t.place[i] = (t.place[i] ?? 0) + out.got[id]; });
    t.rounds++; t.spot += out.spot; t.reads += out.read; t.readers += n > 2 ? n - 1 : 0;
  }
  const leaders = () => { const top = Math.max(...scores); return ids.filter((id) => scores[id] === top); };
  let level = leaders();
  t.level += level.length > 1;
  while (level.length > 1) { // everyone hides, only the leaders guess
    t.extra++;
    const { won } = round(shuffle(level), people, { everyone: ids, reads: false });
    level = level.filter((id) => won.includes(id));
  }
  const w = level[0], sorted = [...before].sort((a, b) => a - b);
  t.top += scores[w]; t.led += before[w] === sorted.at(-1); t.last += before[w] === sorted[0];
  t.bottom += before[w] <= sorted[Math.ceil(n / 2) - 1] && before[w] < sorted.at(-1);
  t.bluff += people[w].bluff > 0.3; t.trust += people[w].trust > 0.6;
}

const run = (label, n, options) => {
  const t = { place: [], ...Object.fromEntries(['zero', 'rounds', 'spot', 'reads', 'readers', 'level', 'extra', 'top', 'led', 'last', 'bottom', 'bluff', 'trust'].map((k) => [k, 0])) };
  for (let i = 0; i < GAMES; i++) game(n, options, t);
  console.log([`${label} ${n}p`.padEnd(22), `spot on ${pct(t.spot / t.rounds)}`, `score nothing ${pct(t.zero / t.rounds / n)}`, `reads right ${t.readers ? pct(t.reads / t.readers) : '-'}`,
    `top ${Math.round(t.top / GAMES)}`, `won from: lead ${pct(t.led / GAMES)}, bottom half ${pct(t.bottom / GAMES)}, last ${pct(t.last / GAMES)}`, `level ${pct(t.level / GAMES)}, extra rounds each ${(t.extra / (t.level || 1)).toFixed(1)}`,
    `bluffers ${pct(t.bluff / GAMES)}, good readers ${pct(t.trust / GAMES)}`, `points by place ${t.place.map((p) => (p / t.rounds).toFixed(1)).join(' ')}`].join(' | '));
};
console.log(`${GAMES} games each, medium length. By luck alone: bluffers 50%, good readers 50%.`);
for (const n of [2, 3, 5, 8]) run('As designed', n, {});
for (const n of [2, 3, 5, 8]) run('Taking turns to start', n, { by: 'turns' });
for (const n of [2, 3, 5, 8]) run('Last round normal', n, { last: 1 });
