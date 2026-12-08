import { clampCameraPoint } from './camera.js';
import { GOAL, PITCH, TEAM } from './config.js';
import { PHASE, createMatch, createMenuState, defaultSettings } from './match.js';

/**
 * Screenshot staging: ?shot=title|play|goal|fulltime
 * Uses the same render modules as live play (no painted overlays).
 */
export function stageShot(name) {
  const menu = createMenuState();
  const settings = defaultSettings(menu);
  const settingsFull = { ...settings, minutes: 2 };
  const match = createMatch(settingsFull);

  if (name === 'title') {
    return { phase: PHASE.TITLE, menu, match: null, pulse: 0.55 };
  }

  const duskFwd = match.players[4];
  const duskCtrl = match.players[3];
  duskCtrl.controlled = true;
  match.players[0].controlled = false;

  if (name === 'play') {
    match.phase = PHASE.PLAY;
    match.score = [1, 1];
    match.clock = 67;
    match.shots = [5, 4];
    match.shotsOnTarget = [3, 2];
    match.passes = [24, 21];
    match.tackles = [6, 5];
    match.chargeP1 = 0.78;
    scatterMotion(match);
    duskCtrl.x = 720;
    duskCtrl.y = 300;
    duskCtrl.angle = 0.25;
    duskCtrl.vx = 55;
    duskCtrl.vy = -12;
    match.ball.x = 790;
    match.ball.y = 285;
    match.ball.vx = 380;
    match.ball.vy = 48;
    match.ball.z = 0.48;
    match.ball.vz = 0.08;
    match.trail = [];
    for (let i = 0; i < 14; i += 1) {
      match.trail.push({
        x: match.ball.x - i * 18,
        y: match.ball.y - i * 5,
        z: match.ball.z * (1 - i * 0.04),
      });
    }
    match.camZoom = 1.24;
    const playCam = clampCameraPoint(740, 310, match.camZoom);
    match.camX = playCam.x;
    match.camY = playCam.y;
    match.camShake = 0.14;
    return { phase: PHASE.PLAY, menu, match, pulse: 0, muted: false };
  }

  if (name === 'goal') {
    const cy = PITCH.y + PITCH.h / 2;
    match.phase = PHASE.GOAL;
    match.goalTeam = TEAM.DUSK;
    match.score = [2, 1];
    match.clock = 58;
    match.goalTimer = 1.4;
    match.flash = 0.85;
    match.lastGoalMinute = 2;
    match.goalScorer = duskFwd;
    duskFwd.celebrate = 1.8;
    duskFwd.controlled = false;
    duskCtrl.controlled = false;
    duskFwd.x = GOAL.lineRight - 92;
    duskFwd.y = cy - 38;
    duskFwd.angle = -0.75;
    duskFwd.vx = 0;
    duskFwd.vy = 0;
    match.ball.x = GOAL.lineRight - 24;
    match.ball.y = cy + 6;
    match.ball.vx = 0;
    match.ball.vy = 0;
    match.ball.z = 0;
    match.camZoom = 1.24;
    match.camX = clampCameraPoint(PITCH.x + PITCH.w * 0.52, cy, match.camZoom).x;
    match.camY = cy;
    stageGoalScenePlayers(match, duskFwd, cy);
    match.confetti = spawnShotConfetti(TEAM.DUSK);
    return { phase: PHASE.GOAL, menu, match, pulse: 0, muted: false };
  }

  if (name === 'fulltime') {
    match.phase = PHASE.FULLTIME;
    match.clock = 0;
    match.score = [3, 2];
    match.shots = [8, 6];
    match.shotsOnTarget = [5, 4];
    match.passes = [41, 36];
    match.tackles = [9, 11];
    match.possession = [126, 94];
    match.manOfTheMatch = duskFwd;
    match.camX = PITCH.x + PITCH.w / 2;
    match.camY = PITCH.y + PITCH.h / 2;
    match.camZoom = 1;
    scatterMotion(match);
    return { phase: PHASE.FULLTIME, menu, match, pulse: 0, muted: false };
  }

  return stageShot('title');
}

function spawnShotConfetti(team) {
  const hues = team === TEAM.DUSK ? [168, 174, 180, 42, 280] : [8, 14, 20, 350, 45];
  const parts = [];
  for (let i = 0; i < 130; i += 1) {
    parts.push({
      x: Math.random() * 1280,
      y: Math.random() * 720,
      vx: (Math.random() - 0.5) * 360,
      vy: (Math.random() - 0.5) * 200,
      life: 2,
      hue: hues[i % hues.length],
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 6,
      kind: i % 2 === 0 ? 'ribbon' : 'square',
      w: 5 + Math.random() * 4,
      h: 10 + Math.random() * 8,
      team,
    });
  }
  return parts;
}

function scatterMotion(match) {
  const pts = [
    [180, 320, 20, 10], [300, 220, -15, 20], [310, 450, 10, -15], [520, 350, 30, 5], [640, 280, 45, 12],
    [1020, 380, -25, 8], [940, 250, -10, -18], [950, 470, -20, 15], [800, 360, -35, -8], [720, 420, 15, 22],
  ];
  match.players.forEach((p, i) => {
    p.x = pts[i][0];
    p.y = pts[i][1];
    p.vx = pts[i][2];
    p.vy = pts[i][3];
    p.angle = Math.atan2(pts[i][3], pts[i][2] || 0.01);
    p.controlled = false;
  });
  match.players[3].controlled = true;
}

function stageGoalScenePlayers(match, scorer, cy) {
  const duskOthers = match.players.filter((p) => p.team === TEAM.DUSK && p !== scorer);
  const spots = [
    [520, cy - 90],
    [470, cy + 55],
    [580, cy + 70],
    [430, cy - 20],
  ];
  duskOthers.forEach((p, i) => {
    p.x = spots[i][0];
    p.y = spots[i][1];
    p.vx = 0;
    p.vy = 0;
    p.controlled = false;
  });
  const ember = match.players.slice(5, 10);
  const epos = [
    [920, cy - 80, 0, 0],
    [850, cy + 75, 0, 0],
    [1000, cy + 60, 0, 0],
    [950, cy - 20, 0, 0],
    [GOAL.lineRight - 40, cy + 72, 0, 0],
  ];
  ember.forEach((p, i) => {
    p.x = epos[i][0];
    p.y = epos[i][1];
    p.vx = epos[i][2];
    p.vy = epos[i][3];
    p.controlled = false;
  });
  scorer.controlled = false;
}