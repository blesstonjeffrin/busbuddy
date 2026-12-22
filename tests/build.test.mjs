import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createService } from '../server/app.mjs';
import { once } from 'node:events';
import express from 'express';
import http from 'node:http';
test('live build excludes demo sources and private service credentials', {
  skip: !existsSync('dist-live/index.html')
}, () => {
  const js = readdirSync('dist-live/assets').filter(f => f.endsWith('.js')).map(f => readFileSync('dist-live/assets/' + f, 'utf8')).join('');
  assert.equal(/HSR Layout|bus-ap-05|busbuddy_buses_v4|BB_ROSTER|BB_OSRM_TOKEN|DemoCredentialsModal|INITIAL_BUSES|AIzaSy/.test(js), false);
  assert.ok(js.includes('watchPosition'));
  assert.ok(js.includes('tiles.openfreemap.org/styles/'));
  assert.doesNotMatch(js,/cartocdn|VITE_CARTO|CARTO key/i);
  for (const key of ['BB_OSRM_TOKEN', 'GEMINI_API_KEY']) {
    if (process.env[key]) assert.equal(js.includes(process.env[key]), false);
  }
});
test('production shell, manifest, icons, access control and fail-closed startup', {
  skip: !existsSync('dist-live/index.html')
}, async t => {
  const origin = 'http://localhost:3100';
  const {
    app,
    close
  } = createService({
    config: {
      users: [],
      buses: []
    },
    origin
  });
  app.use(express.static('dist-live'));
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => {
    server.close();
    close();
  });
  const visit = (path, status = 200, body) => new Promise((resolve, reject) => {
    const req = http.request({
      host: '127.0.0.1',
      port: server.address().port,
      path,
      method: body ? 'POST' : 'GET',
      headers: {
        host: 'localhost:3100',
        'content-type': 'application/json',
        'x-busbuddy': '1',
        origin
      }
    }, r => {
      let s = '';
      r.on('data', d => s += d);
      r.on('end', () => {
        try {
          assert.equal(r.statusCode, status, path);
          resolve(s);
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('error', reject);
    req.end(body);
  });
  const page = await visit('/');
  assert.match(await visit('/map.html'), /My Location/);
  assert.match(await visit('/map-preview.js'), /watchPosition/);
  assert.match(await visit('/map-preview.css'), /leaflet-container/);
  assert.match(page, /busbuddy.webmanifest/);
  for (const [, src] of page.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) await visit(src);
  const manifest = JSON.parse(await visit('/busbuddy.webmanifest'));
  for (const icon of manifest.icons) await visit(icon.src);
  await visit('/bb-sw.js');
  await visit('/.env.local', 404);
  await visit('/server/app.mjs', 404);
  await visit('/api/fleet', 401);
  await visit('/api/login', 503, '{}');
  assert.equal(JSON.parse(await visit('/api/status')).ready, false);
});
