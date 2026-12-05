// De-branding: neutral favicon, tab titles without "lichess.org", headings without "Lichess".
(function () {
  'use strict';
  const FAVICON = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#81b64c"/><path fill="#fff" d="M11 25h11v-2.2c0-2.6-1.4-4.6-1.4-7.6 0-2.3 1-3.8 1-5.6 0-2.4-2-4.6-5.2-4.6-1 0-1.6.4-2.2 1l-1.4-1.1-.4 2.2-3.2 4.1c-.4.6-.3 1.3.3 1.6l.9.5c.5.3 1.1.2 1.5-.2l1.9-1.8c.6.8.9 1.8.6 2.9-.6 2.4-3.8 3.9-3.8 7.9V25z"/><rect x="9" y="25" width="15" height="2.4" rx="1.2" fill="#fff"/></svg>`);

  const enabled = () => document.documentElement.hasAttribute('data-lcc');

  function favicon() {
    if (!enabled()) return;
    const links = document.querySelectorAll('link[rel~="icon"], link[rel="shortcut icon"]');
    if (!links.length) {
      const l = document.createElement('link');
      l.rel = 'icon';
      document.head.append(l);
    }
    document.querySelectorAll('link[rel~="icon"], link[rel="shortcut icon"]').forEach((l) => {
      if (l.href !== FAVICON) { l.type = 'image/svg+xml'; l.removeAttribute('sizes'); l.href = FAVICON; }
    });
  }

  const cleanTitle = (t) => t
    .replace(/\s*[•|·-]\s*lichess\.org\s*$/i, '')
    .replace(/^lichess\.org\s*[•|·-]\s*/i, '')
    .replace(/\blichess\.org\b/gi, 'Chess')
    .replace(/^Lichess\s+/i, '')
    .trim() || 'Play Chess';

  let busy = false;
  function title() {
    if (!enabled() || busy) return;
    const next = cleanTitle(document.title);
    if (next !== document.title) { busy = true; document.title = next; busy = false; }
  }

  // "Lichess Forum" → "Forum", "Lichess TV" → "TV", "Lichess tournaments" → "Tournaments"
  function headings(root) {
    if (!enabled()) return;
    (root || document).querySelectorAll('h1, h2, h3, legend, .page-menu__menu a, #lcc-fly-layer a, .forum-list .subject, .tv-channel strong').forEach((h) => {
      const walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!/\bLichess\b/.test(n.nodeValue)) continue;
        n.nodeValue = n.nodeValue
          .replace(/^(\s*)Lichess\s+(\w)/, (m, sp, c) => sp + c.toUpperCase())
          .replace(/\s+on Lichess\b/g, '')
          .replace(/\bLichess\b/g, 'Chess');
      }
    });
  }

  function run() {
    favicon();
    title();
    headings();
    const t = document.querySelector('title');
    if (t) new MutationObserver(title).observe(t, { childList: true, characterData: true, subtree: true });
    new MutationObserver(favicon).observe(document.head, { childList: true });
    let pending = false;
    new MutationObserver(() => {
      if (pending) return;
      pending = true;
      setTimeout(() => { pending = false; headings(); }, 400);
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
