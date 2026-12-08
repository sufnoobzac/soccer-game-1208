import {
  BALL,
  CHARGE,
  DIFFICULTY,
  FIXED_DT,
  GOAL,
  GOAL_CELEB_TIME,
  KICKOFF_PAUSE,
  MATCH_MINUTES,
  PITCH,
  PLAYER,
  TEAM,
} from './config.js';
import { kickBall, resetAIKick } from './ai.js';
import { recordKick } from './stats.js';
import { playGoalFanfare, playKick, playPass, playWhistle, resumeAudio, setCrowdLevel } from './audio.js';
import { clamp, dist, norm } from './math.js';
import { createPlayers, spawnPosition } from './teams.js';

export const PHASE = {
  TITLE: 'title',
  KICKOFF: 'kickoff',
  PLAY: 'play',
  GOAL: 'goal',
  FULLTIME: 'fulltime',
};

export function createMenuState() {
  return {
    mode: '1p',
    difficulty: 'normal',
    minutes: 2,
    menuFocus: 0,
    titlePulse: 0,
  };
}

export function createMatch(settings) {
  const players = createPlayers(settings.twoPlayer, settings.aiVsAi);
  const cx = PITCH.x + PITCH.w / 2;
  const cy = PITCH.y + PITCH.h / 2;
  return {
    settings,
    phase: PHASE.KICKOFF,
    players,
    ball: { x: cx, y: cy, vx: 0, vy: 0, z: 0, vz: 0 },
    score: [0, 0],
    clock: settings.minutes * 60,
    possession: [0, 0],
    shots: [0, 0],
    shotsOnTarget: [0, 0],
    passes: [0, 0],
    tackles: [0, 0],
    camX: cx,
    camY: cy,
    camZoom: 1,
    idleBall: 0,
    goalCooldown: 0,
    lastTouchTeam: -1,
    possessionTeam: -1,
    kickoffTimer: KICKOFF_PAUSE,
    goalTimer: 0,
    goalTeam: -1,
    chargeP1: 0,
    chargeP2: 0,
    spaceP1: false,
    spaceP2: false,
    camShake: 0,
    confetti: [],
    flash: 0,
    trail: [],
    switchCooldown: 0,
    autoSwitch: true,
  };
}

export function defaultSettings(menu) {
  return {
    twoPlayer: menu.mode === '2p',
    difficulty: menu.difficulty,
    minutes: menu.minutes,
    aiVsAi: Boolean(menu.aiVsAi),
  };
}

export function cycleMenu(menu, field, delta) {
  if (field === 'mode') menu.mode = menu.mode === '1p' ? '2p' : '1p';
  if (field === 'difficulty') {
    const order = ['easy', 'normal', 'hard'];
    let i = order.indexOf(menu.difficulty);
    i = (i + delta + order.length) % order.length;
    menu.difficulty = order[i];
  }
  if (field === 'minutes') {
    const order = MATCH_MINUTES;
    let i = order.indexOf(menu.minutes);
    i = (i + delta + order.length) % order.length;
    menu.minutes = order[i];
  }
}

export function resetKickoff(match) {
  const mids = match.players;
  for (const p of mids) {
    const s = spawnPosition(p.team, p.slot);
    p.x = s.x;
    p.y = s.y;
    p.vx = 0;
    p.vy = 0;
    p.slideTimer = 0;
  }
  match.ball.x = PITCH.x + PITCH.w / 2;
  match.ball.y = PITCH.y + PITCH.h / 2;
  match.ball.vx = 0;
  match.ball.vy = 0;
  match.ball.z = 0;
  match.ball.vz = 0;
  match.kickoffTimer = KICKOFF_PAUSE;
  match.phase = PHASE.KICKOFF;
  resetAIKick();
  playWhistle();
}

function controlledOnTeam(players, team) {
  return players.find((p) => p.team === team && p.controlled);
}

function nearestOnTeam(players, team, x, y) {
  let best = null;
  let d0 = Infinity;
  for (const p of players) {
    if (p.team !== team) continue;
    const d = dist(p.x, p.y, x, y);
    if (d < d0) {
      d0 = d;
      best = p;
    }
  }
  return best;
}

function setControlled(players, team, player) {
  for (const p of players) {
    if (p.team === team) p.controlled = p === player;
  }
}

