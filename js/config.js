export const PLAYERS = Object.freeze({
  X: 'X',
  O: 'O',
});

export const GAME_MODES = Object.freeze({
  PVP: 'pvp',
  PVC: 'pvc',
});

export const DIFFICULTIES = Object.freeze({
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
});

export const AI_MOVE_DELAY_MS = 550;

export const BOARD_SIZE = 9;

export const DEFAULT_SCORES = Object.freeze({
  X: 0,
  O: 0,
  draws: 0,
});

export const MAX_HISTORY_ENTRIES = 20;

export const THEMES = Object.freeze({
  DARK: 'dark',
  LIGHT: 'light',
});

export const DEFAULT_SETTINGS = Object.freeze({
  theme: null, // null → follow the system preference
  sound: true,
  mode: GAME_MODES.PVP,
  difficulty: DIFFICULTIES.MEDIUM,
});

export const WIN_LINES = Object.freeze([
  Object.freeze([0, 1, 2]),
  Object.freeze([3, 4, 5]),
  Object.freeze([6, 7, 8]),
  Object.freeze([0, 3, 6]),
  Object.freeze([1, 4, 7]),
  Object.freeze([2, 5, 8]),
  Object.freeze([0, 4, 8]),
  Object.freeze([2, 4, 6]),
]);
