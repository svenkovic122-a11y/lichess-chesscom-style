// Home page: chess.com-style "Play" panel. Drives lichess's own quick-pairing pools and
// setup buttons, so seeking, cancelling and modals are all lichess's real logic.
(function () {
  'use strict';
  const I = LCC.ICON;

  const GROUPS = [
    ['bullet', 'Bullet', I.bullet, [['1+0', '1 min'], ['2+1', '2 | 1']]],
    ['blitz', 'Blitz', I.bolt, [['3+0', '3 min'], ['3+2', '3 | 2'], ['5+0', '5 min'], ['5+3', '5 | 3']]],
    ['rapid', 'Rapid', I.rapid, [['10+0', '10 min'], ['10+5', '10 | 5'], ['15+10', '15 | 10']]],
    ['classical', 'Classical', I.classical, [['30+0', '30 min'], ['30+20', '30 | 20']]],
  ];
  const LABEL = {}, ICON_OF = {}, GROUP_OF = {};
  for (const [, name, icon, list] of GROUPS) for (const [id, l] of list) { LABEL[id] = l; ICON_OF[id] = icon; GROUP_OF[id] = name; }
  const clockOf = (id) => `${id.split('+')[0]}:00`;

  // Static start position for the chess.com-style home board (pieces come from the
  // same ---white-king … CSS vars lichess boards use, so the chosen piece set shows).
  const BACK = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
  function boardHtml() {
    let h = '';
    for (let r = 8; r >= 1; r--) {
      for (let f = 0; f < 8; f++) {
        const dark = (r + f) % 2 === 1;
        let piece = '';
        if (r === 1 || r === 8) piece = `${r === 1 ? 'white' : 'black'} ${BACK[f]}`;
        else if (r === 2 || r === 7) piece = `${r === 2 ? 'white' : 'black'} pawn`;
        h += `<i class="${dark ? 'd' : 'l'}">${piece ? `<b class="${piece}"></b>` : ''}${f === 0 ? `<em class="rk">${r}</em>` : ''}${r === 1 ? `<em class="fl">${'abcdefgh'[f]}</em>` : ''}</i>`;
      }
    }
    return h;
  }
  const avatar = '<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="4" fill="#5c5a57"/><path fill="#a9a8a6" d="M20 8a5 5 0 0 1 3.4 8.7c2.3 1.1 3.9 3.2 4.1 5.8H12.5c.2-2.6 1.8-4.7 4.1-5.8A5 5 0 0 1 20 8zm-6 16h12l1.6 6.5H12.4zM9.5 32h21v2.5h-21z"/></svg>';
  const chev = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="m6 9 6 6 6-6"/></svg>';

  function init() {
    const main = document.querySelector('main.lobby');
    if (!main || main.querySelector('.lcc-play')) return;

    let tc = (LCC.settings && LCC.settings.playTime) || localStorage.getItem('lcc-tc') || '10+0';
    if (!LABEL[tc]) tc = '10+0';
    const anon = !!document.querySelector('#top .signin');
    const me = document.querySelector('#user_tag')?.textContent.trim();

    const hb = document.createElement('section');
    hb.className = 'lcc-hb';
    hb.innerHTML = `
      <div class="lcc-hb__bar">${avatar}<span>Opponent</span><b class="lcc-hb__clock"></b></div>
      <div class="lcc-hb__board">${boardHtml()}</div>
      <div class="lcc-hb__bar">${avatar}<span>${me ? me.replace(/[&<>"]/g, '') : 'You'}</span><b class="lcc-hb__clock"></b></div>`;
    main.prepend(hb);

    const el = document.createElement('section');
    el.className = 'lcc-play';
    el.innerHTML = `
      <div class="lcc-play__tabs">
        <button type="button" class="on" data-tab="new">${I.play}<span>New Game</span></button>
        <button type="button" data-tab="lobby">${I.custom}<span>Lobby</span></button>
        <a href="/player">${I.social}<span>Players</span></a>
      </div>
      <div class="lcc-play__body">
      <button type="button" class="lcc-tc" aria-expanded="false"></button>
      <div class="lcc-tcs">
        ${GROUPS.map(([c, name, icon, list]) => `
          <div><h5 data-c="${c}">${icon}${name}</h5>
          <div class="row">${list.map(([id, l]) => `<button type="button" data-tc="${id}">${l}</button>`).join('')}</div></div>`).join('')}
      </div>
      <button type="button" class="lcc-go">Play</button>
      <div class="lcc-acts">
        <button type="button" data-act="friend">${I.friend}<span>Play a Friend<small>Invite someone with a link</small></span></button>
        <button type="button" data-act="ai">${I.robot}<span>Play Computer<small>Stockfish, levels 1–8</small></span></button>
        <button type="button" data-act="hook">${I.custom}<span>Custom Game<small>Pick time, variant and rating range</small></span></button>
        <a href="/tournament">${I.trophy}<span>Tournaments<small>Arena and Swiss events running now</small></span></a>
      </div>
      </div>
      <div class="lcc-play__foot"></div>`;
    hb.after(el);
    main.classList.add('lcc-has-play');

    const tcBtn = el.querySelector('.lcc-tc');
    const list = el.querySelector('.lcc-tcs');
    const go = el.querySelector('.lcc-go');

    const paint = () => {
      tcBtn.innerHTML = `${ICON_OF[tc]}<span>${LABEL[tc]} (${GROUP_OF[tc]})</span>${chev}`;
      hb.querySelectorAll('.lcc-hb__clock').forEach((c) => { c.textContent = clockOf(tc); });
      list.querySelectorAll('button').forEach((b) => b.classList.toggle('sel', b.dataset.tc === tc));
    };
    paint();

    tcBtn.addEventListener('click', () => {
      const on = !list.classList.contains('on');
      list.classList.toggle('on', on);
      tcBtn.setAttribute('aria-expanded', on);
    });
    list.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-tc]');
      if (!b) return;
      tc = b.dataset.tc;
      try { localStorage.setItem('lcc-tc', tc); } catch (_) { /* private mode */ }
      LCC.saveSettings({ playTime: tc });
      list.classList.remove('on');
      tcBtn.setAttribute('aria-expanded', 'false');
      paint();
    });

    // lichess pools only exist on the "Quick pairing" tab
    const ensurePools = () => new Promise((resolve) => {
      const find = () => document.querySelector(`.lpool[data-id="${tc}"]`);
      if (find()) return resolve(find());
      const tab = document.querySelector('.lobby__app .tabs-horiz > :first-child');
      if (tab) tab.click();
      let n = 0;
      const t = setInterval(() => {
        const p = find();
        if (p || ++n > 30) { clearInterval(t); resolve(p); }
      }, 100);
    });

    go.addEventListener('click', async () => {
      if (anon) { location.href = '/signup'; return; }
      const seeking = [...document.querySelectorAll('.lpool')].find((p) => p.querySelector('.spinner') || p.classList.contains('active'));
      if (seeking) { seeking.click(); setTimeout(syncSeek, 150); return; } // second click cancels, like chess.com
      const pool = await ensurePools();
      if (pool) pool.click();
      else clickStart('hook');
      setTimeout(syncSeek, 150);
    });

    const clickStart = (k) => {
      const b = document.querySelector(`.lobby__start__button--${k}`);
      if (b) b.click();
      else location.href = `/?any#${k}`;
    };
    el.querySelectorAll('.lcc-acts button').forEach((b) => b.addEventListener('click', () => clickStart(b.dataset.act)));

    // Mirror lichess's seeking state onto our big button.
    const syncSeek = () => {
      const active = [...document.querySelectorAll('.lpool')].find((p) => p.querySelector('.spinner') || p.classList.contains('active'));
      if (active) {
        go.classList.add('seeking');
        go.textContent = `Searching ${LABEL[active.dataset.id] || active.dataset.id}… (click to cancel)`;
      } else {
        go.classList.remove('seeking');
        go.textContent = anon ? 'Sign up to play' : 'Start Game';
      }
    };
    const app = document.querySelector('.lobby__app');
    if (app) new MutationObserver(syncSeek).observe(app, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    syncSeek();

    // "Lobby" tab: shows lichess's own lobby (seeks, correspondence, games in progress) under the board
    el.querySelectorAll('.lcc-play__tabs button').forEach((t) => t.addEventListener('click', () => {
      const lobby = t.dataset.tab === 'lobby' && !main.classList.contains('lcc-show-app');
      main.classList.toggle('lcc-show-app', lobby);
      el.querySelectorAll('.lcc-play__tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === (lobby ? 'lobby' : 'new')));
      if (lobby) {
        const tabs = document.querySelectorAll('.lobby__app .tabs-horiz > *');
        if (tabs[1]) tabs[1].click();
        document.querySelector('.lobby__app')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }));

    // live counters from lichess's own (hidden) counters block
    const foot = el.querySelector('.lcc-play__foot');
    const syncCounts = () => {
      const c = document.querySelectorAll('.lobby__counters a');
      if (c.length >= 2) {
        foot.innerHTML = `<a href="/player"><b>${c[0].querySelector('strong, span')?.textContent || ''}</b> PLAYING</a><a href="/games"><b>${c[1].querySelector('strong, span')?.textContent || ''}</b> GAMES IN PLAY</a>`;
      }
    };
    // lichess renders the counters after we run and rewrites them live; a cheap poll covers both
    syncCounts();
    setInterval(syncCounts, 3000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
