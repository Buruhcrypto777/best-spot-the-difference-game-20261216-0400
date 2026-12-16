# Twin Tides — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Buruhcrypto777/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Buruhcrypto777/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Two paintings hang side by side — an original and its twin. They look the
same at a glance, but a handful of details have quietly changed: a roof
repainted, a lantern vanished, a fish grown, a tent shifted. Find them all
before the clock runs out.

## How to play

Open `game/index.html` in a desktop browser — no build step, no network,
everything is drawn in code on canvas.

- **Click either picture** to mark a difference; both panels get the ring.
- **Keyboard:** arrow keys move the aiming reticle (mirrored on both
  panels), `Enter`/`Space` marks, `H` hint, `P` pause, `R` restart,
  `M` mute.
- **Combo:** finds in quick succession chain ×2, ×3, ×4… for bonus points
  and a climbing chime. A wrong click breaks the chain, costs 50 points
  and 5 seconds, and shakes the paintings.
- **Hints** are limited per level, cost 75 points, cool down for 8 seconds,
  and only ring the neighbourhood — you still have to spot the exact change.
- **Modes:** Timed (beat the clock, leftover seconds become points) or
  Relaxed (no fail state). The **Daily hunt** seeds the same twins for
  everyone that day; every other run is freshly generated.

## The six hunts

Harbor at Dawn (5 differences) → Lantern Night Market (7) → Jungle Temple
Steps (8) → Snowy Village Lane (10) → Desert Oasis Camp (11) → Coral Reef
Twins (13). Each scene is procedurally painted — layered sky, silhouettes,
textured ground and around thirty detailed objects — and each twin is built
by applying fair, well-separated mutations (recolour, vanish, grow, shrink,
shift, flip, extra) from a seeded generator, so hunts never repeat exactly
and markers never overlap. Clearing a level earns 1–3 stars based on
mistakes, hints and time left; stars and best scores persist locally.

## Source layout

- `game/src/levels.js` — the six places, palettes and difficulty curve
- `game/src/scene-builder.js` — seeded scene generation and twin mutations
- `game/src/scene-painter.js` — canvas painting of backdrops and objects
- `game/src/game-state.js` — score, combo, hints, clock and stars
- `game/src/markers-overlay.js` — found rings, hint ring, reticle, popups
- `game/src/hud-view.js` — the big remaining counter and status bar
- `game/src/audio.js` — WebAudio synth (no audio files)
- `game/src/progress-store.js` — local stars and best scores
- `game/src/shot-setups.js` — deterministic `?shot=` screenshot states
- `game/src/main.js` — boot, input and the frame loop

## Handing in

`node main.ts` copies `game/` and `screenshots/` to `/output` (or
`MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the vendored make.fun
library.
