// Game Review: chess.com-style move classification on top of lichess's free server analysis.
// Data source: /game/export/<id>?evals=true (same-origin, lichess's public export endpoint).
(function () {
  'use strict';
  const I = LCC.ICON;
  const NOT_GAMES = /^(analysis|study|broadcast|training|tv|tournament|swiss|editor|paste|games|player|team|forum|inbox|learn|practice|streamer|video|blog|account|preferences|coach|opening|simul|storm|racer|streak|variant|faq|about|features|patron|insights|login|signup|logout)$/;

  // lichess serves finished games at /<id>[/<color>] and, newer, /game/<id>
  const m = location.pathname.match(/^\/(?:game\/)?([a-zA-Z0-9]{8})(?:[a-zA-Z0-9]{4})?(?:\/(white|black))?(?:\/analysis)?\/?$/);
  const TEST = window.__lccTestGame; // dev only: review a game on the plain analysis board
  if (!TEST && (!m || NOT_GAMES.test(m[1]))) return;
  const GAME = TEST || m[1];

  const CLS = {
    brilliant:  { name: 'Brilliant',  sym: '!!', color: '#26c2a3' },
    great:      { name: 'Great',      sym: '!',  color: '#749bbf' },
    best:       { name: 'Best',       sym: '★',  color: '#81b64c' },
    excellent:  { name: 'Excellent',  sym: '✓✓', color: '#96bc4b' },
    good:       { name: 'Good',       sym: '✓',  color: '#96af8b' },
    book:       { name: 'Book',       sym: '📖', color: '#a88865' },
    inaccuracy: { name: 'Inaccuracy', sym: '?!', color: '#f7c631' },
    mistake:    { name: 'Mistake',    sym: '?',  color: '#ffa459' },
    miss:       { name: 'Miss',       sym: '✕',  color: '#ff7769' },
    blunder:    { name: 'Blunder',    sym: '??', color: '#fa412d' },
  };
  const ORDER = ['brilliant', 'great', 'best', 'excellent', 'good', 'book', 'inaccuracy', 'mistake', 'miss', 'blunder'];
  LCC.REVIEW_CLS = CLS;

  // ---------- maths ----------
  const winPct = (e) => {
    if (!e) return 50;
    if (e.mate != null) return e.mate > 0 ? 100 : 0;
    const cp = Math.max(-1000, Math.min(1000, e.eval));
    return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
  };
  const fmtEval = (e) => {
    if (!e) return '';
    if (e.mate != null) return (e.mate > 0 ? '+M' : '-M') + Math.abs(e.mate);
    const v = e.eval / 100;
    return (v > 0 ? '+' : '') + v.toFixed(2);
  };

  function classify(game) {
    const sans = game.moves.trim().split(/\s+/);
    const A = game.analysis;
    const startBlack = !!(game.initialFen && game.initialFen.split(' ')[1] === 'b');
    const bookPly = game.opening && game.opening.ply ? game.opening.ply : 0;
    const out = [];
    let prev = { eval: 15 };
    for (let i = 0; i < sans.length && i < A.length; i++) {
      const cur = A[i];
      const white = startBlack ? i % 2 === 1 : i % 2 === 0;
      const wb = winPct(prev), wa = winPct(cur);
      const loss = Math.max(0, (white ? wb - wa : wa - wb) / 100); // expected points lost by the mover
      const moverAfter = (white ? wa : 100 - wa) / 100;
      const judg = cur.judgment && cur.judgment.name;
      let c;
      if (i < bookPly) c = 'book';
      else if (judg === 'Blunder') c = 'blunder';
      else if (judg === 'Mistake') c = 'mistake';
      else if (judg === 'Inaccuracy') c = 'inaccuracy';
      else if (loss <= 0.01) c = 'best';
      else if (loss <= 0.025) c = 'excellent';
      else if (loss <= 0.05) c = 'good';
      else c = 'inaccuracy';

      const prevOpp = out[i - 1];
      if ((c === 'mistake' || c === 'blunder') && prevOpp && prevOpp.loss >= 0.1 && moverAfter >= 0.3) c = 'miss';
      if (c === 'best' && prevOpp && (prevOpp.cls === 'blunder' || prevOpp.cls === 'mistake') && prevOpp.loss >= 0.15 && moverAfter >= 0.6) c = 'great';

      const best = cur.variation ? cur.variation.split(' ')[0] : null;
      out.push({ ply: i, san: sans[i], white, cls: c, loss, eval: cur, best, variation: cur.variation || null });
      prev = cur;
    }
    return out;
  }

  function accuracyFallback(moves, white) {
    const mine = moves.filter((x) => x.white === white && x.cls !== 'book');
    if (!mine.length) return null;
    const acc = mine.map((x) => Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * x.loss * 100) - 3.1669)));
    return Math.round(acc.reduce((a, b) => a + b, 0) / acc.length);
  }

  function coachText(x) {
    if (!x) return '';
    const n = CLS[x.cls].name.toLowerCase();
    const bestTxt = x.best && x.best !== x.san ? ` <b>${x.best}</b> was best.` : '';
    switch (x.cls) {
      case 'book': return `<b>${x.san}</b> is a book move.`;
      case 'best': return `<b>${x.san}</b> is the best move.`;
      case 'great': return `<b>${x.san}</b> is a great move, punishing your opponent's error.`;
      case 'brilliant': return `<b>${x.san}</b> is brilliant!`;
      case 'excellent': return `<b>${x.san}</b> is excellent.`;
      case 'good': return `<b>${x.san}</b> is a good move.`;
      case 'miss': return `<b>${x.san}</b> misses a chance to punish your opponent's mistake.${bestTxt}`;
      case 'inaccuracy': return `<b>${x.san}</b> is an inaccuracy.${bestTxt}`;
      default: return `<b>${x.san}</b> is a ${n}.${bestTxt}`;
    }
  }

  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const icon = (c, big) => `<i class="lcc-ico${big ? ' big' : ''}" data-c="${c}" title="${CLS[c].name}"></i>`;

  // ---------- state ----------
  let game = null, moves = null, mode = 'summary', panel = null, polling = 0;

  async function fetchGame() {
    const r = await fetch(`/game/export/${GAME}?evals=true&accuracy=true&clocks=false&opening=true&literate=false&pgnInJson=false`, { headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error('export ' + r.status);
    return r.json();
  }

  function tools() { return document.querySelector('main.analyse .analyse__tools'); }
  function mainlineMoves() {
    const tv = document.querySelector('main.analyse .tview2');
    // lichess pads the column view with <move class="empty"> after inline comments; skip those
    return tv ? [...tv.children].filter((e) => e.tagName === 'MOVE' && !e.classList.contains('empty')) : [];
  }

  function ensurePanel() {
    const t = tools();
    if (!t) return null;
    if (panel && panel.isConnected && panel.parentNode === t) return panel;
    if (!panel) {
      panel = document.createElement('section');
      panel.className = 'lcc-review';
      panel.addEventListener('click', onPanelClick);
    }
    t.prepend(panel);
    return panel;
  }

  function jumpTo(ply) {
    const el = mainlineMoves()[ply];
    if (!el) return;
    // lichess's move list reacts to pointerup (older builds: mousedown), so send both kinds
    const opts = { bubbles: true, cancelable: true, view: window, button: 0, isPrimary: true, pointerType: 'mouse' };
    for (const type of ['pointerdown', 'pointerup']) el.dispatchEvent(new PointerEvent(type, opts));
    if (!el.classList.contains('active')) {
      for (const type of ['mousedown', 'mouseup', 'click']) el.dispatchEvent(new MouseEvent(type, opts));
    }
  }

  function onPanelClick(e) {
    const a = e.target.closest('[data-act]');
    if (!a) return;
    const act = a.dataset.act;
    if (act === 'start') { mode = 'review'; renderPanel(); if (!document.querySelector('.tview2 move.active')) jumpTo(0); }
    else if (act === 'summary') { mode = 'summary'; renderPanel(); }
    else if (act === 'jump') jumpTo(+a.dataset.ply);
    else if (act === 'request') requestAnalysis(a);
    else if (act === 'next-mistake') {
      const cur = activeIndex();
      const nxt = moves.find((x) => x.ply > cur && ['inaccuracy', 'mistake', 'miss', 'blunder'].includes(x.cls));
      if (nxt) jumpTo(nxt.ply);
    }
  }

  function activeIndex() {
    const list = mainlineMoves();
    const act = document.querySelector('main.analyse .tview2 move.active');
    return act ? list.indexOf(act) : -1;
  }

  function renderPanel() {
    const p = ensurePanel();
    if (!p) return;
    p.dataset.mode = mode;

    if (!moves) {
      p.innerHTML = `
        <div class="lcc-review__head">${I.star}<span>Game Review</span></div>
        <div class="lcc-review__empty">
          <p>Game Review uses lichess's free computer analysis. This game hasn't been analysed yet.</p>
          <button type="button" class="lcc-review__cta" data-act="request">Request analysis</button>
          <small class="lcc-review__note"></small>
        </div>`;
      return;
    }

    const W = game.players.white, B = game.players.black;
    const name = (pl) => esc(pl.user ? pl.user.name : pl.aiLevel ? `Stockfish level ${pl.aiLevel}` : 'Anonymous');
    const accW = (W.analysis && W.analysis.accuracy != null) ? W.analysis.accuracy : accuracyFallback(moves, true);
    const accB = (B.analysis && B.analysis.accuracy != null) ? B.analysis.accuracy : accuracyFallback(moves, false);
    const count = (c, white) => moves.filter((x) => x.cls === c && x.white === white).length;

    if (mode === 'summary') {
      const keys = moves.filter((x) => ['blunder', 'miss', 'mistake'].includes(x.cls));
      p.innerHTML = `
        <div class="lcc-review__head">${I.star}<span>Game Review</span></div>
        <div class="lcc-review__players">
          <div><span class="nm">${name(W)}</span><span class="acc w">${accW != null ? accW : '–'}</span></div>
          <div class="lbl">Accuracy</div>
          <div><span class="nm">${name(B)}</span><span class="acc b">${accB != null ? accB : '–'}</span></div>
        </div>
        <table class="lcc-review__table">
          ${ORDER.filter((c) => c !== 'brilliant').map((c) => `
            <tr data-c="${c}"><td class="n">${count(c, true)}</td><td class="c">${icon(c)}<span>${CLS[c].name}</span></td><td class="n">${count(c, false)}</td></tr>`).join('')}
        </table>
        ${keys.length ? `<div class="lcc-review__keys"><h5>Key moments</h5>${keys.slice(0, 8).map((x) => `
          <button type="button" data-act="jump" data-ply="${x.ply}">${icon(x.cls)}<span>${Math.floor(x.ply / 2) + 1}${x.white ? '.' : '...'} ${esc(x.san)}</span>${x.best ? `<em>best ${esc(x.best)}</em>` : ''}</button>`).join('')}</div>` : ''}
        <button type="button" class="lcc-review__cta" data-act="start">Start Review</button>`;
    } else {
      p.innerHTML = `
        <div class="lcc-review__bar">
          <button type="button" data-act="summary" title="Back to summary">${I.collapse}<span>Summary</span></button>
          <span class="mini"><b class="w">${accW != null ? accW : '–'}</b><b class="b">${accB != null ? accB : '–'}</b></span>
          <button type="button" data-act="next-mistake" title="Next mistake">Next mistake ${I.expand}</button>
        </div>
        <div class="lcc-coach"></div>`;
      updateCoach();
    }
  }

  function updateCoach() {
    if (!panel || mode !== 'review') return;
    const box = panel.querySelector('.lcc-coach');
    if (!box) return;
    const i = activeIndex();
    if (box.dataset.ply === String(i)) return;
    box.dataset.ply = String(i);
    const x = moves && i >= 0 ? moves[i] : null;
    if (!x) {
      box.innerHTML = `<div class="lcc-coach__bubble"><p>Step through the game with the arrow keys or click a move. Each move gets a chess.com-style rating.</p></div>`;
      return;
    }
    box.innerHTML = `
      <div class="lcc-coach__bubble" data-c="${x.cls}">
        ${icon(x.cls, true)}
        <p>${coachText(x)}</p>
        <span class="ev">${fmtEval(x.eval)}</span>
      </div>`;
  }

  // ---------- move-list badges ----------
  function paintMoves() {
    if (!moves) return;
    const list = mainlineMoves();
    for (let i = 0; i < list.length; i++) {
      const x = moves[i];
      const want = x ? x.cls : null;
      if (list[i].dataset.lccCls !== (want || undefined)) {
        if (want) list[i].dataset.lccCls = want; else delete list[i].dataset.lccCls;
      }
    }
  }

  // ---------- board badge ----------
  function translateOf(el) {
    const t = el.style.transform || '';
    const mm = t.match(/translate\(\s*(-?[\d.]+)px\s*,\s*(-?[\d.]+)px/);
    return mm ? [+mm[1], +mm[2]] : null;
  }
  function paintBoard() {
    const wrap = document.querySelector('main.analyse .main-board .cg-wrap');
    if (!wrap) return;
    const container = wrap.querySelector('cg-container');
    const board = wrap.querySelector('cg-board');
    if (!container || !board) return;
    let badge = container.querySelector(':scope > .lcc-board-badge');
    const on = !LCC.settings || LCC.settings.boardBadges !== false;
    const i = activeIndex();
    const x = moves && on && i >= 0 ? moves[i] : null;
    if (!x) { if (badge) badge.remove(); return; }
    const last = [...board.querySelectorAll('square.last-move')];
    if (!last.length) { if (badge) badge.remove(); return; }
    const pieces = [...board.querySelectorAll('piece')].map(translateOf).filter(Boolean);
    let dest = last.find((sq) => { const t = translateOf(sq); return t && pieces.some((p) => Math.abs(p[0] - t[0]) < 1 && Math.abs(p[1] - t[1]) < 1); }) || last[last.length - 1];
    const t = translateOf(dest);
    if (!t) return;
    const sq = board.clientWidth / 8;
    if (!badge) {
      badge = document.createElement('div');
      badge.className = 'lcc-board-badge';
      container.append(badge);
    }
    badge.dataset.c = x.cls;
    badge.title = CLS[x.cls].name;
    badge.style.width = badge.style.height = Math.max(18, sq * 0.42) + 'px';
    badge.style.transform = `translate(${t[0] + sq - Math.max(18, sq * 0.42) * 0.72}px, ${t[1] - Math.max(18, sq * 0.42) * 0.28}px)`;
  }

  // ---------- lichess analysis request ----------
  async function requestAnalysis(btn) {
    const note = panel && panel.querySelector('.lcc-review__note');
    btn.disabled = true;
    btn.textContent = 'Requesting…';
    const native = document.querySelector('form[action$="request-analysis"] button, .future-game-analysis button, button.request-analysis');
    try {
      if (native) native.click();
      else {
        const r = await fetch(`/${GAME}/request-analysis`, { method: 'POST' });
        if (r.status === 401 || r.status === 403 || r.redirected) throw new Error('login');
      }
      btn.textContent = 'Analysing… (about 30 s)';
      startPolling();
    } catch (e) {
      btn.disabled = false;
      btn.textContent = 'Request analysis';
      if (note) note.innerHTML = 'Lichess only runs server analysis for signed-in players. <a href="/login">Log in</a> and try again.';
    }
  }

  function startPolling() {
    clearInterval(polling);
    let n = 0;
    polling = setInterval(async () => {
      if (++n > 40) return clearInterval(polling);
      try {
        const g = await fetchGame();
        if (g.analysis && g.analysis.length) { clearInterval(polling); setGame(g); }
      } catch (e) { /* keep trying */ }
    }, 6000);
  }

  function setGame(g) {
    game = g;
    moves = g.analysis && g.analysis.length ? classify(g) : null;
    document.documentElement.classList.toggle('lcc-reviewing', !!moves);
    renderPanel();
    schedule();
  }

  // ---------- wiring ----------
  let raf = 0;
  function schedule() {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      if (!document.querySelector('main.analyse')) return;
      if (!panel || !panel.isConnected) renderPanel();
      paintMoves();
      paintBoard();
      updateCoach();
    });
  }

  async function start() {
    const main = document.querySelector('main.analyse');
    if (!main) return;
    const s = await LCC.ready;
    if (!s.review || !s.enabled) return;
    try { setGame(await fetchGame()); } catch (e) { return; }
    const ours = (n) => n && n.nodeType === 1 && (n.closest('.lcc-review') || n.classList.contains('lcc-board-badge'));
    new MutationObserver((muts) => {
      if (muts.every((mu) => ours(mu.target) || [...mu.addedNodes, ...mu.removedNodes].every(ours) && mu.type === 'childList' && (mu.addedNodes.length + mu.removedNodes.length) > 0)) return;
      schedule();
    }).observe(main, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', schedule);
    if (!moves && /[?&]lcc=review/.test(location.search)) {
      const b = panel && panel.querySelector('[data-act="request"]');
      if (b) requestAnalysis(b);
    }
  }

  // the analyse app mounts after document_end; wait for it
  let tries = 0;
  (function wait() {
    if (document.querySelector('main.analyse .analyse__tools')) start();
    else if (++tries < 60) setTimeout(wait, 250);
  })();
})();
