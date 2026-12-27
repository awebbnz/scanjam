// How long a game lasts. The host picks a length in the lobby and every game gets it, along with
// the number of players. Each game decides what it means: a score to reach, a number of rounds...
export const LENGTHS = [
  { id: 'short', name: 'Swift half', note: 'Short game' },
  { id: 'medium', name: 'The usual', note: 'Medium game' },
  { id: 'long', name: 'Lock-in', note: 'Long game' },
];
export const DEFAULT_LENGTH = 'medium';
