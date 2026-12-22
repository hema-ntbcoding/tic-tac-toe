import { BOARD_SIZE, PLAYERS, WIN_LINES } from '../config.js';

/**
 * Pure game rules for a single round of Tic Tac Toe.
 * Every function is side-effect free: `applyMove` returns a new state object.
 */

export function createRound({ startingPlayer = PLAYERS.X } = {}) {
  return {
    board: Array(BOARD_SIZE).fill(null),
    currentPlayer: startingPlayer,
    startingPlayer,
    status: 'playing', // 'playing' | 'won' | 'draw'
    winner: null,
    winningLine: null,
    moveCount: 0,
  };
}

export function otherPlayer(player) {
  return player === PLAYERS.X ? PLAYERS.O : PLAYERS.X;
}

export function getEmptyCells(board) {
  const emptyCells = [];
  for (let index = 0; index < board.length; index += 1) {
    if (board[index] === null) emptyCells.push(index);
  }
  return emptyCells;
}

export function getWinnerLine(board) {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] !== null && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [...line] };
    }
  }
  return null;
}

export function isBoardFull(board) {
  return board.every((cell) => cell !== null);
}

export function isLegalMove(state, index) {
  return (
    state.status === 'playing' &&
    Number.isInteger(index) &&
    index >= 0 &&
    index < state.board.length &&
    state.board[index] === null
  );
}

export function applyMove(state, index) {
  if (!isLegalMove(state, index)) return state;

  const board = [...state.board];
  board[index] = state.currentPlayer;
  const moveCount = state.moveCount + 1;
  const result = getWinnerLine(board);

  if (result) {
    return {
      ...state,
      board,
      moveCount,
      status: 'won',
      winner: result.winner,
      winningLine: result.line,
    };
  }

  if (isBoardFull(board)) {
    return {
      ...state,
      board,
      moveCount,
      status: 'draw',
      winner: null,
      winningLine: null,
    };
  }

  return {
    ...state,
    board,
    moveCount,
    currentPlayer: otherPlayer(state.currentPlayer),
    status: 'playing',
    winner: null,
    winningLine: null,
  };
}
