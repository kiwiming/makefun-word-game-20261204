// Letterfall — the board: columns of letter tiles that fall, stack, and
// clear when a word takes them. Pure model, no DOM here.
import { CONFIG, LETTER_FREQUENCY } from './config.js';
import { pickOne } from './random.js';

let nextId = 1;

export function makeBoard(rng) {
  return { tiles: [], rng, spawnTimer: 0, over: false };
}

// Drop one new tile into a random column, at the top of the stack.
export function spawnTile(board) {
  const column = Math.floor(board.rng() * CONFIG.columns);
  const stack = board.tiles.filter((t) => t.column === column);
  const row = CONFIG.rows - 1 - stack.length;
  if (row < 0) return null; // Column full: the tile has nowhere to fall.
  const tile = {
    id: nextId, letter: pickOne(board.rng, LETTER_FREQUENCY),
    column, row, fresh: true,
  };
  nextId += 1;
  board.tiles.push(tile);
  return tile;
}

// Advance the clock: spawn on schedule, let fresh tiles settle one row down.
export function tickBoard(board, dtMs, spawnMs) {
  board.spawnTimer += dtMs;
  while (board.spawnTimer >= spawnMs) {
    board.spawnTimer -= spawnMs;
    spawnTile(board);
  }
  for (const tile of board.tiles) {
    if (tile.fresh) tile.fresh = false;
  }
}

// Remove the given tiles; the tiles above each gap drop down to close it.
export function clearTiles(board, used) {
  const usedIds = new Set(used.map((t) => t.id));
  board.tiles = board.tiles.filter((t) => !usedIds.has(t.id));
  for (let c = 0; c < CONFIG.columns; c += 1) {
    const stack = board.tiles
      .filter((t) => t.column === c)
      .sort((a, b) => b.row - a.row);
    stack.forEach((t, i) => { t.row = CONFIG.rows - 1 - i; });
  }
}

// Tiles sitting on the bottom row. When the player ignores them too long
// they cost a life — the board reports them, main.js decides the price.
export function bottomTiles(board) {
  return board.tiles.filter((t) => t.row === CONFIG.rows - 1);
}

// The tile at a board position, or null. Used by mouse clicks.
export function tileAt(board, column, row) {
  return board.tiles.find((t) => t.column === column && t.row === row) || null;
}
