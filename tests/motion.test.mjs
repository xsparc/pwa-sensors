import test from "node:test";
import assert from "node:assert/strict";
import { MotionSession, peakAcceleration, sample } from "../src/motion.js";

function fixture(api = {}, secure = true) {
  const target = new EventTarget();
  const states = [],
    samples = [];
  const session = new MotionSession(
    target,
    api,
    secure,
    (state) => states.push(state),
    (value) => samples.push(value),
  );
  const emit = (data) =>
    target.dispatchEvent(Object.assign(new Event("devicemotion"), data));
  return { session, states, samples, emit };
}

test("device axes, missing channels and invalid numbers are explicit", () => {
  assert.deepEqual(
    sample({
      acceleration: { x: 0, y: NaN, z: 2 },
      rotationRate: { alpha: 3, beta: 1, gamma: 2 },
      interval: Infinity,
    }),
    {
      acceleration: { x: 0, y: null, z: 2 },
      gravity: { x: null, y: null, z: null },
      rotation: { x: 1, y: 2, z: 3 },
      interval: null,
    },
  );
});
test("start, real event input, stop and restart do not duplicate listeners", async () => {
  const f = fixture();
  await f.session.start();
  f.emit({ acceleration: { x: 3 } });
  assert.equal(f.samples[0].acceleration.x, 3);
  f.session.stop();
  f.emit({ acceleration: { x: 4 } });
  assert.equal(f.samples.length, 1);
  await f.session.start();
  await f.session.start();
  f.emit({ acceleration: { x: 5 } });
  assert.equal(f.samples.length, 2);
});
test("denied permission, insecure context and unavailable API never listen", async () => {
  for (const [api, secure, expected] of [
    [{ requestPermission: async () => "denied" }, true, "denied"],
    [{}, false, "insecure"],
    [null, true, "unsupported"],
  ]) {
    const f = fixture(api, secure);
    await f.session.start();
    f.emit({ acceleration: { x: 1 } });
    assert.equal(f.states.at(-1), expected);
    assert.equal(f.samples.length, 0);
  }
});
test("stopping during a permission prompt prevents late reactivation", async () => {
  let resolve;
  const f = fixture({
    requestPermission: () =>
      new Promise((done) => {
        resolve = done;
      }),
  });
  const pending = f.session.start();
  f.session.stop();
  resolve("granted");
  await pending;
  f.emit({ acceleration: { x: 1 } });
  assert.equal(f.states.at(-1), "stopped");
  assert.equal(f.samples.length, 0);
});
test("permission exceptions are fixed status and empty events stay waiting", async () => {
  const denied = fixture({
    requestPermission: async () => {
      throw new Error("private");
    },
  });
  await denied.session.start();
  assert.equal(denied.states.at(-1), "error");
  const f = fixture();
  await f.session.start();
  f.emit({ acceleration: { x: null } });
  assert.equal(f.states.at(-1), "waiting");
  assert.equal(f.samples.length, 0);
});

test("peak needs three finite axes and preserves the largest reading", () => {
  assert.equal(peakAcceleration({ x: 0, y: 0, z: null }, null), null);
  assert.equal(peakAcceleration({ x: 0, y: 0, z: 0 }, null), 0);
  const peak = peakAcceleration({ x: -3, y: 0, z: 4 }, null);
  assert.equal(peak, 5);
  assert.equal(peakAcceleration({ x: 1, y: 2, z: 1 }, peak), 5);
  assert.equal(peakAcceleration({ x: 100, y: null, z: 2 }, peak), 5);
  assert.equal(peakAcceleration({ x: Infinity, y: 0, z: 0 }, peak), 5);
});

test("a level reference survives new readings and screen rotations", async () => {
  const { reading, offsets } = await import("../level/src/level.js");
  const origin = reading(4, 2);
  const sample = reading(7, -3);
  assert.equal(reading(46, 0), null);
  assert.deepEqual(offsets(sample, origin, 0), { x: -5, y: 3 });
  assert.deepEqual(offsets(sample, origin, 90), { x: 3, y: 5 });
  assert.deepEqual(offsets(sample, origin, -90), { x: -3, y: -5 });
});
