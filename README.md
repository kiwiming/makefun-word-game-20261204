# Letterfall — a falling-tiles word game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kiwiming/makefun-word-game-20261204/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kiwiming/makefun-word-game-20261204/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Letter tiles rain from the sky into 7 columns. Type letters on your keyboard
or click tiles to spell a word, press Enter to score it, and clear the tiles
before a column fills to the top.

## The twist

- **Chain bonus:** start your next word with the last letter of the word you
  just scored and earn +25.
- **Bonus letter:** each level names one letter worth double points.
- **Falling tiles:** scored tiles vanish and the stack above drops down; a
  column that fills to the top is cleared and costs a life. Three lives.

## How to play

Serve `game/` with any static server and open `index.html` — no install,
no network. Keyboard: letters to spell, Enter to score, Backspace to undo,
Esc to clear. Mouse: click tiles to pick their letters, click buttons to
score, clear, mute, or re-read the rules. `?shot=start|play|end&seed=N`
opens a fixed moment of the game for screenshots.

## Files

- `game/index.html` + `game/styles.css` — the page
- `game/src/` — one job per file: `config` (tuning), `random` (seeded RNG),
  `words` (word list), `dictionary` (word checks), `board` (tile model),
  `render` (DOM), `input` (keyboard + mouse), `audio` (WebAudio bleeps),
  `shots` (deterministic screenshot states), `main` (game loop)
- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library
- `screenshots/` — 3 renders of the game (title, mid-game, game over)
- `shots.json` — the `?shot=` states behind the screenshots

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
