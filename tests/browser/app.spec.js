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
