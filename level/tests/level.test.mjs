import test from "node:test";
import assert from "node:assert/strict";
import { reading, offsets, marker } from "../src/level.js";
test("face-up range includes edges and rejects missing and nonfinite axes", () => {
  assert.deepEqual(reading(45, -45), { beta: 45, gamma: -45 });
  for (const v of [null, NaN, Infinity, -46, 45.1, undefined]) {
    assert.equal(reading(v, 0), null);
    assert.equal(reading(0, v), null);
  }
});
test("reference subtraction precedes quarter turns", () => {
  const a = reading(6, 1),
    b = reading(3, -3);
  for (const [angle, x, y] of [
    [0, 4, 3],
    [90, 3, -4],
    [180, -4, -3],
    [270, -3, 4],
    [-90, -3, 4],
  ]) {
    assert.deepEqual(offsets(a, b, angle), { x, y });
  }
});
test("marker saturates radially", () => {
  assert.deepEqual(marker(0, 0), [50, 50]);
  const [x, y] = marker(90, -90);
  assert.ok(Math.abs(Math.hypot(x - 50, y - 50) - 43) < 1e-8);
  assert.ok(x > 50 && y < 50);
});
