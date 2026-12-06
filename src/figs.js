// Move-list figurines like chess.com: marks every move that starts with a piece letter
// (K Q R B N) with data-lcc-pc="w" or "b". CSS then draws that first letter in chess.com's
// notation font: solid glyph for white moves, outline glyph for black ones (dark mode).
// Only attributes are added; lichess's own text nodes are left alone.
(function () {
  'use strict';
  const PIECE = /^[KQRBN]/;
  const isIndex = (el) => el && /^\d+\.?$/.test(el.textContent.trim());

  function mark(el, side) {
    if (side) { if (el.dataset.lccPc !== side) el.dataset.lccPc = side; }
    else if (el.dataset.lccPc) delete el.dataset.lccPc;
  }

  function scan() {
    // live game / TV move list: number | white | black triples (tag names are random)
    for (const list of document.querySelectorAll('.round__app > :not(div) > :last-child:not(:first-child)')) {
      for (const el of list.children) {
        if (isIndex(el) || el.tagName === 'DIV') continue;
        mark(el, PIECE.test(el.textContent.trim()) ? (isIndex(el.previousElementSibling) ? 'w' : 'b') : null);
      }
    }
    // analysis, study and puzzle move trees: <index>1.</index><move><san>e4</san></move>
    // ("1..." before a move that opens a variation means black)
    for (const san of document.querySelectorAll('.tview2 move > san')) {
      const mv = san.parentElement;
      let side = null;
      if (PIECE.test(san.textContent)) {
        const prev = mv.previousElementSibling;
        const idx = prev && prev.tagName === 'INDEX' ? prev.textContent.trim() : '';
        side = idx && !idx.endsWith('...') ? 'w' : 'b';
      }
      mark(san, side);
    }
    // engine lines: <span>6.</span><span class="pv-san">Nf3</span><span class="pv-san">Nc6</span>
    // ("6..." before the first move when black is to play)
    for (const el of document.querySelectorAll('.pv_box .pv-san')) {
      const prev = el.previousElementSibling;
      mark(el, PIECE.test(el.textContent) ? (prev && /^\d+\.$/.test(prev.textContent.trim()) ? 'w' : 'b') : null);
    }
  }

  let queued = false;
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; scan(); });
  };

  function start() {
    const main = document.querySelector('main') || document.body;
    if (!main) return;
    new MutationObserver(queue).observe(main, { childList: true, subtree: true, characterData: true });
    scan();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
