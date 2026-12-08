import { BALL, DIFFICULTY, GOAL, PITCH, PLAYER, TEAM } from './config.js';
import { recordKick } from './stats.js';
import { clamp, dist, norm } from './math.js';
import { spawnPosition } from './teams.js';

function diffMods(level) {
  return DIFFICULTY[level] ?? DIFFICULTY.normal;
}

function outfieldPlayers(players, team) {
  return players.filter((p) => p.team === team && p.role !== 'gk');
}

function nearestTo(players, team, x, y, onlyOut = false) {
  let best = null;
  let bestD = Infinity;
  for (const p of players) {
    if (p.team !== team) continue;
    if (onlyOut && p.role === 'gk') continue;
    const d = dist(p.x, p.y, x, y);
    if (d < bestD) {
      best = p;
      bestD = d;
    }
  }
  return best;
}

const kickCd = { 0: 0, 1: 0 };

export function updateAI(match, dt) {
  const { settings } = match;
  const teams = settings.aiVsAi
    ? [TEAM.DUSK, TEAM.EMBER]
    : settings.twoPlayer
      ? []
      : [TEAM.EMBER];
  for (const t of teams) updateTeamAI(match, t, dt);
}

function updateTeamAI(match, aiTeam, dt) {
  const { players, ball, settings, possessionTeam } = match;
  const mods = diffMods(settings.difficulty);
  const speedMul = mods.speed;
  const react = mods.reaction;
  const hasBall = possessionTeam === aiTeam;
  const presser = nearestTo(players, aiTeam, ball.x, ball.y, true);

  kickCd[aiTeam] = Math.max(0, kickCd[aiTeam] - dt);

  for (const p of players) {
    if (p.team !== aiTeam || p.controlled) continue;

    const towardBall = () => {
      const [nx, ny] = norm(ball.x - p.x, ball.y - p.y);
      return [nx * PLAYER.maxSpeed * speedMul, ny * PLAYER.maxSpeed * speedMul];
    };

    if (p.role === 'gk') {
      const gy = clamp(ball.y, PITCH.y + 80, PITCH.y + PITCH.h - 80);
      const gx = aiTeam === TEAM.EMBER ? GOAL.lineRight - 22 : GOAL.lineLeft + 22;
      const [nx, ny] = norm(gx - p.x, gy - p.y);
      p.vx = lerpVel(p.vx, nx * PLAYER.maxSpeed * 0.75, react * dt);
      p.vy = lerpVel(p.vy, ny * PLAYER.maxSpeed * 0.75, react * dt);
      continue;
    }

    const home = spawnPosition(aiTeam, p.slot);
    let tx = home.homeX;
    let ty = home.homeY;

    if (!hasBall && possessionTeam !== aiTeam) {
      const lane = clamp(ball.y, PITCH.y + 40, PITCH.y + PITCH.h - 40);
      tx = lerp(home.homeX, ball.x, 0.35);
      ty = lerp(home.homeY, lane, 0.25);
      if (p === presser) {
        const [vx, vy] = towardBall();
        p.vx = lerpVel(p.vx, vx * 0.92, react * 1.2 * dt);
        p.vy = lerpVel(p.vy, vy * 0.92, react * 1.2 * dt);
        continue;
      }
    } else if (hasBall) {
      const carrier = nearestTo(players, aiTeam, ball.x, ball.y);
      if (carrier && carrier.id === p.id) {
        const goalX = aiTeam === TEAM.EMBER ? GOAL.lineLeft : GOAL.lineRight;
        const [nx, ny] = norm(goalX - p.x, (PITCH.y + PITCH.h / 2) - p.y);
        p.vx = lerpVel(p.vx, nx * PLAYER.maxSpeed * speedMul, react * dt);
        p.vy = lerpVel(p.vy, ny * PLAYER.maxSpeed * speedMul * 0.6, react * dt);
        maybeAIKick(match, carrier, mods, aiTeam);
        continue;
      }
      tx = lerp(home.homeX, ball.x, 0.45);
      ty = lerp(home.homeY, ball.y, 0.35);
    }

    const [nx, ny] = norm(tx - p.x, ty - p.y);
    const sp = PLAYER.maxSpeed * 0.82 * speedMul;
    p.vx = lerpVel(p.vx, nx * sp, react * dt);
    p.vy = lerpVel(p.vy, ny * sp, react * dt);
  }
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpVel(v, target, k) {
  return v + (target - v) * clamp(k, 0, 1);
}

function maybeAIKick(match, carrier, mods, team) {
  if (kickCd[team] > 0) return;
  if (dist(carrier.x, carrier.y, match.ball.x, match.ball.y) > PLAYER.radius + BALL.radius + 10) return;
  const goalX = team === TEAM.EMBER ? GOAL.lineLeft : GOAL.lineRight;
  const toGoal = Math.abs(goalX - carrier.x);
  const [gx, gy] = norm(goalX - match.ball.x, (PITCH.y + PITCH.h / 2) - match.ball.y);

  if (toGoal < 240 && Math.random() < 0.04 * mods.pass) {
    kickBall(match, gx, gy, BALL.shotSpeed * (0.7 + Math.random() * 0.35));
    match.lastTouchTeam = team;
    match.possessionTeam = team;
    recordKick(match, team, true, gx, gy);
    match.ball.vz = 0.35;
    kickCd[team] = 0.9;
    return;
  }

  const mates = outfieldPlayers(match.players, team).filter((m) => m.id !== carrier.id);
  let best = null;
  let bestScore = -999;
  const attackDir = team === TEAM.EMBER ? -1 : 1;
  for (const m of mates) {
    const ahead = (m.x - carrier.x) * attackDir;
    const open = dist(m.x, m.y, carrier.x, carrier.y);
    const score = ahead * 1.2 - open * 0.15;
    if (score > bestScore && ahead > 20) {
      bestScore = score;
      best = m;
    }
  }
  if (!best || Math.random() > 0.028 * mods.pass) return;
  const [nx, ny] = norm(best.x - match.ball.x, best.y - match.ball.y);
  kickBall(match, nx, ny, BALL.passSpeed * (0.85 + Math.random() * 0.2 * mods.pass));
  match.lastTouchTeam = team;
  recordKick(match, team, false, nx, ny);
  kickCd[team] = 0.65 + Math.random() * 0.5;
}

export function kickBall(match, nx, ny, speed) {
  const b = match.ball;
  b.vx = nx * speed;
  b.vy = ny * speed;
  b.z = Math.max(b.z, 0);
  b.vz = 0;
}

export function resetAIKick() {
  kickCd[0] = 0;
  kickCd[1] = 0;
}