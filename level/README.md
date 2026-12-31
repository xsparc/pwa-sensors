# Pocket level

Run `npm ci --ignore-scripts` and `npm start` from this directory, then open
the printed loopback address. Use HTTPS on a physical phone. Press Start,
place the device screen up, then press Zero here to compare another surface.
The marker saturates at 15 degrees. Read the numeric device-angle offsets for
larger differences. Both raw axes must be within 45 degrees of flat. This is a
relative comparison tool, with no claim of precision calibration.

Readings and the reference stay in memory. Stop or hide the page to release
listeners and clear the reference. Without screen orientation metadata the
display uses natural device axes. A browser may expose the API without ever
providing hardware data. The waiting state remains visible in that case.

Run `npm test`, `npm run lint`, `npm run typecheck`, `npm run format:check`,
`npm run governance -- --strict`, `npx playwright install chromium` and
`npm run test:browser`. Browser fixtures simulate orientation readings.

## Steady zero

Keep the phone still until Steady zero becomes available. It uses the median
of the last five valid readings on each axis when each range is at most 0.5°.
This window counts events, not elapsed time. If the device stops delivering
events, Zero here still works on a single reading. Invalid samples, Hold,
Stop and hiding the page clear the window. No history is stored on disk.
