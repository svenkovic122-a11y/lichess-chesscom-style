(async function () {
  'use strict';
  const s = await LCC.loadSettings();
  const $ = (id) => document.getElementById(id);

  // boards
  const boards = $('boards');
  for (const [key, b] of Object.entries(LCC.BOARDS)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.key = key;
    btn.innerHTML = b.light
      ? `<span class="sq" style="--l:${b.light};--d:${b.dark}">${'<i></i>'.repeat(8)}</span>${b.name}`
      : `<span class="sq li"></span>${b.name}`;
    btn.classList.toggle('sel', key === s.board);
    btn.addEventListener('click', () => {
      boards.querySelectorAll('button').forEach((x) => x.classList.toggle('sel', x === btn));
      LCC.saveSettings({ board: key });
    });
    boards.append(btn);
  }

  // pieces
  const sel = $('pieces');
  for (const p of LCC.PIECE_SETS) {
    const o = document.createElement('option');
    o.value = p;
    o.textContent = p === 'lichess' ? 'Use my lichess setting' : p === 'chesscom' ? 'Chess.com (Neo)' : p[0].toUpperCase() + p.slice(1);
    sel.append(o);
  }
  sel.value = s.pieces;
  const preview = () => {
    const p = sel.value;
    $('preview').innerHTML = p === 'lichess' ? '' :
      ['wK', 'wQ', 'wN', 'wB', 'bK', 'bQ', 'bN', 'bP'].map((x) => `<img src="${LCC.pieceUrl(p, x)}" alt="">`).join('');
  };
  sel.addEventListener('change', () => { LCC.saveSettings({ pieces: sel.value, piecesChosen: true }); preview(); });
  preview();

  // toggles
  $('enabled').checked = s.enabled;
  $('review').checked = s.review;
  $('boardBadges').checked = s.boardBadges;
  $('moveHints').checked = s.moveHints === 'dots';
  $('navCollapsed').checked = s.navCollapsed;
  $('enabled').addEventListener('change', (e) => LCC.saveSettings({ enabled: e.target.checked }));
  $('review').addEventListener('change', (e) => LCC.saveSettings({ review: e.target.checked }));
  $('boardBadges').addEventListener('change', (e) => LCC.saveSettings({ boardBadges: e.target.checked }));
  $('moveHints').addEventListener('change', (e) => LCC.saveSettings({ moveHints: e.target.checked ? 'dots' : 'lichess' }));
  $('navCollapsed').addEventListener('change', (e) => LCC.saveSettings({ navCollapsed: e.target.checked }));
})();
