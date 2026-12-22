import { GAME_MODES } from '../config.js';

/**
 * Renders the X / Draws / O score cards and bumps a value when it grows.
 * Labels adapt to the active mode ("You" / "Computer" in vs Computer mode).
 */
export function createScoreboard(root) {
  const valueElements = {
    X: root.querySelector('[data-score-value="X"]'),
    O: root.querySelector('[data-score-value="O"]'),
    draws: root.querySelector('[data-score-value="draws"]'),
  };

  const labelElements = {
    X: root.querySelector('[data-score-label="X"]'),
    O: root.querySelector('[data-score-label="O"]'),
  };

  let previousScores = { X: 0, O: 0, draws: 0 };

  function render(scores, { mode }) {
    const isPvc = mode === GAME_MODES.PVC;

    setText(labelElements.X, isPvc ? 'You' : 'Player X');
    setText(labelElements.O, isPvc ? 'Computer' : 'Player O');

    for (const key of Object.keys(valueElements)) {
      const nextValue = scores[key] ?? 0;
      const hasIncreased = nextValue > previousScores[key];

      setText(valueElements[key], String(nextValue));

      if (hasIncreased) bump(valueElements[key]);
    }

    previousScores = { ...scores };
  }

  return { render };
}

function setText(element, text) {
  if (element && element.textContent !== text) element.textContent = text;
}

function bump(element) {
  element.classList.remove('is-bumped');
  // Force a reflow so the animation restarts when the same score bumps twice.
  void element.offsetWidth;
  element.classList.add('is-bumped');
}
