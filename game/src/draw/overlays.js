import { GAME_TAGLINE, GAME_TITLE, HEIGHT, TEAM, TEAMS, WIDTH } from '../config.js';
import { PHASE, possessionPct } from '../match.js';
import { drawCrest, drawCrestDetailed } from './crest.js';
import { drawPlayerSprite } from './players.js';
import { teamMeta } from '../teams.js';

export function drawHud(ctx, match, muted) {
  const w = WIDTH;
  const pad = 14;
  const barW = 520;
  const barH = 58;
  const x = w / 2 - barW / 2;
  ctx.fillStyle = 'rgba(10,14,26,0.82)';
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, pad, barW, barH, 10);
  ctx.fill();
  ctx.stroke();
  drawCrest(ctx, x + 42, pad + barH / 2, TEAM.DUSK, 24);
  drawCrest(ctx, x + barW - 42, pad + barH / 2, TEAM.EMBER, 24);
  ctx.fillStyle = '#f6f8ff';
  ctx.font = 'bold 36px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${match.score[0]}  –  ${match.score[1]}`, w / 2, pad + barH / 2 - 4);
  const mins = Math.floor(match.clock / 60);
  const secs = Math.floor(match.clock % 60).toString().padStart(2, '0');
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillStyle = '#9eb8ff';
  ctx.fillText(`${mins}:${secs}`, w / 2, pad + barH - 8);
  drawSpeaker(ctx, w - 52, pad + 14, muted);
}

function drawSpeaker(ctx, x, y, muted) {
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

function drawConfettiPieces(ctx, confetti) {
  for (const c of confetti ?? []) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot ?? 0);
    ctx.fillStyle = `hsl(${c.hue}, 86%, 56%)`;
    if (c.kind === 'ribbon') {
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.fillStyle = `hsl(${(c.hue + 40) % 360}, 80%, 62%)`;
      ctx.fillRect(-c.w / 4, -c.h / 2, c.w / 2, c.h);
    } else {
      ctx.fillRect(-3, -5, 6, 10);
    }
    ctx.restore();
  }
}

export function drawGoalCelebration(ctx, match) {
  if (match.phase !== PHASE.GOAL && match.flash <= 0) return;
  drawConfettiPieces(ctx, match.confetti);
  if (match.flash > 0) {
    ctx.fillStyle = `rgba(255,235,200,${match.flash * 0.32})`;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }
  if (match.phase !== PHASE.GOAL) return;
  const scorer = match.goalScorer;
  const team = teamMeta(match.goalTeam);
  const min = match.lastGoalMinute ?? 1;
  const name = scorer?.displayName ?? team.short;
  const bannerY = Math.round(HEIGHT * 0.62);
  ctx.fillStyle = 'rgba(8,10,20,0.72)';
  roundRect(ctx, WIDTH / 2 - 340, bannerY - 58, 680, 120, 16);
  ctx.fill();
  ctx.strokeStyle = team.primary;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#fff9ef';
  ctx.font = 'bold 72px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GOAL!', WIDTH / 2, bannerY);
  ctx.font = '600 24px system-ui, sans-serif';
  ctx.fillStyle = team.accent;
  ctx.fillText(`${name}  ·  ${team.short}  ·  ${min}'`, WIDTH / 2, bannerY + 38);
}

