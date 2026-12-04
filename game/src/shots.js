// Letterfall — screenshot shots: ?shot=start|play|end&seed=N puts the game
// into a fixed, readable state, so the screenshots are reproducible and
// each one shows a different moment of the game.
import { CONFIG } from './config.js';
import { makeRandom, shuffle } from './random.js';

let nextId = 9000;

// Lay letters onto the board, column by column from the bottom up.
function layTiles(state, letters, rng) {
  const order = shuffle(rng, letters.split(''));
  const stacks = new Array(CONFIG.columns).fill(0);
  state.board.tiles = order.map((letter, i) => {
    const column = i % CONFIG.columns;
    const row = CONFIG.rows - 1 - stacks[column];
    stacks[column] += 1;
    return { id: nextId, letter, column, row, fresh: false };
  });
  nextId += order.length;
}

// The tiles of `word`, lowest first — the ones the shot shows selected.
function selectWordTiles(state, word) {
  state.selectedIds = new Set();
  state.word = word;
  const taken = new Set();
  for (const ch of word) {
    const tile = state.board.tiles
      .filter((t) => t.letter === ch && !taken.has(t.id))
      .sort((a, b) => b.row - a.row)[0];
    if (tile) { taken.add(tile.id); state.selectedIds.add(tile.id); }
  }
}

export function applyShot(state, shot, seed) {
  const rng = makeRandom(seed || 1);
  state.word = '';
  state.selectedIds = new Set();
  state.message = '';
  if (shot === 'play') {
    state.screen = 'playing';
    state.score = 120;
    state.level = 2;
    state.lives = 2;
    state.target = 150;
    state.lastWord = 'RAIN';
    state.wordsPlayed = 4;
    state.bonusLetter = 'T';
    layTiles(state, 'STARMOONWINDLEAFBRD', rng);
    selectWordTiles(state, 'STAR');
    state.message = 'STAR is a word — press Enter to score it!';
  } else if (shot === 'end') {
    state.screen = 'over';
    state.score = 340;
    state.level = 3;
    state.lives = 0;
    state.target = 300;
    state.lastWord = 'MOON';
    state.wordsPlayed = 12;
    state.best = 340;
    state.bonusLetter = 'R';
    state.overReason = 'Out of lives — the tiles reached the bottom of the board.';
    layTiles(state, 'GAMEOVERPLAYAGAIN', rng);
  } else {
    // start: the title screen with the rules, an empty board behind it.
    state.screen = 'title';
    state.score = 0;
    state.level = 1;
    state.lives = CONFIG.lives;
    state.target = CONFIG.levelTarget;
    state.lastWord = '';
    state.wordsPlayed = 0;
    state.bonusLetter = 'E';
    state.board.tiles = [];
  }
}
