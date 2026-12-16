// Deterministic screenshot setups via ?shot=…&seed=… so the cover shows a
// real mid-hunt moment: rings on found differences, several still hidden,
// and the big remaining counter. Normal play never takes this path.

export function parseShotParams(search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  if (!shot) return null;
  return { shot, seed: Number(params.get('seed')) || 7 };
}

export const SHOT_PLANS = {
  cover: { levelIndex: 1, preFound: 3, secondsLeft: 96, combo: 3, score: 1240, hint: false },
  hard: { levelIndex: 5, preFound: 5, secondsLeft: 118, combo: 2, score: 2180, hint: false },
  hint: { levelIndex: 2, preFound: 4, secondsLeft: 74, combo: 4, score: 1675, hint: true },
  win: { levelIndex: 3, preFound: 999, secondsLeft: 83, combo: 5, score: 3420, hint: false },
};

export function applyShotPlan(game, plan, nowMs) {
  const count = Math.min(plan.preFound, game.differences.length);
  game.differences.slice(0, count).forEach((diff) => { diff.found = true; });
  game.found = count;
  game.score = plan.score;
  game.combo = plan.combo;
  game.bestCombo = Math.max(plan.combo, 3);
  game.secondsLeft = plan.secondsLeft;
  game.lastFindAt = nowMs;
  if (plan.hint) {
    const open = game.differences.find((d) => !d.found);
    if (open) {
      game.hintTarget = {
        id: open.id,
        x: Math.max(112, Math.min(488, open.x + 30)),
        y: Math.max(118, Math.min(422, open.y - 22)),
        until: nowMs + 600000,
      };
      game.hintsLeft = Math.max(0, game.hintsLeft - 1);
      game.hintsUsed = 1;
      game.message = 'Hint: search inside the golden ring';
    }
  } else if (count >= game.differences.length) {
    game.status = 'won';
    game.message = 'Every difference found!';
  } else {
    game.message = `Combo ×${plan.combo} — keep hunting!`;
  }
  return game;
}
