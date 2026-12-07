# Lichess, chess.com style

A Chrome / Brave (Manifest V3) extension that makes lichess.org look and behave like chess.com. You get lichess's free play, puzzles, lessons and analysis, in chess.com's layout. No build step and no tracking.

![Main menu / Play: lichess, chess.com, lichess with the extension](screenshots/play.png)

## Install

1. Download `lichess-chesscom-style-v1.2.2.zip` from the [latest release](https://github.com/svenkovic122-a11y/lichess-chesscom-style/releases/latest) and unzip it.

### Load it unpacked

1. Open `chrome://extensions` (or `brave://extensions`).
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and pick the unzipped folder (the one with `manifest.json`).
4. Open lichess.org. After editing files, press the reload icon on the extension card and refresh lichess.

## What it does

| Area | Changes |
|---|---|
| Whole site | chess.com dark palette, typography, 3D green and grey buttons, panels, tabs, inputs, tables, dialogs |
| Navigation | Left sidebar like chess.com (Play, Puzzles, Learn, Watch, News, Social, More) with hover flyouts, player search with autocomplete, Sign Up / Log In, collapse to icons. Lichess's own notifications, challenges and user menu stay working, docked at the bottom of the sidebar. |
| Board | chess.com green board (plus 7 other color themes), chess.com's own Neo pieces by default (any lichess set can be picked instead), coordinates in the square corners, yellow last-move highlight, grey legal-move dots and capture rings, orange arrows |
| Home / Play | chess.com Play screen: big board with Opponent / You bars and clocks, New Game / Lobby / Players tabs, a time-control picker grouped Bullet / Blitz / Rapid / Classical, one big green **Start Game** button (lichess's real quick pairing; click again to cancel), Play a Friend, Play Computer, Custom Game, Tournaments, live player and game counts |
| Live game | chess.com layout: 40px player bars with avatar, name, rating and captured pieces above and below the board, 140×40 clocks (white/dark, red when low), a full-height board, and a 500px panel like chess.com's: Play / New Game / Games / Players header, Moves / Chat / Info tabs (lichess's chat and game info move into the panel), the moves as a number / white / black table, five 48px arrow buttons, and Draw / Resign as small text buttons. A green **Game Review** button appears when the game ends. Zen mode (press `z`) is a focus layout: the board fills the window height and a slim column beside it holds only the names, two big clocks and the Draw / Resign buttons. The running clock shows chess.com's ticking clock icon. |
| Game Review | On finished, analysed games: accuracy for both players, counts of Best / Excellent / Good / Book / Inaccuracy / Mistake / Miss / Blunder / Great, key moments, a coach line per move ("Nf3 is a mistake. Nd4 was best."), badges in the move list and on the board square. Built on lichess's free server analysis. If a game isn't analysed yet, it can request the analysis (needs a lichess login). |
| Analysis | chess.com analysis layout: player bars above and below the board, a 30px eval bar on the left with the score printed on it, an "Analysis" panel with 3 engine lines and white/black score boxes, the move list in 30px rows with chess.com's piece icons, four big arrow buttons plus Explore / Practice / More |
| Puzzles | Big "Puzzles" header, the prompt as a coach speech bubble at the top, move list hidden while solving, rounded hint / solution buttons, green/red success and fail states, themed Storm / Racer / Streak |
| Studies | Same look as the analysis board, with a "Study" panel and the chapter list in its own column on wide screens |
| Learn, profiles, tournaments, TV | Re-skinned to match |

Move lists everywhere (games, analysis, studies, puzzles) use chess.com's own notation font for the piece icons: solid for white moves, outlined for black.

Settings live in the toolbar popup: on/off, board theme, piece set, review on/off, board badges, move dots, collapsed sidebar.

## Screenshots

Each image shows default lichess, chess.com for reference, and lichess with the extension side by side, with the biggest changes listed underneath. Sizes, colours and spacing were measured on chess.com and matched in CSS. The extension shots were taken at 100% browser zoom on a laptop screen. Empty margins are trimmed from the screenshots.

![Analysis board](screenshots/analysis.png)
![Games](screenshots/games.png)
![Puzzles](screenshots/puzzles.png)
![Studies](screenshots/studies.png)
![Game Review](screenshots/review.png)

From v1.0 (this page hasn't changed since):

![Lessons](screenshots/learn.png)

## How the classifications work

Lichess's export (`/game/export/<id>?evals=true`) gives an engine eval after every move. Each move's eval is converted to win probability with lichess's formula. The **expected points lost** by the player who moved decides the label:

- Book: inside the named opening
- Inaccuracy, Mistake, Blunder: lichess's own judgment
- Best: ≤ 1% lost; Excellent: ≤ 2.5%; Good: ≤ 5%
- Miss: a mistake or blunder right after the opponent's own big error
- Great: the best move right after the opponent blundered, when it leaves you clearly better

"Brilliant" (sacrifice detection) isn't implemented yet. It needs a move generator.

## Files

```
manifest.json
src/config.js    settings + board themes (shared with popup)
src/early.js     document_start: theme attribute, board colours, piece set, 3 engine lines by default
src/icons.js     original SVG icons
src/shell.js     sidebar, flyouts, search
src/play.js      home Play screen
src/round.js     Game Review button after games
src/analysis.js  analysis board: player names, eval-bar score, score-box colours
src/review.js    Game Review engine + UI
src/gamepanel.js live game panel: header, Moves / Chat / Info tabs
src/figs.js      marks moves that start with a piece (for the notation font)
src/boardfix.js  keeps piece click/drag hitboxes lined up after the layout moves the board
src/bg.js        background worker: fetches chess.com's notation font
src/brand.js     wording tweaks (sentence-case headings, menu labels)
css/*.css        theme, board, shell, pages, review, polish, layout
popup/           toolbar popup
```

Nothing from chess.com is included in this repository. The default piece images and the move-notation font are loaded from chess.com's servers while you use lichess. The font goes through the extension's background worker, because lichess blocks fonts from other sites; that is why the extension asks for access to www.chess.com. Icons are original, the other piece sets come from lichess, and board colours are plain hex values. This is an unofficial fan project, not affiliated with lichess.org or chess.com. Everything runs locally in your browser. It stores only your popup choices (Chrome sync storage) and a cached copy of the notation font (local storage).

## License

MIT
