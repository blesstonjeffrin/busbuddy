# BusBuddy live tracking | Implementation and deployment record

21 December 2026 • Dominova • Internal

**Decision — hold production release.** The live service, account setup, location processing, role-specific screens and deployment files are implemented for a controlled pilot. No real college roster, phone GPS evidence, live OSRM endpoint, production HTTPS domain or commercial map entitlements were supplied. Do not rely on this build for emergency response.

## Architecture and migration

The inspected project had React, TypeScript, Vite, Tailwind, Leaflet, OpenFreeMap and Esri imagery. Express was installed but had no operating ingestion service. Original parent, driver, admin and owner screens used TransportContext and localStorage with sample PINs, INITIAL_BUSES and a four-second movement interval. There was no production identity service to extend. No external platform or package was added.

A pre-edit filesystem copy was made in the session temporary directory under BusBuddy-before-tracking-9214cfe5a0234d6087cf73eea570a144. It excludes node_modules. It contains local configuration and is temporary. Keep private backups separately. The existing source data and localStorage records are untouched.

The live entry uses the existing styles, map helper and Leaflet. The prototype entry, seeded arrays and demonstration build commands were retired for testing. Older components are retained as inactive source for future workflow migration. The live roster stays separate from legacy browser records.

## Windows setup

Use Node with node:sqlite support. Development used Node 26.15.0 and the existing npm lockfile. In the BusBuddy project directory run the following in PowerShell. On a fresh checkout install with npm.cmd ci first.

```powershell
npm.cmd run lint
npm.cmd run build
npm.cmd test
```

- Empty local test — run npm.cmd run dev and open http://localhost:3000/. Refresh any previously open tabs. The first-run form accepts one actual college bus, its endpoints and three unique role accounts. Their passwords must be distinct and at least 15 characters each. Use separate browser profiles for concurrent roles. Setup is available only on the local test server with no existing roster. The test folder is BB_DATA/local-test. On this machine .env.test.local selects D:/workspace/BusBuddy-test as BB_DATA. Back up the private roster and database before moving environments. No data is copied from the prototype.
- Live — npm.cmd start at http://localhost:3100/ with the server serving dist-live. With no roster the sign-in page shows setup required and the server rejects login. No demo PIN is valid. A preview process without a roster was started during development. Stop the preview before using the same port, or use a separate BB_PORT and matching BB_ORIGIN.
- Live data belongs outside the project root and every publicly served directory. Use an access-controlled directory on encrypted storage. The default directory is .busbuddy under the operator's home. The preview used temporary storage with no accounts.

### First approved roster

Have an authorized college operator run the following locally in PowerShell, with actual bus identifiers, verified route coordinates and approved users. Never send passwords through chat. Choose a separate port for the first pilot so it can coexist with the empty preview.

```powershell
.\server\setup.ps1
$env:BB_PORT = '3101'
$env:BB_ORIGIN = 'http://localhost:3101'
npm.cmd start
```

The wizard sets BB_ROSTER for the current terminal. It creates a new roster file, never overwriting an earlier one. Use the printed absolute path for BB_ROSTER in future terminals. Each run builds a complete new roster, not an incremental import. Use account IDs unique across all colleges, assign explicit bus IDs to each student, driver and administrator, and use unique passwords of 15–128 characters. Provide decimal latitude then longitude, with ordered via points and the college gate last. Student reference is an optional assigned stop, not their current GPS. Use a single stable permitted stop and avoid recording home addresses. When device location is unavailable, radar uses the assigned stop or, if absent, the selected gate.

For managed provisioning, server/accounts.mjs reads JSON from UTF-8 stdin and writes a new private file at the path supplied as its first argument. Top-level arrays are buses and users. A bus has id, college, school, number, route and points, each point containing numeric lat and lng. A user has id, name, college, role (driver, student or admin), buses (IDs), optional reference and password or existing hash. Separate colleges must have unique stable IDs. Never recycle a bus ID for a different vehicle. A deployment file must contain hashes only. Reject any public/shared directory. Back up the roster and SQLite data using restricted access, respecting retention. Review changes, restart during a maintenance window and verify the assignments. Restart ends all sessions and cancels unfinished trips.

