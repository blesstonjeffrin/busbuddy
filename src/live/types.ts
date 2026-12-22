export type Point = {
  lat: number;
  lng: number;
};
export type Fix = Point & {
  time: number;
  accuracy: number;
  kmh: number | null;
  heading: number | null;
  received: number;
};
export type Vehicle = {
  id: string;
  number: string;
  school: string;
  route: string;
  gate: Point;
  state: string;
  trip?: string;
  position: Fix | null;
  startedAt?: number;
  lastReliable?: Fix;
  last?: number;
  routeReady: boolean;
  driver?: string[];
  activeDriver?: string;
  alert?: number;
  metrics: {
    done: number;
    remaining: number;
    seconds: number;
    percent: number;
  } | null;
};
export type Fleet = {
  account: string;
  role: 'driver' | 'student' | 'admin';
  name: string;
  now: number;
  fleet: Vehicle[];
  reference?: Point;
  driverMaps: boolean;
  satellite: boolean;
};
export const stamp = (ms?: number) => ms ? new Date(ms).toLocaleString() : 'No update yet';
export const speed = (p: Fix | null) => p?.kmh == null ? 'Unavailable' : p.kmh + ' km/h';
export const path = (id: string, action: string) => '/bus/' + encodeURIComponent(id) + '/' + action;
export async function api<T = any>(url: string, body?: unknown): Promise<T> {
  const response = await fetch('/api' + url, {
    method: body === undefined ? 'GET' : 'POST',
    headers: {
      'X-BusBuddy': '1',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body),
    cache: 'no-store',
    signal: AbortSignal.timeout(8000)
  });
  if (!response.headers.get('Content-Type')?.includes('application/json')) throw Error('Tracking service unavailable');
  const data = await response.json();
  if (!response.ok) throw Object.assign(Error(data.error), {
    status: response.status
  });
  return data;
}
