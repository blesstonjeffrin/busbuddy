export const freshMs = 30000;
export function distance(a, b) {
  const rad = Math.PI / 180;
  const h = Math.sin((b.lat - a.lat) * rad / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lng - a.lng) * rad / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(Math.min(1, h)));
}
export function coordinate(p) {
  return p && Number.isFinite(p.lat) && Math.abs(p.lat) <= 90 && Number.isFinite(p.lng) && Math.abs(p.lng) <= 180;
}
// Speed is in m/s. Allow for both accuracy radii and acceleration between fixes.
export function plausibleMotion(prev, p, speed) {
  const dt = (p.time - prev.time) / 1000;
  const before = prev.speed ?? (prev.kmh == null ? null : prev.kmh / 3.6);
  const ceiling = speed == null || before == null || dt > 15
    ? 50 : Math.min(50, Math.max(speed, before) + 3 + dt * 1.5);
  return dt > 0 && distance(prev, p) <= dt * ceiling + p.accuracy + prev.accuracy;
}
export function fix(data, prev, start, now) {
  const {
    lat,
    lng,
    accuracy,
    time,
    speed,
    heading
  } = data;
  if (!coordinate(data) || !Number.isFinite(accuracy) || accuracy <= 0 || accuracy > 100 || !Number.isSafeInteger(time) || time < start - 2000 || now - time > freshMs || time > now + 5000 || heading != null && (!Number.isFinite(heading) || heading < 0 || heading >= 360) || speed != null && (!Number.isFinite(speed) || speed < 0 || speed > 50)) throw Error('Invalid, weak or expired GPS fix');
  if (prev && time <= prev.time) throw Error('Duplicate or older fix');
  let kmh = speed == null ? null : speed * 3.6;
  if (prev) {
    const dt = (time - prev.time) / 1000;
    const metres = distance(prev, data);
    const uncertainty = accuracy + prev.accuracy;
    if (dt < 2 || !plausibleMotion(prev, data, speed)) throw Error('GPS jump or updates too frequent');
    if (kmh == null && dt <= 30 && metres > uncertainty && metres / dt <= 50) kmh = metres / dt * 3.6;
  }
  return {
    lat,
    lng,
    time,
    accuracy,
    heading: heading ?? null,
    kmh: kmh == null ? null : Math.round(kmh),
    received: now
  };
}

// Compute road geometry once per configured route. Keep routing credentials server-side.
export async function road(base, points, token, request = fetch) {
  if (!base) return null;
  const url = new URL(base);
  if (!['https:', 'http:'].includes(url.protocol) || url.hostname.replace(/\.$/, '') === 'router.project-osrm.org' || token && url.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(url.hostname)) throw Error('Private OSRM endpoint required');
  url.pathname = url.pathname.replace(/\/$/, '') + '/route/v1/driving/' + points.map(p => p.lng + ',' + p.lat).join(';');
  url.search = 'overview=full&geometries=geojson&annotations=distance,duration';
  const response = await request(url, {
    redirect: 'error',
    signal: AbortSignal.timeout(6000),
    headers: token ? {
      Authorization: 'Bearer ' + token
    } : {}
  });
  if (!response.ok) throw Error('Routing unavailable');
  const result = await response.json();
  if (result.code !== 'Ok' || result.waypoints.length !== points.length || result.waypoints.some((w, i) => distance(points[i], {
    lat: w.location[1],
    lng: w.location[0]
  }) > 100)) throw Error('Route does not match stops');
  const route = result.routes[0];
  const metres = route.legs.flatMap(l => l.annotation.distance);
  const seconds = route.legs.flatMap(l => l.annotation.duration);
  const line = route.geometry.coordinates.map(([lng, lat]) => ({
    lat,
    lng
  }));
  if (line.length !== metres.length + 1 || seconds.length !== metres.length || !line.every(coordinate) || [...metres, ...seconds].some(n => !Number.isFinite(n) || n < 0)) throw Error('Invalid route');
  const sum = a => a.reduce((x, y) => x + y, 0);
  const total = sum(metres),
    duration = sum(seconds);
  if (!total || !duration) throw Error('Empty route');
  return {
    line,
    metres,
    seconds,
    total,
    duration
  };
}

// Project the fix onto a road edge, then use OSRM's edge lengths and durations.
export function progress(route, p, previous) {
  if (!route || p.accuracy > 50) return null;
  let m = 0,
    s = 0,
    best = null,
    nearest = Infinity;
  const scale = Math.cos(p.lat * Math.PI / 180);
  for (let i = 0; i < route.metres.length; i++) {
    const a = route.line[i],
      b = route.line[i + 1];
    const dx = (b.lng - a.lng) * scale,
      dy = b.lat - a.lat;
    const t = Math.min(1, Math.max(0, ((p.lng - a.lng) * scale * dx + (p.lat - a.lat) * dy) / (dx * dx + dy * dy || 1)));
    const gap = distance(p, {
      lat: a.lat + t * dy,
      lng: a.lng + t * (b.lng - a.lng)
    });
    const done = m + t * route.metres[i];
    if (gap < nearest && gap <= Math.max(35, p.accuracy * 1.5) && (!previous || done >= previous.done - 50 && done - previous.done <= (p.time - previous.time) * 0.05 + 50)) {
      nearest = gap;
      best = {
        done,
        time: p.time,
        remaining: Math.round(route.total - done),
        seconds: Math.max(0, Math.round(route.duration - s - t * route.seconds[i])),
        percent: Math.floor(100 * done / route.total)
      };
    }
    m += route.metres[i];
    s += route.seconds[i];
  }
  if (best && previous && best.done - previous.done < Math.max(5, p.accuracy / 2) && best.remaining > 0) return {
    ...previous,
    time: p.time
  };
  return best;
}
