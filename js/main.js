import { AI_MOVE_DELAY_MS, DEFAULT_SCORES, DIFFICULTIES, GAME_MODES, MAX_HISTORY_ENTRIES, PLAYERS, THEMES } from './config.js';
import { getComputerMove } from './core/ai.js';
import { applyMove, createRound, isLegalMove } from './core/game.js';
import { setSoundEnabled, sound } from './services/sound.js';
import {
  loadHistory,
  loadScores,
  loadSettings,
  saveHistory,
  saveScores,
  saveSettings,
} from './services/storage.js';
import { createBoard } from './ui/board.js';
import { createConfetti } from './ui/confetti.js';
import { createHistory } from './ui/history.js';
import { createScoreboard } from './ui/scoreboard.js';
import { applyTheme, getInitialTheme } from './ui/theme.js';
import { createToast } from './ui/toast.js';
import { capitalize } from './utils/format.js';

const HUMAN_PLAYER = PLAYERS.X;
const COMPUTER_PLAYER = PLAYERS.O;

const elements = {
  board: document.getElementById('board'),
  difficultyControls: document.getElementById('difficulty-controls'),
  status: document.getElementById('status'),
  statusText: document.querySelector('#status .status__text'),
  newRoundButton: document.getElementById('new-round-btn'),
  scoreboardCard: document.getElementById('scoreboard-card'),
  resetScoresButton: document.getElementById('reset-scores-btn'),
  historyList: document.getElementById('history-list'),
  historyEmpty: document.getElementById('history-empty'),
  clearHistoryButton: document.getElementById('clear-history-btn'),
  themeToggleButton: document.getElementById('theme-toggle-btn'),
  soundToggleButton: document.getElementById('sound-toggle-btn'),
  themeColorMeta: document.querySelector('meta[name="theme-color"]'),
  confettiCanvas: document.getElementById('confetti-canvas'),
  toast: document.getElementById('toast'),
};

const state = {
  settings: loadSettings(),
  scores: loadScores(),
  history: loadHistory(),
  round: createRound(),
  isComputerThinking: false,
};

let aiTimerId = null;

const board = createBoard({
  root: elements.board,
  onSelect: handleCellSelect,
});
const scoreboard = createScoreboard(elements.scoreboardCard);
const history = createHistory({
  list: elements.historyList,
  empty: elements.historyEmpty,
  clearButton: elements.clearHistoryButton,
});
const toast = createToast(elements.toast);
const confetti = createConfetti(elements.confettiCanvas);
const themeUi = {
  toggleButton: elements.themeToggleButton,
  themeColorMeta: elements.themeColorMeta,
};

const modeButtons = [...document.querySelectorAll('[data-mode]')];
const difficultyButtons = [...document.querySelectorAll('[data-difficulty]')];

/* --------------------------------------------------------------------------
   Game flow
   -------------------------------------------------------------------------- */

function handleCellSelect(index) {
  if (state.isComputerThinking) return;
  if (isComputerTurn()) return;
  if (!isLegalMove(state.round, index)) return;

  applyPlayerMove(index);
}

function applyPlayerMove(index) {
  const mover = state.round.currentPlayer;

  state.round = applyMove(state.round, index);
  sound.move(mover);

  if (state.round.status !== 'playing') {
    handleRoundEnd();
  }

  if (state.round.status === 'playing' && isComputerTurn()) {
    scheduleComputerMove();
  }

  render();
}

function scheduleComputerMove() {
  state.isComputerThinking = true;
  const roundSnapshot = state.round;

  aiTimerId = window.setTimeout(() => {
    aiTimerId = null;
    state.isComputerThinking = false;

    // Ignore stale timers if the round was reset or replaced in the meantime.
    if (state.round !== roundSnapshot || state.round.status !== 'playing') return;

    const move = getComputerMove(state.round.board, state.settings.difficulty);
    if (move === null) return;

    applyPlayerMove(move);
  }, AI_MOVE_DELAY_MS);
}

function cancelPendingComputerMove() {
  if (aiTimerId !== null) {
    window.clearTimeout(aiTimerId);
    aiTimerId = null;
  }
  state.isComputerThinking = false;
}

function startNewRound({ focusBoard = false } = {}) {
  cancelPendingComputerMove();
  state.round = createRound();
  render();

  if (focusBoard) board.focusFirstEmptyCell();
}

function isComputerTurn() {
  return (
    state.settings.mode === GAME_MODES.PVC &&
    state.round.currentPlayer === COMPUTER_PLAYER &&
    state.round.status === 'playing'
  );
}

function handleRoundEnd() {
  const { status, winner, moveCount } = state.round;
  const outcome = status === 'draw' ? 'draw' : winner;
  const scoreKey = status === 'draw' ? 'draws' : winner;

  state.scores = { ...state.scores, [scoreKey]: state.scores[scoreKey] + 1 };
  saveScores(state.scores);

  const match = {
    id: createMatchId(),
    winner: outcome,
    mode: state.settings.mode,
    difficulty: state.settings.mode === GAME_MODES.PVC ? state.settings.difficulty : null,
    moves: moveCount,
    playedAt: new Date().toISOString(),
  };

  state.history = [match, ...state.history].slice(0, MAX_HISTORY_ENTRIES);
  saveHistory(state.history);

  if (status === 'won') {
    sound.win();

    // Celebrate human wins only — the computer does not get confetti.
    const humanWon = state.settings.mode === GAME_MODES.PVP || winner === HUMAN_PLAYER;
    if (humanWon) confetti.launch();
  } else {
    sound.draw();
  }
}

