import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { coordinate } from './telemetry.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const derive = promisify(scrypt);
export async function hash(password, salt = randomBytes(16).toString('hex')) {
  const bytes = await derive(password, salt, 64, {
    N: 131072,
    r: 8,
    p: 1,
    maxmem: 192 * 1024 * 1024
  });
  return salt + ':' + bytes.toString('hex');
}
export async function verify(password, stored) {
  const actual = await hash(password, stored.split(':')[0]);
  return timingSafeEqual(Buffer.from(actual), Buffer.from(stored));
}
const id = x => typeof x === 'string' && /^[a-zA-Z0-9_.@-]{1,100}$/.test(x);
export function validate(config) {
  const {
    buses,
    users
  } = config;
  if (!Array.isArray(buses) || !Array.isArray(users)) throw Error('Expected buses and users');
  const unique = list => list.every(x => id(x.id)) && new Set(list.map(x => x.id)).size === list.length;
  if (!unique(buses) || !unique(users)) throw Error('Use globally unique IDs');
  for (const b of buses) {
    if (!id(b.college) || ![b.number, b.route, b.school].every(s => typeof s === 'string' && s.trim()) || !Array.isArray(b.points) || b.points.length < 2 || b.points.length > 100 || !b.points.every(coordinate)) throw Error('Each bus needs a college, school, number, route and ordered route coordinates ending at the gate');
  }
  for (const u of users) {
    if (!id(u.college) || !['student', 'driver', 'admin'].includes(u.role) || !/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(u.hash) || 'password' in u || !Array.isArray(u.buses) || !u.buses.length || new Set(u.buses).size !== u.buses.length || u.buses.some(key => !buses.some(b => b.id === key && b.college === u.college)) || u.reference != null && !coordinate(u.reference)) throw Error('Invalid account or assignment');
  }
  return config;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // Pipe a private roster via stdin. Never pass plaintext passwords in arguments.
  let config;
  try {
    config = JSON.parse(readFileSync(0, 'utf8'));
  } catch {
    throw Error('Invalid roster JSON');
  }
  for (const u of config.users) {
    if (u.password !== undefined) {
      if (typeof u.password !== 'string' || u.password.length < 15 || u.password.length > 128) throw Error('Use 15–128 character passwords');
      u.hash = await hash(u.password);
      delete u.password;
    }
  }
  validate(config);
  writeFileSync(process.argv[2], JSON.stringify(config, null, 2), {
    flag: 'wx',
    mode: 0o600
  });
}
