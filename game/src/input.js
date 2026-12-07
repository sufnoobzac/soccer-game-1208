import { playMenuBlip } from './audio.js';

const keys = new Set();
let mouseX = 0;
let mouseY = 0;
let mouseDown = false;
let clickQueue = [];

export function createInput(canvas) {
  window.addEventListener('keydown', (e) => {
    keys.add(e.code);
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (e.code === 'KeyM' && !e.repeat) clickQueue.push({ type: 'mute' });
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouseX = ((e.clientX - r.left) / r.width) * 1280;
    mouseY = ((e.clientY - r.top) / r.height) * 720;
  });
  canvas.addEventListener('mousedown', () => {
    mouseDown = true;
  });
  window.addEventListener('mouseup', () => {
    if (mouseDown) clickQueue.push({ type: 'click', x: mouseX, y: mouseY });
    mouseDown = false;
  });
}

export function isDown(code) {
  return keys.has(code);
}

export function consumeClicks() {
  const c = clickQueue;
  clickQueue = [];
  return c;
}

export function pointer() {
  return { x: mouseX, y: mouseY, down: mouseDown };
}

export function moveVectorP1() {
  let x = 0;
  let y = 0;
  if (isDown('KeyA')) x -= 1;
  if (isDown('KeyD')) x += 1;
  if (isDown('KeyW')) y -= 1;
  if (isDown('KeyS')) y += 1;
  return [x, y];
}

export function moveVectorP2() {
  let x = 0;
  let y = 0;
  if (isDown('ArrowLeft')) x -= 1;
  if (isDown('ArrowRight')) x += 1;
  if (isDown('ArrowUp')) y -= 1;
  if (isDown('ArrowDown')) y += 1;
  return [x, y];
}

export function hitRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

export function menuPick(clicks, rects, onPick) {
  for (const c of clicks) {
    if (c.type !== 'click') continue;
    for (const r of rects) {
      if (hitRect(c.x, c.y, r)) {
        playMenuBlip();
        onPick(r.id);
        return true;
      }
    }
  }
  return false;
}