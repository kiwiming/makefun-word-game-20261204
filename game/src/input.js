// Letterfall — input: keyboard typing and mouse clicks, both feeding the
// same actions. main.js passes in what each action should do.
export function bindInput(els, actions) {
  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (/^[a-zA-Z]$/.test(key)) { actions.addLetter(key.toUpperCase()); event.preventDefault(); }
    else if (key === 'Enter') { actions.submitWord(); event.preventDefault(); }
    else if (key === 'Backspace') { actions.deleteLetter(); event.preventDefault(); }
    else if (key === 'Escape') { actions.clearWord(); }
  });

  // Clicking a tile types its letter; clicking a selected tile takes it back.
  els.board.addEventListener('click', (event) => {
    const tileEl = event.target.closest('.tile');
    if (!tileEl) return;
    actions.clickTile(Number(tileEl.dataset.tileId));
  });

  const bind = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', fn);
  };
  bind('btn-start', actions.start);
  bind('btn-restart', actions.start);
  bind('btn-submit', actions.submitWord);
  bind('btn-clear', actions.clearWord);
  bind('btn-mute', actions.toggleMute);
  bind('btn-how', () => actions.showScreen('title'));
  bind('btn-back', () => actions.showScreen('playing'));
}
