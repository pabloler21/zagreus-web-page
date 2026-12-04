import { test } from "node:test";
import assert from "node:assert/strict";
import { createNoise } from "./noise.ts";

test("noise is deterministic per seed and stays in [0,1]", () => {
  const a = createNoise(1337),
    b = createNoise(1337),
    c = createNoise(7);
  for (let i = 0; i < 200; i++) {
    const x = i * 0.37,
      y = i * 0.11,
      z = i * 0.05;
    assert.equal(a.noise3(x, y, z), b.noise3(x, y, z));
    for (const v of [a.noise3(x, y, z), a.fbm3(x, y, z), a.hash3(i, i * 3, 9)])
      assert.ok(v >= 0 && v <= 1);
  }
  assert.notEqual(a.noise3(1.5, 2.5, 0.5), c.noise3(1.5, 2.5, 0.5));
});
