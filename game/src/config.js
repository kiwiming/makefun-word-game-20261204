// Letterfall — tuning constants. One place for every number the game plays by,
// so a level or a score rule changes here and nowhere else.
export const CONFIG = {
  columns: 7,
  rows: 9,
  lives: 3,
  // A new tile drops into a random column every spawnMs; speed rises per level.
  spawnMs: 2400,
  spawnMsMin: 900,
  spawnStepMs: 180,
  // Points: a word scores the sum of its letter values times its length,
  // plus a chain bonus when it starts with the last letter of the last word.
  chainBonus: 25,
  levelTarget: 150,
  // One letter each level is the bonus letter: using it doubles its value.
  bonusLetters: ['E', 'A', 'R', 'T', 'S', 'N', 'L'],
};

// Scrabble-style letter values: rare letters pay more.
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

// How often each letter appears on a falling tile: common letters fall more.
export const LETTER_FREQUENCY =
  'EEEEEEEEAAAAAAAIIIIIIIIOOOOOOOONNNNRRRRTTTTLLLLSSSSUUUUDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';
