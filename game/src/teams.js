import { FORMATION, PITCH, PLAYER_NAMES, SHIRT_NUMBERS, TEAM, TEAMS } from './config.js';

export function spawnPosition(teamId, slot, mirrorAttack = false) {
  const f = FORMATION[slot];
  let ax = f.ax;
  const ay = f.ay;
  if (teamId === TEAM.EMBER) ax = 1 - ax;
  if (mirrorAttack && teamId === TEAM.EMBER) {
    // keep default
  }
  return {
    x: PITCH.x + ax * PITCH.w,
    y: PITCH.y + ay * PITCH.h,
    homeX: PITCH.x + ax * PITCH.w,
    homeY: PITCH.y + ay * PITCH.h,
    role: f.role,
    slot,
    team: teamId,
  };
}

export function createPlayers(twoPlayer, aiVsAi = false) {
  const players = [];
  for (let t = 0; t < 2; t += 1) {
    for (let i = 0; i < 5; i += 1) {
      const s = spawnPosition(t, i);
      players.push({
        ...s,
        vx: 0,
        vy: 0,
        angle: t === TEAM.DUSK ? 0 : Math.PI,
        controlled: false,
        slideTimer: 0,
        tackleCooldown: 0,
        id: t * 5 + i,
        number: SHIRT_NUMBERS[i],
        displayName: PLAYER_NAMES[t][i],
        celebrate: 0,
      });
    }
  }
  if (!aiVsAi) {
    players[0].controlled = true;
    if (twoPlayer) players[5].controlled = true;
  }
  return players;
}

export function teamMeta(id) {
  return TEAMS[id];
}