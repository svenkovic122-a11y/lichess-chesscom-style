// Runs at document_start: switch the theme on before first paint, then apply stored settings.
(function () {
  'use strict';
  const html = document.documentElement;
  // A data attribute, not a class: lichess rewrites <html class> after load (theme switching).
  html.setAttribute('data-lcc', '');
  // chess.com shows three engine lines; lichess defaults to one (only if the user never chose)
  try { if (localStorage.getItem('ceval.multipv') === null) localStorage.setItem('ceval.multipv', '3'); } catch (e) { /* storage blocked */ }

  const PIECES = ['king', 'queen', 'rook', 'bishop', 'knight', 'pawn'];
  const LETTER = { king: 'K', queen: 'Q', rook: 'R', bishop: 'B', knight: 'N', pawn: 'P' };

  function apply(s) {
    LCC.settings = s;
    html.toggleAttribute('data-lcc', !!s.enabled);
    html.dataset.lccNav = s.navCollapsed ? 'collapsed' : 'expanded';
    html.dataset.lccHints = s.moveHints;

    const b = LCC.BOARDS[s.board] || LCC.BOARDS.green;
    if (b.light) {
      html.dataset.lccBoard = s.board;
      html.style.setProperty('--lcc-board-img', LCC.boardSvg(b.light, b.dark));
      html.style.setProperty('--lcc-sq-light', b.light);
      html.style.setProperty('--lcc-sq-dark', b.dark);
    } else {
      delete html.dataset.lccBoard;
      html.style.removeProperty('--lcc-board-img');
    }

    for (const color of ['white', 'black']) {
      for (const p of PIECES) {
        const prop = `---${color}-${p}`;
        if (s.enabled && s.pieces && s.pieces !== 'lichess') {
          html.style.setProperty(prop, `url(/assets/piece/${s.pieces}/${color[0]}${LETTER[p]}.svg)`);
        } else {
          html.style.removeProperty(prop);
        }
      }
    }
    document.dispatchEvent(new CustomEvent('lcc:settings', { detail: s }));
  }

  LCC.ready = LCC.loadSettings().then((s) => { apply(s); return s; });

  try {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'sync') return;
      const s = Object.assign({}, LCC.settings || LCC.DEFAULTS);
      for (const k in changes) s[k] = changes[k].newValue;
      apply(s);
    });
  } catch (e) { /* ignore */ }
})();
