// Paints a scene onto a canvas: layered backdrop, distant silhouettes,
// textured ground, then every object with outline, shading and detail.
import { makeRng } from './rng.js';
import { PANEL_W, PANEL_H } from './levels.js';

function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function poly(ctx, points, fill) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function strokeShape(ctx, width = 3) {
  ctx.lineWidth = width; ctx.strokeStyle = 'rgba(23,32,54,0.55)'; ctx.stroke();
}

export function paintBackdrop(ctx, level, decorSeed) {
  const rng = makeRng(decorSeed);
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, level.sky[0]); sky.addColorStop(0.55, level.sky[1]); sky.addColorStop(1, level.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // Sun or moon with a soft halo, plus drifting clouds / bubbles / stars.
  circle(ctx, 512, 74, 54, 'rgba(255,244,190,0.35)');
  circle(ctx, 512, 74, 34, '#fff3b0'); strokeShape(ctx, 2);
  for (let i = 0; i < 26; i++) {
    const x = rng.range(8, PANEL_W - 8), y = rng.range(10, 190), r = rng.range(2, 6);
    circle(ctx, x, y, r, 'rgba(255,255,255,0.75)');
  }
  for (let i = 0; i < 6; i++) {
    const x = rng.range(30, PANEL_W - 90), y = rng.range(28, 130);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (const [dx, dy, r] of [[0, 0, 20], [24, -7, 26], [52, 0, 19]]) circle(ctx, x + dx, y + dy, r, ctx.fillStyle);
  }
  // Far hills / rooftops / dunes silhouette.
  ctx.fillStyle = level.far;
  ctx.beginPath(); ctx.moveTo(0, 252);
  for (let x = 0; x <= PANEL_W; x += 60) ctx.lineTo(x, 196 + rng.range(-34, 30));
  ctx.lineTo(PANEL_W, 300); ctx.lineTo(0, 300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  for (let i = 0; i < 42; i++) ctx.fillRect(rng.range(4, PANEL_W - 10), rng.range(196, 282), 7, 9);
  // Ground with a lit path and scattered texture flecks.
  const ground = ctx.createLinearGradient(0, 292, 0, PANEL_H);
  ground.addColorStop(0, level.ground); ground.addColorStop(1, level.ground2);
  ctx.fillStyle = ground; ctx.fillRect(0, 292, PANEL_W, PANEL_H - 292);
  poly(ctx, [[238, PANEL_H], [322, 300], [372, 300], [452, PANEL_H]], 'rgba(255,246,214,0.30)');
  for (let i = 0; i < 130; i++) {
    ctx.fillStyle = rng.chance(0.5) ? 'rgba(255,255,255,0.20)' : 'rgba(0,0,0,0.14)';
    ctx.fillRect(rng.range(2, PANEL_W - 8), rng.range(300, PANEL_H - 6), rng.range(3, 10), 3);
  }
}

const painters = {
  house(ctx, e) {
    const s = e.size;
    rounded(ctx, -s * 0.55, -s * 0.1, s * 1.1, s * 0.85, 5); ctx.fillStyle = '#fff7e6'; ctx.fill(); strokeShape(ctx);
    poly(ctx, [[-s * 0.68, -s * 0.08], [0, -s * 0.72], [s * 0.68, -s * 0.08]], e.color); strokeShape(ctx);
    rounded(ctx, -s * 0.14, s * 0.28, s * 0.28, s * 0.47, 4); ctx.fillStyle = '#7a4a21'; ctx.fill(); strokeShape(ctx, 2);
    circle(ctx, s * 0.07, s * 0.52, 3, '#ffd166');
    for (const dx of [-0.38, 0.3]) {
      rounded(ctx, s * dx, s * 0.12, s * 0.24, s * 0.24, 3);
      ctx.fillStyle = e.glow ? '#ffe66d' : '#aee7ff'; ctx.fill(); strokeShape(ctx, 2);
      ctx.strokeStyle = 'rgba(23,32,54,0.5)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(s * dx + s * 0.12, s * 0.12); ctx.lineTo(s * dx + s * 0.12, s * 0.36); ctx.stroke();
    }
    ctx.fillStyle = e.color; ctx.fillRect(s * 0.34, -s * 0.62, s * 0.16, s * 0.3); strokeShape(ctx, 2);
  },
  tree(ctx, e) {
    const s = e.size;
    ctx.fillStyle = '#7a4a21'; ctx.fillRect(-s * 0.09, 0, s * 0.18, s * 0.75); strokeShape(ctx, 2);
    for (const [dx, dy, r] of [[0, -s * 0.42, s * 0.46], [-s * 0.34, -s * 0.14, s * 0.32], [s * 0.34, -s * 0.14, s * 0.32]]) {
      circle(ctx, dx, dy, r, e.color === '#ffffff' ? '#2a9d5c' : e.color); strokeShape(ctx);
    }
    for (let i = 0; i < 6; i++) circle(ctx, Math.sin(i * 2.4) * s * 0.32, -s * 0.4 + (i % 3) * s * 0.2, 4.5, '#ff5964');
  },
  pine(ctx, e) {
    const s = e.size;
    ctx.fillStyle = '#6b4226'; ctx.fillRect(-s * 0.08, s * 0.42, s * 0.16, s * 0.34);
    for (let i = 0; i < 3; i++) {
      const w = s * (0.72 - i * 0.16), y = s * 0.5 - i * s * 0.36;
      poly(ctx, [[-w / 2, y], [0, y - s * 0.55], [w / 2, y]], i === 1 ? e.color : '#1e7a4f'); strokeShape(ctx, 2);
      poly(ctx, [[-w * 0.2, y - s * 0.34], [0, y - s * 0.55], [w * 0.2, y - s * 0.34]], '#ffffff');
    }
    circle(ctx, 0, -s * 0.62, 5, '#ffd166');
  },
  palm(ctx, e) {
    const s = e.size;
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = s * 0.13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, s * 0.75); ctx.quadraticCurveTo(s * 0.18, 0, s * 0.3, -s * 0.5); ctx.stroke();
    ctx.strokeStyle = e.color === '#ffffff' ? '#2a9d5c' : e.color; ctx.lineWidth = s * 0.1;
    for (let i = 0; i < 6; i++) {
      const a = -0.3 - i * 0.5;
      ctx.beginPath(); ctx.moveTo(s * 0.3, -s * 0.5);
      ctx.quadraticCurveTo(s * 0.3 + Math.cos(a) * s * 0.5, -s * 0.5 + Math.sin(a) * s * 0.4 - 8,
        s * 0.3 + Math.cos(a) * s * 0.78, -s * 0.5 + Math.sin(a) * s * 0.55 + 16); ctx.stroke();
    }
    circle(ctx, s * 0.22, -s * 0.42, 6, '#7a4a21'); circle(ctx, s * 0.38, -s * 0.4, 6, '#7a4a21');
  },
  boat(ctx, e) {
    const s = e.size;
    poly(ctx, [[-s * 0.65, s * 0.3], [s * 0.65, s * 0.3], [s * 0.42, s * 0.72], [-s * 0.42, s * 0.72]], e.color); strokeShape(ctx);
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(-s * 0.65, s * 0.3, s * 1.3, 6);
    ctx.strokeStyle = '#5b3a1a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, s * 0.3); ctx.lineTo(0, -s * 0.72); ctx.stroke();
    poly(ctx, [[3, -s * 0.7], [3, s * 0.22], [s * 0.52, s * 0.22]], '#ffffff'); strokeShape(ctx, 2);
    poly(ctx, [[-3, -s * 0.58], [-3, s * 0.22], [-s * 0.4, s * 0.22]], e.glow ? '#ffd166' : '#ffe8d6'); strokeShape(ctx, 2);
    poly(ctx, [[0, -s * 0.72], [s * 0.3, -s * 0.62], [0, -s * 0.52]], '#e63946');
    for (const dx of [-0.3, 0, 0.3]) circle(ctx, s * dx, s * 0.5, 4.5, '#fff3b0');
  },
  lamp(ctx, e) {
    const s = e.size;
    ctx.strokeStyle = '#26324a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, s * 0.78); ctx.lineTo(0, -s * 0.5); ctx.quadraticCurveTo(0, -s * 0.72, s * 0.3, -s * 0.7); ctx.stroke();
    if (e.glow) circle(ctx, s * 0.34, -s * 0.52, s * 0.34, 'rgba(255,214,102,0.35)');
    circle(ctx, s * 0.34, -s * 0.52, s * 0.19, e.color); strokeShape(ctx, 2);
    ctx.fillStyle = '#26324a'; ctx.fillRect(-s * 0.18, s * 0.74, s * 0.36, 7);
  },
  lantern(ctx, e) {
    const s = e.size;
    ctx.strokeStyle = 'rgba(23,32,54,0.7)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.85); ctx.lineTo(0, -s * 0.42); ctx.stroke();
    if (e.glow) circle(ctx, 0, 0, s * 0.62, 'rgba(255,209,102,0.30)');
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.42, s * 0.52, 0, 0, Math.PI * 2);
    ctx.fillStyle = e.color; ctx.fill(); strokeShape(ctx);
    ctx.strokeStyle = 'rgba(23,32,54,0.35)'; ctx.lineWidth = 2;
    for (const k of [-0.55, 0, 0.55]) {
      ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(k) * s * 0.42 + 3, s * 0.52, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#ffd166'; ctx.fillRect(-s * 0.16, -s * 0.58, s * 0.32, 7); ctx.fillRect(-s * 0.16, s * 0.5, s * 0.32, 7);
    ctx.strokeStyle = '#e63946'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, s * 0.57); ctx.lineTo(0, s * 0.85); ctx.stroke();
  },
  stall(ctx, e) {
    const s = e.size;
    rounded(ctx, -s * 0.6, s * 0.05, s * 1.2, s * 0.68, 4); ctx.fillStyle = '#8a5a2b'; ctx.fill(); strokeShape(ctx);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#ffffff' : e.color;
      ctx.beginPath();
      ctx.moveTo(-s * 0.72 + i * s * 0.29, -s * 0.12); ctx.lineTo(-s * 0.58 + i * s * 0.29, -s * 0.55);
      ctx.lineTo(-s * 0.29 + i * s * 0.29, -s * 0.55); ctx.lineTo(-s * 0.43 + i * s * 0.29, -s * 0.12);
      ctx.closePath(); ctx.fill(); strokeShape(ctx, 1.5);
    }
    for (let i = 0; i < 4; i++) circle(ctx, -s * 0.4 + i * s * 0.27, s * 0.34, s * 0.11, ['#ff5964', '#ffd166', '#06d6a0', '#ff9f1c'][i]);
    ctx.fillStyle = '#5b3a1a'; ctx.fillRect(-s * 0.64, -s * 0.12, 5, s * 0.85); ctx.fillRect(s * 0.58, -s * 0.12, 5, s * 0.85);
  },
  umbrella(ctx, e) {
    const s = e.size;
    ctx.strokeStyle = '#5b3a1a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.2); ctx.lineTo(s * 0.08, s * 0.78); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(0, -s * 0.62);
      ctx.arc(0, -s * 0.18, s * 0.68, Math.PI + (i * Math.PI) / 4, Math.PI + ((i + 1) * Math.PI) / 4);
      ctx.closePath(); ctx.fillStyle = i % 2 ? '#ffffff' : e.color; ctx.fill(); strokeShape(ctx, 2);
    }
    circle(ctx, 0, -s * 0.66, 5, '#ffd166');
  },
  balloon(ctx, e) {
    const s = e.size;
    ctx.strokeStyle = 'rgba(23,32,54,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, s * 0.28); ctx.quadraticCurveTo(s * 0.16, s * 0.55, 0, s * 0.85); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -s * 0.22, s * 0.42, s * 0.52, 0, 0, Math.PI * 2);
    ctx.fillStyle = e.color; ctx.fill(); strokeShape(ctx);
    ctx.beginPath(); ctx.ellipse(-s * 0.15, -s * 0.42, s * 0.13, s * 0.22, -0.4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill();
    poly(ctx, [[-6, s * 0.3], [6, s * 0.3], [0, s * 0.44]], e.color); strokeShape(ctx, 1.5);
    if (e.stripes) { ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(-s * 0.4, -s * 0.28, s * 0.8, 7); }
  },
  crate(ctx, e) {
    const s = e.size;
    rounded(ctx, -s * 0.5, -s * 0.32, s, s * 0.95, 4); ctx.fillStyle = e.color; ctx.fill(); strokeShape(ctx);
    ctx.strokeStyle = 'rgba(23,32,54,0.45)'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, -s * 0.32); ctx.lineTo(s * 0.5, s * 0.63);
    ctx.moveTo(s * 0.5, -s * 0.32); ctx.lineTo(-s * 0.5, s * 0.63);
    ctx.moveTo(-s * 0.5, s * 0.15); ctx.lineTo(s * 0.5, s * 0.15); ctx.stroke();
    circle(ctx, 0, s * 0.15, 5, '#ffd166');
  },
  bird(ctx, e) {
    const s = e.size;
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.5, s * 0.34, -0.15, 0, Math.PI * 2);
    ctx.fillStyle = e.color; ctx.fill(); strokeShape(ctx);
    circle(ctx, s * 0.42, -s * 0.3, s * 0.24, e.color); strokeShape(ctx, 2);
    poly(ctx, [[s * 0.62, -s * 0.32], [s * 0.88, -s * 0.22], [s * 0.6, -s * 0.14]], '#fb8500');
    circle(ctx, s * 0.48, -s * 0.36, 4, '#172036'); circle(ctx, s * 0.5, -s * 0.38, 1.6, '#ffffff');
    ctx.beginPath(); ctx.ellipse(-s * 0.08, -s * 0.02, s * 0.3, s * 0.18, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.fill(); strokeShape(ctx, 2);
    poly(ctx, [[-s * 0.45, 0], [-s * 0.85, -s * 0.28], [-s * 0.78, s * 0.14]], e.color); strokeShape(ctx, 2);
    ctx.strokeStyle = '#fb8500'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-4, s * 0.32); ctx.lineTo(-4, s * 0.55); ctx.moveTo(8, s * 0.32); ctx.lineTo(8, s * 0.55); ctx.stroke();
  },
  temple(ctx, e) {
    const s = e.size;
    for (let i = 0; i < 3; i++) {
      const w = s * (1.25 - i * 0.3), y = s * 0.62 - i * s * 0.38;
      rounded(ctx, -w / 2, y - s * 0.36, w, s * 0.38, 3);
      ctx.fillStyle = i === 1 ? e.color : '#d9c7a7'; ctx.fill(); strokeShape(ctx, 2);
    }
    poly(ctx, [[-s * 0.34, -s * 0.5], [0, -s * 0.95], [s * 0.34, -s * 0.5]], '#8a6d3b'); strokeShape(ctx, 2);
    circle(ctx, 0, -s * 0.98, 6, '#ffd166');
    rounded(ctx, -s * 0.13, s * 0.2, s * 0.26, s * 0.42, 8); ctx.fillStyle = '#3a2a18'; ctx.fill();
    for (const dx of [-0.42, 0.42]) circle(ctx, s * dx, s * 0.42, 5, e.glow ? '#ffe66d' : '#aee7ff');
  },
  flower(ctx, e) {
    const s = e.size;
    ctx.strokeStyle = '#2a9d5c'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, s * 0.8); ctx.quadraticCurveTo(s * 0.12, s * 0.3, 0, -s * 0.1); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-s * 0.2, s * 0.42, s * 0.22, s * 0.1, -0.6, 0, Math.PI * 2);
    ctx.fillStyle = '#2a9d5c'; ctx.fill();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(ctx, Math.cos(a) * s * 0.3, -s * 0.28 + Math.sin(a) * s * 0.3, s * 0.24, e.color); strokeShape(ctx, 2);
    }
    circle(ctx, 0, -s * 0.28, s * 0.2, '#ffd166'); strokeShape(ctx, 2);
    circle(ctx, -4, -s * 0.32, 2.5, '#7a4a21'); circle(ctx, 5, -s * 0.24, 2.5, '#7a4a21');
  },
  tent(ctx, e) {
    const s = e.size;
    poly(ctx, [[-s * 0.75, s * 0.7], [0, -s * 0.65], [s * 0.75, s * 0.7]], e.color); strokeShape(ctx);
    poly(ctx, [[0, -s * 0.65], [s * 0.75, s * 0.7], [s * 0.18, s * 0.7]], 'rgba(0,0,0,0.18)');
    poly(ctx, [[-s * 0.24, s * 0.7], [0, -s * 0.08], [s * 0.24, s * 0.7]], '#2b2118');
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.65); ctx.lineTo(0, -s * 0.92); ctx.stroke();
    poly(ctx, [[0, -s * 0.92], [s * 0.34, -s * 0.82], [0, -s * 0.72]], '#e63946');
    for (let i = 0; i < e.stripes; i++) { ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(-s * 0.5 + i * 8, s * 0.34 + i * 4, s * 0.34, 5); }
  },
  snowman(ctx, e) {
    const s = e.size;
    circle(ctx, 0, s * 0.42, s * 0.44, '#ffffff'); strokeShape(ctx);
    circle(ctx, 0, -s * 0.28, s * 0.32, '#ffffff'); strokeShape(ctx);
    ctx.fillStyle = e.color; ctx.fillRect(-s * 0.34, -s * 0.62, s * 0.68, 8);
    ctx.fillRect(-s * 0.22, -s * 0.92, s * 0.44, s * 0.32); strokeShape(ctx, 2);
    circle(ctx, -s * 0.11, -s * 0.34, 3.5, '#172036'); circle(ctx, s * 0.11, -s * 0.34, 3.5, '#172036');
    poly(ctx, [[0, -s * 0.28], [s * 0.34, -s * 0.2], [0, -s * 0.16]], '#fb8500');
    ctx.fillStyle = '#e63946'; ctx.fillRect(-s * 0.3, -s * 0.02, s * 0.6, 9);
    for (const dy of [0.3, 0.5]) circle(ctx, 0, s * dy, 4, '#172036');
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-s * 0.36, s * 0.3); ctx.lineTo(-s * 0.78, -s * 0.05);
    ctx.moveTo(s * 0.36, s * 0.3); ctx.lineTo(s * 0.78, -s * 0.12); ctx.stroke();
  },
  cactus(ctx, e) {
    const s = e.size;
    ctx.fillStyle = e.color === '#ffffff' ? '#2a9d5c' : e.color;
    rounded(ctx, -s * 0.18, -s * 0.75, s * 0.36, s * 1.5, s * 0.18); ctx.fill(); strokeShape(ctx);
    rounded(ctx, -s * 0.58, -s * 0.3, s * 0.24, s * 0.62, s * 0.12); ctx.fill(); strokeShape(ctx, 2);
    rounded(ctx, s * 0.34, -s * 0.5, s * 0.24, s * 0.72, s * 0.12); ctx.fill(); strokeShape(ctx, 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
    for (const dx of [-0.08, 0.08]) { ctx.beginPath(); ctx.moveTo(s * dx, -s * 0.65); ctx.lineTo(s * dx, s * 0.65); ctx.stroke(); }
    circle(ctx, 0, -s * 0.82, s * 0.16, '#ff6b9d'); strokeShape(ctx, 2);
    circle(ctx, 0, -s * 0.82, 4, '#ffd166');
  },
  fish(ctx, e) {
    const s = e.size;
    poly(ctx, [[-s * 0.35, 0], [-s * 0.85, -s * 0.42], [-s * 0.8, s * 0.42]], e.color); strokeShape(ctx, 2);
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.58, s * 0.36, 0, 0, Math.PI * 2);
    ctx.fillStyle = e.color; ctx.fill(); strokeShape(ctx);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 2 + (e.stripes % 2); i++) ctx.fillRect(-s * 0.25 + i * s * 0.24, -s * 0.33, 8, s * 0.66);
    circle(ctx, s * 0.36, -s * 0.1, 5, '#172036'); circle(ctx, s * 0.38, -s * 0.13, 2, '#ffffff');
    ctx.strokeStyle = '#172036'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(s * 0.48, s * 0.08, 7, 0.3, 2.4); ctx.stroke();
    poly(ctx, [[-s * 0.05, -s * 0.3], [s * 0.18, -s * 0.58], [s * 0.3, -s * 0.26]], 'rgba(255,255,255,0.7)'); strokeShape(ctx, 1.5);
    for (const [dx, dy, r] of [[0.72, -0.4, 5], [0.86, -0.62, 7]]) circle(ctx, s * dx, s * dy, r, 'rgba(255,255,255,0.55)');
  },
  coral(ctx, e) {
    const s = e.size;
    ctx.strokeStyle = e.color; ctx.lineCap = 'round';
    const branch = (x, y, len, angle, width, depth) => {
      if (!depth) { circle(ctx, x, y, width * 0.9, '#ffd166'); return; }
      const nx = x + Math.cos(angle) * len, ny = y + Math.sin(angle) * len;
      ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
      branch(nx, ny, len * 0.72, angle - 0.45, width * 0.72, depth - 1);
      branch(nx, ny, len * 0.72, angle + 0.4, width * 0.72, depth - 1);
    };
    branch(0, s * 0.75, s * 0.55, -Math.PI / 2, 11, 3);
    ctx.fillStyle = '#c9a86a'; ctx.beginPath(); ctx.ellipse(0, s * 0.78, s * 0.5, 9, 0, 0, Math.PI * 2); ctx.fill();
  },
  shell(ctx, e) {
    const s = e.size;
    ctx.beginPath(); ctx.arc(0, s * 0.45, s * 0.58, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = e.color; ctx.fill(); strokeShape(ctx);
    ctx.strokeStyle = 'rgba(23,32,54,0.4)'; ctx.lineWidth = 2.5;
    for (let i = 0; i <= 4; i++) {
      const a = Math.PI + (i / 4) * Math.PI;
      ctx.beginPath(); ctx.moveTo(0, s * 0.45); ctx.lineTo(Math.cos(a) * s * 0.58, s * 0.45 + Math.sin(a) * s * 0.58); ctx.stroke();
    }
    circle(ctx, 0, s * 0.3, s * 0.17, '#ffffff'); strokeShape(ctx, 2);
    circle(ctx, -4, s * 0.24, 3.5, 'rgba(255,255,255,0.9)');
  },
};

export function paintElement(ctx, element) {
  ctx.save();
  ctx.translate(element.x, element.y);
  ctx.scale(element.flip || 1, 1);
  ctx.fillStyle = 'rgba(20,28,48,0.22)';
  ctx.beginPath(); ctx.ellipse(0, element.size * 0.8, element.size * 0.55, 8, 0, 0, Math.PI * 2); ctx.fill();
  (painters[element.kind] || painters.crate)(ctx, element);
  ctx.restore();
}

export function paintScene(ctx, level, elements, decorSeed) {
  paintBackdrop(ctx, level, decorSeed);
  for (const element of [...elements].sort((a, b) => a.y - b.y)) paintElement(ctx, element);
  const vignette = ctx.createRadialGradient(300, 270, 240, 300, 270, 470);
  vignette.addColorStop(0, 'rgba(0,0,0,0)'); vignette.addColorStop(1, 'rgba(10,16,36,0.20)');
  ctx.fillStyle = vignette; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}
