import { BALL, PLAYER, SPRITE_SCALE, TEAM } from '../config.js';
import { PHASE } from '../match.js';
import { teamMeta } from '../teams.js';

const SHADOW_LEN = 22 * SPRITE_SCALE;

export function drawPlayerShadow(ctx, x, y, speed) {
  const stretch = 1 + Math.min(speed, 200) / 400;
  ctx.fillStyle = 'rgba(8,12,22,0.52)';
  ctx.beginPath();
  ctx.ellipse(
    x + SHADOW_LEN * 0.5,
    y + SHADOW_LEN * 0.38,
    14 * SPRITE_SCALE * stretch,
    7 * SPRITE_SCALE * stretch,
    0.45,
    0,
    Math.PI * 2,
  );
  ctx.fill();
}

export function drawPlayerSprite(ctx, p, animT, highlight, matchPhase) {
  const t = teamMeta(p.team);
  const speed = Math.hypot(p.vx, p.vy);
  const S = SPRITE_SCALE;
  drawPlayerShadow(ctx, p.x, p.y, speed);

  const celebrating = p.celebrate > 0;
  if (celebrating) {
    const g = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, 38 * S);
    g.addColorStop(0, `${t.primary}55`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 40 * S, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(p.x, p.y);
  const pose = celebrating ? -0.35 : 0;
  ctx.rotate(p.angle + pose);

  const run = speed > 25 ? Math.sin(animT * 14 + p.id) * 0.45 : 0;
  const leg = (5 + run * 3) * S;
  ctx.strokeStyle = '#1a1a24';
  ctx.lineWidth = 3.2 * S;
  ctx.lineCap = 'round';
  if (celebrating) {
    ctx.beginPath();
    ctx.moveTo(-8 * S, -4 * S);
    ctx.lineTo(-14 * S, -16 * S);
    ctx.moveTo(8 * S, -4 * S);
    ctx.lineTo(14 * S, -16 * S);
    ctx.moveTo(0, 2 * S);
    ctx.lineTo(0, 8 * S);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(2 * S, 2 * S);
    ctx.lineTo(leg, (6 + run * 2) * S);
    ctx.moveTo(-2 * S, 2 * S);
    ctx.lineTo(-leg, (6 - run * 2) * S);
    ctx.stroke();
  }

  const shirt = p.role === 'gk' ? '#f4f0e8' : t.primary;
  const trim = p.role === 'gk' ? t.primary : t.secondary;
  ctx.fillStyle = shirt;
  ctx.strokeStyle = trim;
  ctx.lineWidth = 2 * S;
  ctx.beginPath();
  ctx.ellipse(0, 0, 11 * S, 9 * S, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (p.role === 'gk') {
    ctx.fillStyle = t.primary;
    ctx.fillRect(-11 * S, -5 * S, 22 * S, 5 * S);
    ctx.fillStyle = '#222';
    ctx.fillRect(-11 * S, 3 * S, 22 * S, 4 * S);
  }

  ctx.fillStyle = p.role === 'gk' ? '#111' : '#fff';
  ctx.font = `bold ${Math.round(9 * S)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(p.number), 0, 0);

  ctx.fillStyle = '#e8c9a8';
  ctx.beginPath();
  ctx.arc(5 * S, -8 * S, 5.5 * S, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3b2d2a';
  ctx.lineWidth = 1;
  ctx.stroke();

  if (!celebrating) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2 * S;
    ctx.beginPath();
    ctx.moveTo(3 * S, -4 * S);
    ctx.lineTo(13 * S, -4 * S);
    ctx.stroke();
  }

  ctx.restore();

  if (highlight && matchPhase !== PHASE.GOAL) {
    ctx.strokeStyle = '#fff3a0';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 24 * S, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#fff3a0';
    ctx.beginPath();
    ctx.moveTo(p.x + Math.cos(p.angle) * 28 * S, p.y + Math.sin(p.angle) * 28 * S);
    ctx.lineTo(p.x + Math.cos(p.angle + 2.6) * 18 * S, p.y + Math.sin(p.angle + 2.6) * 18 * S);
    ctx.lineTo(p.x + Math.cos(p.angle - 2.6) * 18 * S, p.y + Math.sin(p.angle - 2.6) * 18 * S);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawPlayerNameTags(ctx, match) {
  const labels = [];
  if (match.phase === PHASE.GOAL && match.goalScorer) {
    labels.push({ p: match.goalScorer, text: match.goalScorer.displayName });
  } else {
    for (const p of match.players) {
      if (p.controlled) labels.push({ p, text: p.displayName.split(' ')[0] });
    }
  }
  labels.sort((a, b) => a.p.y - b.p.y);
  const slots = [];
  for (const lb of labels) {
    let y = lb.p.y - 34 * SPRITE_SCALE;
    for (const s of slots) {
      if (Math.abs(lb.p.x - s.x) < 90 && Math.abs(y - s.y) < 18) y = s.y - 20;
    }
    slots.push({ x: lb.p.x, y });
    ctx.font = `600 ${Math.round(12 * SPRITE_SCALE)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = 'rgba(0,0,0,0.65)';
    ctx.lineWidth = 4;
    ctx.strokeText(lb.text, lb.p.x, y);
    ctx.fillText(lb.text, lb.p.x, y);
  }
}

export function drawBall(ctx, ball, trail) {
  const S = SPRITE_SCALE;
  if (trail?.length) {
    for (let i = 0; i < trail.length; i += 1) {
      const t = trail[i];
      const a = ((i + 1) / trail.length) ** 1.6;
      ctx.fillStyle = `rgba(255,252,235,${a * 0.48})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y - t.z * 20, (4 + a * 5) * S * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const lift = ball.z * 24;
  const r = BALL.radius * 0.85 * S;
  ctx.fillStyle = 'rgba(8,12,20,0.4)';
  ctx.beginPath();
  ctx.ellipse(ball.x + 10, ball.y + 8 + lift * 0.2, r * 0.85, r * 0.45, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6f2e8';
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y - lift, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

export function drawChargeBar(ctx, player, amount) {
  if (amount <= 0.05) return;
  const S = SPRITE_SCALE;
  const w = 52 * S;
  const h = 8;
  const x = player.x - w / 2;
  const y = player.y + 26 * S;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = amount >= 0.32 ? '#ffd54a' : '#7df0ff';
  ctx.fillRect(x, y, w * Math.min(1, amount), h);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);
}