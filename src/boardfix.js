// Keeps the board's click/drag hitboxes lined up with the board.
// Lichess's board (chessground) measures where the board is once and only measures again on a
// window resize or scroll. The extension's layout moves the board after that first measurement
// (the game panel recentres it, the sidebar and player bars shift it), so clicks landed on the
// wrong squares until something fired a resize (for example toggling zen mode).
// Fix: watch the main board's position on the page and fire a resize whenever it moves.
(function () {
  'use strict';
  let last = '';

  function check() {
    const c = document.querySelector('.main-board cg-container') || document.querySelector('main cg-container');
    if (!c) return;
    const r = c.getBoundingClientRect();
    if (!r.width) return;
    // page coordinates, so scrolling (which the board already handles) doesn't count as a move
    const key = `${Math.round(r.left + scrollX)},${Math.round(r.top + scrollY)},${Math.round(r.width)},${Math.round(r.height)}`;
    if (key === last) return;
    last = key;
    window.dispatchEvent(new Event('resize'));
  }

  // often while the page settles, then a cheap check twice a second
  for (const t of [0, 100, 300, 600, 1000, 2000, 3500]) setTimeout(check, t);
  setInterval(() => { if (!document.hidden) check(); }, 500);
  window.addEventListener('load', check);
  document.addEventListener('lcc:settings', () => setTimeout(check, 50));
})();
