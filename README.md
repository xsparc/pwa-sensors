# PWA Sensors

A local accelerometer and gyroscope viewer. Start from a button, grant motion
permission when prompted, and inspect acceleration (with and without gravity)
and rotation rate. Stop removes the listener; hiding the page also stops it.
Readings stay in memory and are never uploaded or saved.

## Run

Use Node 22.13 or newer:

```sh
npm ci --ignore-scripts
npm start
```

Open `http://127.0.0.1:4173`. The development server binds to loopback and serves
only app files. On a phone, serve these static files over HTTPS using a hosting
setup you control. Plain HTTP on a LAN address cannot enable motion sensors.
No deployment is performed by this project.

The browser may ask for permission after **Start sensors**. Denial, missing
browser support and insecure contexts have distinct messages. A permitted
browser may still provide no readings (desktop hardware, OS privacy settings,
or an embedded-page permissions policy). The page stays in the waiting state.
Missing channels display a dash, not a fabricated zero. X/Y/Z follow device
coordinates; rotation maps beta/gamma/alpha to X/Y/Z. These are browser-reported
values, not calibrated measurements.

After a successful first visit, the service worker caches the app shell for
offline loading. It stores no readings. Installation UI varies by browser.

## Verify

```sh
npm test
npm run lint
npm run typecheck
npm run format:check
node tools/check-governance.mjs --as-of 2026-12-09 --strict
npx playwright install chromium
npm run test:browser
```

CI runs these checks on Linux. Unit tests cover axis mapping, missing/invalid
values, permission denial and exceptions, repeated start/stop, and stopping
while permission is pending. Browser tests exercise the real DOM, controls,
service worker and offline reload with synthetic motion events. Physical
Android/iOS sensor and permission-sheet testing remains a separate
qualification; automated events do not prove device calibration or iOS support.

[Design and evidence](docs/governance/live-sensors.md) · [Apache-2.0 license](LICENSE)

## Pocket level

[Compare surface tilt](level/README.md) using a phone's orientation sensors
and a temporary zero reference. The standalone example lives in `level/`.

Choose **Open pocket level** from the motion page after offline setup
completes. Its own Start button controls orientation access. The app caches
only the static screens and scripts in a scope-specific cache. It never
purges other applications' caches. Use the browser Back action to return.

## Compare peak acceleration

Start sensors, move the phone and tap Stop to read the largest magnitude
observed across complete gravity-free X, Y and Z samples. Partial readings
leave the peak unchanged. The value stays in memory until the next Start
or reload. It reflects sampled events only and can miss brief peaks.

### Read the level after lifting the phone

Select **Hold** while a valid comparison is visible. The marker and both
displayed axes stay fixed as you move or rotate the phone. **Resume** keeps
the zero reference and waits for a fresh reading. Stop or hide the page to
clear both the held value and the reference. Nothing is stored or uploaded.
