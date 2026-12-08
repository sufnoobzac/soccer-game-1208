/** Synthesized SFX and music via Web Audio (no external files). */

let ctx = null;
let master = null;
let crowdNode = null;
let crowdGain = null;
let muted = false;

function ensure() {
  if (typeof window === 'undefined') return null;
  if (ctx) return ctx;
  const AC = window.AudioContext ?? window.webkitAudioContext;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.55;
  master.connect(ctx.destination);
  crowdGain = ctx.createGain();
  crowdGain.gain.value = 0;
  const bufferSize = 2 * ctx.sampleRate;
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) data[i] = Math.random() * 2 - 1;
  crowdNode = ctx.createBufferSource();
  crowdNode.buffer = noiseBuffer;
  crowdNode.loop = true;
  const filt = ctx.createBiquadFilter();
  filt.type = 'bandpass';
  filt.frequency.value = 420;
  filt.Q.value = 0.4;
  crowdNode.connect(filt);
  filt.connect(crowdGain);
  crowdGain.connect(master);
  crowdNode.start();
  return ctx;
}

export function resumeAudio() {
  const c = ensure();
  if (c?.state === 'suspended') c.resume();
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.value = m ? 0 : 0.55;
}

export function toggleMute() {
  setMuted(!muted);
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type = 'square', gain = 0.15, slide = 0) {
  if (muted) return;
  const c = ensure();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, c.currentTime);
  if (slide) o.frequency.linearRampToValueAtTime(freq + slide, c.currentTime + dur);
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
  o.connect(g);
  g.connect(master);
  o.start();
  o.stop(c.currentTime + dur + 0.02);
}

export function playKick(strength = 1) {
  tone(90 + strength * 40, 0.08, 'triangle', 0.22, -30);
  tone(55, 0.05, 'sine', 0.1);
}

export function playPass() {
  tone(220, 0.06, 'sine', 0.12, 80);
}

export function playWhistle() {
  tone(1760, 0.15, 'sine', 0.08);
  tone(1480, 0.25, 'sine', 0.06);
}

export function playGoalFanfare() {
  playWhistle();
  setCrowdLevel(0.35, 0.4);
  tone(523, 0.12, 'square', 0.1);
  tone(659, 0.12, 'square', 0.1);
  tone(784, 0.2, 'square', 0.12);
}

export function playMenuBlip() {
  tone(440, 0.05, 'sine', 0.08, 120);
}

export function setCrowdLevel(level, ramp = 0.15) {
  if (!ensure()) return;
  const g = crowdGain.gain;
  const t = ctx.currentTime;
  g.cancelScheduledValues(t);
  g.setValueAtTime(g.value, t);
  g.linearRampToValueAtTime(clampLevel(level), t + ramp);
}

function clampLevel(v) {
  return Math.max(0, Math.min(0.45, v));
}

export function playMenuJingle() {
  if (muted) return;
  const notes = [392, 494, 587, 784];
  notes.forEach((n, i) => {
    setTimeout(() => tone(n, 0.18, 'triangle', 0.07), i * 110);
  });
}