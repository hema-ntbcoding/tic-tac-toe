# Tic Tac Toe

A modern, fully responsive Tic Tac Toe game built with vanilla **HTML, CSS and JavaScript** — no frameworks, no dependencies, no build step.

## Features

- **Two game modes** — local 2-player and vs Computer
- **Three AI difficulty levels** — Easy (random), Medium (win/block heuristic) and Hard (unbeatable minimax with alpha-beta pruning)
- **Persistent scoreboard** — X, O and draw counters saved in `localStorage`
- **Match history** — the last 20 finished rounds with result, mode, difficulty, move count and relative time
- **Light / dark theme** — follows the system preference by default, one click to override
- **Sound effects** — synthesised with the Web Audio API (no audio files)
- **Fully responsive** — fluid layout from 320px phones to wide desktops, with touch-friendly targets
- **Accessible** — semantic landmarks, live status region, descriptive `aria-label`s, full keyboard support and reduced-motion support

## Tech Stack

| Layer | Choice |
| --- | --- |
| Markup | HTML5 |
| Styling | CSS3 — custom properties, Grid, Flexbox, animations |
| Logic | JavaScript ES Modules (vanilla) |
| Persistence | `localStorage` with validation and an in-memory fallback |
| Audio | Web Audio API (synthesised tones) |
| Confetti | Canvas 2D |

## Getting Started

The game uses native ES modules, so it must be served over HTTP — opening `index.html` directly through `file://` will not work.

```bash
# Option 1 — any static file server
npx serve .

# Option 2 — VS Code "Live Server" extension
# Option 3 — Laragon / XAMPP (keep the project inside the web root)
```

Then open the URL printed by your server.

## How to Play

- **2 Players** — players take turns on the same device; **X** always starts a round.
- **vs Computer** — you play as **X** and always move first; the computer plays as **O**.
- Get three marks in a row (horizontal, vertical or diagonal) to win. A full board without a winner is a draw.
- **New Round / Play Again** resets the board (scores and history are kept).
- **Reset** wipes the scoreboard; **Clear** wipes the match history.

### AI difficulty levels

| Level | Behaviour |
| --- | --- |
| Easy | Picks a random empty cell |
| Medium | Takes an immediate win, otherwise blocks your immediate win, otherwise random |
| Hard | Minimax with alpha-beta pruning — evaluates every move optimally, so it can never lose |

## Project Structure

```text
tic-tac-toe/
├── index.html                  # semantic shell: header, game panel, sidebar, overlays
├── css/
│   ├── base.css                # design tokens (dark + light themes), reset, typography
│   ├── layout.css              # app shell, responsive grid, sidebar breakpoints
│   └── components.css          # board, controls, scoreboard, history, toast, animations
└── js/
    ├── main.js                 # app controller: state, events, rendering orchestration
    ├── config.js               # constants: players, win lines, defaults, limits
    ├── core/
    │   ├── game.js             # pure, side-effect-free game rules (immutable state)
    │   └── ai.js               # computer opponent: random / heuristic / minimax
    ├── services/
    │   ├── storage.js          # localStorage persistence layer with validation
    │   └── sound.js            # Web Audio API sound effects
    ├── ui/
    │   ├── board.js            # board rendering, marks, keyboard navigation
    │   ├── scoreboard.js       # score cards with bump animation
    │   ├── history.js          # recent matches list
    │   ├── theme.js            # theme resolution & application
    │   ├── confetti.js         # canvas confetti burst
    │   └── toast.js            # transient notification pill
    └── utils/
        └── format.js           # shared formatting helpers
```

### Architecture notes

- **`core/` is DOM-free.** `game.js` and `ai.js` are pure functions over plain objects and arrays, so the rules and AI can be reasoned about (and tested) without a browser. `applyMove` never mutates its input — it returns a new round state.
- **`services/` own browser side effects.** Storage and sound are the only places that touch browser APIs outside the DOM.
- **`ui/` modules are small and single-purpose.** Each receives DOM references and exposes a `render()`-style API; none of them hold game rules.
- **`main.js` is the composition root.** It owns application state, wires events, calls the core, persists changes and asks the UI modules to render.

## localStorage Schema

All keys are namespaced under `ttt.v1.`. Every value is validated and normalised on load, so corrupted or hand-edited data can never break the UI. If `localStorage` is unavailable (for example blocked by privacy settings), the app transparently falls back to an in-memory store.

| Key | Shape |
| --- | --- |
| `ttt.v1.scores` | `{ "X": number, "O": number, "draws": number }` |
| `ttt.v1.history` | array of `{ id, winner: "X" \| "O" \| "draw", mode: "pvp" \| "pvc", difficulty: "easy" \| "medium" \| "hard" \| null, moves: number, playedAt: ISO string }` — max 20, newest first |
| `ttt.v1.settings` | `{ theme: "dark" \| "light" \| null, sound: boolean, mode: "pvp" \| "pvc", difficulty: "easy" \| "medium" \| "hard" }` |

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `Tab` / `Shift + Tab` | Move between controls and board cells |
| Arrow keys | Move focus across the board (wraps around rows and columns) |
| `Home` / `End` | Jump to the first / last cell |
| `Enter` / `Space` | Place your mark on the focused cell |

## Responsive Behaviour

- **Desktop (> 980px):** game panel and sidebar (scoreboard + history) side by side.
- **Tablet (≤ 980px):** sidebar cards sit side by side below the game.
- **Mobile (≤ 640px):** single column, full-width segmented controls, fluid board and typography via `clamp()`.
- Touch devices get enlarged hit targets and hover-only effects are disabled.

## Roadmap — built step by step

- [x] Core two-player gameplay with win detection
- [x] Fully responsive layout
- [x] Computer opponent (minimax AI) with difficulty levels
- [x] Persistent scoreboard (localStorage)
- [x] Match history (localStorage)
- [x] Light / dark themes and sound effects
- [x] Confetti, animations and keyboard navigation
