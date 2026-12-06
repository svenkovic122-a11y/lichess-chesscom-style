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
          html.style.setProperty(prop, `url(${LCC.pieceUrl(s.pieces, color[0] + LETTER[p])})`);
        } else {
          html.style.removeProperty(prop);
        }
      }
    }
    document.dispatchEvent(new CustomEvent('lcc:settings', { detail: s }));
  }

  // chess.com's move-notation font ("Chess Note"): fetched once by the background worker, cached,
  // then registered as "LCC Fig". data-lcc-fig switches the move lists over to it (CSS in layout.css).
  function addFont(b64) {
    try {
      const bin = atob(b64);
      const buf = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
      const face = new FontFace('LCC Fig', buf.buffer);
      return face.load().then((f) => { document.fonts.add(f); html.setAttribute('data-lcc-fig', ''); return true; }, () => false);
    } catch (e) { return Promise.resolve(false); }
  }
  try {
    chrome.storage.local.get({ lccFig: null }, (v) => {
      if (v && v.lccFig) { addFont(v.lccFig); return; }
      chrome.runtime.sendMessage({ type: 'lcc-font' }, (r) => {
        if (chrome.runtime.lastError || !r || !r.ok) return; // keep the fallback figurines
        addFont(r.b64).then((ok) => { if (ok) chrome.storage.local.set({ lccFig: r.b64 }); });
      });
    });
  } catch (e) { /* extension reloaded */ }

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