### Server configuration

| Variable | Function |
| --- | --- |
| BB_ROSTER | Absolute private path to the validated JSON roster. No live users by default. |
| BB_DATA | Non-public persistent directory for tracking.sqlite and its journal. |
| BB_RETENTION_DAYS | 1–30, default 7. Approve a local retention period before any collection. |
| BB_PORT | Loopback port, default 3100. |
| BB_ORIGIN | Exact external HTTPS origin without trailing slash. HTTP allowed only for local testing. |
| BB_OSRM | Private OSRM base URL, without /route/v1. Empty means road estimates unavailable. |
| BB_OSRM_TOKEN | Optional server-only bearer token for a private HTTPS routing gateway. Never prefix this with VITE_. |
| BB_DRIVER_MAPS_APPROVED | Set to yes only after confirming vehicle use rights. Driver GPS can run without a driver map. |
| BB_ESRI_APPROVED | Set to yes only after confirming entitlement and required credits. Default off. |

Use a single Node service on loopback behind a TLS reverse proxy that preserves the public Host, sets the client IP itself, discards spoofed forwarding headers and serves frontend and /api on one origin. Forward all paths to the service. Do not cache authenticated requests, log bodies or log cookies. Set HSTS at the HTTPS edge after testing HTTPS. Keep the service and database off the public network. A phone's localhost refers to that phone. Use the same trusted HTTPS site on both devices, never a plain LAN HTTP URL. Do not use Vite as a production web server.

### Sessions, privacy and reliability

- Random HttpOnly SameSite=Strict session cookies, Secure on HTTPS, 12-hour sessions in memory, scrypt password hashes, request origin and header checks, limited login concurrency, per-account and per-session rate limits. Bus IDs are checked against both the server roster and college. No public location endpoint. Student payloads omit driver IDs, session IDs, other students and location history.
- A unique active trip is allowed per bus and driver. Fixes require the original login session and trip ID. Refreshing a page requires explicit resumption. A Web Lock guards against multiple active watches in supporting browsers. Administrative history shows the last 100 authorized updates. SQLite history expires on a minute sweep. Cancel abandoned trips after 10 minutes without uploads. Never run multiple instances against one file.
- GPS starts only after driver action and a successful server start. High accuracy, no cached permission assumptions, timestamp and accuracy validation, heading and device speed when provided. Send about every five seconds when fixes arrive. Retry only the latest reading. Avoid reusing a timestamp. Reacquire after a quiet period. Stop capture immediately on End or Cancel and retry server acknowledgement while the page is open. A disconnected driver may still appear for up to the 30-second freshness window. Background suspension, clock skew, device spoofing and physical GPS errors remain possible.
- Student and admin screens poll every four seconds in the foreground. Failed polls hide current positions. Positions older than 30 seconds are excluded from live displays. Additional filters reject out-of-order readings, accuracy beyond 100 m and implausible jumps. Accuracy above 50 m suppresses route estimates. Device speed is in m/s, converted to km/h. Fallback uses time and displacement above combined uncertainty. Missing speed remains unavailable. Screen notifications for SOS mean server acknowledgement only. The active trip alert is visible to assigned administrators, with no guaranteed human acknowledgement or emergency service connection.
- Before rollout, review privacy notices, consent, incident procedures, deletion schedules including backups, operator access, TLS, load tests, session revocation and trip handoff. Student sign-in requests optional high-accuracy device location. Browser permissions may already be saved. Student fixes stay in page memory and are cleared on hiding the tab, turning location off or signing out. Radar sorts fresh authorized active buses by straight-line distance. Arrival alerts use the selected bus and current device position only. Keep the page visible with audio enabled. Changing buses resets the alert. Only authorized route data goes to the configured router. Browser map requests disclose viewed tiles to the providers.

## Maps and road routing

