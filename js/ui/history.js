import { GAME_MODES, PLAYERS } from '../config.js';
import { capitalize, formatRelativeTime } from '../utils/format.js';

/** Renders the "Recent Matches" list from validated history entries (newest first). */
export function createHistory({ list, empty, clearButton }) {
  function render(entries) {
    list.replaceChildren(...entries.map(createHistoryItem));
    list.hidden = entries.length === 0;
    empty.hidden = entries.length > 0;
    clearButton.disabled = entries.length === 0;
  }

  return { render };
}

function createHistoryItem(entry) {
  const { title, tone } = describeResult(entry);

  const item = document.createElement('li');
  item.className = 'history__item';

  const badge = document.createElement('span');
  badge.className = `history__badge history__badge--${tone}`;
  badge.setAttribute('aria-hidden', 'true');
  badge.textContent = tone === 'draw' ? '=' : entry.winner;

  const info = document.createElement('div');
  info.className = 'history__info';

  const result = document.createElement('p');
  result.className = 'history__result';
  result.textContent = title;

  const meta = document.createElement('p');
  meta.className = 'history__meta';
  meta.textContent = describeMeta(entry);

  info.append(result, meta);

  const time = document.createElement('time');
  time.className = 'history__time';
  time.dateTime = entry.playedAt;
  time.textContent = formatRelativeTime(entry.playedAt);

  item.append(badge, info, time);
  return item;
}

function describeResult({ winner, mode }) {
  if (winner === 'draw') return { title: 'Draw', tone: 'draw' };

  if (mode === GAME_MODES.PVC) {
    return winner === PLAYERS.X
      ? { title: 'You won', tone: 'x' }
      : { title: 'Computer won', tone: 'o' };
  }

  return { title: `Player ${winner} won`, tone: winner.toLowerCase() };
}

function describeMeta({ mode, difficulty, moves }) {
  let modeLabel = '2 Players';
  if (mode === GAME_MODES.PVC) {
    modeLabel = difficulty ? `vs Computer · ${capitalize(difficulty)}` : 'vs Computer';
  }

  const moveLabel = `${moves} ${moves === 1 ? 'move' : 'moves'}`;
  return `${modeLabel} · ${moveLabel}`;
}
