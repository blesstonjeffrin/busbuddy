# BusBuddy

Run Node.js 24 LTS and npm. Install with `npm ci`, then run `npm run build`, `npm run lint` and `npm test`. For temporary local accounts run `node server/portal-test.mjs`. Visit http://localhost:3020 and use the two passwords printed in that terminal. They expire when the process stops.

## Vercel

Import the repository root. The configuration builds the Vite app into `dist-live`. The standalone map is at `/map.html`. Without a tracking service the sign-in screen shows setup required. Keep production credentials out of previews.

## Tracking service

Run a single persistent Node.js 24 process with a writable durable volume and a TLS reverse proxy on the same host. Forward the original host to the loopback listener and set the following server environment variables.

- `BB_ORIGIN` is the tracking service's public HTTPS origin without a trailing slash.
- `BB_PORT` is the loopback HTTP port. It defaults to 3100.
- `BB_DATA` is a private persistent directory outside the checkout.
- `BB_ROSTER` is the absolute path to a private roster containing password hashes. Use `server/setup.ps1` locally to provision the roster. Transfer it privately to the server.
- `BB_OSRM` and `BB_OSRM_TOKEN` configure optional road routing.

Run `npm ci`, `npm run build`, then `npm start`. Configure Vercel's production-only `BB_API_ORIGIN` to equal the service's `BB_ORIGIN`, then redeploy. The gateway forwards authenticated requests to that service. Sessions are held in process memory. Restarting the service requires signing in again and can cancel open trips.

Before a pilot, verify driver and student logins in separate browser sessions, check a real GPS update, then end the trip and sign out. Never deploy the local test launcher or commit a roster, database, API key or password.
