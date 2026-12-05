// Live game page: add chess.com's green "Game Review" button once the game is over.
(function () {
  'use strict';
  const m = location.pathname.match(/^\/([a-zA-Z0-9]{8})([a-zA-Z0-9]{4})?\/?$/);
  if (!m) return;
  const GAME = m[1];

  function sync() {
    const app = document.querySelector('main.round .round__app');
    if (!app) return;
    const over = !!app.querySelector('.rcontrols .follow-up');
    let btn = app.querySelector(':scope > .lcc-review-btn');
    if (!over) { if (btn) btn.remove(); return; }
    if (btn) return;
    const color = document.querySelector('main.round .cg-wrap.orientation-black') ? 'black' : 'white';
    btn = document.createElement('a');
    btn.className = 'lcc-review-btn';
    btn.href = `/${GAME}/${color}?lcc=review`;
    btn.innerHTML = `${LCC.ICON.star}<span>Game Review</span>`;
    btn.style.gridArea = document.querySelector('main.round .keyboard-move') ? 'expi-bot' : 'kb-move';
    app.append(btn);
  }

  let tries = 0;
  (function wait() {
    const app = document.querySelector('main.round .round__app');
    if (!app) { if (++tries < 60) setTimeout(wait, 250); return; }
    sync();
    let pending = false;
    new MutationObserver(() => {
      if (pending) return;
      pending = true;
      setTimeout(() => { pending = false; sync(); }, 300);
    }).observe(app, { childList: true, subtree: true });
  })();
})();
