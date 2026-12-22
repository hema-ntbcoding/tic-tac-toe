import { applyMove, createRound, isLegalMove } from './core/game.js';
import { createBoard } from './ui/board.js';

const elements = {
  board: document.getElementById('board'),
  status: document.getElementById('status'),
  statusText: document.querySelector('#status .status__text'),
  newRoundButton: document.getElementById('new-round-btn'),
};

let round = createRound();

const board = createBoard({
  root: elements.board,
  onSelect: handleCellSelect,
});

function handleCellSelect(index) {
  if (!isLegalMove(round, index)) return;

  round = applyMove(round, index);
  render();
}

function startNewRound() {
  round = createRound();
  render();
}

function getStatusView() {
  if (round.status === 'won') {
    return { text: `Player ${round.winner} wins!`, tone: round.winner.toLowerCase(), state: 'won' };
  }

  if (round.status === 'draw') {
    return { text: "It's a draw!", tone: 'draw', state: 'draw' };
  }

  return {
    text: `Player ${round.currentPlayer}'s turn`,
    tone: round.currentPlayer.toLowerCase(),
    state: 'playing',
  };
}

function render() {
  const statusView = getStatusView();

  board.render(round);
  elements.status.dataset.tone = statusView.tone;
  elements.status.dataset.state = statusView.state;
  elements.statusText.textContent = statusView.text;
  elements.newRoundButton.textContent = round.status === 'playing' ? 'New Round' : 'Play Again';
}

elements.newRoundButton.addEventListener('click', startNewRound);

render();
