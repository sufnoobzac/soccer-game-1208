import { updateAI } from '../game/src/ai.js';
import { FIXED_DT } from '../game/src/config.js';
import { PHASE, createMatch, stepMatch } from '../game/src/match.js';

const noop = {
  isDown: () => false,
  moveVectorP1: () => [0, 0],
  moveVectorP2: () => [0, 0],
};

const match = createMatch({
  twoPlayer: false,
  aiVsAi: true,
  difficulty: 'normal',
  minutes: 2,
});

let steps = 0;
const maxSteps = Math.ceil((60 / FIXED_DT) * 70);

let lastPhase = match.phase;
let phaseStuck = 0;

while (match.phase !== PHASE.FULLTIME && steps < maxSteps) {
  stepMatch(match, noop, updateAI, FIXED_DT);
  steps += 1;
  if (match.phase === lastPhase && match.phase === PHASE.PLAY) {
    phaseStuck += 1;
  } else {
    phaseStuck = 0;
    lastPhase = match.phase;
  }
  if (phaseStuck > 60 * 60 * 3) {
    console.error('stuck in PLAY too long');
    process.exit(1);
  }
}

const ok = match.phase === PHASE.FULLTIME;
const report = {
  ok,
  phase: match.phase,
  score: [...match.score],
  totalGoals: match.score[0] + match.score[1],
  steps,
  shots: [...match.shots],
  passes: [...match.passes],
};

console.log(JSON.stringify(report));
if (!ok) process.exit(1);