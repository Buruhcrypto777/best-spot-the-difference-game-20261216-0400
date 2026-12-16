// Keeps the big readable HUD in sync with the hunt: remaining counter,
// found tally, combo flame, score, clock and the pressure bar.
import { remaining, formatClock } from './game-state.js';
import { totalStars } from './progress-store.js';

export function grabHud(documentRef) {
  const byId = (id) => documentRef.getElementById(id);
  return {
    remainingCount: byId('remainingCount'), foundCount: byId('foundCount'),
    comboValue: byId('comboValue'), comboStat: byId('comboStat'),
    scoreValue: byId('scoreValue'), timerValue: byId('timerValue'),
    timerStat: byId('timerStat'), timerBar: byId('timerBar'),
    message: byId('message'), hintsLeft: byId('hintsLeft'), hintBtn: byId('hintBtn'),
    levelKicker: byId('levelKicker'), levelTitle: byId('levelTitle'),
    liveStatus: byId('liveStatus'), progressLine: byId('progressLine'),
  };
}

export function renderHud(hud, game, progress, nowMs) {
  const left = remaining(game);
  hud.remainingCount.textContent = String(left);
  hud.foundCount.textContent = `${game.found}/${game.differences.length}`;
  hud.comboValue.textContent = `×${Math.max(1, game.combo)}`;
  hud.comboStat.classList.toggle('hot', game.combo >= 2);
  hud.scoreValue.textContent = game.score.toLocaleString('en-US');
  const shown = game.mode === 'timed' ? game.secondsLeft : game.elapsed;
  hud.timerValue.textContent = formatClock(shown);
  const low = game.mode === 'timed' && game.secondsLeft <= 20 && game.status === 'playing';
  hud.timerStat.classList.toggle('danger', low);
  const fraction = game.mode === 'timed'
    ? Math.max(0, Math.min(1, game.secondsLeft / game.level.seconds)) : 1;
  hud.timerBar.style.width = `${fraction * 100}%`;
  hud.timerBar.classList.toggle('low', fraction < 0.25);
  hud.message.textContent = game.message;
  hud.hintsLeft.textContent = String(game.hintsLeft);
  const cooling = nowMs < game.hintReadyAt;
  hud.hintBtn.disabled = game.hintsLeft <= 0 || cooling || game.status !== 'playing';
  hud.hintBtn.firstChild.textContent = cooling
    ? `💡 Hint ready in ${Math.ceil((game.hintReadyAt - nowMs) / 1000)}s (`
    : '💡 Hint (';
  hud.levelKicker.textContent = `Level ${game.levelIndex + 1} of 6 · ${game.mode === 'timed' ? 'Timed' : 'Relaxed'}`;
  hud.levelTitle.textContent = game.level.name;
  hud.progressLine.textContent = `★ ${totalStars(progress)} / 18 stars collected`;
}

export function announce(hud, text) {
  hud.liveStatus.textContent = text;
}