Street and Dark use OpenFreeMap vector tiles (Liberty and Dark) via MapLibre GL JS and Leaflet derived from OpenStreetMap. Satellite uses Esri World Imagery. Leaflet attribution is enabled. The existing map helpers use these templates, where KEY denotes the restricted browser credential.

```text
https://tiles.openfreemap.org/styles/liberty
https://tiles.openfreemap.org/styles/dark
https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}
```

No basemap key is required. The browser needs WebGL and access to jsDelivr and tiles.openfreemap.org. The public service has no uptime guarantee. The driver map defaults off. Esri's endpoint has no token in the current helper. A successful image response does not establish commercial access. Verify licensing and location-specific imagery credits before enabling. Static credits may require replacement with dynamic source attribution. Review limits and terms again before release.

| Self-hosted router | Cost and limits | Road quality, ETA and operations |
| --- | --- | --- |
| OSRM, BSD-2-Clause | Infrastructure and maintenance, capacity set by host | OSM driving routes, road edge distances and durations, straightforward HTTP integration. Chosen for configured routes. |
| GraphHopper, Apache 2.0 core | Self-hosted infrastructure or separate hosted quotas | Custom vehicle weighting and routing profiles, Java deployment and profile tuning. |
| Valhalla, MIT core | Infrastructure and tile generation | Flexible costing and time-aware routing, additional graph and configuration work. |

All three require suitable India road coverage, data attribution, profile validation and operations capacity. No paid routing service was enabled. Use current regional India OSM data from Geofabrik, build an approved road graph and bus-compatible vehicle profile following OSRM's MLD extract, partition, customize and routed instructions. Expose the private driving endpoint only to the application. Verify stops, bus restrictions, one-way directions and turn restrictions with actual drivers before enabling estimates. No public demonstration server should be used.

Road requests use /route/v1/driving with longitude first, full GeoJSON and distance and duration annotations. Cache per ordered route until process restart. Three concurrent route loads maximum, with bounded timeout and failure retry. Refresh the graph and restart to invalidate routes. GPS fixes project onto road segments. Progress uses cumulative OSRM lengths, not waypoint counts. Remaining time uses annotated durations, not traffic. The app suppresses unmatched or weak estimates. It does not dynamically reroute around closures or reliably resolve every loop or parallel road. Verify these cases on known roads. Route lines default off to respect the previous preference and are selectable when a route is available.

