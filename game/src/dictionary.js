// Letterfall — the dictionary: is a word on the list, and can the board's
// tiles spell it? Both must hold before a submitted word scores.
import { WORDS } from './words.js';

const WORD_SET = new Set(WORDS.map((w) => w.toUpperCase()));

// True when the word is in the list (3 letters or more).
export function isWord(word) {
  const w = word.toUpperCase();
  return w.length >= 3 && WORD_SET.has(w);
}

// True when the board holds enough tiles of each letter to spell the word.
// tiles is an array of { letter } objects currently on the board.
export function canSpell(word, tiles) {
  const need = {};
  for (const ch of word.toUpperCase()) need[ch] = (need[ch] || 0) + 1;
  const have = {};
  for (const t of tiles) have[t.letter] = (have[t.letter] || 0) + 1;
  return Object.keys(need).every((ch) => (have[ch] || 0) >= need[ch]);
}

// The tiles a word would use, in board order: the lowest tile of each
// letter first, so used tiles clear from the bottom up.
export function tilesForWord(word, tiles) {
  const used = [];
  const taken = new Set();
  for (const ch of word.toUpperCase()) {
    let best = -1;
    for (let i = 0; i < tiles.length; i += 1) {
      if (taken.has(i) || tiles[i].letter !== ch) continue;
      if (best === -1 || tiles[i].row > tiles[best].row) best = i;
    }
    if (best === -1) return null;
    taken.add(best);
    used.push(tiles[best]);
  }
  return used;
}
