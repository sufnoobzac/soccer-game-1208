import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const a = join(root, 'out-a');
const b = join(root, 'out-b');
rmSync(a, { recursive: true, force: true });
rmSync(b, { recursive: true, force: true });
mkdirSync(a, { recursive: true });
mkdirSync(b, { recursive: true });

function run(out) {
  const r = spawnSync('node', ['main.ts'], {
    cwd: root,
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: out },
    encoding: 'utf8',
  });
  if (r.status !== 0) {
    console.error(r.stdout, r.stderr);
    process.exit(1);
  }
}

run(a);
run(b);
const da = readFileSync(join(a, 'dossier.json'));
const db = readFileSync(join(b, 'dossier.json'));
if (!da.equals(db)) {
  console.error('dossier.json differs between runs');
  process.exit(1);
}
if (da.length > 1_572_864) {
  console.error('dossier.json too large', da.length);
  process.exit(1);
}
console.log('ok: identical dossier', da.length, 'bytes');