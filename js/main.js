import { AI_MOVE_DELAY_MS, DIFFICULTIES, GAME_MODES, PLAYERS } from './config.js';
import { getComputerMove } from './core/ai.js';
import { applyMove, createRound, isLegalMove } from './core/game.js';
import { createBoard } from './ui/board.js';

const HUMAN_PLAYER = PLAYERS.X;
const COMPUTER_PLAYER = PLAYERS.O;

const elements = {
  board: document.getElementById('board'),
  difficultyControls: document.getElementById('difficulty-controls'),
  status: document.getElementById('status'),
  statusText: document.querySelector('#status .status__text'),
  newRoundButton: document.getElementById('new-round-btn'),
};

const state = {
  settings: {
    mode: GAME_MODES.PVP,
    difficulty: DIFFICULTIES.MEDIUM,
  },
  round: createRound(),
  isComputerThinking: false,
};

let aiTimerId = null;

const board = createBoard({
  root: elements.board,
  onSelect: handleCellSelect,
});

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
  state.round = applyMove(state.round, index);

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

function startNewRound() {
  cancelPendingComputerMove();
  state.round = createRound();
  render();
}

function isComputerTurn() {
  return (
    state.settings.mode === GAME_MODES.PVC &&
    state.round.currentPlayer === COMPUTER_PLAYER &&
    state.round.status === 'playing'
  );
}

/* --------------------------------------------------------------------------
   Settings
   -------------------------------------------------------------------------- */

function setMode(mode) {
  if (mode === state.settings.mode) return;
  state.settings.mode = mode;
  startNewRound();
}

function setDifficulty(difficulty) {
  if (difficulty === state.settings.difficulty) return;
  state.settings.difficulty = difficulty;
  startNewRound();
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
  elements.status.dataset.tone = statusView.tone;
  elements.status.dataset.state = statusView.state;
  elements.statusText.textContent = statusView.text;
  elements.newRoundButton.textContent = state.round.status === 'playing' ? 'New Round' : 'Play Again';
  syncControls();
}

/* --------------------------------------------------------------------------
   Events & boot
   -------------------------------------------------------------------------- */

elements.newRoundButton.addEventListener('click', startNewRound);

modeButtons.forEach((button) => {
  button.addEventListener('click', () => setMode(button.dataset.mode));
});

difficultyButtons.forEach((button) => {
  button.addEventListener('click', () => setDifficulty(button.dataset.difficulty));
});

render();
