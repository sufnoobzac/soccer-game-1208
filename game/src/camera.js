import { HEIGHT, PITCH, WIDTH } from './config.js';
import { PHASE } from './match.js';
import { lerp } from './math.js';

const BASE_ZOOM = 1.24;

export function updateCamera(match, phase) {
  if (!match) return { x: WIDTH / 2, y: HEIGHT / 2, zoom: 1 };
  const cx = PITCH.x + PITCH.w / 2;
  const cy = PITCH.y + PITCH.h / 2;
  let zoom = 1;
  if (phase === PHASE.PLAY || phase === PHASE.GOAL || phase === PHASE.KICKOFF) {
    zoom = BASE_ZOOM;
  }
  const tx = match.ball?.x ?? cx;
  const ty = match.ball?.y ?? cy;
  match.camX = lerp(match.camX ?? cx, tx, 0.09);
  match.camY = lerp(match.camY ?? cy, ty, 0.09);
  match.camZoom = lerp(match.camZoom ?? 1, zoom, 0.06);
  return { x: match.camX, y: match.camY, zoom: match.camZoom };
}

export function applyCameraTransform(ctx, cam) {
  ctx.translate(WIDTH / 2, HEIGHT / 2);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);
}