export function updatePlayerControl(match, input, dt) {
  const { players, ball, settings } = match;
  const teams = settings.twoPlayer ? [TEAM.DUSK, TEAM.EMBER] : [TEAM.DUSK];

  for (const team of teams) {
    const ctrl = controlledOnTeam(players, team);
    if (!ctrl) continue;
    const move = team === TEAM.DUSK ? input.moveVectorP1() : input.moveVectorP2();
    let [mx, my] = move;
    if (mx !== 0 || my !== 0) {
      const [nx, ny] = norm(mx, my);
      ctrl.vx += nx * PLAYER.accel * dt;
      ctrl.vy += ny * PLAYER.accel * dt;
      ctrl.angle = Math.atan2(ny, nx);
    }
    const sp = Math.hypot(ctrl.vx, ctrl.vy);
    if (sp > PLAYER.maxSpeed) {
      ctrl.vx = (ctrl.vx / sp) * PLAYER.maxSpeed;
      ctrl.vy = (ctrl.vy / sp) * PLAYER.maxSpeed;
    }
    ctrl.vx *= PLAYER.friction;
    ctrl.vy *= PLAYER.friction;
  }

  if (match.autoSwitch && match.possessionTeam >= 0) {
    for (const team of teams) {
      if (match.possessionTeam !== team) continue;
      const near = nearestOnTeam(players, team, ball.x, ball.y);
      const cur = controlledOnTeam(players, team);
      if (near && cur && near.id !== cur.id && dist(near.x, near.y, ball.x, ball.y) + 20 < dist(cur.x, cur.y, ball.x, ball.y)) {
        setControlled(players, team, near);
      }
    }
  }

  match.switchCooldown -= dt;
  if (input.isDown('ShiftLeft') && match.switchCooldown <= 0) {
    if (match.possessionTeam === TEAM.DUSK) {
      const cur = controlledOnTeam(players, TEAM.DUSK);
      const mates = players.filter((p) => p.team === TEAM.DUSK && p !== cur);
      let pick = mates[0];
      let best = -1;
      for (const m of mates) {
        const s = -dist(m.x, m.y, ball.x, ball.y);
        if (s > best) {
          best = s;
          pick = m;
        }
      }
      setControlled(players, TEAM.DUSK, pick);
      match.switchCooldown = 0.35;
    } else {
      const c = controlledOnTeam(players, TEAM.DUSK);
      if (c) doSlide(match, c, ball);
    }
  }

  if (settings.twoPlayer && input.isDown('ShiftRight') && match.switchCooldown <= 0) {
    if (match.possessionTeam === TEAM.EMBER) {
      const cur = controlledOnTeam(players, TEAM.EMBER);
      const mates = players.filter((p) => p.team === TEAM.EMBER && p !== cur);
      let pick = mates[0];
      let best = -1;
      for (const m of mates) {
        const s = -dist(m.x, m.y, ball.x, ball.y);
        if (s > best) {
          best = s;
          pick = m;
        }
      }
      setControlled(players, TEAM.EMBER, pick);
      match.switchCooldown = 0.35;
    } else {
      const c = controlledOnTeam(players, TEAM.EMBER);
      if (c) doSlide(match, c, ball);
    }
  }

  handleKickButtons(match, input, dt);
}

function doSlide(match, p, ball) {
  if (p.slideTimer > 0) return;
  p.slideTimer = PLAYER.slideDuration;
  const [nx, ny] = norm(ball.x - p.x, ball.y - p.y);
  p.vx += nx * PLAYER.slideBoost;
  p.vy += ny * PLAYER.slideBoost;
  match.tackles[p.team] += 1;
}

function handleKickButtons(match, input, dt) {
  const charge = (team, keyDown, keyUp, field) => {
    if (keyDown) match[field] = Math.min(CHARGE.maxHold, match[field] + dt);
    if (keyUp) {
      const power = match[field];
      match[field] = 0;
      const player = controlledOnTeam(match.players, team);
      if (!player || match.phase !== PHASE.PLAY) return;
      if (dist(player.x, player.y, match.ball.x, match.ball.y) > PLAYER.radius + BALL.radius + 8) return;
      const [fx, fy] = norm(Math.cos(player.angle), Math.sin(player.angle));
      const dirX = (match.ball.x - player.x);
      const dirY = (match.ball.y - player.y);
      const [nx, ny] = norm(dirX, dirY);
      const shot = power >= CHARGE.shotThreshold;
      const speed = shot ? BALL.shotSpeed * (0.55 + power * 0.7) : BALL.passSpeed;
      kickBall(match, shot ? fx || nx : nx, shot ? fy || ny : ny, speed);
      match.lastTouchTeam = team;
      match.possessionTeam = team;
      recordKick(match, team, shot, nx, ny);
      if (shot) {
        match.camShake = 0.25 + power * 0.35;
        match.ball.vz = 0.35 + power * 0.5;
        playKick(power);
      } else {
        playPass();
        playKick(0.4);
      }
    }
  };

  const spaceP1 = input.isDown('Space');
  if (spaceP1 && !match.spaceP1) match.chargeP1 = 0;
  if (!spaceP1 && match.spaceP1) charge(TEAM.DUSK, false, true, 'chargeP1');
  match.spaceP1 = spaceP1;
  if (spaceP1) charge(TEAM.DUSK, true, false, 'chargeP1');

  const enterP2 = input.isDown('Enter');
  if (enterP2 && !match.spaceP2) match.chargeP2 = 0;
  if (!enterP2 && match.spaceP2) charge(TEAM.EMBER, false, true, 'chargeP2');
  match.spaceP2 = enterP2;
  if (enterP2) charge(TEAM.EMBER, true, false, 'chargeP2');
}

