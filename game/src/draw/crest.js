import { TEAM } from '../config.js';
import { teamMeta } from '../teams.js';

export function drawCrest(ctx, x, y, teamId, size = 28) {
  const t = teamMeta(teamId);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = t.secondary;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = t.accent;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = t.primary;
  ctx.beginPath();
  if (teamId === TEAM.DUSK) {
    ctx.moveTo(0, -size * 0.35);
    ctx.lineTo(size * 0.32, size * 0.25);
    ctx.lineTo(-size * 0.32, size * 0.25);
  } else {
    ctx.moveTo(-size * 0.3, -size * 0.2);
    ctx.lineTo(size * 0.3, 0);
    ctx.lineTo(-size * 0.3, size * 0.2);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}