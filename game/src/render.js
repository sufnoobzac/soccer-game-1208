import { GOAL, HEIGHT, PITCH, TEAM, TEAMS, WIDTH } from './config.js';
import { PHASE, possessionPct } from './match.js';
import { clamp, lerp } from './math.js';
import { teamMeta } from './teams.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let shakeX = 0;
  let shakeY = 0;

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = WIDTH * dpr;
    canvas.height = HEIGHT * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  function drawSky() {
    const g = ctx.createLinearGradient(0, 0, 0, PITCH.y + 40);
    g.addColorStop(0, '#3a1f68');
    g.addColorStop(0.45, '#a84f7d');
    g.addColorStop(1, '#ff9a5a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, WIDTH, PITCH.y + 20);
    ctx.fillStyle = '#251533';
    ctx.fillRect(0, PITCH.y + 20, WIDTH, 90);
    for (let i = 0; i < 160; i += 1) {
      const x = (i * 97) % WIDTH;
      const y = 24 + ((i * 53) % (PITCH.y - 30));
      ctx.fillStyle = i % 3 === 0 ? '#5fd3c8' : i % 3 === 1 ? '#ff7f6e' : '#f0e4ff';
      ctx.globalAlpha = 0.35 + (i % 5) * 0.08;
      ctx.fillRect(x, y, 3, 3);
    }
    ctx.globalAlpha = 1;
  }

  function drawPitch() {
    ctx.save();
  ctx.fillStyle = '#174f3c';
  ctx.fillRect(PITCH.x - 20, PITCH.y - 16, PITCH.w + 40, PITCH.h + 32);
    const stripes = 12;
    for (let i = 0; i < stripes; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? '#1c5d46' : '#155238';
      const sx = PITCH.x + (PITCH.w / stripes) * i;
      ctx.fillRect(sx, PITCH.y, PITCH.w / stripes, PITCH.h);
    }
    ctx.strokeStyle = 'rgba(255,255,250,0.85)';
    ctx.lineWidth = PITCH.line;
    ctx.strokeRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
    const cx = PITCH.x + PITCH.w / 2;
    const cy = PITCH.y + PITCH.h / 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 70, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, PITCH.y);
    ctx.lineTo(cx, PITCH.y + PITCH.h);
    ctx.stroke();
    drawGoal(GOAL.lineLeft, true);
    drawGoal(GOAL.lineRight, false);
    ctx.restore();
  }

  function drawGoal(lineX, left) {
    const cy = PITCH.y + PITCH.h / 2;
    const half = GOAL.mouth / 2;
    ctx.strokeStyle = '#eee';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(lineX, cy - half);
    ctx.lineTo(lineX, cy + half);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    const dir = left ? -1 : 1;
    ctx.strokeRect(lineX, cy - half, dir * GOAL.depth, GOAL.mouth);
  }

  function shadowAt(x, y, scale = 1) {
    ctx.fillStyle = 'rgba(10,15,25,0.45)';
    ctx.beginPath();
    ctx.ellipse(x + 8 * scale, y + 10 * scale, PLAYER_SHADOW * scale, PLAYER_SHADOW * 0.55 * scale, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  const PLAYER_SHADOW = 14;

  function drawCrest(x, y, teamId, size = 28) {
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

  function drawPlayer(p, highlight) {
    const t = teamMeta(p.team);
    shadowAt(p.x, p.y, p.role === 'gk' ? 1.1 : 1);
    ctx.fillStyle = t.primary;
    ctx.strokeStyle = highlight ? '#fff8c0' : t.secondary;
    ctx.lineWidth = highlight ? 3 : 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y - (p.role === 'gk' ? 1 : 0), PLAYER_SHADOW - 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1a1f28';
    ctx.beginPath();
    ctx.arc(p.x + 6, p.y - 4, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + Math.cos(p.angle) * 14, p.y + Math.sin(p.angle) * 14);
    ctx.stroke();
  }

  function drawBall(ball, trail) {
    if (trail?.length) {
      for (let i = 0; i < trail.length; i += 1) {
        const t = trail[i];
        const a = (i + 1) / trail.length;
        ctx.fillStyle = `rgba(255,255,250,${a * 0.25})`;
        ctx.beginPath();
        ctx.arc(t.x, t.y - t.z * 18, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    shadowAt(ball.x, ball.y + ball.z * 8, 0.65);
    ctx.fillStyle = '#f8f4ea';
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y - ball.z * 22, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  function drawHud(match, muted) {
    const dusk = teamMeta(TEAM.DUSK);
    const ember = teamMeta(TEAM.EMBER);
    const pad = 18;
    const w = WIDTH;
    ctx.fillStyle = 'rgba(12,16,28,0.72)';
    ctx.fillRect(w / 2 - 220, pad - 6, 440, 52);
    drawCrest(w / 2 - 190, pad + 18, TEAM.DUSK, 22);
    drawCrest(w / 2 + 190, pad + 18, TEAM.EMBER, 22);
    ctx.fillStyle = '#f4f6ff';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${match.score[0]}  –  ${match.score[1]}`, w / 2, pad + 32);
    const mins = Math.floor(match.clock / 60);
    const secs = Math.floor(match.clock % 60).toString().padStart(2, '0');
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillStyle = '#b8c4ff';
    ctx.fillText(`${mins}:${secs}`, w / 2, pad + 50);
    drawSpeaker(w - 46, pad + 10, muted);
  }

  function drawSpeaker(x, y, muted) {
    ctx.fillStyle = '#cdd8ff';
    ctx.fillRect(x, y + 6, 6, 10);
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 6);
    ctx.lineTo(x + 14, y);
    ctx.lineTo(x + 14, y + 22);
    ctx.lineTo(x + 6, y + 16);
    ctx.fill();
    if (!muted) {
      ctx.strokeStyle = '#cdd8ff';
      ctx.beginPath();
      ctx.arc(x + 18, y + 11, 6, -0.8, 0.8);
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#ff7b7b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 16, y + 4);
      ctx.lineTo(x + 24, y + 18);
      ctx.stroke();
    }
    ctx.lineWidth = 1;
  }

  function drawCharge(player, amount) {
    if (amount <= 0.05) return;
    const w = 42;
    const h = 6;
    const x = player.x - w / 2;
    const y = player.y + 22;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = amount >= 0.32 ? '#ffcf5a' : '#7fe8ff';
    ctx.fillRect(x, y, w * clamp(amount, 0, 1), h);
  }

  function drawGoalBanner(match) {
    if (match.phase !== PHASE.GOAL && match.flash <= 0) return;
    if (match.flash > 0) {
      ctx.fillStyle = `rgba(255,240,200,${match.flash * 0.35})`;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }
    if (match.phase === PHASE.GOAL) {
      ctx.fillStyle = '#fff8ea';
      ctx.strokeStyle = '#ff6b5a';
      ctx.lineWidth = 4;
      ctx.font = 'bold 72px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText('GOAL!', WIDTH / 2, HEIGHT / 2 - 40);
      ctx.fillText('GOAL!', WIDTH / 2, HEIGHT / 2 - 40);
      for (const c of match.confetti) {
        ctx.fillStyle = `hsl(${c.hue}, 85%, 60%)`;
        ctx.fillRect(c.x, c.y, 5, 8);
      }
    }
  }

  function drawTitle(menu, pulse, pointer) {
    const g = ctx.createRadialGradient(WIDTH / 2, 220, 20, WIDTH / 2, 220, 420);
    g.addColorStop(0, 'rgba(30,200,176,0.18)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    drawCrest(WIDTH / 2 - 120, 200, TEAM.DUSK, 48);
    drawCrest(WIDTH / 2 + 120, 200, TEAM.EMBER, 48);
    ctx.fillStyle = '#f5f7ff';
    ctx.font = 'bold 48px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Dusk Harbor FC', WIDTH / 2 - 120, 280);
    ctx.fillStyle = '#ffe9e3';
    ctx.fillText('Ember Valley', WIDTH / 2 + 120, 280);
    ctx.fillStyle = '#c8d4ff';
    ctx.font = '600 22px system-ui, sans-serif';
    ctx.fillText('Five-a-side dusk league', WIDTH / 2, 330);
    const rects = menuRects(menu);
    for (const r of rects) {
      const hover = pointer && pointer.x >= r.x && pointer.x <= r.x + r.w && pointer.y >= r.y && pointer.y <= r.y + r.h;
      ctx.fillStyle = hover ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.35)';
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeRect(r.x, r.y, r.w, r.h);
      ctx.fillStyle = '#eef2ff';
      ctx.font = '600 18px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(r.label, r.x + 14, r.y + 24);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#7df0dc';
      ctx.fillText(r.value, r.x + r.w - 14, r.y + 24);
    }
    const start = rects.find((r) => r.id === 'start');
    ctx.fillStyle = `rgba(30,200,176,${0.75 + pulse * 0.2})`;
    ctx.fillRect(start.x, start.y, start.w, start.h);
    ctx.fillStyle = '#041218';
    ctx.textAlign = 'center';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('Kick off (Enter / click)', WIDTH / 2, start.y + 32);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#9aa8c8';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('P1 WASD · Space pass/hold shot · Shift switch/tackle · M mute', 40, HEIGHT - 52);
    ctx.fillText('P2 Arrows · Enter · Right Shift', 40, HEIGHT - 30);
  }

  function drawFulltime(match) {
    ctx.fillStyle = 'rgba(5,8,18,0.78)';
    ctx.fillRect(120, 140, WIDTH - 240, HEIGHT - 280);
    ctx.strokeStyle = '#5fe0d0';
    ctx.lineWidth = 3;
    ctx.strokeRect(120, 140, WIDTH - 240, HEIGHT - 280);
    const [p0, p1] = possessionPct(match);
    ctx.fillStyle = '#f5f8ff';
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Full time', WIDTH / 2, 200);
    ctx.font = 'bold 52px system-ui, sans-serif';
    ctx.fillText(`${match.score[0]} – ${match.score[1]}`, WIDTH / 2, 270);
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillStyle = '#b8c6e8';
    ctx.fillText(`Shots  ${TEAMS[0].short} ${match.shots[0]}   ·   ${TEAMS[1].short} ${match.shots[1]}`, WIDTH / 2, 330);
    ctx.fillText(`Possession  ${p0}%  –  ${p1}%`, WIDTH / 2, 370);
    ctx.fillStyle = '#7df0dc';
    ctx.fillText('Enter or click to return to menu', WIDTH / 2, HEIGHT - 190);
  }

  return {
    menuRects,
    draw(scene) {
      const { match, menu, phase, muted, pulse } = scene;
      shakeX = (Math.random() - 0.5) * (match?.camShake ?? 0) * 12;
      shakeY = (Math.random() - 0.5) * (match?.camShake ?? 0) * 12;
      ctx.save();
      ctx.translate(shakeX, shakeY);
      drawSky();
      if (phase === PHASE.TITLE) {
        drawTitle(menu, pulse, scene.pointer);
        ctx.restore();
        return;
      }
      drawPitch();
      if (match) {
        for (const p of match.players) drawPlayer(p, p.controlled);
        drawBall(match.ball, match.trail);
        const p1 = match.players.find((pl) => pl.team === TEAM.DUSK && pl.controlled);
        if (p1) drawCharge(p1, match.chargeP1);
        if (match.settings.twoPlayer) {
          const p2 = match.players.find((pl) => pl.team === TEAM.EMBER && pl.controlled);
          if (p2) drawCharge(p2, match.chargeP2);
        }
        drawHud(match, muted);
        drawGoalBanner(match);
        if (phase === PHASE.FULLTIME) drawFulltime(match);
      }
      ctx.restore();
    },
  };
}

export function menuRects(menu) {
  const cx = WIDTH / 2;
  const y0 = 380;
  const w = 360;
  const h = 38;
  const gap = 10;
  return [
    { id: 'mode', x: cx - w / 2, y: y0, w, h, label: 'Players', value: menu.mode === '2p' ? 'Local 2P' : '1P vs AI' },
    { id: 'difficulty', x: cx - w / 2, y: y0 + (h + gap), w, h, label: 'Difficulty', value: menu.difficulty[0].toUpperCase() + menu.difficulty.slice(1) },
    { id: 'minutes', x: cx - w / 2, y: y0 + 2 * (h + gap), w, h, label: 'Match length', value: `${menu.minutes} min` },
    { id: 'start', x: cx - w / 2, y: y0 + 3 * (h + gap) + 8, w, h: 46, label: '', value: '' },
  ];
}