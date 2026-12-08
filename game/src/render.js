import { PHASE } from './match.js';
import { updateCamera, applyCameraTransform } from './camera.js';
import { drawPitchSurface, drawBallInNet } from './draw/pitch.js';
import { drawStadiumBackdrop } from './draw/stadium.js';
import {
  drawBall,
  drawChargeBar,
  drawPlayerSprite,
  drawPlayerNameTags,
} from './draw/players.js';
import {
  drawFulltimeCard,
  drawGoalCelebration,
  drawHud,
  drawTitleScreen,
  menuRects,
} from './draw/overlays.js';
import { TEAM } from './config.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let shakeX = 0;
  let shakeY = 0;

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = 1280 * dpr;
    canvas.height = 720 * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  function pitchBackdrop(innerCtx, animT) {
    drawStadiumBackdrop(innerCtx);
    drawPitchSurface(innerCtx, animT);
  }

  return {
    menuRects,
    draw(scene) {
      const animT = performance.now() / 1000;
      const { match, menu, phase, muted, pulse } = scene;
      shakeX = (Math.random() - 0.5) * (match?.camShake ?? 0) * 14;
      shakeY = (Math.random() - 0.5) * (match?.camShake ?? 0) * 14;

      ctx.save();
      ctx.translate(shakeX, shakeY);

      if (phase === PHASE.TITLE) {
        drawTitleScreen(ctx, menu, pulse ?? 0, scene.pointer, menuRects, pitchBackdrop);
        drawTitleDecor(ctx, animT, drawPlayerSprite);
        ctx.restore();
        return;
      }

      drawStadiumBackdrop(ctx);
      const cam = updateCamera(match, phase);
      ctx.save();
      applyCameraTransform(ctx, cam);
      drawPitchSurface(ctx, animT);

      if (match) {
        for (const p of match.players) {
          const hi = p.controlled || (match.phase === PHASE.GOAL && p === match.goalScorer);
          drawPlayerSprite(ctx, p, animT, hi, match.phase);
        }
        drawPlayerNameTags(ctx, match);
        const showNetBall = match.phase === PHASE.GOAL && match.ball;
        if (showNetBall) drawBallInNet(ctx, match.ball);
        else drawBall(ctx, match.ball, match.trail);

        const p1 = match.players.find((pl) => pl.team === TEAM.DUSK && pl.controlled);
        if (p1) drawChargeBar(ctx, p1, match.chargeP1);
        if (match.settings.twoPlayer) {
          const p2 = match.players.find((pl) => pl.team === TEAM.EMBER && pl.controlled);
          if (p2) drawChargeBar(ctx, p2, match.chargeP2);
        }
      }
      ctx.restore();

      if (match) {
        drawHud(ctx, match, muted);
        drawGoalCelebration(ctx, match);
        if (phase === PHASE.FULLTIME) drawFulltimeCard(ctx, match);
      }

      ctx.restore();
    },
  };
}

function drawTitleDecor(ctx, animT, drawPlayerSprite) {
  const fake = {
    id: 99,
    team: TEAM.DUSK,
    role: 'fwd',
    x: 520,
    y: 480,
    vx: 30,
    vy: 10,
    angle: 0.3,
    number: 9,
    displayName: 'Kai Moore',
    celebrate: 0,
  };
  const fake2 = {
    id: 98,
    team: TEAM.EMBER,
    role: 'mid',
    x: 760,
    y: 500,
    vx: -20,
    vy: 8,
    angle: 2.8,
    number: 8,
    displayName: 'Iris Long',
    celebrate: 0,
  };
  ctx.save();
  ctx.globalAlpha = 0.75;
  drawPlayerSprite(ctx, fake, animT, false, PHASE.TITLE);
  drawPlayerSprite(ctx, fake2, animT, false, PHASE.TITLE);
  ctx.fillStyle = '#f6f2e8';
  ctx.beginPath();
  ctx.arc(640, 460, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export { menuRects };