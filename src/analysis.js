// Analysis board: chess.com details that need a little JS.
// - player names for the bars above/below the board (CSS draws the bars)
// - dark score boxes for engine lines where black is better
// - the score label on the eval bar
(function () {
  'use strict';
  const main = document.querySelector('main.analyse');
  if (!main) return;

  const clean = (s) => s.replace(/\s+/g, ' ').trim().slice(0, 60);

  function names() {
    for (const color of ['white', 'black']) {
      const el = document.querySelector(`.game__meta__players .player.${color}, .game__meta .player.color-icon.${color}`);
      const key = color === 'white' ? 'lccWhite' : 'lccBlack';
      if (el && el.textContent.trim()) {
        const n = clean(el.textContent);
        if (main.dataset[key] !== n) main.dataset[key] = n;
      }
    }
  }

  const evText = (t) => {
    t = t.trim();
    if (!t) return '';
    if (t[0] === '#') return 'M' + t.replace(/^#-?/, '');
    return t.replace(/^[+-]/, '');
  };

  function engine() {
    let first = null;
    for (const s of main.querySelectorAll('.pv_box .pv strong')) {
      const t = s.textContent.trim();
      if (!first) first = t;
      s.classList.toggle('lcc-neg', t.startsWith('-') || t.startsWith('#-'));
    }
    const gauge = main.querySelector('.eval-gauge');
    if (!gauge) return;
    if (!first) {
      const pearl = main.querySelector('.ceval pearl');
      first = pearl && /\d/.test(pearl.textContent) ? pearl.textContent.trim() : '';
    }
    const ev = evText(first || '');
    if (!ev) { delete gauge.dataset.lccEv; return; }
    const side = first.startsWith('-') || first.startsWith('#-') ? 'b' : 'w';
    if (gauge.dataset.lccEv !== ev) gauge.dataset.lccEv = ev;
    if (gauge.dataset.lccSide !== side) gauge.dataset.lccSide = side;
  }

  let queued = false;
  const run = () => { queued = false; names(); engine(); };
  new MutationObserver(() => {
    if (!queued) { queued = true; requestAnimationFrame(run); }
  }).observe(main, { subtree: true, childList: true, characterData: true });
  run();
})();
