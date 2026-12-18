import { test, expect } from "@playwright/test";

test("permission, readings, stopping and offline reload", async ({
  page,
  context,
}) => {
  await page.addInitScript(() => {
    class Motion extends Event {
      static requestPermission() {
        return Promise.resolve("granted");
      }
      constructor(type, init) {
        super(type);
        Object.assign(this, init);
      }
    }
    window.DeviceMotionEvent = Motion;
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Start sensors" }).click();
  await expect(page.getByRole("status")).toContainText("Waiting for a sensor");
  await page.evaluate(() =>
    window.dispatchEvent(
      new DeviceMotionEvent("devicemotion", {
        acceleration: { x: 1.25, y: -2, z: 0 },
        rotationRate: { alpha: 3, beta: 4, gamma: 5 },
        interval: 16,
      }),
    ),
  );
  await expect(page.locator("#acceleration-x")).toHaveText("1.25");
  await expect(page.locator("#rotation-x")).toHaveText("4.00");
  await page.getByRole("button", { name: "Stop", exact: true }).click();
  await page.evaluate(() =>
    window.dispatchEvent(
      new DeviceMotionEvent("devicemotion", { acceleration: { x: 99 } }),
    ),
  );
  await expect(page.locator("#acceleration-x")).toHaveText("1.25");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "in motion",
  );
  await expect(page.locator("#acceleration-x")).toHaveText("—");
});

test("denial offers recovery without pretending sensors are active", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.DeviceMotionEvent.requestPermission = async () => "denied";
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Start sensors" }).click();
  await expect(page.getByRole("status")).toContainText("denied");
  await expect(
    page.getByRole("button", { name: "Start sensors" }),
  ).toBeEnabled();
  await expect(
    page.getByRole("button", { name: "Stop", exact: true }),
  ).toBeDisabled();
});

test("offline level uses a separate opt-in and preserves other caches", async ({
  page,
  context,
}) => {
  await page.addInitScript(async () => {
    await caches.open("pwa-sensors-other-site");
  });
  await page.goto("/");
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await expect
    .poll(() => page.evaluate(() => caches.has("pwa-sensors-other-site")))
    .toBe(true);
  expect((await page.request.get("/level/package.json")).status()).toBe(404);
  await context.setOffline(true);
  await page.getByRole("link", { name: "Open pocket level" }).click();
  await expect(
    page.getByRole("heading", { name: "Pocket level" }),
  ).toBeVisible();
  await expect(page.locator("#zero")).toBeDisabled();
  await expect(page.locator("#x")).toHaveText("—");
  await page.getByRole("button", { name: "Start" }).click();
  await expect(page.getByRole("status")).not.toContainText("Ready.");
  await page.reload();
  await expect(page.getByRole("status")).toContainText("Ready.");
});

test("a fresh start clears the held peak without using gravity", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.DeviceMotionEvent = class extends Event {};
  });
  await page.goto("/");
  const start = page.locator("#start");
  await start.click();
  await page.evaluate(() => {
    for (const acceleration of [
      { x: 3, y: -4, z: 0 },
      { x: 1, y: 0, z: 0 },
    ]) {
      window.dispatchEvent(
        Object.assign(new Event("devicemotion"), {
          acceleration,
          accelerationIncludingGravity: { x: 0, y: 0, z: 10 },
        }),
      );
    }
  });
  await page.locator("#stop").click();
  await expect(page.locator("#peak")).toHaveText("5.00");
  await start.click();
  await expect(page.locator("#peak")).toHaveText("—");
});
