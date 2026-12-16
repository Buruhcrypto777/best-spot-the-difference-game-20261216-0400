// Local progress: best stars and score per level, kept in localStorage.
// Everything degrades quietly when storage is unavailable.

const KEY = 'twin-tides-progress-v1';

export function loadProgress() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* private mode */ }
  return { stars: {}, best: {}, muted: false, mode: 'timed' };
}

export function saveProgress(progress) {
  try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch { /* ignore */ }
}

export function recordWin(progress, levelId, stars, score) {
  progress.stars[levelId] = Math.max(progress.stars[levelId] || 0, stars);
  progress.best[levelId] = Math.max(progress.best[levelId] || 0, score);
  saveProgress(progress);
  return progress;
}

export function totalStars(progress) {
  return Object.values(progress.stars).reduce((sum, n) => sum + n, 0);
}
