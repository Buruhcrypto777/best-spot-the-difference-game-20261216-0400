// Builds one busy painted scene, then derives its twin by applying a set of
// fair, well-separated mutations. Pure logic: no DOM, fully testable in Node.
import { makeRng } from './rng.js';
import { PANEL_W, PANEL_H, MUTATION_KINDS } from './levels.js';

export const PALETTE = [
  '#e63946', '#f4845f', '#ffd166', '#06d6a0', '#118ab2', '#7b5ea7',
  '#ff6b9d', '#4cc9f0', '#80b918', '#fb8500', '#ffffff', '#3a506b',
];

const CONTRAST = {
  '#e63946': '#06d6a0', '#f4845f': '#118ab2', '#ffd166': '#7b5ea7',
  '#06d6a0': '#e63946', '#118ab2': '#fb8500', '#7b5ea7': '#ffd166',
  '#ff6b9d': '#80b918', '#4cc9f0': '#e63946', '#80b918': '#ff6b9d',
  '#fb8500': '#118ab2', '#ffffff': '#e63946', '#3a506b': '#ffd166',
};

// Rows keep objects grounded in the scene instead of floating at random.
const ROWS = [
  { y: 118, scale: 0.62, count: 5 },
  { y: 205, scale: 0.8, count: 6 },
  { y: 305, scale: 1.0, count: 6 },
  { y: 420, scale: 1.22, count: 5 },
  { y: 505, scale: 1.4, count: 4 },
];

export function buildScene(level, seed) {
  const rng = makeRng(seed);
  const elements = [];
  let id = 0;
  for (const row of ROWS) {
    const slots = rng.shuffle(
      Array.from({ length: row.count }, (_, i) => 55 + (i * (PANEL_W - 110)) / Math.max(1, row.count - 1)),
    );
    for (const baseX of slots) {
      elements.push({
        id: id++,
        kind: rng.pick(level.kinds),
        x: Math.max(48, Math.min(PANEL_W - 48, Math.round(baseX + rng.range(-26, 26)))),
        y: Math.round(row.y + rng.range(-16, 16)),
        size: Math.round(46 * row.scale * rng.range(0.85, 1.18)),
        color: rng.pick(PALETTE),
        flip: rng.chance(0.5) ? -1 : 1,
        stripes: rng.int(0, 3),
        glow: rng.chance(0.35),
      });
    }
  }
  return { elements, decorSeed: (seed ^ 0x9e3779b9) >>> 0 };
}

function farEnough(candidate, chosen, minGap) {
  return chosen.every((c) => Math.hypot(c.x - candidate.x, c.y - candidate.y) >= minGap);
}

export function chooseDifferences(level, scene, seed) {
  // Retry with fresh shuffles until the final marker centres (after shift /
  // extra offsets) are all comfortably apart, so rings never overlap.
  for (let attempt = 0; attempt < 60; attempt++) {
    const diffs = tryChooseDifferences(level, scene, seed, attempt);
    let clean = diffs.length === level.diffs;
    for (let i = 0; i < diffs.length && clean; i++) {
      for (let j = i + 1; j < diffs.length; j++) {
        if (Math.hypot(diffs[i].x - diffs[j].x, diffs[i].y - diffs[j].y) < 78) clean = false;
      }
    }
    if (clean) return diffs;
  }
  return tryChooseDifferences(level, scene, seed, 999);
}

function tryChooseDifferences(level, scene, seed, attempt) {
  const rng = makeRng(((seed ^ 0x51ab3c) + attempt * 2654435761) >>> 0);
  const pool = rng.shuffle(scene.elements.filter((e) => e.y > 70 && e.y < PANEL_H - 24));
  const picked = [];
  for (const gap of [122, 108, 96, 86]) {
    for (const el of pool) {
      if (picked.length >= level.diffs) break;
      if (!picked.includes(el) && farEnough(el, picked, gap)) picked.push(el);
    }
    if (picked.length >= level.diffs) break;
  }
  const kinds = rng.shuffle(MUTATION_KINDS);
  return picked.map((el, i) => {
    const type = kinds[i % kinds.length];
    const diff = { id: i, elementId: el.id, type, x: el.x, y: el.y, radius: 46, found: false };
    if (type === 'shift') { diff.x = el.x + 14; }
    if (type === 'extra') {
      diff.x = Math.max(48, Math.min(PANEL_W - 48, el.x + (el.x < PANEL_W / 2 ? 58 : -58)));
      diff.y = el.y;
      diff.extraKind = rng.pick(level.kinds);
      diff.extraColor = rng.pick(PALETTE);
    }
    return diff;
  });
}

export function twinElements(scene, differences) {
  const byId = new Map(differences.map((d) => [d.elementId, d]));
  const twin = [];
  for (const el of scene.elements) {
    const diff = byId.get(el.id);
    if (!diff) { twin.push({ ...el }); continue; }
    if (diff.type === 'vanish') continue;
    const copy = { ...el };
    if (diff.type === 'recolor') copy.color = CONTRAST[el.color] || '#e63946';
    if (diff.type === 'grow') copy.size = Math.round(el.size * 1.5);
    if (diff.type === 'shrink') copy.size = Math.round(el.size * 0.58);
    if (diff.type === 'shift') copy.x = el.x + 28;
    if (diff.type === 'flip') { copy.flip = -el.flip; copy.stripes = (el.stripes + 2) % 4; }
    twin.push(copy);
    if (diff.type === 'extra') {
      twin.push({
        id: 10000 + diff.id, kind: diff.extraKind, x: diff.x, y: diff.y,
        size: Math.round(el.size * 0.9), color: diff.extraColor,
        flip: el.flip, stripes: 1, glow: true,
      });
    }
  }
  return twin;
}

export function buildLevel(level, seed) {
  const scene = buildScene(level, seed);
  const differences = chooseDifferences(level, scene, seed);
  return { level, seed, left: scene.elements, right: twinElements(scene, differences), differences, decorSeed: scene.decorSeed };
}

export function hitDifference(differences, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of differences) {
    if (diff.found) continue;
    const dist = Math.hypot(diff.x - x, diff.y - y);
    if (dist <= diff.radius && dist < bestDist) { best = diff; bestDist = dist; }
  }
  return best;
}
