# Lichess, chess.com style

A Chrome / Brave (Manifest V3) extension that makes lichess.org look and behave like chess.com. You get lichess's free play, puzzles, lessons and analysis, in chess.com's layout. No build step and no tracking.

![Main menu / Play: lichess, chess.com, lichess with the extension](screenshots/play.png)

## Install

1. Download `lichess-chesscom-style-v1.1.0.zip` from the [latest release](https://github.com/svenkovic122-a11y/lichess-chesscom-style/releases/latest) and unzip it.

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
| Board | chess.com green board (plus 7 other color themes), chunky piece set by default (any lichess set can be picked), coordinates in the square corners, yellow last-move highlight, grey legal-move dots and capture rings, orange arrows |
| Home / Play | chess.com Play screen: big board with Opponent / You bars and clocks, New Game / Lobby / Players tabs, a time-control picker grouped Bullet / Blitz / Rapid / Classical, one big green **Start Game** button (lichess's real quick pairing; click again to cancel), Play a Friend, Play Computer, Custom Game, Tournaments, live player and game counts |
| Live game | chess.com layout: 40px player bars with avatar, name, rating and captured pieces above and below the board, 140×40 clocks (white/dark, red when low), a full-height board, and a right-hand panel with the moves as a number / white / black table, nav buttons and draw/resign controls. A green **Game Review** button appears when the game ends. |
| Game Review | On finished, analysed games: accuracy for both players, counts of Best / Excellent / Good / Book / Inaccuracy / Mistake / Miss / Blunder / Great, key moments, a coach line per move ("Nf3 is a mistake. Nd4 was best."), badges in the move list and on the board square. Built on lichess's free server analysis. If a game isn't analysed yet, it can request the analysis (needs a lichess login). |
| Analysis | chess.com analysis layout: player bars above and below the board, a 30px eval bar on the left with the score printed on it, an "Analysis" panel with 3 engine lines and white/black score boxes, the move list in 30px rows with piece icons, four big arrow buttons plus Explore / Practice / More |
| Puzzles | Big "Puzzles" header, the prompt as a coach speech bubble at the top, move list hidden while solving, rounded hint / solution buttons, green/red success and fail states, themed Storm / Racer / Streak |
| Studies | Same look as the analysis board, with a "Study" panel and the chapter list in its own column on wide screens |
| Learn, profiles, tournaments, TV | Re-skinned to match |

Settings live in the toolbar popup: on/off, board theme, piece set, review on/off, board badges, move dots, collapsed sidebar.

## Screenshots

Each image shows default lichess, chess.com for reference, and lichess with the extension side by side, with the biggest changes listed underneath. Sizes, colours and spacing were measured on chess.com and matched in CSS. Empty margins are trimmed from the screenshots.

![Analysis board](screenshots/analysis.png)
![Games](screenshots/games.png)
![Puzzles](screenshots/puzzles.png)
![Studies](screenshots/studies.png)

From v1.0 (these pages haven't changed since):

![Lessons](screenshots/learn.png)
![Game Review](screenshots/review.png)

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
src/brand.js     wording tweaks (sentence-case headings, menu labels)
css/*.css        theme, board, shell, pages, review, polish, layout
popup/           toolbar popup
```

No chess.com assets are used: icons are original, pieces come from lichess's own sets, and board colours are plain hex values. This is an unofficial fan project, not affiliated with lichess.org or chess.com. Everything runs locally in your browser. The only setting it stores is your popup choices (in Chrome sync storage).

## License

MIT
