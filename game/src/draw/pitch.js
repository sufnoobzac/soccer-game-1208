import { GOAL, PITCH } from '../config.js';

export function drawPitchSurface(ctx, animT) {
  ctx.save();
  const frame = { x: PITCH.x - 14, y: PITCH.y - 14, w: PITCH.w + 28, h: PITCH.h + 28 };
  ctx.fillStyle = '#123a2e';
  ctx.fillRect(frame.x, frame.y, frame.w, frame.h);

  const stripes = 18;
  for (let i = 0; i < stripes; i += 1) {
    const sway = Math.sin(animT * 0.4 + i * 0.3) * 1.5;
    ctx.fillStyle = i % 2 === 0 ? '#1a6349' : '#155c40';
    const sx = PITCH.x + (PITCH.w / stripes) * i + sway;
    ctx.fillRect(sx, PITCH.y, PITCH.w / stripes + 1, PITCH.h);
  }

  const vg = ctx.createRadialGradient(
    PITCH.x + PITCH.w / 2,
    PITCH.y + PITCH.h / 2,
    80,
    PITCH.x + PITCH.w / 2,
    PITCH.y + PITCH.h / 2,
    PITCH.w * 0.72,
  );
  vg.addColorStop(0, 'rgba(255,255,255,0.06)');
  vg.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = vg;
  ctx.fillRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);

  drawMarkings(ctx);
  drawGoals(ctx);
  ctx.restore();
}

function drawMarkings(ctx) {
  const cx = PITCH.x + PITCH.w / 2;
  const cy = PITCH.y + PITCH.h / 2;
  ctx.strokeStyle = 'rgba(248,248,255,0.92)';
  ctx.lineWidth = 3;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  ctx.beginPath();
  ctx.moveTo(cx, PITCH.y);
  ctx.lineTo(cx, PITCH.y + PITCH.h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 74, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(248,248,255,0.92)';
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();

  drawBox(ctx, GOAL.lineLeft, true);
  drawBox(ctx, GOAL.lineRight, false);
  drawCorners(ctx);
}

function drawBox(ctx, lineX, left) {
  const cy = PITCH.y + PITCH.h / 2;
  const penW = 160;
  const penH = 280;
  const sixW = 55;
  const sixH = 130;
  const dir = left ? 1 : -1;
  const x0 = lineX;
  ctx.strokeRect(x0, cy - penH / 2, dir * penW, penH);
  ctx.strokeRect(x0, cy - sixH / 2, dir * sixW, sixH);
  const spotX = x0 + dir * (penW * 0.72);
  ctx.beginPath();
  ctx.arc(spotX, cy, 4, 0, Math.PI * 2);
  ctx.fill();
  const arcX = x0 + dir * penW;
  ctx.beginPath();
  ctx.arc(arcX, cy, 55, left ? -Math.PI / 2 - 0.55 : Math.PI / 2 - 0.55, left ? -Math.PI / 2 + 0.55 : Math.PI / 2 + 0.55);
  ctx.stroke();
}

function drawCorners(ctx) {
  const r = 12;
  const pts = [
    [PITCH.x, PITCH.y, 0, Math.PI / 2],
    [PITCH.x + PITCH.w, PITCH.y, Math.PI / 2, Math.PI],
    [PITCH.x, PITCH.y + PITCH.h, -Math.PI / 2, 0],
    [PITCH.x + PITCH.w, PITCH.y + PITCH.h, Math.PI, Math.PI * 1.5],
  ];
  for (const [x, y, a0, a1] of pts) {
    ctx.beginPath();
    ctx.arc(x, y, r, a0, a1);
    ctx.stroke();
  }
}

function drawGoals(ctx) {
  drawGoalFrame(ctx, GOAL.lineLeft, true);
  drawGoalFrame(ctx, GOAL.lineRight, false);
}

function drawGoalFrame(ctx, lineX, left) {
  const cy = PITCH.y + PITCH.h / 2;
  const half = GOAL.mouth / 2;
  const dir = left ? -1 : 1;
  const mouthX = lineX;
  const backX = lineX + dir * GOAL.depth;

  ctx.fillStyle = 'rgba(8,12,20,0.35)';
  ctx.fillRect(Math.min(mouthX, backX), cy - half, GOAL.depth, GOAL.mouth);

  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 8; i += 1) {
    const t = i / 8;
    const y = cy - half + t * GOAL.mouth;
    ctx.beginPath();
    ctx.moveTo(mouthX, y);
    ctx.lineTo(backX, y + dir * 4);
    ctx.stroke();
  }
  for (let i = 0; i <= 4; i += 1) {
    const t = i / 4;
    const x = mouthX + dir * t * GOAL.depth;
    ctx.beginPath();
    ctx.moveTo(x, cy - half);
    ctx.lineTo(x, cy + half);
    ctx.stroke();
  }

  ctx.strokeStyle = '#f0f4ff';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(mouthX, cy - half);
  ctx.lineTo(backX, cy - half);
  ctx.lineTo(backX, cy + half);
  ctx.lineTo(mouthX, cy + half);
  ctx.stroke();
}

export function drawBallInNet(ctx, ball) {
  ctx.strokeStyle = 'rgba(240,245,255,0.6)';
  ctx.lineWidth = 1.5;
  for (let i = -4; i <= 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(ball.x - 10, ball.y + i * 7, 12, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(ball.x + 4, ball.y + 6, 10, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fffaf0';
  ctx.strokeStyle = '#2a2a30';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}