function createMatchId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return `match-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/* --------------------------------------------------------------------------
   Settings
   -------------------------------------------------------------------------- */

function updateSettings(partialSettings) {
  state.settings = { ...state.settings, ...partialSettings };
  saveSettings(state.settings);
}

function setMode(mode) {
  if (mode === state.settings.mode) return;

  updateSettings({ mode });
  sound.click();
  toast.show(mode === GAME_MODES.PVC ? 'Playing against the computer' : 'Two-player mode');
  startNewRound();
}

function setDifficulty(difficulty) {
  if (difficulty === state.settings.difficulty) return;

  updateSettings({ difficulty });
  sound.click();
  toast.show(`Difficulty set to ${capitalize(difficulty)}`);
  startNewRound();
}

function toggleTheme() {
  const currentTheme = document.documentElement.dataset.theme === THEMES.LIGHT ? THEMES.LIGHT : THEMES.DARK;
  const nextTheme = currentTheme === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK;

  applyTheme(nextTheme, themeUi);
  updateSettings({ theme: nextTheme });
  sound.click();
}

function toggleSound() {
  const nextEnabled = !state.settings.sound;

  updateSettings({ sound: nextEnabled });
  setSoundEnabled(nextEnabled);
  syncSoundButton();
  if (nextEnabled) sound.click();
  toast.show(nextEnabled ? 'Sound on' : 'Sound off');
}

function syncSoundButton() {
  const isEnabled = state.settings.sound;
  const label = isEnabled ? 'Mute sound' : 'Unmute sound';

  elements.soundToggleButton.setAttribute('aria-pressed', String(isEnabled));
  elements.soundToggleButton.setAttribute('aria-label', label);
  elements.soundToggleButton.setAttribute('title', label);
}

/* --------------------------------------------------------------------------
   Rendering
   -------------------------------------------------------------------------- */

function getStatusView() {
  const { round, settings } = state;
  const isPvc = settings.mode === GAME_MODES.PVC;

  if (round.status === 'won') {
    const text = isPvc
      ? round.winner === HUMAN_PLAYER
        ? 'You win!'
        : 'Computer wins!'
      : `Player ${round.winner} wins!`;
    return { text, tone: round.winner.toLowerCase(), state: 'won' };
  }

  if (round.status === 'draw') {
    return { text: "It's a draw!", tone: 'draw', state: 'draw' };
  }

  if (state.isComputerThinking) {
    return { text: 'Computer is thinking…', tone: 'o', state: 'thinking' };
  }

  if (isPvc) {
    return { text: 'Your turn', tone: 'x', state: 'playing' };
  }

  return {
    text: `Player ${round.currentPlayer}'s turn`,
    tone: round.currentPlayer.toLowerCase(),
    state: 'playing',
  };
}

function syncControls() {
  const { mode, difficulty } = state.settings;

  modeButtons.forEach((button) => {
    const isActive = button.dataset.mode === mode;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });

  difficultyButtons.forEach((button) => {
    const isActive = button.dataset.difficulty === difficulty;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });

  elements.difficultyControls.hidden = mode !== GAME_MODES.PVC;
}

function render() {
  const statusView = getStatusView();

  board.render(state.round, { locked: state.isComputerThinking });
  scoreboard.render(state.scores, { mode: state.settings.mode });
  history.render(state.history);
  elements.status.dataset.tone = statusView.tone;
  elements.status.dataset.state = statusView.state;
  elements.statusText.textContent = statusView.text;
  elements.newRoundButton.textContent = state.round.status === 'playing' ? 'New Round' : 'Play Again';
  syncControls();
}

/* --------------------------------------------------------------------------
   Events & boot
   -------------------------------------------------------------------------- */

elements.newRoundButton.addEventListener('click', () => {
  sound.click();
  startNewRound({ focusBoard: true });
});

elements.resetScoresButton.addEventListener('click', () => {
  state.scores = { ...DEFAULT_SCORES };
  saveScores(state.scores);
  sound.click();
  render();
  toast.show('Scoreboard reset');
});

elements.clearHistoryButton.addEventListener('click', () => {
  if (state.history.length === 0) return;

  state.history = [];
  saveHistory(state.history);
  sound.click();
  render();
  toast.show('Match history cleared');
});

elements.themeToggleButton.addEventListener('click', toggleTheme);
elements.soundToggleButton.addEventListener('click', toggleSound);

modeButtons.forEach((button) => {
  button.addEventListener('click', () => setMode(button.dataset.mode));
});

difficultyButtons.forEach((button) => {
  button.addEventListener('click', () => setDifficulty(button.dataset.difficulty));
});

applyTheme(getInitialTheme(state.settings.theme), themeUi);
setSoundEnabled(state.settings.sound);
syncSoundButton();
render();
