import { GAME_TAGLINE, GAME_TITLE, HEIGHT, TEAM, TEAMS, WIDTH } from '../config.js';
import { PHASE, possessionPct } from '../match.js';
import { drawCrest } from './crest.js';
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

export function drawGoalCelebration(ctx, match) {
  if (match.phase !== PHASE.GOAL && match.flash <= 0) return;
  if (match.flash > 0) {
    ctx.fillStyle = `rgba(255,235,200,${match.flash * 0.38})`;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }
  if (match.phase !== PHASE.GOAL) return;
  const scorer = match.goalScorer;
  const team = teamMeta(match.goalTeam);
  const min = match.lastGoalMinute ?? 1;
  const name = scorer?.displayName ?? team.short;
  ctx.fillStyle = 'rgba(8,10,20,0.55)';
  roundRect(ctx, WIDTH / 2 - 320, 56, 640, 110, 14);
  ctx.fill();
  ctx.strokeStyle = team.primary;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#fff9ef';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GOAL!', WIDTH / 2, 108);
  ctx.font = '600 22px system-ui, sans-serif';
  ctx.fillStyle = team.accent;
  ctx.fillText(`${name} · ${team.name} · ${min}'`, WIDTH / 2, 142);
  for (const c of match.confetti) {
    ctx.fillStyle = `hsl(${c.hue}, 82%, 58%)`;
    ctx.fillRect(c.x, c.y, 6, 10);
  }
}

export function drawTitleScreen(ctx, menu, pulse, pointer, menuRects) {
  ctx.fillStyle = '#0c1018';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const rg = ctx.createRadialGradient(WIDTH / 2, 200, 30, WIDTH / 2, 200, 500);
  rg.addColorStop(0, 'rgba(30,200,176,0.2)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = '#e8f0ff';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(GAME_TITLE, WIDTH / 2, 72);
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillStyle = '#9bb0d8';
  ctx.fillText(GAME_TAGLINE, WIDTH / 2, 100);

  const cardY = 130;
  const cardH = 200;
  ctx.fillStyle = 'rgba(12,18,32,0.88)';
  roundRect(ctx, 180, cardY, WIDTH - 360, cardH, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 2;
  ctx.stroke();

  drawCrest(ctx, 290, cardY + 90, TEAM.DUSK, 44);
  drawCrest(ctx, WIDTH - 290, cardY + 90, TEAM.EMBER, 44);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#dffef7';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('Dusk Harbor FC', 290, cardY + 150);
  ctx.fillStyle = '#ffe4dd';
  ctx.fillText('Ember Valley', WIDTH - 290, cardY + 150);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 36px system-ui, sans-serif';
  ctx.fillText('VS', WIDTH / 2, cardY + 100);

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

export function drawFulltimeCard(ctx, match) {
  ctx.fillStyle = 'rgba(4,6,14,0.55)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const [p0, p1] = possessionPct(match);
  const motm = match.manOfTheMatch ?? match.players[4];
  const card = { x: 220, y: 120, w: WIDTH - 440, h: HEIGHT - 220 };
  ctx.fillStyle = 'rgba(14,18,30,0.94)';
  roundRect(ctx, card.x, card.y, card.w, card.h, 18);
  ctx.fill();
  ctx.strokeStyle = '#5fe0d0';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5f8ff';
  ctx.font = 'bold 38px system-ui, sans-serif';
  ctx.fillText('Full time', WIDTH / 2, card.y + 52);
  drawCrest(ctx, WIDTH / 2 - 140, card.y + 110, TEAM.DUSK, 30);
  drawCrest(ctx, WIDTH / 2 + 140, card.y + 110, TEAM.EMBER, 30);
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.fillText(`${match.score[0]} – ${match.score[1]}`, WIDTH / 2, card.y + 118);

  drawStatRow(ctx, card.y + 170, `Shots — ${TEAMS[0].short}`, match.shots[0], ` ${TEAMS[1].short} `, match.shots[1]);
  drawPossessionBars(ctx, card.y + 230, p0, p1);
  ctx.fillStyle = '#c8d8ff';
  ctx.font = '600 20px system-ui, sans-serif';
  ctx.fillText('Man of the match', WIDTH / 2, card.y + 310);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  const mt = teamMeta(motm.team);
  ctx.fillStyle = mt.primary;
  ctx.fillText(`${motm.displayName}  #${motm.number}  (${mt.short})`, WIDTH / 2, card.y + 348);
  ctx.fillStyle = '#7df0dc';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('Enter or click to return to menu', WIDTH / 2, card.y + card.h - 36);
}

function drawStatRow(ctx, y, lLabel, lVal, mid, rVal) {
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = '#b8c6e8';
  ctx.textAlign = 'center';
  ctx.fillText(`${lLabel} ${lVal}${mid}${rVal}`, WIDTH / 2, y);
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