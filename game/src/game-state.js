// The hunt itself: score, combo chains, mistakes, hints, the clock and
// stars. Pure state transitions so Node tests can play whole games.
import { buildLevel, hitDifference } from './scene-builder.js';

export const COMBO_WINDOW_MS = 6500;
export const HINT_COOLDOWN_MS = 8000;
export const WRONG_TIME_PENALTY_S = 5;

export function createGame({ level, levelIndex = 0, seed = 1, mode = 'timed' }) {
  const built = buildLevel(level, seed);
  return {
    level, levelIndex, seed, mode,
    left: built.left, right: built.right, differences: built.differences, decorSeed: built.decorSeed,
    found: 0, score: 0, combo: 0, bestCombo: 0, lastFindAt: -Infinity,
    mistakes: 0, hintsLeft: level.hints, hintsUsed: 0, hintReadyAt: 0, hintTarget: null,
    secondsLeft: level.seconds, elapsed: 0, status: 'playing',
    message: `Find ${level.diffs} differences!`,
  };
}

export function remaining(game) {
  return game.differences.length - game.found;
}

export function guessAt(game, x, y, nowMs) {
  if (game.status !== 'playing') return { result: 'ignored' };
  const hit = hitDifference(game.differences, x, y);
  if (!hit) {
    game.mistakes += 1;
    game.combo = 0;
    game.score = Math.max(0, game.score - 50);
    if (game.mode === 'timed') game.secondsLeft = Math.max(0, game.secondsLeft - WRONG_TIME_PENALTY_S);
    game.message = game.mode === 'timed' ? `Not there! −${WRONG_TIME_PENALTY_S}s` : 'Not there! −50 pts';
    if (game.secondsLeft <= 0 && game.mode === 'timed') game.status = 'lost';
    return { result: 'wrong', x, y };
  }
  hit.found = true;
  game.found += 1;
  game.combo = nowMs - game.lastFindAt <= COMBO_WINDOW_MS ? game.combo + 1 : 1;
  game.bestCombo = Math.max(game.bestCombo, game.combo);
  game.lastFindAt = nowMs;
  const gained = 100 + (game.combo - 1) * 40;
  game.score += gained;
  if (game.hintTarget && game.hintTarget.id === hit.id) game.hintTarget = null;
  game.message = game.combo > 1 ? `Combo ×${game.combo}! +${gained}` : `Found it! +${gained}`;
  if (remaining(game) === 0) {
    game.status = 'won';
    game.score += game.mode === 'timed' ? Math.round(game.secondsLeft) * 5 : 0;
    game.message = 'Every difference found!';
  }
  return { result: 'found', diff: hit, gained, combo: game.combo };
}

export function requestHint(game, nowMs) {
  if (game.status !== 'playing') return { ok: false, reason: 'not-playing' };
  if (game.hintsLeft <= 0) return { ok: false, reason: 'none-left' };
  if (nowMs < game.hintReadyAt) return { ok: false, reason: 'cooling', waitMs: game.hintReadyAt - nowMs };
  const open = game.differences.filter((d) => !d.found);
  if (!open.length) return { ok: false, reason: 'done' };
  // Point at a neighbourhood, never the exact spot: the ring is offset.
  const target = open[(game.hintsUsed * 3 + game.found) % open.length];
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.hintReadyAt = nowMs + HINT_COOLDOWN_MS;
  game.score = Math.max(0, game.score - 75);
  game.hintTarget = {
    id: target.id,
    x: Math.max(112, Math.min(488, target.x + 34)),
    y: Math.max(118, Math.min(422, target.y - 26)),
    until: nowMs + 3600,
  };
  game.message = 'Hint: search inside the golden ring (−75 pts)';
  return { ok: true, target: game.hintTarget };
}

export function tickClock(game, deltaSeconds) {
  if (game.status !== 'playing') return game.status;
  game.elapsed += deltaSeconds;
  if (game.mode === 'timed') {
    game.secondsLeft -= deltaSeconds;
    if (game.secondsLeft <= 0) { game.secondsLeft = 0; game.status = 'lost'; game.message = 'Time up!'; }
  }
  return game.status;
}

export function starRating(game) {
  if (game.status !== 'won') return 0;
  let stars = 3;
  if (game.mistakes >= 3 || game.hintsUsed >= 2) stars -= 1;
  if (game.mistakes >= 7 || game.hintsUsed >= 3) stars -= 1;
  if (game.mode === 'timed' && game.secondsLeft < game.level.seconds * 0.12) stars -= 1;
  return Math.max(1, stars);
}

export function formatClock(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}
