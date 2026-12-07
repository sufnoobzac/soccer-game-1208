import { TEAM } from './config.js';
import { PHASE, createMatch, createMenuState, defaultSettings } from './match.js';

/** Stage deterministic scenes for headless screenshots via the real render path. */
export function stageShot(name) {
  const menu = createMenuState();
  const settings = defaultSettings(menu);
  const match = createMatch(settings);

  if (name === 'title') {
    return { phase: PHASE.TITLE, menu, match: null, pulse: 0.5 };
  }

  match.phase = PHASE.PLAY;
  match.clock = 92;

  if (name === 'play') {
    match.score = [1, 1];
    scatterPlayers(match);
    match.ball.x = 640;
    match.ball.y = 360;
    match.ball.vx = 80;
    match.ball.vy = -40;
    return { phase: PHASE.PLAY, menu, match, pulse: 0 };
  }

  if (name === 'goal') {
    match.phase = PHASE.GOAL;
    match.goalTeam = TEAM.DUSK;
    match.score = [2, 1];
    match.goalTimer = 1.2;
    match.flash = 0.9;
    match.confetti = [];
    for (let i = 0; i < 60; i += 1) {
      match.confetti.push({
        x: 640 + (Math.random() - 0.5) * 200,
        y: 200 + Math.random() * 40,
        vx: (Math.random() - 0.5) * 240,
        vy: -80 - Math.random() * 140,
        life: 1.4,
        hue: Math.random() * 360,
      });
    }
    scatterPlayers(match);
    return { phase: PHASE.GOAL, menu, match, pulse: 0 };
  }

  if (name === 'fulltime') {
    match.phase = PHASE.FULLTIME;
    match.clock = 0;
    match.score = [3, 2];
    match.shots = [7, 5];
    match.possession = [118, 92];
    return { phase: PHASE.FULLTIME, menu, match, pulse: 0 };
  }

  return stageShot('title');
}

function scatterPlayers(match) {
  const pts = [
    [200, 320], [320, 240], [320, 440], [460, 360], [520, 300],
    [1080, 400], [960, 280], [960, 480], [820, 360], [760, 420],
  ];
  match.players.forEach((p, i) => {
    p.x = pts[i][0];
    p.y = pts[i][1];
    p.vx = 0;
    p.vy = 0;
  });
}