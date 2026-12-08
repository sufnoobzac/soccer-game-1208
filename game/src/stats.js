import { TEAM } from './config.js';

export function recordKick(match, team, shot, nx, ny) {
  if (shot) {
    match.shots[team] += 1;
    const towardGoal = team === TEAM.DUSK ? nx > 0.35 : nx < -0.35;
    if (towardGoal) match.shotsOnTarget[team] += 1;
  } else {
    match.passes[team] += 1;
  }
}