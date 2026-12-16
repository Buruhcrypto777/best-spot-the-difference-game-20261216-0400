// Twin Tides boot and frame loop: wires the paintings, input, sound and
// overlays together. Clicking either picture marks both; the keyboard
// reticle mirrors across the twins so aiming works on whichever you watch.
import { LEVELS, PANEL_W, PANEL_H, levelByIndex } from './levels.js';
import { createGame, guessAt, requestHint, tickClock, starRating, remaining } from './game-state.js';
import { paintScene } from './scene-painter.js';
import { drawFoundRing, drawHintRing, drawWrongCross, drawAimReticle, drawFloatingScore } from './markers-overlay.js';
import { createSoundBank } from './audio.js';
import { loadProgress, saveProgress, recordWin } from './progress-store.js';
import { grabHud, renderHud, announce } from './hud-view.js';
import { parseShotParams, SHOT_PLANS, applyShotPlan } from './shot-setups.js';
import { dailySeed, hashSeedText } from './rng.js';

const hud = grabHud(document);
const canvases = [document.getElementById('leftPanel'), document.getElementById('rightPanel')];
const contexts = canvases.map((c) => c.getContext('2d'));
const overlay = document.getElementById('overlay');
const overlayCard = document.getElementById('overlayCard');
const sound = createSoundBank();
const progress = loadProgress();

let game = null;
let paused = false;
let aim = { x: PANEL_W / 2, y: PANEL_H / 2 };
let aimVisible = false;
let wrongMarks = [];
let scorePops = [];
let poppedAt = new Map();
let lastFrame = performance.now();
let lastTickSecond = -1;
let transitionUntil = 0;

function startLevel(levelIndex, seed, mode = progress.mode || 'timed') {
  game = createGame({ level: levelByIndex(levelIndex), levelIndex, seed, mode });
  paused = false;
  wrongMarks = []; scorePops = []; poppedAt = new Map();
  transitionUntil = performance.now() + 450;
  hideOverlay();
  markLevelButtons();
  announce(hud, `${game.level.name}. Find ${game.differences.length} differences.`);
  renderHud(hud, game, progress, performance.now());
}

function randomSeed() {
  return (Math.random() * 0xffffffff) >>> 0;
}

function markLevelButtons() {
  document.querySelectorAll('.levelBtn').forEach((btn, i) => {
    btn.classList.toggle('current', game && i === game.levelIndex);
    const stars = progress.stars[LEVELS[i].id] || 0;
    btn.textContent = `${i + 1}${stars ? ' ' + '★'.repeat(stars) : ''}`;
    btn.title = `${LEVELS[i].name} — ${LEVELS[i].diffs} differences`;
  });
}

function buildLevelButtons() {
  const holder = document.getElementById('levelButtons');
  LEVELS.forEach((level, i) => {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'levelBtn ghost';
    btn.addEventListener('click', () => { sound.unlock(); startLevel(i, randomSeed()); });
    holder.appendChild(btn);
  });
}

function showOverlay(html) {
  overlayCard.innerHTML = html;
  overlay.classList.add('show');
}
function hideOverlay() { overlay.classList.remove('show'); }

function showWinCard() {
  const stars = starRating(game);
  recordWin(progress, game.level.id, stars, game.score);
  markLevelButtons();
  const starRow = [1, 2, 3].map((n) => (n <= stars ? '★' : '<span class="dim">★</span>')).join('');
  const isLast = game.levelIndex >= LEVELS.length - 1;
  showOverlay(`
    <h2>${isLast ? '🏆 Twin Master!' : '🎉 Level complete!'}</h2>
    <div class="stars">${starRow}</div>
    <p>${game.level.name} cleared — all ${game.differences.length} differences found!<br>
    Score <b>${game.score.toLocaleString('en-US')}</b> · best combo ×${game.bestCombo} ·
    ${game.mistakes} wrong clicks · ${game.hintsUsed} hints used</p>
    <div class="row">
      ${isLast ? '' : '<button id="nextBtn" type="button">Next level ▶</button>'}
      <button id="againBtn" type="button" class="ghost">↻ Play again</button>
    </div>`);
  const next = document.getElementById('nextBtn');
  if (next) next.addEventListener('click', () => startLevel(game.levelIndex + 1, randomSeed()));
  document.getElementById('againBtn').addEventListener('click', () => startLevel(game.levelIndex, randomSeed()));
  announce(hud, `Level complete. ${stars} stars. Score ${game.score}.`);
}

