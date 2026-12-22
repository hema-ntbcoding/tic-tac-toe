import {
  DEFAULT_SCORES,
  DEFAULT_SETTINGS,
  DIFFICULTIES,
  GAME_MODES,
  MAX_HISTORY_ENTRIES,
  PLAYERS,
  THEMES,
} from '../config.js';

const NAMESPACE = 'ttt.v1.';

const STORAGE_KEYS = Object.freeze({
  SCORES: 'scores',
  HISTORY: 'history',
  SETTINGS: 'settings',
});

let storageBackend;
const memoryStore = new Map();

/** Resolves localStorage once and falls back to an in-memory store when it is blocked. */
function resolveBackend() {
  if (storageBackend !== undefined) return storageBackend;

  try {
    const candidate = window.localStorage;
    const probeKey = `${NAMESPACE}__probe__`;
    candidate.setItem(probeKey, '1');
    candidate.removeItem(probeKey);
    storageBackend = candidate;
  } catch {
    storageBackend = null;
  }

  return storageBackend;
}

function readJSON(key, fallback) {
  try {
    const backend = resolveBackend();
    const raw = backend ? backend.getItem(NAMESPACE + key) : memoryStore.get(NAMESPACE + key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  const serialized = JSON.stringify(value);

  try {
    const backend = resolveBackend();
    if (backend) backend.setItem(NAMESPACE + key, serialized);
    else memoryStore.set(NAMESPACE + key, serialized);
    return true;
  } catch {
    return false;
  }
}

function toCount(value) {
  return Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
}

/* --------------------------------------------------------------------------
   Scores
   -------------------------------------------------------------------------- */

export function loadScores() {
  const stored = readJSON(STORAGE_KEYS.SCORES, null);
  if (!stored || typeof stored !== 'object') return { ...DEFAULT_SCORES };

  return {
    X: toCount(stored.X),
    O: toCount(stored.O),
    draws: toCount(stored.draws),
  };
}

export function saveScores(scores) {
  return writeJSON(STORAGE_KEYS.SCORES, {
    X: toCount(scores.X),
    O: toCount(scores.O),
    draws: toCount(scores.draws),
  });
}

/* --------------------------------------------------------------------------
   Match history
   -------------------------------------------------------------------------- */

export function loadHistory() {
  const stored = readJSON(STORAGE_KEYS.HISTORY, null);
  if (!Array.isArray(stored)) return [];

  return stored.map(normalizeMatch).filter(Boolean).slice(0, MAX_HISTORY_ENTRIES);
}

export function saveHistory(history) {
  return writeJSON(STORAGE_KEYS.HISTORY, history.slice(0, MAX_HISTORY_ENTRIES));
}

/** Keeps only well-formed matches so corrupted storage can never break the UI. */
function normalizeMatch(entry) {
  if (!entry || typeof entry !== 'object') return null;

  const { id, winner, mode, difficulty, moves, playedAt } = entry;
  const hasValidWinner = winner === 'draw' || winner === PLAYERS.X || winner === PLAYERS.O;
  const hasValidMode = mode === GAME_MODES.PVP || mode === GAME_MODES.PVC;
  const hasValidDate = typeof playedAt === 'string' && !Number.isNaN(Date.parse(playedAt));

  if (!hasValidWinner || !hasValidMode || !hasValidDate) return null;

  return {
    id: typeof id === 'string' && id ? id : `match-${Date.parse(playedAt)}`,
    winner,
    mode,
    difficulty:
      mode === GAME_MODES.PVC && Object.values(DIFFICULTIES).includes(difficulty) ? difficulty : null,
    moves: toCount(moves),
    playedAt,
  };
}

/* --------------------------------------------------------------------------
   Settings (theme, sound, game mode, difficulty)
   -------------------------------------------------------------------------- */

export function loadSettings() {
  return normalizeSettings(readJSON(STORAGE_KEYS.SETTINGS, null));
}

export function saveSettings(settings) {
  return writeJSON(STORAGE_KEYS.SETTINGS, normalizeSettings(settings));
}

function normalizeSettings(stored) {
  const source = stored && typeof stored === 'object' ? stored : {};

  return {
    theme:
      source.theme === THEMES.DARK || source.theme === THEMES.LIGHT
        ? source.theme
        : DEFAULT_SETTINGS.theme,
    sound: typeof source.sound === 'boolean' ? source.sound : DEFAULT_SETTINGS.sound,
    mode:
      source.mode === GAME_MODES.PVP || source.mode === GAME_MODES.PVC
        ? source.mode
        : DEFAULT_SETTINGS.mode,
    difficulty: Object.values(DIFFICULTIES).includes(source.difficulty)
      ? source.difficulty
      : DEFAULT_SETTINGS.difficulty,
  };
}
