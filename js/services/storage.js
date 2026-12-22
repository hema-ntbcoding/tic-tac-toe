import { DEFAULT_SCORES } from '../config.js';

const NAMESPACE = 'ttt.v1.';

const STORAGE_KEYS = Object.freeze({
  SCORES: 'scores',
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