function showLoseCard() {
  showOverlay(`
    <h2>⏰ Time up!</h2>
    <p>${remaining(game)} difference${remaining(game) === 1 ? '' : 's'} stayed hidden in ${game.level.name}.<br>
    Score <b>${game.score.toLocaleString('en-US')}</b> · found ${game.found}/${game.differences.length}</p>
    <div class="row">
      <button id="retryBtn" type="button">↻ Try again</button>
      <button id="relaxBtn" type="button" class="ghost">🌿 Relaxed mode</button>
    </div>`);
  document.getElementById('retryBtn').addEventListener('click', () => startLevel(game.levelIndex, randomSeed()));
  document.getElementById('relaxBtn').addEventListener('click', () => {
    progress.mode = 'relaxed'; saveProgress(progress); syncModeButton();
    startLevel(game.levelIndex, randomSeed(), 'relaxed');
  });
  announce(hud, `Time up. ${remaining(game)} differences remained.`);
}

function showPauseCard() {
  showOverlay(`
    <h2>⏸ Paused</h2>
    <p>${game.level.name} — ${remaining(game)} differences still hiding.<br>The clock is frozen; take a breath.</p>
    <div class="row"><button id="resumeBtn" type="button">▶ Resume</button></div>`);
  document.getElementById('resumeBtn').addEventListener('click', togglePause);
}

function togglePause() {
  if (!game || game.status !== 'playing') return;
  paused = !paused;
  document.getElementById('pauseBtn').textContent = paused ? '▶ Resume' : '⏸ Pause';
  if (paused) showPauseCard(); else hideOverlay();
}

function handleGuess(x, y) {
  if (!game || paused || game.status !== 'playing') return;
  sound.unlock();
  const now = performance.now();
  const outcome = guessAt(game, x, y, now);
  if (outcome.result === 'found') {
    poppedAt.set(outcome.diff.id, now);
    scorePops.push({ x: outcome.diff.x, y: outcome.diff.y, text: `+${outcome.gained}`, at: now });
    sound.found(outcome.combo);
    announce(hud, `Found! ${remaining(game)} left.`);
    if (game.status === 'won') { sound.fanfare(); setTimeout(showWinCard, 650); }
  } else if (outcome.result === 'wrong') {
    wrongMarks.push({ x, y, at: now });
    sound.wrong();
    canvases.forEach((c) => { c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); });
    announce(hud, `Not a difference. ${remaining(game)} left.`);
    if (game.status === 'lost') { sound.lose(); setTimeout(showLoseCard, 500); }
  }
  renderHud(hud, game, progress, now);
}

function useHint() {
  if (!game || paused) return;
  sound.unlock();
  const result = requestHint(game, performance.now());
  if (result.ok) { sound.hint(); announce(hud, 'Hint ring shown. Search inside it.'); }
  renderHud(hud, game, progress, performance.now());
}

function panelPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}

canvases.forEach((canvas) => {
  canvas.addEventListener('pointerdown', (event) => {
    const point = panelPoint(canvas, event);
    aim = point; aimVisible = false;
    handleGuess(point.x, point.y);
  });
  canvas.addEventListener('pointermove', (event) => { aim = panelPoint(canvas, event); });
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 42 : 18;
  if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(key)) event.preventDefault();
  if (key === 'arrowleft') { aim.x = Math.max(16, aim.x - step); aimVisible = true; }
  else if (key === 'arrowright') { aim.x = Math.min(PANEL_W - 16, aim.x + step); aimVisible = true; }
  else if (key === 'arrowup') { aim.y = Math.max(16, aim.y - step); aimVisible = true; }
  else if (key === 'arrowdown') { aim.y = Math.min(PANEL_H - 16, aim.y + step); aimVisible = true; }
  else if (key === 'enter' || key === ' ') { aimVisible = true; handleGuess(aim.x, aim.y); }
  else if (key === 'h') useHint();
  else if (key === 'p') togglePause();
  else if (key === 'r' && game) startLevel(game.levelIndex, randomSeed());
  else if (key === 'm') toggleMute();
});

