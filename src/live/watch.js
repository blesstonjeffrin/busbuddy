import {createGpsFilter, gpsQuality} from './gpsFilter.js'
// One active watch. Queue only the newest unacknowledged fix, in memory.
export function watchGPS(geo, send, notify, now = Date.now, page = globalThis.document) {
  const filter = createGpsFilter();
  function resume() {
    if (!active || page?.hidden) return;
    clearTimeout(retry);
    latest = null;
    detach();
    start();
  }
  page?.addEventListener('visibilitychange', resume);
  let active = true,
    busy = false,
    latest = null,
    lastSent = -Infinity,
    watch = null,
    retry = null;
  let generation = 0, newest = -Infinity, signal = 0;
  function detach() {
    generation++;
    signal++;
    if (watch != null) geo.clearWatch(watch);
    watch = null;
  }
  function stop() {
    active = false;
    page?.removeEventListener('visibilitychange', resume);
    detach();
    clearInterval(timer);
    clearTimeout(retry);
    latest = null;
  }
  async function flush() {
    if (!active || busy || !latest || now() - lastSent < 4800) return;
    const p = latest;
    const version = signal;
    latest = null;
    if (now() - p.time > 30000) {
      notify('Waiting for a fresh GPS reading');
      return;
    }
    busy = true;
    lastSent = now();
    try {
      const result = await send(p);
      if (active && version === signal) notify('Sharing location · ' + gpsQuality(p.accuracy), result.received);
    } catch (e) {
      if (!active) return;
      if ([401, 403, 409].includes(e.status)) {
        stop();
        notify('Session ended. Sign in or resume your assigned trip.');
        return;
      }
      if (version !== signal) return;
      if (e.status === 422) notify(e.message);else {
        latest = latest || p;
        notify('Connection lost. Retrying the latest position.');
      }
    } finally {
      busy = false;
    }
  }
  // Some browsers emit only on movement. Reacquire a fresh fix rather than replaying a timestamp.
  let lastEvent = now();
  const timer = setInterval(() => {
    if (active && watch != null && now() - lastEvent > 20000) {
      notify('No fresh GPS reading. Reconnecting.');
      detach();
      start();
    }
    void flush();
  }, 1000);
  function start() {
    if (!active) return;
    try {
      lastEvent = now();
      const current = generation;
      const id = geo.watchPosition(({
        timestamp,
        coords: c
      }) => {
        if (!active || current !== generation) return;
        const time = Math.round(timestamp);
        if (!Number.isSafeInteger(time) || time <= newest || time > now()+5000 || now()-time > 30000) return;
        const result = filter({
          time,
          lat: c.latitude,
          lng: c.longitude,
          accuracy: c.accuracy,
          speed: c.speed ?? null,
          heading: Number.isFinite(c.heading) && c.heading >= 0 && c.heading < 360 ? c.heading : null
        });
        if (!result.point) {
          signal++;
          latest = null;
          notify(result.error);
          return;
        }
        newest = time;
        lastEvent = now();
        latest = result.point;
        void flush();
      }, error => {
        if (!active || current !== generation) return;
        latest = null;
        if (error.code === 1) {
          stop();
          notify('Location access denied or revoked. Allow location in browser settings and resume.');
          return;
        }
        notify(error.code === 3 ? 'GPS timed out. Retrying.' : 'Location unavailable. Retrying.');
        detach();
        clearTimeout(retry);
        retry = setTimeout(start, 5000);
      }, {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      });
      if (active && current === generation) watch = id;
      else geo.clearWatch(id);
    } catch {
      stop();
      notify('GPS unavailable. Use HTTPS and allow location access.');
    }
  }
  start();
  return stop;
}
