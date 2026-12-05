// Sidebar navigation (chess.com layout) + player search.
(function () {
  'use strict';
  const I = LCC.ICON;

  const me = () => {
    const t = document.querySelector('#user_tag');
    return t ? t.textContent.trim() : null;
  };

  function menus() {
    const u = me();
    return [
      { k: 'play', label: 'Play', href: '/', match: /^\/($|\?|#|tournament|swiss|simul|setup|[a-zA-Z0-9]{8,12}$)/, links: [
        ['Play', '/', I.play],
        ['Play a Friend', '/?any#friend', I.friend],
        ['Play Computer', '/?any#ai', I.robot],
        ['Custom Game', '/?any#hook', I.custom],
        '-',
        ['Tournaments', '/tournament', I.trophy],
        ['Swiss Tournaments', '/swiss', I.trophy],
        ['Simuls', '/simul', I.social],
        ['Variants', '/variant', I.star],
      ]},
      { k: 'puzzles', label: 'Puzzles', href: '/training', match: /^\/(training|storm|racer|streak)/, links: [
        ['Solve Puzzles', '/training', I.puzzles],
        ['Puzzle Storm', '/storm', I.bolt],
        ['Puzzle Racer', '/racer', I.fire],
        ['Puzzle Streak', '/streak', I.target],
        '-',
        ['Puzzle Themes', '/training/themes', I.book],
        ['By Opening', '/training/openings', I.book],
        ['Puzzle Dashboard', '/training/dashboard/30', I.chart],
        ['History', '/training/history', I.analysis],
      ]},
      { k: 'learn', label: 'Learn', href: '/learn', match: /^\/(learn|practice|study|coach|opening|training\/coordinate|video|resources)/, links: [
        ['Chess Basics', '/learn', I.learn],
        ['Practice', '/practice', I.target],
        ['Coordinates', '/training/coordinate', I.custom],
        ['Studies', '/study', I.book],
        ['Openings', '/opening', I.book],
        ['Coaches', '/coach', I.social],
        ['Video Library', '/video', I.watch],
        '-',
        ['Analysis Board', '/analysis', I.analysis],
        ['Opening Explorer', '/analysis#explorer', I.search],
      ]},
      { k: 'watch', label: 'Watch', href: '/tv', match: /^\/(tv|games|broadcast|streamer)/, links: [
        ['Live TV', '/tv', I.watch],
        ['Current Games', '/games', I.play],
        ['Broadcasts', '/broadcast', I.flag],
        ['Streamers', '/streamer', I.watch],
      ]},
      { k: 'news', label: 'News', href: '/blog', match: /^\/(blog|@\/Lichess\/blog|ublog)/, links: [
        ['Official Blog', '/@/Lichess/blog', I.news],
        ['Community Blogs', '/blog/community', I.news],
        ['Site Feed', '/feed', I.news],
      ]},
      { k: 'social', label: 'Social', href: '/player', match: /^\/(player|team|forum|inbox|@\/)/, links: [
        ['Players', '/player', I.social],
        ...(u ? [['Friends', `/@/${u}/following`, I.social], ['Messages', '/inbox', I.news]] : []),
        ['Teams', '/team', I.social],
        ['Forum', '/forum', I.news],
        ['Leaderboard', '/player', I.trophy],
      ]},
      { k: 'more', label: 'More', href: '/analysis', match: /^\/(analysis|editor|paste|games\/search|insights|patron|about|features)/, links: [
        ['Analysis Board', '/analysis', I.analysis],
        ['Board Editor', '/editor', I.custom],
        ['Import Game', '/paste', I.book],
        ['Advanced Search', '/games/search', I.search],
        ...(u ? [['Insights', `/insights/${u}`, I.chart], ['My Profile', `/@/${u}`, I.social]] : []),
        '-',
        ['Preferences', '/account/preferences/display', I.settings],
        ['Donate', '/patron', I.star],
        ['About', '/about', I.help],
      ]},
    ];
  }

  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function build() {
    if (document.getElementById('lcc-nav') || !document.body) return;
    const anon = !!document.querySelector('#top .signin');
    const list = menus();
    const path = location.pathname;

    const nav = document.createElement('nav');
    nav.id = 'lcc-nav';
    nav.setAttribute('aria-label', 'Main');
    nav.innerHTML = `
      <a class="lcc-logo" href="/" title="Home">${I.logo}<span>Chess</span></a>
      <div class="lcc-items">
        ${list.map((m) => `
          <div class="lcc-item${m.match.test(path) ? ' lcc-current' : ''}" data-k="${m.k}">
            <a href="${m.href}">${I[m.k] || I.more}<span>${m.label}</span></a>
          </div>`).join('')}
      </div>
      <div class="lcc-search">${I.search}<input type="search" placeholder="Search" autocomplete="off" spellcheck="false" aria-label="Search players"></div>
      ${anon ? `<div class="lcc-auth"><a class="up" href="/signup">Sign Up</a><a class="in" href="/login?referrer=${encodeURIComponent(path)}">Log In</a></div>` : ''}
      <div class="lcc-spacer"></div>
      <div class="lcc-btm">
        <button type="button" class="lcc-collapse" title="Collapse menu">${I.collapse}<span>Collapse</span></button>
        <a href="/account/preferences/display" title="Settings">${I.settings}<span>Settings</span></a>
        <a href="/faq" title="Help">${I.help}<span>Help</span></a>
      </div>`;
    document.body.prepend(nav);

    // Flyouts live in their own fixed layer so the sidebar can't clip them.
    const layer = document.createElement('div');
    layer.id = 'lcc-fly-layer';
    document.body.append(layer);
    const flies = {};
    for (const m of list) {
      const f = document.createElement('div');
      f.className = 'lcc-fly';
      f.innerHTML = `<h4>${m.label}</h4>` + m.links.map((l) => l === '-' ? '<hr>' : `<a href="${esc(l[1])}">${l[2] || ''}<span>${esc(l[0])}</span></a>`).join('');
      layer.append(f);
      flies[m.k] = f;
    }

    let open = null, timer = 0;
    const show = (item) => {
      clearTimeout(timer);
      const k = item.dataset.k, f = flies[k];
      if (open && open !== f) hideNow();
      const r = item.getBoundingClientRect();
      f.classList.add('on');
      const h = f.offsetHeight;
      f.style.top = Math.max(4, Math.min(r.top, innerHeight - h - 8)) + 'px';
      item.classList.add('lcc-open');
      open = f;
    };
    const hideNow = () => {
      if (!open) return;
      open.classList.remove('on');
      nav.querySelectorAll('.lcc-open').forEach((e) => e.classList.remove('lcc-open'));
      open = null;
    };
    const hideSoon = () => { clearTimeout(timer); timer = setTimeout(hideNow, 160); };
    nav.querySelectorAll('.lcc-item').forEach((item) => {
      item.addEventListener('mouseenter', () => show(item));
      item.addEventListener('mouseleave', hideSoon);
      item.addEventListener('focusin', () => show(item));
    });
    layer.addEventListener('mouseenter', () => clearTimeout(timer));
    layer.addEventListener('mouseleave', hideSoon);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideNow(); });

    // collapse toggle
    const col = nav.querySelector('.lcc-collapse');
    const syncCol = () => {
      const c = document.documentElement.dataset.lccNav === 'collapsed';
      col.innerHTML = (c ? I.expand : I.collapse) + `<span>${c ? 'Expand' : 'Collapse'}</span>`;
      col.title = c ? 'Expand menu' : 'Collapse menu';
    };
    col.addEventListener('click', () => {
      const c = document.documentElement.dataset.lccNav !== 'collapsed';
      document.documentElement.dataset.lccNav = c ? 'collapsed' : 'expanded';
      LCC.saveSettings({ navCollapsed: c });
      syncCol();
      setTimeout(() => window.dispatchEvent(new Event('resize')), 50);
    });
    document.addEventListener('lcc:settings', syncCol);
    syncCol();

    // keep sidebar padding in sync with the docked lichess header height
    const top = document.getElementById('top');
    if (top && 'ResizeObserver' in window) {
      new ResizeObserver(() => {
        document.documentElement.style.setProperty('--lcc-hdr-h', (top.offsetHeight + 4) + 'px');
      }).observe(top);
    }

    initSearch(nav.querySelector('.lcc-search input'));
  }

  function initSearch(input) {
    const box = document.createElement('div');
    box.className = 'lcc-search__res';
    document.body.append(box);
    let seq = 0, sel = -1, items = [];

    const place = () => {
      const r = input.getBoundingClientRect();
      box.style.top = Math.min(r.top, innerHeight - 320) + 'px';
    };
    const render = () => {
      box.innerHTML = items.map((p, i) =>
        `<a href="/@/${encodeURIComponent(p.name)}" class="${i === sel ? 'sel' : ''}"><i class="${p.online ? 'on' : ''}"></i>${p.title ? `<b>${esc(p.title)}</b>` : ''}${esc(p.name)}</a>`).join('');
      box.classList.toggle('on', items.length > 0);
      place();
    };
    input.addEventListener('input', async () => {
      const q = input.value.trim();
      const my = ++seq;
      if (q.length < 3) { items = []; render(); return; }
      try {
        const r = await fetch(`/api/player/autocomplete?term=${encodeURIComponent(q)}&object=1&friend=1`, { headers: { Accept: 'application/json' } });
        const j = await r.json();
        if (my !== seq) return;
        items = (j.result || []).slice(0, 10);
        sel = -1;
        render();
      } catch (e) { /* offline */ }
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { sel = Math.min(items.length - 1, sel + 1); render(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { sel = Math.max(-1, sel - 1); render(); e.preventDefault(); }
      else if (e.key === 'Enter') {
        const name = sel >= 0 ? items[sel].name : input.value.trim();
        if (name) location.href = '/@/' + encodeURIComponent(name);
      } else if (e.key === 'Escape') { input.blur(); }
    });
    input.addEventListener('blur', () => setTimeout(() => box.classList.remove('on'), 150));
    input.addEventListener('focus', () => { if (items.length) render(); });
  }

  if (document.body) build();
  else document.addEventListener('DOMContentLoaded', build);
})();
