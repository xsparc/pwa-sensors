import { test, expect } from "@playwright/test";
// Desktop Chromium can deliver its own hardware-unavailable event after
// the first listener is attached. Drive this fixture only with test readings.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.addEventListener(
      "deviceorientation",
      (event) => {
        if (event.isTrusted) event.stopImmediatePropagation();
      },
      true,
    );
  });
});
async function emit(page, beta, gamma) {
  await page.evaluate(
    ([beta, gamma]) =>
      window.dispatchEvent(
        Object.assign(new Event("deviceorientation"), { beta, gamma }),
      ),
    [beta, gamma],
  );
}
test("calibrate, invalidate, recover and stop a reading", async ({ page }) => {
  await page.addInitScript(() => {
    window.DeviceOrientationEvent = {
      requestPermission: async () => "granted",
    };
  });
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  const press = (name) => page.getByRole("button", { name }).click();
  await press("Start");
  await emit(page, 5, 6);
  await press("Zero here");
  await emit(page, 3, 10);
  await expect(page.locator("#x")).toHaveText("4.0°");
  await expect(page.locator("#y")).toHaveText("-2.0°");
  await expect(page.locator("#bubble")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
  await emit(page, null, null);
  await expect(page.locator("#bubble")).toBeHidden();
  await expect(page.locator("#zero")).toBeDisabled();
  await emit(page, 5, 6);
  await expect(page.locator("#x")).toHaveText("0.0°");
  await press("Stop");
  await emit(page, 8, 9);
  await expect(page.locator("#x")).toHaveText("—");
  await press("Start");
  await emit(page, 5, 6);
  await expect(page.locator("#x")).toHaveText("6.0°");
  await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
  await expect(page.locator("#stop")).toBeDisabled();
});
test("late grant cannot revive a stopped session", async ({ page }) => {
  await page.addInitScript(() => {
    window.DeviceOrientationEvent = {
      requestPermission: () =>
        new Promise((resolve) => {
          window.grant = resolve;
        }),
    };
  });
  await page.goto("/");
  await page.click("#start");
  await page.click("#stop");
  await page.evaluate(() => window.grant("granted"));
  await emit(page, 5, 8);
  await expect(page.locator("#bubble")).toBeHidden();
  await expect(page.getByRole("status")).toContainText("Stopped");
});
test("denied permission leaves a retry path", async ({ page }) => {
  await page.addInitScript(() => {
    window.DeviceOrientationEvent = { requestPermission: async () => "denied" };
  });
  await page.goto("/");
  await page.click("#start");
  await emit(page, 0, 1);
  await expect(page.getByRole("status")).toContainText("denied");
  await expect(page.locator("#start")).toBeEnabled();
  await expect(page.locator("#zero")).toBeDisabled();
});

test("unsupported orientation never arms controls", async ({ page }) => {
  await page.addInitScript(() => {
    window.DeviceOrientationEvent = undefined;
  });
  await page.goto("/");
  await page.click("#start");
  await expect(page.getByRole("status")).toContainText("does not support");
  await expect(page.locator("#stop")).toBeDisabled();
});

test("steady zero forgets motion, invalid samples, hold and restart", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.DeviceOrientationEvent = {
      requestPermission: async () => "granted",
    };
  });
  await page.goto("/");
  await page.click("#start");
  const steady = page.locator("#steady");
  await emit(page, 9, 9);
  for (const v of [2, 2, 2.1, 2.2]) await emit(page, v, 4);
  await expect(steady).toBeDisabled();
  await emit(page, 2.3, 4);
  await steady.click();
  await expect(page.locator("#y")).toHaveText("0.2°");
  await emit(page, null, null);
  await expect(steady).toBeDisabled();
  for (let i = 0; i < 5; i++) await emit(page, 3, 3);
  await expect(steady).toBeEnabled();
  await page.click("#hold");
  await page.click("#hold");
  await emit(page, 3, 3);
  await expect(steady).toBeDisabled();
  await page.click("#stop");
  await page.click("#start");
  for (let i = 0; i < 4; i++) await emit(page, 3, 3);
  await expect(steady).toBeDisabled();
});
