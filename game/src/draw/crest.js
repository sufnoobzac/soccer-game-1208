import { TEAM } from '../config.js';
import { teamMeta } from '../teams.js';

export function drawCrest(ctx, x, y, teamId, size = 28) {
  drawCrestDetailed(ctx, x, y, teamId, size, false);
}

export function drawCrestDetailed(ctx, x, y, teamId, size = 28, large = false) {
  const t = teamMeta(teamId);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = t.secondary;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.58, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = t.accent;
  ctx.lineWidth = large ? 3 : 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.arc(-size * 0.15, -size * 0.15, size * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = t.primary;
  if (teamId === TEAM.DUSK) {
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.38);
    ctx.lineTo(size * 0.34, size * 0.28);
    ctx.lineTo(-size * 0.34, size * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = t.accent;
    ctx.fillRect(-size * 0.08, -size * 0.05, size * 0.16, size * 0.22);
  } else {
    ctx.beginPath();
    ctx.moveTo(-size * 0.32, -size * 0.22);
    ctx.lineTo(size * 0.34, 0);
    ctx.lineTo(-size * 0.32, size * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd0c4';
    ctx.beginPath();
    ctx.arc(size * 0.08, 0, size * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }
  if (large) {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.45, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}