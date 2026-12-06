// Background worker: fetches chess.com's move-notation font for the content scripts.
// lichess.org's content security policy blocks loading fonts from chess.com directly,
// so the font comes through here (host permission) and is handed over as base64.
'use strict';

const FONT_URL = 'https://www.chess.com/bundles/web/fonts/chess-note/ChessNote-Regular.d118c6e8.woff2';

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (!msg || msg.type !== 'lcc-font') return false;
  fetch(FONT_URL, { credentials: 'omit' })
    .then((r) => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.arrayBuffer();
    })
    .then((buf) => {
      const bytes = new Uint8Array(buf);
      let bin = '';
      for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      reply({ ok: true, b64: btoa(bin), url: FONT_URL });
    })
    .catch((e) => reply({ ok: false, error: String(e) }));
  return true; // async reply
});
