/**
 * Capture competition screenshots via headless Chrome and ?shot= staging.
 * Each shot is painted by the real game render path (see game/src/shots.js).
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env.SCREENSHOT_BASE ?? 'http://127.0.0.1:8080';
const OUT = new URL('../screenshots', import.meta.url).pathname;
const shots = [
  { name: 'title', file: '1-title.jpg' },
  { name: 'play', file: '2-play.jpg' },
  { name: 'goal', file: '3-goal.jpg' },
  { name: 'fulltime', file: '4-fulltime.jpg' },
];

mkdirSync(OUT, { recursive: true });

const chrome = process.env.CHROME ?? '/usr/local/bin/google-chrome';

for (const { name, file } of shots) {
  const dest = join(OUT, file);
  const url = `${BASE}/?shot=${name}`;
  const png = `${dest}.png`;
  const userData = `/tmp/chrome-shot-${name}-${process.pid}`;
  const r = spawnSync(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--hide-scrollbars',
      `--user-data-dir=${userData}`,
      '--window-size=1280,720',
      `--screenshot=${png}`,
      url,
    ],
    { timeout: 120_000 },
  );
  if (r.status !== 0) {
    console.error(r.stderr?.toString() || r.stdout?.toString());
    process.exit(1);
  }
  const c = spawnSync('ffmpeg', ['-y', '-i', png, '-q:v', '4', dest], { timeout: 30_000, stdio: 'ignore' });
  if (c.status !== 0) process.exit(1);
  spawnSync('rm', ['-f', png, `${dest}.png`]);
  console.log('wrote', dest);
}