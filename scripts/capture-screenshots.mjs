/**
 * Capture competition screenshots via headless Chrome and ?shot= staging.
 * Fails on JS console/runtime errors or near-uniform (blank) frames.
 */
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const BASE = process.env.SCREENSHOT_BASE ?? 'http://127.0.0.1:8080';
const OUT = new URL('../screenshots', import.meta.url).pathname;
const MIN_PIXEL_STDDEV = Number(process.env.SHOT_MIN_STDDEV ?? 14);
const shots = [
  { name: 'title', file: '1-title.jpg' },
  { name: 'play', file: '2-play.jpg' },
  { name: 'goal', file: '3-goal.jpg' },
  { name: 'fulltime', file: '4-fulltime.jpg' },
];

mkdirSync(OUT, { recursive: true });

const chrome = process.env.CHROME ?? '/usr/local/bin/google-chrome';

function jpegGrayStddev(path) {
  const r = spawnSync(
    'ffmpeg',
    ['-i', path, '-vf', 'scale=80:45,format=gray', '-f', 'rawvideo', '-'],
    { encoding: null, maxBuffer: 80 * 45 * 4 },
  );
  if (r.status !== 0 || !r.stdout?.length) {
    throw new Error(`ffmpeg could not read ${path}`);
  }
  const buf = r.stdout;
  let sum = 0;
  let sum2 = 0;
  for (let i = 0; i < buf.length; i += 1) {
    const v = buf[i];
    sum += v;
    sum2 += v * v;
  }
  const n = buf.length;
  const mean = sum / n;
  const variance = sum2 / n - mean * mean;
  return Math.sqrt(Math.max(0, variance));
}

async function waitForDebugger(port, attempts = 80) {
  for (let i = 0; i < attempts; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (res.ok) return;
    } catch {
      /* retry */
    }
    await sleep(50);
  }
  throw new Error(`Chrome debugger not ready on port ${port}`);
}

let cdpMsgId = 1;
function chromeCdpSend(ws, pending, method, params = {}) {
  const id = cdpMsgId++;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`CDP timeout: ${method}`));
    }, 60_000);
    pending.set(id, (msg) => {
      clearTimeout(timer);
      if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
      else resolve(msg);
    });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function captureShotViaCdp(name, url, port) {
  const userData = `/tmp/chrome-shot-${name}-${process.pid}`;
  const proc = spawn(chrome, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    `--user-data-dir=${userData}`,
    '--window-size=1280,720',
    `--remote-debugging-port=${port}`,
    'about:blank',
  ]);

  const runtimeErrors = [];
  try {
    await waitForDebugger(port);
    const createRes = await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(url)}`, {
      method: 'PUT',
    });
    if (!createRes.ok) throw new Error(`Could not open tab for ${url}`);
    const target = await createRes.json();

    const ws = new WebSocket(target.webSocketDebuggerUrl);
    const pending = new Map();
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.method === 'Runtime.exceptionThrown') {
        const d = msg.params.exceptionDetails;
        runtimeErrors.push(d.text || d.exception?.description || 'Runtime.exceptionThrown');
      }
      if (msg.id && pending.has(msg.id)) pending.get(msg.id)(msg);
    });
    await new Promise((resolve, reject) => {
      ws.addEventListener('open', resolve);
      ws.addEventListener('error', reject);
    });

    await chromeCdpSend(ws, pending, 'Runtime.enable');
    await chromeCdpSend(ws, pending, 'Page.enable');

    for (let i = 0; i < 120; i += 1) {
      const ready = await chromeCdpSend(ws, pending, 'Runtime.evaluate', {
        expression: 'window.__shotReady === true',
        returnByValue: true,
      });
      if (ready.result?.result?.value === true) break;
      await sleep(50);
    }

    const errEval = await chromeCdpSend(ws, pending, 'Runtime.evaluate', {
      expression: 'JSON.stringify(window.__shotErrors || [])',
      returnByValue: true,
    });
    const shotErrors = JSON.parse(errEval.result?.result?.value || '[]');

    const shot = await chromeCdpSend(ws, pending, 'Page.captureScreenshot', { format: 'png' });
    ws.close();
    const png = Buffer.from(shot.result.data, 'base64');
    return { png, errors: [...runtimeErrors, ...shotErrors] };
  } finally {
    proc.kill('SIGKILL');
    spawnSync('rm', ['-rf', userData]);
  }
}

let portBase = 19200 + (process.pid % 1000);

for (const { name, file } of shots) {
  const dest = join(OUT, file);
  const url = `${BASE}/?shot=${name}`;
  const port = portBase++;
  const { png, errors } = await captureShotViaCdp(name, url, port);

  if (errors.length) {
    console.error(`shot ${name}: JavaScript errors:\n  ${errors.join('\n  ')}`);
    process.exit(1);
  }

  const pngPath = `${dest}.png`;
  writeFileSync(pngPath, png);
  const c = spawnSync('ffmpeg', ['-y', '-i', pngPath, '-q:v', '4', dest], { timeout: 30_000 });
  if (c.status !== 0) process.exit(1);
  spawnSync('rm', ['-f', pngPath, `${dest}.png`]);

  const stddev = jpegGrayStddev(dest);
  if (stddev < MIN_PIXEL_STDDEV) {
    console.error(
      `shot ${name}: image too uniform (gray stddev ${stddev.toFixed(2)} < ${MIN_PIXEL_STDDEV}); likely blank frame`,
    );
    process.exit(1);
  }
  console.log(`wrote ${dest} (stddev ${stddev.toFixed(1)})`);
}