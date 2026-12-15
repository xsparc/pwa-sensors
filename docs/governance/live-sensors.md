# Live sensor workflow

Baseline `f3dc4b419c21c630309e8cdd2e09e15879b39a43` contained a README,
license and ignore rules, with no application, tests or CI. The selected
advancement creates the core sensor workflow before secondary visualizations.

`MotionSession` owns permission and listener lifetime. A generation counter
invalidates pending permission requests when the user stops or the page hides.
The view renders finite values only, labels missing channels and reports live
status only after a usable reading. No request is made before a user gesture.
The app has no runtime package dependencies and no data-export network path.

The service worker caches a fixed same-origin app shell. Sensor samples are
not stored in caches, local storage or an application database. The loopback
development server uses a fixed file allowlist; it cannot serve the checkout,
dependency tree or operator files as an arbitrary static directory.

## Acceptance and evidence

Observed on Windows/Node 22.16.0, 2026-12-09:

- Five unit tests passed: mapping/missing values, start/stop/restart, denied and
  unsupported contexts, a stopped pending prompt, and permission exceptions.
- Two Chromium browser tests passed: permission-to-reading-to-stop, offline
  reload through the installed service worker, and denial/retry controls.
- `npm run lint`, `npm run typecheck`, `npm run format:check`: passed.
- `npm run governance` and `node tools/check-governance.mjs --as-of 2026-12-09 --strict`: passed.
- Desktop and 390px phone layouts inspected in Chromium; no horizontal overflow.

These automated tests use synthetic sensor events. Physical-device permission
UI, calibration, sample-rate accuracy and iOS installation are unqualified.
The app reports these limits in its interface and README. Independent review
is pending. No merge, release, deployment or paid service is part of this slice.

The next useful checkpoint is a physical Android/iOS compatibility matrix,
followed by recording/export only if users need it.
