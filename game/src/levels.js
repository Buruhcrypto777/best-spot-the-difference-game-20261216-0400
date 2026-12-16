// The six hunts of Twin Tides. Each level is a different painted place,
// with more differences, a tighter clock and subtler tricks than the last.

export const PANEL_W = 600;
export const PANEL_H = 540;

export const LEVELS = [
  {
    id: 'harbor', name: 'Harbor at Dawn', diffs: 5, seconds: 150, hints: 3,
    kinds: ['boat', 'house', 'lamp', 'tree', 'balloon', 'umbrella', 'crate', 'bird'],
    sky: ['#ffd9a0', '#ff9e7d', '#7ec8e3'], far: '#5b7fa6', ground: '#2e7d9b', ground2: '#1f5f7a',
    accent: '#ff5964',
  },
  {
    id: 'market', name: 'Lantern Night Market', diffs: 7, seconds: 170, hints: 3,
    kinds: ['stall', 'lantern', 'house', 'umbrella', 'crate', 'tree', 'balloon', 'lamp'],
    sky: ['#1d2a6b', '#3b2a7a', '#7a3b8f'], far: '#241a4d', ground: '#4a2c5a', ground2: '#38204a',
    accent: '#ffd166',
  },
  {
    id: 'jungle', name: 'Jungle Temple Steps', diffs: 8, seconds: 180, hints: 3,
    kinds: ['tree', 'temple', 'lantern', 'bird', 'flower', 'crate', 'tent', 'balloon'],
    sky: ['#b8f1cc', '#6fd3a7', '#2a9d8f'], far: '#1d6f5f', ground: '#2f7d4f', ground2: '#22603c',
    accent: '#ffb703',
  },
  {
    id: 'snow', name: 'Snowy Village Lane', diffs: 10, seconds: 200, hints: 3,
    kinds: ['house', 'pine', 'snowman', 'lamp', 'tree', 'crate', 'bird', 'lantern'],
    sky: ['#dbeafe', '#93c5fd', '#e0f2fe'], far: '#7aa5c9', ground: '#f4f9ff', ground2: '#d7e9f7',
    accent: '#e63946',
  },
  {
    id: 'oasis', name: 'Desert Oasis Camp', diffs: 11, seconds: 210, hints: 2,
    kinds: ['cactus', 'tent', 'palm', 'crate', 'lantern', 'bird', 'flower', 'umbrella'],
    sky: ['#ffe5b4', '#ffb26b', '#ff7e67'], far: '#c96f4a', ground: '#f2c879', ground2: '#e0aa54',
    accent: '#118ab2',
  },
  {
    id: 'reef', name: 'Coral Reef Twins', diffs: 13, seconds: 240, hints: 2,
    kinds: ['fish', 'coral', 'shell', 'boat', 'flower', 'lantern', 'bird', 'balloon'],
    sky: ['#67e8f9', '#22a6c9', '#155e8a'], far: '#0f4c75', ground: '#f7e3b0', ground2: '#e8cf92',
    accent: '#ff6b9d',
  },
];

export const MUTATION_KINDS = ['recolor', 'vanish', 'grow', 'shrink', 'shift', 'flip', 'extra'];

export function levelByIndex(index) {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, index))];
}
