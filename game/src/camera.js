import { GOAL, HEIGHT, PITCH, TEAM, WIDTH } from './config.js';
import { PHASE } from './match.js';
import { clamp, lerp } from './math.js';

const BASE_ZOOM = 1.24;
const STADIUM_PAD = 54;

export function clampCameraPoint(camX, camY, zoom) {
  const hw = WIDTH / (2 * zoom);
  const hh = HEIGHT / (2 * zoom);
  const minX = PITCH.x - STADIUM_PAD + hw;
  const maxX = PITCH.x + PITCH.w + STADIUM_PAD - hw;
  const minY = PITCH.y - STADIUM_PAD + hh;
  const maxY = PITCH.y + PITCH.h + STADIUM_PAD - hh;
  const cx = PITCH.x + PITCH.w / 2;
  const cy = PITCH.y + PITCH.h / 2;
  return {
    x: minX <= maxX ? clamp(camX, minX, maxX) : cx,
    y: minY <= maxY ? clamp(camY, minY, maxY) : cy,
  };
}

export function updateCamera(match, phase) {
  if (!match) return { x: WIDTH / 2, y: HEIGHT / 2, zoom: 1 };
  const cx = PITCH.x + PITCH.w / 2;
  const cy = PITCH.y + PITCH.h / 2;
  let zoom = 1;
  if (phase === PHASE.PLAY || phase === PHASE.GOAL || phase === PHASE.KICKOFF) {
    zoom = BASE_ZOOM;
  }
  let tx = match.ball?.x ?? cx;
  let ty = match.ball?.y ?? cy;
  if (phase === PHASE.GOAL && match.goalTeam === TEAM.DUSK) {
    tx = GOAL.lineRight - 300;
    ty = cy;
  } else if (phase === PHASE.GOAL && match.goalTeam === TEAM.EMBER) {
    tx = GOAL.lineLeft + 300;
    ty = cy;
  }
  let camX = lerp(match.camX ?? cx, tx, 0.09);
  let camY = lerp(match.camY ?? cy, ty, 0.09);
  match.camZoom = lerp(match.camZoom ?? 1, zoom, 0.06);
  const clamped = clampCameraPoint(camX, camY, match.camZoom);
  camX = clamped.x;
  camY = clamped.y;
  match.camX = camX;
  match.camY = camY;
  return { x: camX, y: camY, zoom: match.camZoom };
}

export function applyCameraTransform(ctx, cam) {
  ctx.translate(WIDTH / 2, HEIGHT / 2);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);
}