export function stepMatch(match, input, aiUpdate, dt = FIXED_DT) {
  if (match.phase === PHASE.KICKOFF) {
    match.kickoffTimer -= dt;
    if (match.kickoffTimer <= 0) {
      match.phase = PHASE.PLAY;
      setCrowdLevel(0.08, 0.3);
    }
    return;
  }

  if (match.phase === PHASE.GOAL) {
    match.goalTimer -= dt;
    updateConfetti(match, dt);
    match.flash = Math.max(0, match.flash - dt * 1.4);
    for (const p of match.players) {
      if (p.celebrate > 0) p.celebrate -= dt;
    }
    if (match.goalTimer <= 0) resetKickoff(match);
    return;
  }

  if (match.phase === PHASE.FULLTIME) return;

  if (match.phase === PHASE.PLAY) {
    match.clock -= dt;
    updatePlayerControl(match, input, dt);
    if (!match.settings.aiVsAi) {
      for (const p of match.players) {
        if (p.controlled || (match.settings.twoPlayer && p.team === TEAM.EMBER && p.controlled)) continue;
        p.vx *= 0.94;
        p.vy *= 0.94;
      }
    }
    aiUpdate(match, dt);
    integratePlayers(match.players, dt);
    integrateBall(match, dt);
    collideBallPlayers(match);
    if (match.goalCooldown > 0) match.goalCooldown -= dt;
    else checkGoals(match);
    updatePossession(match, dt);
    pushTrail(match);
    match.camShake = Math.max(0, match.camShake - dt * 1.5);
    antiStuck(match, dt);
    if (match.clock <= 0) {
      match.clock = 0;
      match.phase = PHASE.FULLTIME;
      match.manOfTheMatch = pickMotm(match);
      playWhistle();
      setCrowdLevel(0.12, 0.5);
    }
  }
}

function integratePlayers(players, dt) {
  for (const p of players) {
    if (p.slideTimer > 0) p.slideTimer -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.x = clamp(p.x, PITCH.x + 24, PITCH.x + PITCH.w - 24);
    p.y = clamp(p.y, PITCH.y + 24, PITCH.y + PITCH.h - 24);
  }
}

function integrateBall(match, dt) {
  const b = match.ball;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  b.vx *= BALL.friction;
  b.vy *= BALL.friction;
  if (b.z > 0) {
    b.z += b.vz * dt;
    b.vz -= 2.5 * dt;
    if (b.z <= 0) {
      b.z = 0;
      b.vz = -b.vz * 0.35;
    }
  }
  if (b.y < PITCH.y + BALL.radius) {
    b.y = PITCH.y + BALL.radius;
    b.vy *= -0.65;
  }
  if (b.y > PITCH.y + PITCH.h - BALL.radius) {
    b.y = PITCH.y + PITCH.h - BALL.radius;
    b.vy *= -0.65;
  }
  const cy = PITCH.y + PITCH.h / 2;
  const half = GOAL.mouth / 2 + BALL.radius;
  const inLeftMouth = Math.abs(b.y - cy) < half;
  const inRightMouth = inLeftMouth;
  if (b.x < PITCH.x + BALL.radius && !inLeftMouth) {
    b.x = PITCH.x + BALL.radius;
    b.vx *= -0.55;
  }
  if (b.x > PITCH.x + PITCH.w - BALL.radius && !inRightMouth) {
    b.x = PITCH.x + PITCH.w - BALL.radius;
    b.vx *= -0.55;
  }
}

