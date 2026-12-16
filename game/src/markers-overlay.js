// Everything drawn above the paintings: found rings with a satisfying pop,
// the golden hint ring, wrong-click crosses and the keyboard aiming reticle.

export function drawFoundRing(ctx, diff, nowMs, poppedAt) {
  const age = poppedAt ? Math.min(1, (nowMs - poppedAt) / 380) : 1;
  const ease = 1 - Math.pow(1 - age, 3);
  const radius = 40 * (1.55 - 0.55 * ease);
  ctx.save();
  ctx.beginPath(); ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
  ctx.lineWidth = 11; ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.stroke();
  ctx.beginPath(); ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
  ctx.lineWidth = 6; ctx.strokeStyle = '#22e07a'; ctx.stroke();
  // Sparkles burst outward while the ring settles.
  if (age < 1) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + age;
      const d = radius + 8 + age * 30;
      ctx.beginPath();
      ctx.arc(diff.x + Math.cos(a) * d, diff.y + Math.sin(a) * d, 4 * (1 - age) + 1, 0, Math.PI * 2);
      ctx.fillStyle = '#ffe66d'; ctx.fill();
    }
  }
  // Check badge at the ring's shoulder.
  const bx = diff.x + radius * 0.72, by = diff.y - radius * 0.72;
  ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#22e07a'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 6, by); ctx.lineTo(bx - 1.5, by + 5); ctx.lineTo(bx + 7, by - 5);
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}

export function drawHintRing(ctx, hint, nowMs) {
  const pulse = 1 + Math.sin(nowMs / 240) * 0.07;
  ctx.save();
  ctx.setLineDash([16, 11]);
  ctx.lineDashOffset = -nowMs / 28;
  ctx.beginPath(); ctx.arc(hint.x, hint.y, 104 * pulse, 0, Math.PI * 2);
  ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.stroke();
  ctx.beginPath(); ctx.arc(hint.x, hint.y, 104 * pulse, 0, Math.PI * 2);
  ctx.lineWidth = 5; ctx.strokeStyle = '#ffb703'; ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(23,32,54,0.85)';
  const label = 'HINT — search here';
  const labelY = hint.y - 118 * pulse < 26 ? hint.y + 132 * pulse : hint.y - 118 * pulse;
  const labelX = Math.max(110, Math.min(490, hint.x));
  ctx.strokeText(label, labelX, labelY);
  ctx.fillStyle = '#ffd166';
  ctx.fillText(label, labelX, labelY);
  ctx.restore();
}

export function drawWrongCross(ctx, mark, nowMs) {
  const age = (nowMs - mark.at) / 650;
  if (age >= 1) return false;
  const r = 20 + age * 8;
  ctx.save();
  ctx.globalAlpha = 1 - age;
  ctx.lineCap = 'round';
  for (const [w, style] of [[11, 'rgba(255,255,255,0.95)'], [6, '#ff3b57']]) {
    ctx.lineWidth = w; ctx.strokeStyle = style;
    ctx.beginPath();
    ctx.moveTo(mark.x - r, mark.y - r); ctx.lineTo(mark.x + r, mark.y + r);
    ctx.moveTo(mark.x + r, mark.y - r); ctx.lineTo(mark.x - r, mark.y + r);
    ctx.stroke();
  }
  ctx.restore();
  return true;
}

export function drawAimReticle(ctx, aim, nowMs) {
  const pulse = 1 + Math.sin(nowMs / 300) * 0.06;
  ctx.save();
  ctx.beginPath(); ctx.arc(aim.x, aim.y, 30 * pulse, 0, Math.PI * 2);
  ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.stroke();
  ctx.beginPath(); ctx.arc(aim.x, aim.y, 30 * pulse, 0, Math.PI * 2);
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#4cc9f0'; ctx.stroke();
  ctx.fillStyle = '#4cc9f0';
  ctx.beginPath(); ctx.arc(aim.x, aim.y, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawFloatingScore(ctx, pop, nowMs) {
  const age = (nowMs - pop.at) / 1100;
  if (age >= 1) return false;
  ctx.save();
  ctx.globalAlpha = 1 - age * age;
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const y = pop.y - 52 - age * 46;
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(23,32,54,0.9)';
  ctx.strokeText(pop.text, pop.x, y);
  ctx.fillStyle = '#ffe66d';
  ctx.fillText(pop.text, pop.x, y);
  ctx.restore();
  return true;
}
