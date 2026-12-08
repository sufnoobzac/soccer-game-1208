import { updateAI } from './ai.js';
import { isMuted, playMenuJingle, resumeAudio, toggleMute } from './audio.js';
import { FIXED_DT, MAX_FRAME } from './config.js';
import { consumeClicks, createInput, isDown, menuPick, pointer } from './input.js';
import {
  PHASE,
  cycleMenu,
  createMenuState,
  startFromMenu,
  stepMatch,
} from './match.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const simMode = params.get('sim');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const input = createInput(canvas);
const renderer = createRenderer(canvas);

let screen = PHASE.TITLE;
let menu = createMenuState();
let match = null;
let titlePulse = 0;
let playedJingle = false;
let titleEnterWas = false;
let fullEnterWas = false;

function runShot(name) {
  window.__shotErrors = window.__shotErrors ?? [];
  const recordShotError = (msg) => {
    window.__shotErrors.push(String(msg));
  };
  window.addEventListener('error', (ev) => recordShotError(ev.message || ev.error));
  window.addEventListener('unhandledrejection', (ev) => recordShotError(ev.reason));

  let scene;
  try {
    scene = stageShot(name);
  } catch (err) {
    recordShotError(err);
    window.__shotReady = true;
    return;
  }
  let painted = 0;
  function paint() {
    try {
      renderer.draw({ ...scene, muted: isMuted() });
    } catch (err) {
      recordShotError(err);
      window.__shotReady = true;
      return;
    }
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

const noopInput = {
  isDown: () => false,
  moveVectorP1: () => [0, 0],
  moveVectorP2: () => [0, 0],
  consumeClicks: () => [],
};

if (simMode === 'aivai') {
  match = startFromMenu({
    mode: '1p',
    difficulty: 'normal',
    minutes: 1,
    menuFocus: 0,
    titlePulse: 0,
    aiVsAi: true,
  });
  screen = match.phase;
  let steps = 0;
  const maxSteps = 60 * 60 * 75;
  const startScore = match.score[0] + match.score[1];
  function simTick() {
    for (let i = 0; i < 4; i += 1) {
      stepMatch(match, noopInput, updateAI, FIXED_DT);
      steps += 1;
    }
    if (match.phase === PHASE.FULLTIME || steps >= maxSteps) {
      const report = {
        ok: match.phase === PHASE.FULLTIME,
        phase: match.phase,
        score: [...match.score],
        totalGoals: match.score[0] + match.score[1],
        steps,
        stuck: steps >= maxSteps,
      };
      window.__simReport = report;
      document.title = `SIM:${JSON.stringify(report)}`;
      return;
    }
    setTimeout(simTick, 0);
  }
  simTick();
} else if (shotName) {
  runShot(shotName);
} else {
  let accum = 0;
  let last = performance.now();

  function loop(now) {
    const frame = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    accum += frame;

    const clicks = consumeClicks();
    for (const c of clicks) {
      if (c.type === 'mute') toggleMute();
      if (c.type === 'click' && match && c.x > 1220 && c.y < 70) toggleMute();
    }

    if (screen === PHASE.TITLE) {
      titlePulse = (titlePulse + frame * 0.8) % 1;
      if (!playedJingle) {
        playedJingle = true;
        resumeAudio();
        playMenuJingle();
      }
      handleTitleInput(clicks);
      renderer.draw({ phase: PHASE.TITLE, menu, match: null, muted: isMuted(), pulse: titlePulse, pointer: pointer() });
      requestAnimationFrame(loop);
      return;
    }

    if (match?.phase === PHASE.FULLTIME) {
      const enterDown = isDown('Enter');
      if (clicks.some((c) => c.type === 'click') || (fullEnterWas && !enterDown)) {
        screen = PHASE.TITLE;
        match = null;
        playedJingle = false;
      }
      fullEnterWas = enterDown;
      renderer.draw({ phase: PHASE.FULLTIME, match, menu, muted: isMuted(), pulse: 0 });
      requestAnimationFrame(loop);
      return;
    }

    while (accum >= FIXED_DT) {
      stepMatch(match, input, updateAI, FIXED_DT);
      accum -= FIXED_DT;
    }

    renderer.draw({ phase: match.phase, match, menu, muted: isMuted(), pulse: 0 });
    const mins = match ? Math.floor(match.clock / 60) : 0;
    status.textContent = match
      ? `Score ${match.score[0]} to ${match.score[1]}, ${mins} minutes on the clock`
      : 'Title menu';
    requestAnimationFrame(loop);
  }

  const menuFields = ['mode', 'difficulty', 'minutes'];
  let menuKeyLatch = false;

  function handleTitleInput(clicks) {
    const rects = renderer.menuRects(menu);
    const opts = rects.filter((r) => r.id !== 'start');
    menuPick(clicks, opts, (id) => cycleMenu(menu, id, 1));

    const left = isDown('ArrowLeft');
    const right = isDown('ArrowRight');
    if ((left || right) && !menuKeyLatch) {
      const field = menuFields[menu.menuFocus];
      cycleMenu(menu, field, right ? 1 : -1);
      menuKeyLatch = true;
    }
    if (!left && !right) menuKeyLatch = false;
    if (isDown('ArrowUp') && !menuKeyLatch) {
      menu.menuFocus = (menu.menuFocus + menuFields.length - 1) % menuFields.length;
      menuKeyLatch = true;
    }
    if (isDown('ArrowDown') && !menuKeyLatch) {
      menu.menuFocus = (menu.menuFocus + 1) % menuFields.length;
      menuKeyLatch = true;
    }

    const start = rects.find((r) => r.id === 'start');
    const startHit = clicks.some((c) => c.type === 'click' && c.x >= start.x && c.x <= start.x + start.w && c.y >= start.y && c.y <= start.y + start.h);
    const enterDown = isDown('Enter');
    if (startHit || (enterDown && !titleEnterWas)) beginMatch();
    titleEnterWas = enterDown;
  }

  function beginMatch() {
    resumeAudio();
    match = startFromMenu(menu);
    screen = match.phase;
  }

  requestAnimationFrame(loop);
}