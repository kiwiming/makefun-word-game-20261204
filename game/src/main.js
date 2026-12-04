// Letterfall — the game itself: state, scoring, the falling tiles, and the
// loop that ties board, input, sound and rendering together.
import { CONFIG, LETTER_VALUES } from './config.js';
import { makeBoard, spawnTile, tickBoard, clearTiles } from './board.js';
import { isWord, canSpell, tilesForWord } from './dictionary.js';
import { makeRandom } from './random.js';
import { grabElements, renderBoard, renderWord, renderHud, renderScreen } from './render.js';
import { bindInput } from './input.js';
import { applyShot } from './shots.js';
import { sounds, setMuted, isMuted } from './audio.js';

const els = grabElements();
const params = new URLSearchParams(location.search);
const rng = makeRandom(Number(params.get('seed')) || (Date.now() % 2147483647));

function createState() {
  return {
    screen: 'title', board: makeBoard(rng), word: '', selected: [],
    score: 0, level: 1, lives: CONFIG.lives, target: CONFIG.levelTarget,
    bonusLetter: CONFIG.bonusLetters[0], lastWord: '', message: '',
    wordsPlayed: 0, best: Number(localStorage.getItem('letterfall-best') || 0),
    overReason: '', spawnMs: CONFIG.spawnMs, paused: false, started: false,
  };
}

const state = createState();

// How many of a letter the board holds, minus what the word already uses.
function letterLeft(letter) {
  const onBoard = state.board.tiles.filter((t) => t.letter === letter).length;
  const used = [...state.word].filter((c) => c === letter).length;
  return onBoard - used;
}

function scoreWord(word) {
  let base = 0;
  for (const ch of word) {
    base += LETTER_VALUES[ch] * (ch === state.bonusLetter ? 2 : 1);
  }
  const chained = state.lastWord !== '' && word[0] === state.lastWord.slice(-1);
  return { points: base + (word.length - 3) * 5 + (chained ? CONFIG.chainBonus : 0), chained };
}

function loseLife(reason) {
  state.lives -= 1;
  state.message = reason;
  sounds.danger();
  if (state.lives <= 0) endGame(reason);
}

function endGame(reason) {
  state.screen = 'over';
  state.overReason = reason;
  state.best = Math.max(state.best, state.score);
  localStorage.setItem('letterfall-best', String(state.best));
  sounds.gameOver();
}

function levelUp() {
  state.level += 1;
  state.target += CONFIG.levelTarget;
  state.spawnMs = Math.max(CONFIG.spawnMsMin, CONFIG.spawnMs - CONFIG.spawnStepMs * (state.level - 1));
  state.bonusLetter = CONFIG.bonusLetters[(state.level - 1) % CONFIG.bonusLetters.length];
  state.message = `Level ${state.level}! Tiles fall faster. Bonus letter is now ${state.bonusLetter} (double points).`;
  sounds.levelUp();
}

const actions = {
  start() {
    Object.assign(state, createState(), { screen: 'playing', started: true });
    state.board = makeBoard(rng);
    draw();
  },
  showScreen(screen) {
    if (screen === 'playing' && !state.started) return;
    state.screen = screen;
    draw();
  },
  addLetter(letter) {
    if (state.screen !== 'playing' || state.word.length >= 8) return;
    if (letterLeft(letter) <= 0) { state.message = `No ${letter} tile on the board right now.`; draw(); return; }
    state.word += letter;
    sounds.pick();
    draw();
  },
  clickTile(tileId) {
    if (state.screen !== 'playing') return;
    const tile = state.board.tiles.find((t) => t.id === tileId);
    if (!tile) return;
    const at = state.selected.indexOf(tileId);
    if (at !== -1) {
      state.selected.splice(at, 1);
      state.word = state.selected.map((id) => state.board.tiles.find((t) => t.id === id).letter).join('');
    } else if (letterLeft(tile.letter) > 0 && state.word.length < 8) {
      state.selected.push(tileId);
      state.word += tile.letter;
      sounds.pick();
    }
    draw();
  },
  deleteLetter() {
    if (!state.word) return;
    state.word = state.word.slice(0, -1);
    state.selected.pop();
    draw();
  },
  clearWord() { state.word = ''; state.selected = []; draw(); },
  submitWord() {
    if (state.screen !== 'playing') return;
    const word = state.word;
    if (word.length < 3) { state.message = 'Words need at least 3 letters.'; sounds.badWord(); draw(); return; }
    if (!isWord(word)) { state.message = `${word} is not on the word list — try another ending.`; sounds.badWord(); draw(); return; }
    if (!canSpell(word, state.board.tiles)) { state.message = 'The board does not hold those letters right now.'; sounds.badWord(); draw(); return; }
    const used = tilesForWord(word, state.board.tiles);
    const { points, chained } = scoreWord(word);
    state.score += points;
    state.wordsPlayed += 1;
    state.lastWord = word;
    clearTiles(state.board, used);
    state.word = '';
    state.selected = [];
    state.message = chained
      ? `+${points} for ${word} — chain bonus! Start the next word with “${word.slice(-1)}”.`
      : `+${points} for ${word}!`;
    if (chained) sounds.chain(); else sounds.submit();
    if (state.score >= state.target) levelUp();
    draw();
  },
  toggleMute() {
    setMuted(!isMuted());
    document.getElementById('btn-mute').textContent = isMuted() ? '🔇 Sound off' : '🔊 Sound on';
  },
};

function draw() {
  renderBoard(els, state.board, new Set(state.selected));
  renderWord(els, state.word, state.board);
  renderHud(els, state);
  renderScreen(els, state.screen, state);
}

// The loop: spawn tiles on schedule, and punish a column that fills to the top.
setInterval(() => {
  if (state.screen !== 'playing' || state.paused) return;
  tickBoard(state.board, 100, state.spawnMs);
  const full = [];
  for (let c = 0; c < CONFIG.columns; c += 1) {
    if (state.board.tiles.filter((t) => t.column === c).length >= CONFIG.rows) full.push(c);
  }
  if (full.length > 0) {
    const c = full[0];
    state.board.tiles = state.board.tiles.filter((t) => t.column !== c);
    loseLife(`Column ${c + 1} filled to the top — its tiles cleared, one life lost.`);
  }
  draw();
}, 100);

// A ?shot= URL shows one fixed moment instead of playing.
const shot = params.get('shot');
if (shot) {
  applyShot(state, shot, Number(params.get('seed')) || 1);
  draw();
} else {
  bindInput(els, actions);
  // Seed the opening board so the title screen already shows falling tiles.
  for (let i = 0; i < 10; i += 1) spawnTile(state.board);
  draw();
}
