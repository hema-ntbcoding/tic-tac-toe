import { BOARD_SIZE, PLAYERS } from '../config.js';

const MARKS = Object.freeze({
  [PLAYERS.X]: `
    <svg class="mark mark--x" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <line x1="22" y1="22" x2="78" y2="78" pathLength="100" />
      <line x1="78" y1="22" x2="22" y2="78" pathLength="100" />
    </svg>`,
  [PLAYERS.O]: `
    <svg class="mark mark--o" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <circle cx="50" cy="50" r="28" pathLength="100" transform="rotate(-90 50 50)" />
    </svg>`,
});

const ARROW_MOVES = Object.freeze({
  ArrowLeft: { row: 0, column: -1 },
  ArrowRight: { row: 0, column: 1 },
  ArrowUp: { row: -1, column: 0 },
  ArrowDown: { row: 1, column: 0 },
});

/**
 * Renders the 3×3 board and reports cell selections.
 * Cells are native buttons, so click, Enter and Space work out of the box.
 */
export function createBoard({ root, onSelect }) {
  const cells = Array.from({ length: BOARD_SIZE }, (_, index) => {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'cell';
    cell.dataset.index = String(index);
    root.appendChild(cell);
    return cell;
  });

  let renderedState = null;

  root.addEventListener('click', (event) => {
    const cell = event.target.closest('.cell');
    if (!cell) return;
    onSelect(Number(cell.dataset.index));
  });

  root.addEventListener('keydown', handleKeydown);

  function handleKeydown(event) {
    const cell = event.target.closest('.cell');
    if (!cell) return;

    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      focusCell(event.key === 'Home' ? 0 : cells.length - 1);
      return;
    }

    const delta = ARROW_MOVES[event.key];
    if (!delta) return;

    event.preventDefault();

    const index = Number(cell.dataset.index);
    const row = (Math.floor(index / 3) + delta.row + 3) % 3;
    const column = ((index % 3) + delta.column + 3) % 3;
    focusCell(row * 3 + column);
  }

  function render(state, { locked = false } = {}) {
    renderedState = state;
    const { board, status, currentPlayer, winner, winningLine } = state;
    const winningCells = new Set(winningLine ?? []);
    const isInteractive = status === 'playing' && !locked;

    root.dataset.status = status;
    root.dataset.turn = isInteractive ? currentPlayer : '';
    if (winner) root.dataset.winner = winner;
    else delete root.dataset.winner;

    cells.forEach((cell, index) => {
      const value = board[index] ?? '';
      const row = Math.floor(index / 3) + 1;
      const column = (index % 3) + 1;
      const isWinningCell = winningCells.has(index);
      const canPlay = isInteractive && value === '';

      if (cell.dataset.value !== value) {
        cell.dataset.value = value;
        cell.innerHTML = value ? MARKS[value] : '';
      }

      cell.classList.toggle('is-filled', Boolean(value));
      cell.classList.toggle('is-winning', isWinningCell);
      cell.classList.toggle('is-dimmed', winningCells.size > 0 && !isWinningCell);
      cell.setAttribute('aria-disabled', String(!canPlay));
      cell.setAttribute(
        'aria-label',
        `Row ${row}, column ${column}, ${value || 'empty'}${isWinningCell ? ', winning cell' : ''}`,
      );
    });
  }

  function focusCell(index) {
    cells[index]?.focus();
  }

  function focusFirstEmptyCell() {
    const emptyIndex = renderedState?.board.findIndex((cell) => cell === null) ?? 0;
    focusCell(emptyIndex >= 0 ? emptyIndex : 0);
  }

  return { render, focusCell, focusFirstEmptyCell };
}
