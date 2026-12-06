// Shared settings + theme tables. Loaded first by every content script and by the popup.
(function (g) {
  'use strict';

  const BOARDS = {
    green:  { name: 'Green',  light: '#ebecd0', dark: '#739552' },
    brown:  { name: 'Brown',  light: '#edd6b0', dark: '#b88762' },
    blue:   { name: 'Ocean',  light: '#eae9d2', dark: '#4b7399' },
    ice:    { name: 'Ice',    light: '#dee3e6', dark: '#8ca2ad' },
    purple: { name: 'Purple', light: '#efefef', dark: '#8877b7' },
    walnut: { name: 'Walnut', light: '#e9d5b5', dark: '#9e6d4b' },
    grey:   { name: 'Slate',  light: '#dcdcdc', dark: '#8c8c8c' },
    coral:  { name: 'Coral',  light: '#b1e4b9', dark: '#70a2a3' },
    lichess:{ name: 'Lichess setting', light: null, dark: null },
  };

  // chess.com's own piece set (the textured Neo it serves by default), loaded from its image server
  // at runtime; nothing from chess.com is bundled with the extension.
  const CHESSCOM_PIECES = 'https://assets-themes.chess.com/image/ejgfv/150/';
  const pieceUrl = (set, code) => set === 'chesscom'   // code like "wN"
    ? `${CHESSCOM_PIECES}${code.toLowerCase()}.png`
    : `https://lichess.org/assets/piece/${set}/${code}.svg`;

  // 'chesscom' first, then lichess-hosted piece sets (served from /assets/piece/<set>/<piece>.svg).
  const PIECE_SETS = [
    'chesscom', 'lichess', 'cburnett', 'staunty', 'maestro', 'fresca', 'cardinal', 'merida', 'alpha',
    'california', 'companion', 'kosal', 'tatiana', 'gioco', 'governor', 'icpieces',
    'mpchess', 'cooke', 'chessnut', 'riohacha', 'leipzig', 'reillycraig', 'celtic', 'dubrovny',
  ];

  const DEFAULTS = {
    enabled: true,
    board: 'green',
    pieces: 'chesscom',  // chess.com's own pieces
    piecesChosen: false, // true once the user picks a set in the popup
    navCollapsed: false,
    review: true,        // Game Review panel + move badges on analysed games
    boardBadges: true,   // classification icon on the board square
    moveHints: 'dots',   // dots | lichess
    playTime: '10+0',    // last chosen quick-pairing time control
  };

  const DARK_PATH = (() => {
    let d = '';
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) d += `M${x} ${y}h1v1h-1z`;
    return d;
  })();

  function boardSvg(light, dark) {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' shape-rendering='crispEdges'><rect width='8' height='8' fill='${light}'/><path fill='${dark}' d='${DARK_PATH}'/></svg>`;
    return `url("data:image/svg+xml;utf8,${svg.replace(/#/g, '%23')}")`;
  }

  function loadSettings() {
    return new Promise((resolve) => {
      try {
        chrome.storage.sync.get(DEFAULTS, (v) => {
          const s = Object.assign({}, DEFAULTS, v || {});
          if (!s.piecesChosen && s.pieces === 'lichess') s.pieces = DEFAULTS.pieces; // old default
          // v1.2: switch everyone once to chess.com's pieces (they can pick another set again in the popup)
          if (!v || !v.ccPieces) { s.pieces = 'chesscom'; s.ccPieces = true; saveSettings({ pieces: 'chesscom', ccPieces: true }); }
          resolve(s);
        });
      } catch (e) {
        resolve(Object.assign({}, DEFAULTS));
      }
    });
  }

  function saveSettings(patch) {
    try { chrome.storage.sync.set(patch); } catch (e) { /* extension reloaded */ }
  }

  g.LCC = Object.assign(g.LCC || {}, { BOARDS, PIECE_SETS, CHESSCOM_PIECES, pieceUrl, DEFAULTS, boardSvg, loadSettings, saveSettings });
})(typeof window !== 'undefined' ? window : self);
