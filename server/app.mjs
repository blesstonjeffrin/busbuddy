import express from 'express';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes, createHash, randomUUID } from 'node:crypto';
import { validate, verify, hash } from './accounts.mjs';
import { writeFileSync } from 'node:fs';
import { fix, progress, road, freshMs } from './telemetry.mjs';
const digest = s => createHash('sha256').update(s).digest('hex');
const hour = 3600000;
export function createService({
  config,
  setupPath,
  origin,
  file = ':memory:',
  osrm,
  token,
  clock = Date.now,
  days = 7,
  driverMaps = false,
  satellite = false
}) {
  validate(config);
  const url = new URL(origin);
  const secure = url.protocol === 'https:';
  if (url.origin !== origin || !secure && !['http://localhost', 'http://127.0.0.1'].includes(url.protocol + '//' + url.hostname)) throw Error('Set canonical HTTPS origin');
  if (!Number.isInteger(days) || days < 1 || days > 30) throw Error('Retention must be 1–30 days');
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode=WAL;
    PRAGMA secure_delete=ON;
    CREATE TABLE IF NOT EXISTS trips(
      id TEXT PRIMARY KEY, college TEXT, bus TEXT, driver TEXT, owner TEXT, started INTEGER,
      ended INTEGER, state TEXT, last TEXT, matched TEXT, alert INTEGER, routeKey TEXT);
    CREATE UNIQUE INDEX IF NOT EXISTS onebus ON trips(college,bus) WHERE ended IS NULL;
    CREATE UNIQUE INDEX IF NOT EXISTS onedriver ON trips(driver) WHERE ended IS NULL;
    CREATE TABLE IF NOT EXISTS fixes(trip TEXT,time INTEGER,payload TEXT,PRIMARY KEY(trip,time));
    CREATE INDEX IF NOT EXISTS bybus ON trips(college,bus,started);
    CREATE INDEX IF NOT EXISTS bytime ON fixes(time);`);
  const run = (sql, ...args) => db.prepare(sql).run(...args);
  const one = (sql, ...args) => db.prepare(sql).get(...args);
  const active = (college, bus) => one('SELECT * FROM trips WHERE college=? AND bus=? AND ended IS NULL', college, bus);
  const end = (id, state) => run('UPDATE trips SET ended=?,state=?,last=NULL,matched=NULL WHERE id=? AND ended IS NULL', clock(), state, id);
  const sessions = new Map(),
    limits = new Map(),
    routes = new Map();
  const routeKeys = new Map(config.buses.map(b => [b.id, digest(JSON.stringify(b.points))]));
  const routeKey = b => routeKeys.get(b.id);
  const buses = new Map(config.buses.map(b => [b.id, b]));
  const assigned = (u, b) => u.college === b.college && u.buses.includes(b.id);
  const app = express();
  app.disable('x-powered-by');
  function sweep() {
    const now = clock();
    for (const [k, v] of sessions) if (v.until <= now) sessions.delete(k);
    for (const [k, v] of limits) if (v.until <= now) limits.delete(k);
    for (const t of db.prepare('SELECT * FROM trips WHERE ended IS NULL').all()) {
      const b = buses.get(t.bus);
      if (!sessions.has(t.owner) || !b || routeKey(b) !== t.routeKey || now - (JSON.parse(t.last)?.received ?? t.started) > 10 * 60000) end(t.id, 'Cancelled');
    }
    const cutoff = now - days * 24 * hour;
    run('DELETE FROM fixes WHERE time<?', cutoff);
    run('DELETE FROM trips WHERE ended<?', cutoff);
  }
  sweep();
  const timer = setInterval(sweep, 60000).unref();
  function allow(k, n) {
    let counter = limits.get(k);
    if (!counter || counter.until <= clock()) limits.set(k, counter = {
      until: clock() + 60000,
      count: 0
    });
    return ++counter.count <= n;
  }
  // Bound simultaneous route jobs; retries share the same per-route cache.
  let jobs = 0;
  function routeFor(b) {
    if (!osrm) return null;
    const key = routeKey(b),
      entry = routes.get(key);
    if (entry?.data || entry?.until > clock()) return entry.data;
    if (jobs >= 3) return null;
    jobs++;
    routes.set(key, {
      until: clock() + 60000,
      data: null
    });
    road(osrm, b.points, token).then(data => routes.set(key, {
      data
    })).catch(() => {}).finally(() => jobs--);
    return null;
  }
  let logins = 0;
  if (secure) app.set("trust proxy", "loopback");
  const cookieName = secure ? '__Host-bb' : 'bb';
  const opts = {
    httpOnly: true,
    secure,
    sameSite: 'strict',
    path: '/'
  };
  app.use((req, res, next) => {
    res.set({
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Permissions-Policy': 'geolocation=(self)',
      'Content-Security-Policy': "default-src 'self'; script-src 'self' https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js https://cdn.jsdelivr.net/npm/@maplibre/maplibre-gl-leaflet@0.0.22/leaflet-maplibre-gl.js; worker-src 'self' blob:; connect-src 'self' https://tiles.openfreemap.org; img-src 'self' data: blob: https://tiles.openfreemap.org https://server.arcgisonline.com; style-src 'self' https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"
    });
    next();
  });
  const fail = (res, status, error) => res.status(status).json({
    error
  });
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (req.get('host') !== url.host || req.get('x-busbuddy') !== '1' || req.method !== 'GET' && (req.get('origin') !== origin || !req.is('application/json'))) return fail(res, 403, 'Invalid request origin');
    next();
  }, express.json({
    limit: '4kb'
  }));
  const canSetup = req => !!setupPath && !secure && !config.users.length && !config.buses.length &&
    ['::1','127.0.0.1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress) &&
    !req.headers.forwarded && !req.headers['x-forwarded-for'];
  app.get('/api/status', (req, res) => res.json({
    ready: config.users.length > 0, setup:canSetup(req)
  }));
  let settingUp = false;
  app.post('/api/setup', async (req,res,next)=>{
    if (!canSetup(req) || settingUp) return fail(res,403,'Local setup is unavailable.');
    if (!allow('setup',6)) return fail(res,429,'Wait a minute before trying again.');
    settingUp=true;
    try {
      const {college,school,number,route,points,accounts}=req.body||{};
      if(!Array.isArray(points)||points.length!==2||points.some(p=>!p||typeof p!=='object')||
         !Array.isArray(accounts)||accounts.length!==3||
         accounts.some(a=>typeof a?.password!=='string'||a.password.length<15||a.password.length>128)||
         new Set(accounts.map(a=>a.password)).size!==3)
        return fail(res,400,'Enter the route and three different passwords of at least 15 characters.');
      const bus={id:randomUUID(),college,school,number,route,points:points.map(({lat,lng})=>({lat,lng}))};
      if(bus.points[0].lat===bus.points[1].lat && bus.points[0].lng===bus.points[1].lng)
        return fail(res,400,'The route origin and gate must be different.');
      const users=[];
      for(const [i,role] of ['admin','driver','student'].entries()){
        users.push({role,college,id:accounts[i].id,hash:await hash(accounts[i].password),buses:[bus.id]});
      }
      const roster={buses:[bus],users};
      try { validate(roster); } catch { return fail(res,400,'Check coordinates, college ID and unique account IDs.'); }
      writeFileSync(setupPath,JSON.stringify(roster),{flag:'wx',mode:0o600});
      config.users=users;
      config.buses=roster.buses;
      buses.set(bus.id,bus);
      routeKeys.set(bus.id,digest(JSON.stringify(bus.points)));
      res.status(201).json({ready:true});
    }catch(e){next(e)}finally{settingUp=false}
  });
  app.post('/api/login', async (req, res, next) => {
    const {
      id,
      password
    } = req.body || {};
    if (!config.users.length) return fail(res, 503, 'College accounts have not been provisioned.');
    if (typeof id !== 'string' || id.length > 100 || typeof password !== 'string' || password.length > 128) return fail(res, 400, 'Invalid credentials');
    if (!allow('ip:' + req.ip, 60) || !allow('id:' + id, 8) || logins >= 3) return fail(res, 429, 'Too many attempts. Try again in a minute.');
    logins++;
    try {
      const user = config.users.find(u => u.id === id);
      const valid = await verify(password, (user || config.users[0]).hash);
      if (!valid || !user) return fail(res, 401, 'Invalid account or password');
      const raw = randomBytes(32).toString('hex');
      sessions.set(digest(raw), {
        user,
        until: clock() + 12 * hour
      });
      res.cookie(cookieName, raw, {
        ...opts,
        maxAge: 12 * hour
      }).json({
        ok: true
      });
    } catch (e) {
      next(e);
    } finally {
      logins--;
    }
  });
  app.use('/api', (req, res, next) => {
    const raw = req.headers.cookie?.split(/;\s*/).find(c => c.startsWith(cookieName + '='))?.split('=')[1] || '';
    const owner = digest(raw),
      session = sessions.get(owner);
    if (!session || session.until <= clock()) return fail(res, 401, 'Sign in to continue');
    if (!allow(owner, 100)) return fail(res, 429, 'Please slow down');
    res.locals = {
      u: session.user,
      owner
    };
    next();
  });
  app.post('/api/logout', (req, res) => {
    const {
      owner
    } = res.locals;
    const trip = one('SELECT id FROM trips WHERE owner=? AND ended IS NULL', owner);
    if (trip) end(trip.id, 'Cancelled');
    sessions.delete(owner);
    res.clearCookie(cookieName, opts).json({
      ok: true
    });
  });
  app.get('/api/fleet', (req, res) => {
    const {
      u,
      owner
    } = res.locals;
    const now = clock();
    const fleet = u.buses.map(key => {
      const b = buses.get(key);
      const t = one('SELECT * FROM trips WHERE college=? AND bus=? ORDER BY started DESC,rowid DESC LIMIT 1', u.college, key);
      const open = t && t.ended === null;
      const p = open ? JSON.parse(t.last) : null;
      const live = p && now - p.time <= freshMs && sessions.get(t.owner)?.until > now;
      const state = !open ? t?.state || 'Not Started' : live ? 'Active' : !p && now - t.started < freshMs ? 'Starting' : 'Temporarily Offline';
      const route = routeFor(b);
      const match = live && p.accuracy <= 50 ? JSON.parse(t.matched) : null;
      return {
        id: key,
        number: b.number,
        route: b.route,
        school: b.school,
        gate: b.points.at(-1),
        state,
        startedAt: open ? t.started : undefined,
        position: live ? p : null,
        last: p?.time,
        metrics: match?.time === p?.time ? match : null,
        trip: open && t.owner === owner ? t.id : undefined,
        alert: open && u.role !== 'student' ? t.alert : undefined,
        driver: u.role === 'admin' ? config.users.filter(x => x.role === 'driver' && assigned(x, b)).map(x => x.name || x.id) : undefined,
        activeDriver: u.role === 'admin' && open ? t.driver : undefined,
        routeReady: !!route
      };
    });
    res.json({
      now,
      account: u.id,
      role: u.role,
      name: u.name || u.id,
      fleet,
      reference: u.role === 'student' ? u.reference : undefined,
      driverMaps,
      satellite
    });
  });
  app.use('/api/bus/:id', (req, res, next) => {
    const b = buses.get(req.params.id);
    if (!b || !assigned(res.locals.u, b)) return fail(res, 403, 'Bus access denied');
    res.locals.b = b;
    next();
  });
  app.get('/api/bus/:id/route', (req, res) => {
    const route = routeFor(res.locals.b);
    if (!route) return fail(res, 503, 'Road route unavailable');
    res.json({
      line: route.line
    });
  });
  app.get('/api/bus/:id/history', (req, res) => {
    const {
      u,
      b
    } = res.locals;
    if (u.role !== 'admin') return fail(res, 403, 'Administrator access required');
    res.json(db.prepare(`SELECT fixes.payload,trips.driver,trips.id,trips.state,trips.ended FROM fixes
      JOIN trips ON trips.id=fixes.trip WHERE trips.college=? AND trips.bus=? AND fixes.time>=?
      ORDER BY fixes.time DESC LIMIT 100`).all(u.college, b.id, clock() - days * 24 * hour).map(r => ({
      ...JSON.parse(r.payload),
      driver: r.driver,
      trip: r.id,
      ended: r.ended
    })));
  });
  app.post('/api/bus/:id/:action', (req, res) => {
    const {
      u,
      b,
      owner
    } = res.locals;
    if (u.role !== 'driver') return fail(res, 403, 'Driver required');
    const action = req.params.action,
      body = req.body || {},
      now = clock();
    const t = active(u.college, b.id);
    if (action === 'start') {
      if (t?.owner === owner) return res.json({
        trip: t.id
      });
      if (t || one('SELECT id FROM trips WHERE driver=? AND ended IS NULL', u.id)) return fail(res, 409, 'A trip is already running on this bus or driver account.');
      const id = randomUUID();
      run("INSERT INTO trips(id,college,bus,driver,owner,started,state,routeKey) VALUES(?,?,?,?,?,?,'Starting',?)", id, u.college, b.id, u.id, owner, now, routeKey(b));
      routeFor(b);
      return res.json({
        trip: id
      });
    }
    if (!t || t.owner !== owner || t.driver !== u.id || body.trip !== t.id) return fail(res, 409, 'Tracking session is no longer active');
    if (action === 'end' || action === 'cancel') {
      end(t.id, action === 'end' ? 'Completed' : 'Cancelled');
      return res.json({
        ok: true
      });
    }
    if (action === 'sos') {
      run('UPDATE trips SET alert=? WHERE id=?', now, t.id);
      return res.json({
        ok: true
      });
    }
    if (action !== 'fix') return fail(res, 404, 'Unknown action');
    const previous = JSON.parse(t.last);
    let p;
    try {
      p = fix(body, previous, t.started, now);
    } catch (e) {
      return fail(res, 422, e.message);
    }
    const matched = progress(routeFor(b), p, JSON.parse(t.matched));
    const payload = JSON.stringify(p);
    db.exec('BEGIN IMMEDIATE');
    try {
      run('INSERT INTO fixes VALUES(?,?,?)', t.id, p.time, payload);
      run("UPDATE trips SET last=?,matched=COALESCE(?,matched),state='Active' WHERE id=?", payload, matched ? JSON.stringify(matched) : null, t.id);
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
    res.json({
      received: now
    });
  });
  app.use('/api', (req, res) => fail(res, 404, 'Unknown endpoint'));
  app.use((err, req, res, next) => fail(res, err.status === 400 ? 400 : 500, 'Could not process request'));
  return {
    app,
    close() {
      clearInterval(timer);
      db.close();
    }
  };
}
