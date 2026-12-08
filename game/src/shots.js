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

  if (name === 'play') {
    match.phase = PHASE.PLAY;
    match.score = [1, 1];
    match.clock = 67;
    match.shots = [5, 4];
    match.chargeP1 = 0.72;
    scatterMotion(match);
    duskCtrl.x = 720;
    duskCtrl.y = 300;
    duskCtrl.angle = 0.25;
    duskCtrl.vx = 40;
    duskCtrl.vy = -10;
    match.ball.x = 780;
    match.ball.y = 280;
    match.ball.vx = 360;
    match.ball.vy = 55;
    match.ball.z = 0.42;
    match.ball.vz = 0.1;
    match.trail = [];
    for (let i = 0; i < 12; i += 1) {
      match.trail.push({
        x: match.ball.x - i * 16,
        y: match.ball.y - i * 6,
        z: match.ball.z * (1 - i * 0.05),
      });
    }
    match.camShake = 0.12;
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
    duskFwd.celebrate = 1.5;
    duskFwd.x = GOAL.lineRight - 55;
    duskFwd.y = cy - 35;
    duskFwd.angle = -0.6;
    duskFwd.vx = 0;
    duskFwd.vy = 0;
    match.ball.x = GOAL.lineRight + 14;
    match.ball.y = cy + 18;
    match.ball.vx = 0;
    match.ball.vy = 0;
    match.ball.z = 0;
    scatterDefenders(match);
    match.confetti = [];
    const hues = [168, 174, 180];
    for (let i = 0; i < 90; i += 1) {
      match.confetti.push({
        x: GOAL.lineRight + (Math.random() - 0.5) * 80,
        y: cy + (Math.random() - 0.5) * 90,
        vx: (Math.random() - 0.5) * 260,
        vy: -60 - Math.random() * 200,
        life: 1.6 + Math.random(),
        hue: hues[i % hues.length] + Math.random() * 6,
        team: TEAM.DUSK,
      });
    }
    return { phase: PHASE.GOAL, menu, match, pulse: 0, muted: false };
  }

  if (name === 'fulltime') {
    match.phase = PHASE.FULLTIME;
    match.clock = 0;
    match.score = [3, 2];
    match.shots = [8, 6];
    match.possession = [126, 94];
    match.manOfTheMatch = duskFwd;
    scatterMotion(match);
    return { phase: PHASE.FULLTIME, menu, match, pulse: 0, muted: false };
  }

  return stageShot('title');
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
  });
}

function scatterDefenders(match) {
  const cy = PITCH.y + PITCH.h / 2;
  const ember = match.players.slice(5, 10);
  const poses = [
    [980, cy, 0, 0],
    [900, cy - 70, -20, 5],
    [900, cy + 70, -15, -8],
    [1050, cy - 30, -30, 0],
    [GOAL.lineRight - 18, cy, 0, 0],
  ];
  ember.forEach((p, i) => {
    p.x = poses[i][0];
    p.y = poses[i][1];
    p.vx = poses[i][2];
    p.vy = poses[i][3];
  });
  match.players[0].x = 520;
  match.players[0].y = cy;
}