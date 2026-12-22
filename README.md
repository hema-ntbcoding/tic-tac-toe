# Tic Tac Toe

A modern, fully responsive Tic Tac Toe game built with vanilla **HTML, CSS and JavaScript** — no frameworks, no build step.

## Tech Stack

- **HTML5** — semantic, accessible markup
- **CSS3** — custom properties, flexbox, CSS grid, animations
- **JavaScript (ES Modules)** — modular, framework-free architecture
- **localStorage** — browser-side persistence for scores, settings and match history

## Getting Started

The game is built with native ES modules, so it has to be served over HTTP — opening `index.html` directly through `file://` will not work.

```bash
# Option 1 — any static file server
npx serve .

# Option 2 — VS Code "Live Server" extension
# Option 3 — Laragon / XAMPP (keep the project inside the web root)
```

## Project Structure

```text
tic-tac-toe/
├── index.html
├── css/
│   ├── base.css        # design tokens, reset and typography
│   ├── layout.css      # app shell and responsive layout
│   └── components.css  # UI components
└── js/                 # application modules (added feature by feature)
```

## Roadmap

- [ ] Core two-player gameplay with win detection
- [ ] Fully responsive layout
- [ ] Computer opponent (minimax AI) with difficulty levels
- [ ] Persistent scoreboard (localStorage)
- [ ] Match history (localStorage)
- [ ] Light / dark themes and sound effects
- [ ] Confetti, animations and keyboard navigation