function toggleMute() {
  const muted = sound.toggleMute();
  progress.muted = muted; saveProgress(progress);
  const btn = document.getElementById('muteBtn');
  btn.textContent = muted ? '🔇 Muted' : '🔊 Sound';
  btn.setAttribute('aria-pressed', String(muted));
}

function syncModeButton() {
  document.getElementById('modeBtn').textContent =
    `Mode: ${(progress.mode || 'timed') === 'timed' ? 'Timed' : 'Relaxed'}`;
}

document.getElementById('hintBtn').addEventListener('click', useHint);
document.getElementById('pauseBtn').addEventListener('click', togglePause);
document.getElementById('restartBtn').addEventListener('click', () => game && startLevel(game.levelIndex, randomSeed()));
document.getElementById('dailyBtn').addEventListener('click', () => {
  sound.unlock();
  const index = hashSeedText(String(dailySeed())) % LEVELS.length;
  startLevel(index, dailySeed());
  game.message = '📅 Daily hunt — same twins for everyone today!';
});
document.getElementById('modeBtn').addEventListener('click', () => {
  progress.mode = (progress.mode || 'timed') === 'timed' ? 'relaxed' : 'timed';
  saveProgress(progress); syncModeButton();
  if (game) startLevel(game.levelIndex, game.seed, progress.mode);
});
document.getElementById('muteBtn').addEventListener('click', toggleMute);
if (progress.muted) toggleMute();
syncModeButton();
buildLevelButtons();

function drawPanel(ctx, elements, now) {
  paintScene(ctx, game.level, elements, game.decorSeed);
  for (const diff of game.differences) {
    if (diff.found) drawFoundRing(ctx, diff, now, poppedAt.get(diff.id));
  }
  if (game.hintTarget && now < game.hintTarget.until) drawHintRing(ctx, game.hintTarget, now);
  wrongMarks = wrongMarks.filter((mark) => drawWrongCross(ctx, mark, now));
  scorePops = scorePops.filter((pop) => drawFloatingScore(ctx, pop, now));
  if (aimVisible && game.status === 'playing' && !paused) drawAimReticle(ctx, aim, now);
  if (now < transitionUntil) {
    const t = 1 - (transitionUntil - now) / 450;
    ctx.fillStyle = `rgba(13,22,40,${0.55 * (1 - t)})`;
    ctx.fillRect(0, 0, PANEL_W, PANEL_H);
    ctx.font = '900 44px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = `rgba(255,248,234,${Math.min(1, t * 1.6)})`;
    ctx.fillText(game.level.name, PANEL_W / 2, PANEL_H / 2);
  }
}

function frame(now) {
  const delta = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (game) {
    if (!paused && game.status === 'playing' && !shotMode) {
      const before = game.status;
      tickClock(game, delta);
      const whole = Math.ceil(game.secondsLeft);
      if (game.mode === 'timed' && whole <= 10 && whole !== lastTickSecond && whole > 0) {
        lastTickSecond = whole; sound.tick();
      }
      if (before === 'playing' && game.status === 'lost') { sound.lose(); showLoseCard(); }
    }
    drawPanel(contexts[0], game.left, now);
    drawPanel(contexts[1], game.right, now);
    renderHud(hud, game, progress, now);
  }
  requestAnimationFrame(frame);
}

// Boot: a shot setup for screenshots, otherwise level one with a fresh seed.
const shotMode = parseShotParams(window.location.search);
if (shotMode && SHOT_PLANS[shotMode.shot]) {
  const plan = SHOT_PLANS[shotMode.shot];
  startLevel(plan.levelIndex, shotMode.seed, 'timed');
  applyShotPlan(game, plan, performance.now());
  transitionUntil = 0;
  game.differences.filter((d) => d.found).forEach((d) => poppedAt.set(d.id, performance.now() - 1000));
  if (game.status === 'won') showWinCard();
  renderHud(hud, game, progress, performance.now());
} else {
  startLevel(0, randomSeed());
}
requestAnimationFrame(frame);
