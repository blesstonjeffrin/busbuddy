import express from 'express';
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { homedir } from 'node:os';
import { createService } from './app.mjs';
const env = process.env;
const testing = process.argv.includes('--local-test');
if (testing && existsSync('.env.test.local')) process.loadEnvFile('.env.test.local');
const port = Number(env.BB_PORT || (testing ? 3000 : 3100));
const dir = resolve(env.BB_DATA || join(homedir(), '.busbuddy'), testing ? 'local-test' : '.');
if ([dir, env.BB_ROSTER].filter(Boolean).some(p => resolve(p).toLowerCase() === process.cwd().toLowerCase() || resolve(p).toLowerCase().startsWith(join(process.cwd(), '/').toLowerCase()))) throw Error('Keep BB_DATA outside the project');
mkdirSync(dir, {
  recursive: true,
  mode: 0o700
});
const setupPath = testing && !env.BB_ROSTER ? join(dir,'roster.json') : undefined;
let config = env.BB_ROSTER ? JSON.parse(readFileSync(env.BB_ROSTER, 'utf8')) : {
  users: [],
  buses: []
};
if (setupPath) {
  try { config = JSON.parse(readFileSync(setupPath, 'utf8')); }
  catch (e) { if(e.code !== 'ENOENT') throw e; }
}
if (!config.users.length) console.warn(setupPath ? 'Empty local test. Enter your college details in the browser.' : 'No roster. Supply BB_ROSTER.');
const origin = env.BB_ORIGIN || 'http://localhost:' + port;
const {
  app,
  close
} = createService({
  config,
  setupPath,
  origin,
  file: join(dir, 'tracking.sqlite'),
  osrm: env.BB_OSRM,
  token: env.BB_OSRM_TOKEN,
  days: Number(env.BB_RETENTION_DAYS || 7),
  driverMaps: env.BB_DRIVER_MAPS_APPROVED === 'yes',
  satellite: env.BB_ESRI_APPROVED === 'yes'
});
app.use(express.static('dist-live', {
  index: 'index.html',
  dotfiles: 'deny'
}));
const server = app.listen(port, '127.0.0.1', async () => {
  console.log('BusBuddy live', origin);
  if (!testing) return;
  try {
    const result = await fetch(origin + '/api/status', {headers:{'X-BusBuddy':'1'},signal:AbortSignal.timeout(4000)});
    const page = await fetch(origin, {signal:AbortSignal.timeout(4000)});
    if(!result.ok || !page.ok || !(await page.text()).includes('id="root"')) throw Error();
    console.log('Local page and API checked', await result.json());
    console.log('BusBuddy ready. Open ' + origin + '/');
    if (process.platform === 'win32' && process.argv.includes('--open') && origin === 'http://127.0.0.1:3010') {
      const { execFile } = await import('node:child_process');
      execFile('rundll32.exe', ['url.dll,FileProtocolHandler', origin + '/'], err => {
        if (err) console.warn('Open the address above in Chrome.');
      });
    }
  } catch (error) { console.warn('Local connection could not be verified.', error.cause?.code || error.message); }
});
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => server.close(() => {
  close();
  process.exit();
}));
