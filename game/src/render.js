// Letterfall — everything the player sees: the board, the HUD, the word in
// progress and the screens. main.js owns the state; this file only draws it.
import { CONFIG, LETTER_VALUES } from './config.js';
import { isWord, canSpell } from './dictionary.js';

export function grabElements() {
  const $ = (id) => document.getElementById(id);
  return {
    board: $('board'), word: $('current-word'), wordHint: $('word-hint'),
    score: $('score'), level: $('level'), lives: $('lives'),
    target: $('target'), bonus: $('bonus-letter'), chain: $('chain-note'),
    message: $('message'), lastWord: $('last-word'),
    screenTitle: $('screen-title'), screenPlay: $('screen-play'), screenOver: $('screen-over'),
    finalScore: $('final-score'), finalWords: $('final-words'), bestScore: $('best-score'),
    overReason: $('over-reason'), backBtn: $('btn-back'),
  };
}

// Draw the tile grid: one div per tile, placed by its column and row.
export function renderBoard(els, board, selectedIds) {
  const keep = new Set(board.tiles.map((t) => t.id));
  for (const child of [...els.board.children]) {
    if (!keep.has(Number(child.dataset.tileId))) child.remove();
  }
  for (const tile of board.tiles) {
    let el = els.board.querySelector(`[data-tile-id="${tile.id}"]`);
    if (!el) {
      el = document.createElement('div');
      el.className = 'tile';
      el.dataset.tileId = tile.id;
      el.textContent = tile.letter;
      const value = document.createElement('span');
      value.className = 'tile-value';
      value.textContent = LETTER_VALUES[tile.letter];
      el.appendChild(value);
      els.board.appendChild(el);
    }
    el.style.setProperty('--col', tile.column);
    el.style.setProperty('--row', tile.row);
    el.classList.toggle('selected', selectedIds.has(tile.id));
    el.classList.toggle('fresh', !!tile.fresh);
  }
}

// The word being built, with a live verdict: green when it is a word the
// board can spell, grey while it is only a prefix, red when it is not.
export function renderWord(els, word, board) {
  els.word.textContent = word || '—';
  if (!word) { els.wordHint.textContent = 'Type letters or click tiles to spell a word.'; els.wordHint.className = 'hint'; return; }
  const ok = isWord(word) && canSpell(word, board.tiles);
  const prefix = board.tiles.some((t) => t.letter === word[0]);
  els.word.className = ok ? 'word good' : 'word';
  if (ok) els.wordHint.textContent = `✓ ${word.toUpperCase()} is a word — press Enter to score it!`;
  else if (word.length < 3) els.wordHint.textContent = 'Keep going — words need at least 3 letters.';
  else if (!prefix) els.wordHint.textContent = 'That letter is not on the board.';
  else els.wordHint.textContent = 'Not a word on the list — try another ending.';
  els.wordHint.className = ok ? 'hint good' : 'hint';
}

// Score, level, lives, target and the chain / bonus-letter notes.
export function renderHud(els, s) {
  els.score.textContent = s.score;
  els.level.textContent = s.level;
  els.target.textContent = s.target;
  els.lives.textContent = '♥'.repeat(s.lives) + '♡'.repeat(Math.max(0, CONFIG.lives - s.lives));
  els.bonus.textContent = s.bonusLetter;
  els.lastWord.textContent = s.lastWord ? `Last word: ${s.lastWord}` : 'No word yet — spell your first!';
  els.chain.textContent = s.lastWord
    ? `Chain bonus: start your next word with “${s.lastWord.slice(-1)}” for +${CONFIG.chainBonus}.`
    : `Chain bonus: after your first word, start the next with its last letter for +${CONFIG.chainBonus}.`;
  els.message.textContent = s.message || '';
}

// Show exactly one screen: title / playing / game over.
export function renderScreen(els, screen, s) {
  els.screenTitle.hidden = screen !== 'title';
  els.screenPlay.hidden = screen !== 'playing';
  els.screenOver.hidden = screen !== 'over';
  if (els.backBtn) els.backBtn.hidden = !s.started;
  if (screen === 'over') {
    els.finalScore.textContent = s.score;
    els.finalWords.textContent = s.wordsPlayed;
    els.bestScore.textContent = s.best;
    els.overReason.textContent = s.overReason || '';
  }
}
