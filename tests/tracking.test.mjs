import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import { hash, validate } from '../server/accounts.mjs';
import { createService } from '../server/app.mjs';
import { distance, fix, progress, road } from '../server/telemetry.mjs';
import { watchGPS } from '../src/live/watch.js';
const points = [{
  lat: 11,
  lng: 77
}, {
  lat: 11.01,
  lng: 77
}];
const sample = {
  ...points[0],
  accuracy: 5,
  time: 100000,
  speed: 0,
  heading: 30
};
test('GPS validation, speed conversion, uncertainty, ordering and jumps', () => {
  const first = fix({
    ...sample,
    speed: null
  }, null, 99000, 100000);
  assert.equal(first.kmh, null);
  assert.equal(fix({
    ...sample,
    speed: 10
  }, null, 99000, 100000).kmh, 36);
  const next = {
    ...sample,
    time: 105000,
    speed: null
  };
  assert.equal(fix(next, first, 99000, 105000).kmh, null);
  assert.equal(fix({
    ...next,
    lat: 11.0005
  }, first, 99000, 105000).kmh, 40);
  for (const invalid of [{
    lat: 91
  }, {
    lng: 181
  }, {
    lat: NaN
  }, {
    accuracy: null
  }, {
    accuracy: 101
  }, {
    time: 100000
  }, {
    time: 99999
  }, {
    time: 500000
  }, {
    speed: -1
  }, {
    heading: 360
  }, {
    speed: 51
  }, {
    lat: 13
  }]) {
    assert.throws(() => fix({
      ...next,
      ...invalid
    }, first, 99000, 105000));
  }
  assert.throws(() => fix(sample, null, 0, 140000));
});
test('private OSRM geometry, distance and ETA, off-route rejection and failure', async () => {
  assert.equal(await road('', points), null);
  await assert.rejects(road('https://router.project-osrm.org', points));
  await assert.rejects(road('https://example.invalid', points, null, async () => ({
    ok: false
  })));
  const r = await road('http://localhost:5000', points, null, async url => {
    assert.ok(url.pathname.endsWith('/77,11;77,11.01'));
    return {
      ok: true,
      json: async () => ({
        code: 'Ok',
        waypoints: points.map(p => ({
          location: [p.lng, p.lat]
        })),
        routes: [{
          geometry: {
            coordinates: [[77, 11], [77, 11.005], [77, 11.01]]
          },
          legs: [{
            annotation: {
              distance: [550, 570],
              duration: [90, 120]
            }
          }]
        }]
      })
    };
  });
  const m = progress(r, {
    ...sample,
    lat: 11.005
  });
  assert.equal(m.remaining, 570);
  assert.equal(m.seconds, 120);
  assert.equal(m.percent, 49);
  assert.equal(progress(r, {
    ...sample,
    lat: 11.00501
  }, m).done, m.done);
  assert.equal(progress(r, {
    ...sample,
    lat: 11.01,
    time: 105000
  }, m), null);
  assert.equal(progress(r, {
    ...sample,
    lng: 80
  }), null);
  assert.equal(progress(null, sample), null);
  assert.ok(distance(points[0], points[1]) > 1100);
});
test('watcher asks for high accuracy, throttles, retries connectivity, handles revocation and stops', async () => {
  let success,
    error,
    closed = 0,
    now = sample.time,
    attempts = 0;
  const notices = [];
  const geo = {
    watchPosition(ok, bad, options) {
      success = ok;
      error = bad;
      assert.ok(options.enableHighAccuracy);
      return 5;
    },
    clearWatch(id) {
      assert.equal(id, 5);
      closed++;
    }
  };
  const send = async p => {
    if (!attempts++) throw Error('offline');
    assert.equal(p.speed, null);
    return {
      received: now
    };
  };
  const run = () => watchGPS(geo, send, msg => notices.push(msg), () => now);
  const read = accuracy => success({
    timestamp: now,
    coords: {
      latitude: 11,
      longitude: 77,
      accuracy,
      speed: null
    }
  });
  const stop = run();
  read(140);
  assert.match(notices.at(-1), /Weak/);
  read(5);
  await Promise.resolve();
  assert.match(notices.at(-1), /Connection/);
  read(5);
  assert.equal(attempts, 1);
  now += 5000;
  read(5);
  await Promise.resolve();
  assert.equal(attempts, 2);
  error({
    code: 3
  });
  assert.match(notices.at(-1), /timed out/);
  stop();
  const again = run();
  error({
    code: 2
  });
  assert.match(notices.at(-1), /unavailable/);
  again();
  run();
  error({
    code: 1
  });
  assert.match(notices.at(-1), /denied/);
  read(10);
  assert.equal(attempts, 2);
  assert.ok(closed >= 3);
});
test('separate authenticated clients, assignment boundaries, lifecycle, history and reconnect', async t => {
  const password = randomUUID(),
    stored = await hash(password);
  const buses = ['one', 'two', 'three'].map((id, i) => ({
    id,
    number: id,
    school: 'test',
    college: i === 2 ? 'b' : 'a',
    points,
    route: 'test'
  }));
  const users = [['d1', 'driver', ['one']], ['d2', 'driver', ['two']], ['rider', 'student', ['one']], ['office', 'admin', ['one', 'two']], ['other', 'admin', ['three']]].map(([id, role, ids]) => ({
    id,
    role,
    buses: ids,
    hash: stored,
    college: id === 'other' ? 'b' : 'a'
  }));
  assert.throws(() => validate({
    buses,
    users: [{
      ...users[0],
      buses: ['three']
    }]
  }));
  let now = sample.time;
  const origin = 'http://localhost:3100';
  const {
    app,
    close
  } = createService({
    config: {
      users,
      buses
    },
    origin,
    clock: () => now
  });
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => {
    server.close();
    close();
  });
  const target = 'http://127.0.0.1:' + server.address().port;
  // Bind the test origin to the ephemeral HTTP port.
  const http = await import('node:http');
  const call = (cookie, path, body, status = 200, from = origin) => new Promise((resolve, reject) => {
    const req = http.request(target + '/api/' + path, {
      method: body ? 'POST' : 'GET',
      headers: {
        host: 'localhost:3100',
        'content-type': 'application/json',
        'x-busbuddy': '1',
        cookie,
        origin: from
      }
    }, res => {
      let s = '';
      res.on('data', c => s += c);
      res.on('end', () => {
        try {
          assert.equal(res.statusCode, status, path + ' ' + s);
          resolve({
            ...JSON.parse(s),
            cookie: res.headers['set-cookie']?.[0].split(';')[0]
          });
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('error', reject);
    req.end(JSON.stringify(body));
  });
  await call('', 'fleet', null, 401);
  await call('', 'login', {
    id: 'd1',
    password
  }, 403, 'https://wrong.invalid');
  await call('', 'login', {
    id: 'd1',
    password: 'wrong'
  }, 401);
  const cookies = {};
  for (const u of users) cookies[u.id] = (await call('', 'login', {
    id: u.id,
    password
  })).cookie;
  const {
    d1,
    d2,
    rider,
    office,
    other
  } = cookies;
  await call(rider, 'bus/one/start', {}, 403);
  await call(rider, 'bus/one/history', null, 403);
  await call(other, 'bus/one/history', null, 403);
  await call(d1, 'bus/two/start', {}, 403);
  const {
    trip
  } = await call(d1, 'bus/one/start', {});
  assert.equal((await call(d1, 'bus/one/start', {})).trip, trip);
  const alt = (await call('', 'login', {
    id: 'd1',
    password
  })).cookie;
  await call(alt, 'bus/one/start', {}, 409);
  await call(alt, 'bus/one/fix', {
    trip,
    ...sample
  }, 409);
  await call(d2, 'bus/one/fix', {
    trip,
    ...sample
  }, 403);
  const second = (await call(d2, 'bus/two/start', {})).trip;
  await Promise.all([call(d1, 'bus/one/fix', {
    trip,
    ...sample
  }), call(d2, 'bus/two/fix', {
    trip: second,
    ...sample,
    lat: 12
  })]);
  await call(d1, 'bus/one/fix', {
    trip,
    ...sample
  }, 422);
  const view = await call(rider, 'fleet');
  assert.equal(view.fleet.length, 1);
  assert.equal(view.fleet[0].position.lat, 11);
  assert.equal(view.fleet[0].metrics, null);
  assert.equal(view.fleet[0].trip, undefined);
  assert.deepEqual((await call(office, 'fleet')).fleet.map(v => v.position.lat), [11, 12]);
  assert.deepEqual((await call(other, 'fleet')).fleet.map(v => v.id), ['three']);
  now += 5000;
  await call(d1, 'bus/one/fix', {
    trip,
    ...sample,
    time: now,
    lat: 11.0001
  });
  assert.equal((await call(rider, 'fleet')).fleet[0].position.lat, 11.0001);
  await call(d1, 'bus/one/sos', {
    trip
  });
  assert.equal((await call(office, 'fleet')).fleet[0].alert, now);
  now += 31000;
  assert.equal((await call(rider, 'fleet')).fleet[0].position, null);
  await call(d1, 'bus/one/fix', {
    trip,
    ...sample,
    time: now
  });
  assert.equal((await call(rider, 'fleet')).fleet[0].state, 'Active');
  await call(d1, 'bus/one/end', {
    trip
  });
  await call(d1, 'bus/one/fix', {
    trip,
    ...sample
  }, 409);
  assert.equal((await call(rider, 'fleet')).fleet[0].state, 'Completed');
  assert.equal((await call(office, 'bus/one/history'))[2].time, sample.time);
  const restart = (await call(d1, 'bus/one/start', {})).trip;
  assert.notEqual(restart, trip);
  await call(d1, 'bus/one/cancel', {
    trip: restart
  });
  for (const cookie of [rider, d1, office]) {
    const logout = await call(cookie, 'logout', {});
    assert.equal(logout.cookie, 'bb=');
    await call(cookie, 'fleet', null, 401);
    await call(cookie, 'logout', {}, 401);
  }
});
