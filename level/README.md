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