function collideBallPlayers(match) {
  const b = match.ball;
  for (const p of match.players) {
    const d = dist(p.x, p.y, b.x, b.y);
    const min = PLAYER.radius + BALL.radius;
    if (d < min && d > 0.01) {
      const [nx, ny] = norm(b.x - p.x, b.y - p.y);
      const overlap = min - d;
      b.x += nx * overlap * 0.6;
      b.y += ny * overlap * 0.6;
      const pv = p.vx * nx + p.vy * ny;
      b.vx += nx * pv * 0.9;
      b.vy += ny * pv * 0.9;
      match.lastTouchTeam = p.team;
      match.possessionTeam = p.team;
    }
  }
}

function checkGoals(match) {
  const b = match.ball;
  const cy = PITCH.y + PITCH.h / 2;
  const half = GOAL.mouth / 2;
  if (Math.abs(b.y - cy) > half) return;

  if (b.x < GOAL.lineLeft - 6) {
    scoreGoal(match, TEAM.EMBER);
  } else if (b.x > GOAL.lineRight + 6) {
    scoreGoal(match, TEAM.DUSK);
  }
}

function scoreGoal(match, team) {
  if (match.goalCooldown > 0) return;
  match.goalCooldown = 0.15;
  match.score[team] += 1;
  match.goalTeam = team;
  match.phase = PHASE.GOAL;
  match.goalTimer = GOAL_CELEB_TIME;
  match.flash = 1;
  const elapsed = match.settings.minutes * 60 - match.clock;
  match.lastGoalMinute = Math.max(1, Math.min(match.settings.minutes, Math.floor(elapsed / 60) + 1));
  let scorer = null;
  let best = Infinity;
  for (const p of match.players) {
    if (p.team !== team) continue;
    const d = dist(p.x, p.y, match.ball.x, match.ball.y);
    if (d < best) {
      best = d;
      scorer = p;
    }
  }
  match.goalScorer = scorer;
  if (scorer) scorer.celebrate = GOAL_CELEB_TIME;
  const gx = team === TEAM.DUSK ? GOAL.lineRight : GOAL.lineLeft;
  match.confetti = spawnConfetti(team, gx, PITCH.y + PITCH.h / 2);
  playGoalFanfare();
}

function updatePossession(match, dt) {
  if (match.possessionTeam >= 0) match.possession[match.possessionTeam] += dt;
}

function pushTrail(match) {
  const b = match.ball;
  match.trail.push({ x: b.x, y: b.y, z: b.z });
  if (match.trail.length > 14) match.trail.shift();
}

function spawnConfetti(team, gx, gy) {
  const hues = team === TEAM.DUSK
    ? [168, 174, 180, 42, 280]
    : [8, 14, 20, 350, 45];
  const parts = [];
  for (let i = 0; i < 140; i += 1) {
    parts.push({
      x: Math.random() * 1280,
      y: Math.random() * 420 - 80,
      vx: (Math.random() - 0.5) * 380,
      vy: Math.random() * 180 + 40,
      life: 2 + Math.random() * 1.2,
      hue: hues[i % hues.length] + Math.random() * 10,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 8,
      kind: i % 3 === 0 ? 'ribbon' : 'square',
      w: 4 + Math.random() * 5,
      h: 8 + Math.random() * 10,
      team,
    });
  }
  return parts;
}

function antiStuck(match, dt) {
  const speed = Math.hypot(match.ball.vx, match.ball.vy);
  if (speed < 12) match.idleBall += dt;
  else match.idleBall = 0;
  if (match.idleBall > 2.2) {
    match.idleBall = 0;
    match.ball.vx += (Math.random() - 0.5) * 120;
    match.ball.vy += (Math.random() - 0.5) * 120;
  }
}

function updateConfetti(match, dt) {
  for (const c of match.confetti) {
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.vy += 220 * dt;
    c.vx *= 0.99;
    c.rot += c.vr * dt;
    c.life -= dt;
  }
  match.confetti = match.confetti.filter((c) => c.life > 0);
}

function pickMotm(match) {
  let best = match.players[0];
  let score = -1;
  for (const p of match.players) {
    const shotBonus = p.team === TEAM.DUSK ? match.shots[0] * 0.1 : match.shots[1] * 0.1;
    const s = (p.team === TEAM.DUSK ? match.score[0] : match.score[1]) + shotBonus + (p.role === 'fwd' ? 2 : 0);
    if (s > score) {
      score = s;
      best = p;
    }
  }
  return best;
}

export function possessionPct(match) {
  const total = match.possession[0] + match.possession[1] || 1;
  return [Math.round((match.possession[0] / total) * 100), Math.round((match.possession[1] / total) * 100)];
}

export function startFromMenu(menu) {
  if (!menu.aiVsAi) resumeAudio();
  const settings = defaultSettings(menu);
  return createMatch(settings);
}