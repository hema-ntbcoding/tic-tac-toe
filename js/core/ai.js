import { DIFFICULTIES, PLAYERS } from '../config.js';
import { getEmptyCells, getWinnerLine, isBoardFull } from './game.js';

const AI_PLAYER = PLAYERS.O;
const HUMAN_PLAYER = PLAYERS.X;

/**
 * Returns the computer's move for the given difficulty level.
 * - easy:   random empty cell
 * - medium: takes an immediate win or blocks the human's win, otherwise random
 * - hard:   optimal play using minimax with alpha-beta pruning (unbeatable)
 */
export function getComputerMove(board, difficulty = DIFFICULTIES.HARD) {
  const emptyCells = getEmptyCells(board);
  if (emptyCells.length === 0) return null;

  switch (difficulty) {
    case DIFFICULTIES.EASY:
      return pickRandom(emptyCells);
    case DIFFICULTIES.MEDIUM:
      return getMediumMove(board, emptyCells);
    case DIFFICULTIES.HARD:
    default:
      return getBestMove(board);
  }
}

function pickRandom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function getMediumMove(board, emptyCells) {
  const winningMove = findTacticalMove(board, emptyCells, AI_PLAYER);
  if (winningMove !== null) return winningMove;

  const blockingMove = findTacticalMove(board, emptyCells, HUMAN_PLAYER);
  if (blockingMove !== null) return blockingMove;

  return pickRandom(emptyCells);
}

/** Finds a cell that immediately completes a line for the given player. */
function findTacticalMove(board, emptyCells, player) {
  for (const index of emptyCells) {
    const nextBoard = [...board];
    nextBoard[index] = player;
    if (getWinnerLine(nextBoard)) return index;
  }
  return null;
}

function getBestMove(board) {
  const workingBoard = [...board];
  const emptyCells = getEmptyCells(workingBoard);
  if (emptyCells.length === 0) return null;

  let bestScore = -Infinity;
  let bestMoves = [];

  for (const index of emptyCells) {
    workingBoard[index] = AI_PLAYER;
    const score = minimax(workingBoard, HUMAN_PLAYER, 0, -Infinity, Infinity);
    workingBoard[index] = null;

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [index];
    } else if (score === bestScore) {
      bestMoves.push(index);
    }
  }

  // Every move in bestMoves is equally optimal — pick randomly for variety.
  return pickRandom(bestMoves);
}

/**
 * Minimax with alpha-beta pruning.
 * Scores are from the AI's perspective and prefer faster wins / slower losses.
 */
function minimax(board, currentPlayer, depth, alpha, beta) {
  const result = getWinnerLine(board);
  if (result) return result.winner === AI_PLAYER ? 10 - depth : depth - 10;
  if (isBoardFull(board)) return 0;

  if (currentPlayer === AI_PLAYER) {
    let bestScore = -Infinity;
    for (const index of getEmptyCells(board)) {
      board[index] = AI_PLAYER;
      bestScore = Math.max(bestScore, minimax(board, HUMAN_PLAYER, depth + 1, alpha, beta));
      board[index] = null;
      alpha = Math.max(alpha, bestScore);
      if (alpha >= beta) break;
    }
    return bestScore;
  }

  let bestScore = Infinity;
  for (const index of getEmptyCells(board)) {
    board[index] = HUMAN_PLAYER;
    bestScore = Math.min(bestScore, minimax(board, AI_PLAYER, depth + 1, alpha, beta));
    board[index] = null;
    beta = Math.min(beta, bestScore);
    if (alpha >= beta) break;
  }
  return bestScore;
}
