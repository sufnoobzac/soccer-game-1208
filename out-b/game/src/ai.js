import { BALL, DIFFICULTY, GOAL, PITCH, PLAYER, TEAM } from './config.js';
import { clamp, dist, norm } from './math.js';
import { spawnPosition } from './teams.js';

function diffMods(level) {
  return DIFFICULTY[level] ?? DIFFICULTY.normal;
}

function outfieldPlayers(players, team) {
  return players.filter((p) => p.team === team && p.role !== 'gk');
}

function keeper(players, team) {
  return players.find((p) => p.team === team && p.role === 'gk');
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

export function updateAI(match, dt) {
  const { players, ball, settings, possessionTeam } = match;
  const mods = diffMods(settings.difficulty);
  const aiTeam = settings.twoPlayer ? -1 : TEAM.EMBER;
  if (aiTeam < 0) return;

  const speedMul = mods.speed;
  const react = mods.reaction;

  const hasBall = possessionTeam === aiTeam;
  const presser = nearestTo(players, aiTeam, ball.x, ball.y, true);

  for (const p of players) {
    if (p.team !== aiTeam || p.controlled) continue;

  const towardBall = () => {
    const [nx, ny] = norm(ball.x - p.x, ball.y - p.y);
    return [nx * PLAYER.maxSpeed * speedMul, ny * PLAYER.maxSpeed * speedMul];
  };

    if (p.role === 'gk') {
      const gy = clamp(ball.y, PITCH.y + 80, PITCH.y + PITCH.h - 80);
      const gx = TEAM.EMBER === aiTeam ? GOAL.lineRight - 22 : GOAL.lineLeft + 22;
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
        const goalX = TEAM.EMBER === aiTeam ? GOAL.lineLeft : GOAL.lineRight;
        const [nx, ny] = norm(goalX - p.x, (PITCH.y + PITCH.h / 2) - p.y);
        p.vx = lerpVel(p.vx, nx * PLAYER.maxSpeed * speedMul, react * dt);
        p.vy = lerpVel(p.vy, ny * PLAYER.maxSpeed * speedMul * 0.6, react * dt);
        maybeAIPass(match, p, mods);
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

let aiKickCd = 0;

function maybeAIPass(match, carrier, mods) {
  aiKickCd -= 1 / 60;
  if (aiKickCd > 0) return;
  const mates = outfieldPlayers(match.players, carrier.team).filter((m) => m.id !== carrier.id);
  let best = null;
  let bestScore = -999;
  const attackDir = carrier.team === TEAM.EMBER ? -1 : 1;
  for (const m of mates) {
    const ahead = (m.x - carrier.x) * attackDir;
    const open = dist(m.x, m.y, carrier.x, carrier.y);
    const score = ahead * 1.2 - open * 0.15;
    if (score > bestScore && ahead > 20) {
      bestScore = score;
      best = m;
    }
  }
  if (!best || Math.random() > 0.02 * mods.pass) return;
  const [nx, ny] = norm(best.x - match.ball.x, best.y - match.ball.y);
  kickBall(match, nx, ny, BALL.passSpeed * (0.85 + Math.random() * 0.2 * mods.pass));
  match.lastTouchTeam = carrier.team;
  aiKickCd = 0.8 + Math.random() * 0.7;
}

export function kickBall(match, nx, ny, speed) {
  const b = match.ball;
  b.vx = nx * speed;
  b.vy = ny * speed;
  b.z = 0;
  b.vz = 0;
}

export function resetAIKick() {
  aiKickCd = 0;
}