References: [OSRM API](https://project-osrm.org/docs/v26.6.1/http), [OSRM setup](https://github.com/Project-OSRM/osrm-backend), [GraphHopper](https://github.com/graphhopper/graphhopper), [Valhalla](https://github.com/valhalla/valhalla), [India extract](https://download.geofabrik.de/asia/india.html), [OpenFreeMap terms](https://openfreemap.org/tos/), [Esri attribution](https://developers.arcgis.com/documentation/glossary/esri-attribution/), [Web geolocation](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/watchPosition).

## Verification and release gates

| Capability | Status | Evidence and remaining work |
| --- | --- | --- |
| Local builds and mode separation | IMPLEMENTED AND TESTED | TypeScript, live and demo bundles built. Live asset scan checks known demo markers and private config strings. The large demo chunk generates a warning. |
| Roster provisioning | IMPLEMENTED AND TESTED | Windows wizard exercised with isolated inputs. Output verified to contain a hash without a password. Real enrollment pending. |
| API authorization, storage, ordering and synchronization | IMPLEMENTED AND TESTED | Local HTTP clients and in-memory SQLite, two parallel bus sessions, roles, unauthorized access, restart trip, logout, SOS, history and stale GPS. Disk recovery, concurrency and fleet scale still require field validation. |
| GPS watcher and device behavior | IMPLEMENTED BUT NOT FULLY TESTED | Injected geolocation and network errors exercise denial, weak signal, timeout, retry and stop. No phone sensor test. |
| Student, admin and driver tracking views | IMPLEMENTED BUT NOT FULLY TESTED | React static rendering validates roles, consent text, stale state and unavailable readings. No interactive browser verification of the new build. |
| Leaflet, radar and map controls | IMPLEMENTED BUT NOT FULLY TESTED | Requires device checks of tile service, movement, zoom, multiple pins, radius, follow, gate, optional route overlay and error display. |
| Speed and road progress mathematics | IMPLEMENTED AND TESTED | Synthetic GPS and OSRM fixture checks. Actual sensor and road accuracy unknown. |
| Operational road ETA | BLOCKED BY EXTERNAL DEPENDENCY | Private OSRM instance and approved routes required. No live traffic feed. |
| Commercial tile deployment | BLOCKED BY EXTERNAL DEPENDENCY | Check mobile use rights, provider credits, domain restrictions and usage limits. |
| PWA and offline handling | IMPLEMENTED BUT NOT FULLY TESTED | Manifest, icons and offline document checked. The service worker avoids storing private responses. Installation and re-entry need phone tests. |
| Existing workflow parity | PARTIALLY IMPLEMENTED | Original workflows are retained only as inactive source. Secure tracking uses separate role views and operator provisioning. |
| Continuous background GPS, native driver application, certified emergency dispatch and traffic-aware ETA | NOT IMPLEMENTED | No continuous background guarantee, human receipt or live traffic service. |

Run npm.cmd run build followed by npm.cmd test. Seven automated tests passed on the development machine. The browser connection failed, so no interactive QA is claimed. Diagnostic loopback checks from another sandbox session also timed out. The live HTTP shell and API were tested within the same process.

### Physical acceptance checklist

0. On a fresh student session, test allowing and blocking location. Verify the blue dot, My Location, labelled fallback, loss of GPS, and one alert on entry with rearming after leaving the radius. Check that student coordinates are absent from BusBuddy API requests.
1. Use authorized pilot accounts on different devices, with separate browser sessions. Verify accessible routes and college boundaries. Start an assigned trip, grant GPS, verify the first fix on the student and administrator devices and compare display values and timestamps. Repeat with a second bus.
2. Test Chrome on Android, installed Android PWA, Safari on iPhone, installed iPhone PWA and desktop. Record OS, browser versions, build, visible status, sample time and pass/fail. Test denied and revoked permission, weak accuracy, timeout, disconnect, reconnect, tab switch, screen lock, background suspension and reopening.
3. Verify stale positions disappear, new orders supersede old fixes, the driver can resume, duplicate trips fail, end and cancel stop GPS and removed access cannot retrieve history. Test SQLite retention and server restart on disposable data.
4. Compare a verified India route with the road graph. Check travel direction, wrong turns, loops, stops, missing routing, progression at the destination and ETA error. Check all authorized map modes, credits, narrow screens, zoom and school-gate centering. Confirm radar distance is labelled as direct distance and excludes inactive buses.
5. Run an assigned-fleet load test and security review. Confirm receipt and escalation procedures for alerts. Use native background location with appropriate consent or dedicated hardware if uninterrupted tracking is required. An installed PWA, particularly on iPhone, can be suspended. It cannot guarantee continuous GPS.

## File inventory

- New backend: server/accounts.mjs, server/app.mjs, server/start.mjs, server/telemetry.mjs and server/setup.ps1.
- New live frontend: src/live/LiveApp.tsx, TrackingMap.tsx, types.ts, watch.js and live.css.
- New install assets: public/busbuddy.webmanifest, bb-sw.js, bus-192.png and bus-512.png.
- New tests: tests/build.test.mjs, tracking.test.mjs and views.test.mjs. New operating guide: docs/LIVE-TRACKING.md.
- Updated build and shared files: .gitignore, package.json, vite.config.ts, index.html, src/main.tsx and src/mapTiles.ts.
- Updated demo components under src/components: common/Header.tsx, common/InteractiveMap.tsx, driver/DriverDashboard.tsx, owner/LiveBusDriverDrawer.tsx, owner/tabs/SystemSettingsTab.tsx, parent/ParentLiveBusView.tsx and parent/ParentNearbyBus.tsx.
- Generated output: dist-live for the live service and dist for the previous static output, now rebuilt without samples. No dependency upgrades, edits to existing environment values or changes to existing browser records were required.
