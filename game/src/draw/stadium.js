import { AD_BRANDS, HEIGHT, PITCH, WIDTH } from '../config.js';

export function drawStadiumBackdrop(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  g.addColorStop(0, '#2a1550');
  g.addColorStop(0.35, '#9b4678');
  g.addColorStop(0.7, '#e87850');
  g.addColorStop(1, '#3a2438');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const pad = 52;
  const outer = {
    x: PITCH.x - pad,
    y: PITCH.y - pad,
    w: PITCH.w + pad * 2,
    h: PITCH.h + pad * 2,
  };
  ctx.fillStyle = '#1e1428';
  ctx.fillRect(outer.x, outer.y, outer.w, outer.h);
  drawCrowdBand(ctx, outer);
  drawAdBoards(ctx, outer);
  drawFloodlights(ctx, outer);
}

function drawCrowdBand(ctx, o) {
  const rows = 8;
  for (let side = 0; side < 4; side += 1) {
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < 48; c += 1) {
        const t = c / 47;
        let x;
        let y;
        if (side === 0) {
          x = o.x + t * o.w;
          y = o.y + r * 5;
        } else if (side === 1) {
          x = o.x + o.w - r * 5;
          y = o.y + t * o.h;
        } else if (side === 2) {
          x = o.x + t * o.w;
          y = o.y + o.h - r * 5;
        } else {
          x = o.x + r * 5;
          y = o.y + t * o.h;
        }
        const huePick = (c + r + side) % 5;
        ctx.fillStyle = huePick < 2 ? '#5fd3c8' : huePick < 4 ? '#ff8a72' : '#d8d0ff';
        ctx.globalAlpha = 0.55 + (r / rows) * 0.3;
        ctx.fillRect(x, y, 3, 3);
      }
    }
  }
  ctx.globalAlpha = 1;
}

function drawAdBoards(ctx, o) {
  const h = 22;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const boards = [
    { x: o.x, y: o.y - h - 4, w: o.w, h },
    { x: o.x, y: o.y + o.h + 4, w: o.w, h },
  ];
  boards.forEach((b, bi) => {
    ctx.fillStyle = bi === 0 ? '#152238' : '#1a1830';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    for (let i = 0; i < 6; i += 1) {
      const seg = b.w / 6;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.15)';
      ctx.fillRect(b.x + i * seg, b.y, seg, b.h);
      ctx.fillStyle = '#b8e8ff';
      ctx.fillText(AD_BRANDS[i], b.x + i * seg + seg / 2, b.y + b.h / 2);
    }
  });
}

function drawFloodlights(ctx, o) {
  const lights = [
    [o.x + 40, o.y - 10],
    [o.x + o.w - 40, o.y - 10],
    [o.x + 40, o.y + o.h + 10],
    [o.x + o.w - 40, o.y + o.h + 10],
  ];
  for (const [lx, ly] of lights) {
    const rg = ctx.createRadialGradient(lx, ly, 4, PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2, 420);
    rg.addColorStop(0, 'rgba(255,230,180,0.28)');
    rg.addColorStop(0.55, 'rgba(255,210,150,0.08)');
    rg.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(o.x, PITCH.y, o.w, PITCH.h);
    ctx.fillStyle = '#dce6ff';
    ctx.fillRect(lx - 6, ly - 10, 12, 14);
  }
}