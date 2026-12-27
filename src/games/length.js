// How long a game lasts. The host picks a length in the lobby; the score to reach also depends on
// how many are playing, because more players means a longer wait between turns.
export const LENGTHS = [
  { id: 'short', name: 'Swift half', note: 'Short game' },
  { id: 'medium', name: 'The usual', note: 'Medium game' },
  { id: 'long', name: 'Lock-in', note: 'Long game' },
];
export const DEFAULT_LENGTH = 'medium';

const TARGETS = [
  { upTo: 4, short: 50, medium: 100, long: 150 },
  { upTo: 6, short: 30, medium: 60, long: 90 },
  { upTo: 8, short: 20, medium: 40, long: 60 },
];
export const targetFor = (length, players) => (TARGETS.find((row) => players <= row.upTo) ?? TARGETS.at(-1))[length];
