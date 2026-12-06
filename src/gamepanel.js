// Live game page, chess.com game panel: a "Play / New Game / Games / Players" header and
// "Moves / Chat / Info" tabs on top of the right-hand panel. Lichess's chat and game info
// (normally a separate column) are moved into the panel behind the Chat and Info tabs.
(function () {
  'use strict';
  if (!/^\/(game\/)?[a-zA-Z0-9]{8}([a-zA-Z0-9]{4})?(\/(white|black))?\/?$/.test(location.pathname)) return;
  const I = LCC.ICON;
  const me = document.body.dataset.user;
  let tab = 'moves';

  function build(table) {
    const head = document.createElement('div');
    head.className = 'lcc-gp';
    head.innerHTML = `
      <nav class="lcc-gp__main">
        <a class="on" href="${location.pathname}">${I.bolt}<span>Play</span></a>
        <a href="/">${I.custom}<span>New Game</span></a>
        <a href="${me ? `/@/${me}/all` : '/games'}">${I.chart}<span>Games</span></a>
        <a href="/player">${I.social}<span>Players</span></a>
      </nav>
      <div class="lcc-gp__tabs">
        <button type="button" data-tab="moves" class="on">Moves</button>
        <button type="button" data-tab="chat">Chat</button>
        <button type="button" data-tab="info">Info</button>
      </div>
      <div class="lcc-gp__pane" data-pane="chat"></div>
      <div class="lcc-gp__pane" data-pane="info"></div>`;
    head.querySelectorAll('.lcc-gp__tabs button').forEach((b) => b.addEventListener('click', () => show(b.dataset.tab)));
    table.append(head);
    return head;
  }

  function show(t) {
    tab = t;
    const main = document.querySelector('main.round');
    if (!main) return;
    main.dataset.lccTab = t;
    main.querySelectorAll('.lcc-gp__tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === t));
  }

  // extension switched off in the popup: give lichess its chat and game info back
  function revert(main, table) {
    const head = table.querySelector(':scope > .lcc-gp');
    const side = main.querySelector('.round__side');
    if (head && side) {
      side.append(...head.querySelectorAll('[data-pane="info"] > *'));
      side.append(...head.querySelectorAll('[data-pane="chat"] > *'));
    }
    if (head) head.remove();
    main.classList.remove('lcc-gp-on');
    delete main.dataset.lccTab;
  }

  function sync() {
    const main = document.querySelector('main.round');
    const table = main && main.querySelector('.round__app__table');
    if (!table) return;
    if (!document.documentElement.hasAttribute('data-lcc')) { revert(main, table); return; }
    const head = table.querySelector(':scope > .lcc-gp') || build(table);
    main.classList.add('lcc-gp-on');
    if (!main.dataset.lccTab) show(tab);
    // move lichess's chat and game info into the panel (they keep working: only their parent changes)
    const chat = main.querySelector('.round__side .mchat, .round__underchat .mchat');
    if (chat) head.querySelector('[data-pane="chat"]').append(chat);
    // Info: game details plus anything else from the side column (tournament, team battle, ...)
    const side = main.querySelector('.round__side');
    if (side) for (const el of [...side.children]) if (!el.classList.contains('mchat')) head.querySelector('[data-pane="info"]').append(el);
    fit(main, table, head);
  }

  // Chat / Info cover exactly the move list's area (below the tabs, above the arrow buttons)
  function fit(main, table, head) {
    const T = table.getBoundingClientRect();
    const tabs = head.querySelector('.lcc-gp__tabs').getBoundingClientRect();
    const wrap = main.querySelector('.round__app > :not(div):not(.lcc-review-btn)');
    let bottom = T.bottom;
    if (wrap) {
      const W = wrap.getBoundingClientRect();
      bottom = W.bottom;
      const bar = [...wrap.children].find((c) => c.querySelector('.fbt'));
      if (bar) { const B = bar.getBoundingClientRect(); if (B.top > W.top + 20) bottom = B.top; }
    }
    const top = tabs.bottom - T.top;
    for (const p of head.querySelectorAll('.lcc-gp__pane')) {
      p.style.top = `${top}px`;
      p.style.height = `${Math.max(120, bottom - tabs.bottom)}px`;
    }
  }
  window.addEventListener('resize', () => {
    const main = document.querySelector('main.round');
    const table = main && main.querySelector('.round__app__table');
    const head = table && table.querySelector(':scope > .lcc-gp');
    if (head) fit(main, table, head);
  });

  let tries = 0;
  (function wait() {
    const app = document.querySelector('main.round .round__app__table');
    if (!app) { if (++tries < 60) setTimeout(wait, 250); return; }
    sync();
    let pending = false;
    new MutationObserver(() => {
      if (pending) return;
      pending = true;
      setTimeout(() => { pending = false; sync(); }, 200);
    }).observe(document.querySelector('main.round'), { childList: true, subtree: true });
    document.addEventListener('lcc:settings', () => setTimeout(sync, 0));
  })();
})();
