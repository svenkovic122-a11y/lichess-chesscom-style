# Lichess, chess.com style

A Chrome / Brave (Manifest V3) extension that makes lichess.org look and behave like chess.com. You get lichess's free play, puzzles, lessons and analysis, in chess.com's layout. No build step and no tracking.

![Home becomes the Play screen](screenshots/play.png)

## Install

1. Download `lichess-chesscom-style-v1.0.0.zip` from the [latest release](https://github.com/svenkovic122-a11y/lichess-chesscom-style/releases/latest) and unzip it.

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
| Live game | chess.com layout: player bars with avatar, name, rating and captured pieces above and below the board, clocks inside the bars (white/dark, red when low), right-hand panel with moves, nav buttons, draw/resign controls. A green **Game Review** button appears when the game ends. |
| Game Review | On finished, analysed games: accuracy for both players, counts of Best / Excellent / Good / Book / Inaccuracy / Mistake / Miss / Blunder / Great, key moments, a coach line per move ("Nf3 is a mistake. Nd4 was best."), badges in the move list and on the board square. Built on lichess's free server analysis. If a game isn't analysed yet, it can request the analysis (needs a lichess login). |
| Analysis and puzzles | Full-height board with one wide panel on the right ("Analysis" / "Puzzles" header, controls at the bottom), white/black eval bar, puzzle prompt as a coach speech bubble, green/red success and fail states, themed Storm / Racer / Streak |
| Learn, study, profiles, tournaments, TV | Re-skinned to match |

Settings live in the toolbar popup: on/off, board theme, piece set, review on/off, board badges, move dots, collapsed sidebar.

## Screenshots

Each slide shows default lichess, chess.com for reference, and lichess with the extension.

![Analysis board](screenshots/analysis.png)
![Puzzles](screenshots/puzzles.png)
![Lessons](screenshots/learn.png)
![Live games and TV](screenshots/tv.png)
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
src/early.js     document_start: theme class, board colours, piece set
src/icons.js     original SVG icons
src/shell.js     sidebar, flyouts, search
src/play.js      home Play screen
src/round.js     Game Review button after games
src/review.js    Game Review engine + UI
src/brand.js     wording tweaks (sentence-case headings, menu labels)
css/*.css        theme, board, shell, pages, review, polish, layout
popup/           toolbar popup
```

No chess.com assets are used: icons are original, pieces come from lichess's own sets, and board colours are plain hex values. This is an unofficial fan project, not affiliated with lichess.org or chess.com. Everything runs locally in your browser. The only setting it stores is your popup choices (in Chrome sync storage).

## License

MIT
