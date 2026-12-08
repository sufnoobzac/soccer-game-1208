import { PLAYER, TEAM } from '../config.js';
import { teamMeta } from '../teams.js';

const SHADOW_LEN = 22;

export function drawPlayerShadow(ctx, x, y, speed) {
  const stretch = 1 + Math.min(speed, 200) / 400;
  ctx.fillStyle = 'rgba(8,12,22,0.5)';
  ctx.beginPath();
  ctx.ellipse(x + SHADOW_LEN * 0.45, y + SHADOW_LEN * 0.35, 14 * stretch, 7 * stretch, 0.45, 0, Math.PI * 2);
  ctx.fill();
}

export function drawPlayerSprite(ctx, p, animT, highlight) {
  const t = teamMeta(p.team);
  const speed = Math.hypot(p.vx, p.vy);
  drawPlayerShadow(ctx, p.x, p.y, speed);

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);

  const run = speed > 25 ? Math.sin(animT * 14 + p.id) * 0.45 : 0;
  const leg = 5 + run * 3;
  ctx.strokeStyle = '#1a1a24';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(2, 2);
  ctx.lineTo(leg, 6 + run * 2);
  ctx.moveTo(-2, 2);
  ctx.lineTo(-leg, 6 - run * 2);
  ctx.stroke();

  const shirt = p.role === 'gk' ? '#f4f0e8' : t.primary;
  const trim = p.role === 'gk' ? t.primary : t.secondary;
  ctx.fillStyle = shirt;
  ctx.strokeStyle = trim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (p.role === 'gk') {
    ctx.fillStyle = t.primary;
    ctx.fillRect(-11, -4, 22, 4);
  }

  ctx.fillStyle = p.role === 'gk' ? '#111' : '#fff';
  ctx.font = 'bold 9px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(p.number), 0, 0);

  ctx.fillStyle = '#e8c9a8';
  ctx.beginPath();
  ctx.arc(5, -8, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3b2d2a';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(3, -4);
  ctx.lineTo(13, -4);
  ctx.stroke();

  if (p.celebrate > 0) {
    ctx.strokeStyle = '#fff8c0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, -14);
    ctx.lineTo(-16, -22);
    ctx.moveTo(10, -14);
    ctx.lineTo(16, -22);
    ctx.stroke();
  }

  ctx.restore();

  if (highlight) {
    ctx.strokeStyle = '#fff3a0';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#fff3a0';
    ctx.beginPath();
    ctx.moveTo(p.x + Math.cos(p.angle) * 26, p.y + Math.sin(p.angle) * 26);
    ctx.lineTo(p.x + Math.cos(p.angle + 2.6) * 16, p.y + Math.sin(p.angle + 2.6) * 16);
    ctx.lineTo(p.x + Math.cos(p.angle - 2.6) * 16, p.y + Math.sin(p.angle - 2.6) * 16);
    ctx.closePath();
    ctx.fill();
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 3;
    ctx.textAlign = 'center';
    ctx.strokeText(p.displayName.split(' ')[0], p.x, p.y - 28);
    ctx.fillText(p.displayName.split(' ')[0], p.x, p.y - 28);
  }
}

export function drawBall(ctx, ball, trail) {
  if (trail?.length) {
    for (let i = 0; i < trail.length; i += 1) {
      const t = trail[i];
      const a = ((i + 1) / trail.length) ** 1.6;
      ctx.fillStyle = `rgba(255,252,235,${a * 0.42})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y - t.z * 20, 4 + a * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const lift = ball.z * 24;
  ctx.fillStyle = 'rgba(8,12,20,0.4)';
  ctx.beginPath();
  ctx.ellipse(ball.x + 10, ball.y + 8 + lift * 0.2, 8, 4, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6f2e8';
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y - lift, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(40,40,50,0.35)';
  ctx.beginPath();
  ctx.arc(ball.x - 2, ball.y - lift - 1, 2.5, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawChargeBar(ctx, player, amount) {
  if (amount <= 0.05) return;
  const w = 48;
  const h = 7;
  const x = player.x - w / 2;
  const y = player.y + 24;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = amount >= 0.32 ? '#ffd54a' : '#7df0ff';
  ctx.fillRect(x, y, w * Math.min(1, amount), h);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.strokeRect(x, y, w, h);
}