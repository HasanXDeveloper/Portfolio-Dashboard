// Run after npm run build and playwright install chromium. All writes go to a fresh DB.
import {randomBytes} from 'node:crypto';
import {mkdtemp, rm, access, cp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';

const origin = 'http://127.0.0.1:3120';
await access('.next/BUILD_ID');
const directory = await mkdtemp(join(tmpdir(), 'portfolio-owner-e2e-'));
const password = randomBytes(32).toString('base64url');
const env = {...process.env, DATA_DIR: join(directory, 'data'), APP_ORIGIN: origin, DEMO_MODE: 'false', NEXT_TELEMETRY_DISABLED: '1', GITHUB_TOKEN: ''};
function start(args, extra = {}) {
  return spawn(process.execPath, args, {env: {...env, ...extra}, stdio: 'inherit'});
}
async function finish(child) {
  const [code] = await once(child, 'exit');
  if (code !== 0) throw new Error(`Command exited with ${code}`);
}
let server;
try {
  await finish(start(['node_modules/tsx/dist/cli.mjs', 'scripts/bootstrap.ts', '--username', 'owner-e2e'], {OWNER_PASSWORD: password}));
  const release = join(directory, 'release');
  await cp('.next/standalone', release, {recursive:true, verbatimSymlinks:true});
  await cp('.next/static', join(release, '.next', 'static'), {recursive:true});
  await cp('public', join(release, 'public'), {recursive:true});
  server = start([join(release, 'server.js')], {PORT:'3120', HOSTNAME:'127.0.0.1'});
  let ready = false;
  for (let attempt = 0; attempt < 120; attempt++) {
    if (server.exitCode !== null) throw new Error('Isolated test server could not start');
    const reply = await fetch(`${origin}/api/health`, {signal: AbortSignal.timeout(2000)}).catch(() => null);
    if (reply?.ok) { ready = true; break; }
    await delay(500);
  }
  if (!ready) throw new Error('Isolated test server timed out');
  await finish(start(['node_modules/@playwright/test/cli.js', 'test', 'tests/owner.spec.ts', '--workers=1', '--retries=0'], {BASE_URL: origin, E2E_OWNER_PASSWORD: password}));
} finally {
  if (server && server.exitCode === null && server.signalCode === null) {
    const stopped = once(server, 'exit');
    server.kill('SIGTERM');
    await stopped;
  }
  await rm(directory, {recursive: true, force: true});
}