export function drawTitleScreen(ctx, menu, pulse, pointer, menuRects, backdrop) {
  ctx.fillStyle = '#080a10';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  if (backdrop) {
    ctx.save();
    ctx.filter = 'blur(2px) brightness(0.42) saturate(1.1)';
    backdrop(ctx, performance.now() / 1000);
    ctx.restore();
    ctx.fillStyle = 'rgba(8,10,18,0.55)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }

  ctx.fillStyle = '#e8f0ff';
  ctx.font = 'bold 48px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(GAME_TITLE, WIDTH / 2, 62);
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillStyle = '#9bb0d8';
  ctx.fillText(GAME_TAGLINE, WIDTH / 2, 88);

  const cardY = 118;
  const cardH = 210;
  ctx.fillStyle = 'rgba(12,18,32,0.9)';
  roundRect(ctx, 160, cardY, WIDTH - 320, cardH, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 2;
  ctx.stroke();

  drawCrestDetailed(ctx, 280, cardY + 92, TEAM.DUSK, 48, true);
  drawCrestDetailed(ctx, WIDTH - 280, cardY + 92, TEAM.EMBER, 48, true);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#dffef7';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('Dusk Harbor FC', 290, cardY + 150);
  ctx.fillStyle = '#ffe4dd';
  ctx.fillText('Ember Valley', WIDTH - 290, cardY + 150);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 36px system-ui, sans-serif';
  ctx.fillText('VS', WIDTH / 2, cardY + 100);
  drawTitleCardDecor(ctx, cardY, performance.now() / 1000);

  const rects = menuRects(menu);
  const fields = ['mode', 'difficulty', 'minutes'];
  rects.forEach((r, idx) => {
    if (r.id === 'start') return;
    const focused = fields[menu.menuFocus] === r.id;
    const hover = pointer && pointer.x >= r.x && pointer.x <= r.x + r.w && pointer.y >= r.y && pointer.y <= r.y + r.h;
    ctx.fillStyle = hover || focused ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.38)';
    ctx.strokeStyle = focused ? '#7df0dc' : 'rgba(255,255,255,0.28)';
    ctx.lineWidth = focused ? 2.5 : 1;
    roundRect(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#eef2ff';
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(r.label, r.x + 14, r.y + 24);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#7df0dc';
    ctx.fillText(r.value, r.x + r.w - 14, r.y + 24);
    ctx.lineWidth = 1;
  });
  const start = rects.find((r) => r.id === 'start');
  ctx.fillStyle = `rgba(30,200,176,${0.78 + pulse * 0.2})`;
  roundRect(ctx, start.x, start.y, start.w, start.h, 8);
  ctx.fill();
  ctx.fillStyle = '#041218';
  ctx.textAlign = 'center';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('Kick off (Enter / click)', WIDTH / 2, start.y + 30);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8aa0c8';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('P1 WASD · Space pass/hold shot · Shift switch/tackle · M mute', 40, HEIGHT - 48);
  ctx.fillText('P2 Arrows · Enter · Right Shift', 40, HEIGHT - 28);
}

function drawTitleCardDecor(ctx, cardY, animT) {
  const midY = cardY + 118;
  const mini = (p) => {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(0.58, 0.58);
    ctx.translate(-p.x, -p.y);
    drawPlayerSprite(ctx, p, animT, false, PHASE.TITLE);
    ctx.restore();
  };
  mini({
    id: 101, team: TEAM.DUSK, role: 'fwd', x: 500, y: midY, vx: 8, vy: 0, angle: 0.2,
    number: 9, displayName: 'Kai Moore', celebrate: 0,
  });
  mini({
    id: 102, team: TEAM.EMBER, role: 'mid', x: 780, y: midY, vx: -6, vy: 0, angle: 2.9,
    number: 8, displayName: 'Iris Long', celebrate: 0,
  });
  ctx.fillStyle = '#f6f2e8';
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(640, midY - 6, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

export function drawFulltimeCard(ctx, match) {
  ctx.fillStyle = 'rgba(4,6,14,0.42)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const [p0, p1] = possessionPct(match);
  const motm = match.manOfTheMatch ?? match.players[4];
  const card = { x: 300, y: 168, w: WIDTH - 600, h: 408 };
  ctx.fillStyle = 'rgba(14,18,30,0.93)';
  roundRect(ctx, card.x, card.y, card.w, card.h, 16);
  ctx.fill();
  ctx.strokeStyle = '#5fe0d0';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5f8ff';
  ctx.font = 'bold 32px system-ui, sans-serif';
  ctx.fillText('Full time', WIDTH / 2, card.y + 40);
  drawCrest(ctx, WIDTH / 2 - 110, card.y + 88, TEAM.DUSK, 26);
  drawCrest(ctx, WIDTH / 2 + 110, card.y + 88, TEAM.EMBER, 26);
  ctx.font = 'bold 46px system-ui, sans-serif';
  ctx.fillText(`${match.score[0]} – ${match.score[1]}`, WIDTH / 2, card.y + 98);

  const d = TEAMS[0];
  const e = TEAMS[1];
  let y = card.y + 138;
  drawTeamStatLine(ctx, y, 'Shots', match.shots[0], match.shots[1], d.primary, e.primary);
  y += 32;
  drawTeamStatLine(ctx, y, 'On target', match.shotsOnTarget[0], match.shotsOnTarget[1], d.primary, e.primary);
  y += 32;
  drawTeamStatLine(ctx, y, 'Passes', match.passes[0], match.passes[1], d.primary, e.primary);
  y += 32;
  drawTeamStatLine(ctx, y, 'Tackles', match.tackles[0], match.tackles[1], d.primary, e.primary);
  y += 38;
  drawPossessionBars(ctx, y, p0, p1);
  y += 44;
  ctx.fillStyle = '#c8d8ff';
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Man of the match', WIDTH / 2, y);
  y += 30;
  const mt = teamMeta(motm.team);
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillStyle = mt.primary;
  ctx.fillText(`${motm.displayName}  #${motm.number}`, WIDTH / 2, y);
  y += 50;
  ctx.fillStyle = '#7df0dc';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('Enter or click to return to menu', WIDTH / 2, card.y + card.h - 26);
}

function drawTeamStatLine(ctx, y, label, v0, v1, c0, c1) {
  ctx.font = '16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9aaccf';
  ctx.fillText(label, WIDTH / 2 - 200, y);
  ctx.textAlign = 'right';
  ctx.fillStyle = c0;
  ctx.fillText(String(v0), WIDTH / 2 - 20, y);
  ctx.textAlign = 'left';
  ctx.fillStyle = c1;
  ctx.fillText(String(v1), WIDTH / 2 + 20, y);
}

function drawPossessionBars(ctx, y, p0, p1) {
  const w = 440;
  const x = WIDTH / 2 - w / 2;
  const h = 18;
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#1ec8b0';
  ctx.fillRect(x, y, (w * p0) / 100, h);
  ctx.fillStyle = '#ff6b5a';
  ctx.fillRect(x + (w * p0) / 100, y, (w * p1) / 100, h);
  ctx.fillStyle = '#e8eeff';
  ctx.font = '14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${p0}%`, x, y - 6);
  ctx.textAlign = 'right';
  ctx.fillText(`${p1}%`, x + w, y - 6);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function menuRects(menu) {
  const cx = WIDTH / 2;
  const y0 = 360;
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