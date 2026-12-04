import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnCloud, wrap, type Cloud } from "./clouds.ts";

test("seven spawned clouds never overlap", () => {
  let s = 1;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const cs: Cloud[] = [];
  for (let i = 0; i < 7; i++) cs.push(spawnCloud(cs, 400, 300, "any", rnd));
  for (const a of cs)
    for (const b of cs)
      if (a !== b)
        assert.ok(
          Math.hypot(a.x - b.x, (a.y - b.y) * 1.2) > (a.rx + b.rx) * 0.85,
        );
  for (const c of cs) {
    assert.ok(c.rx >= 19.5 && c.rx <= 42);
    assert.ok(c.ry >= c.rx * 0.5 && c.ry <= c.rx);
  }
});

test("below-spawned clouds start under the viewport", () => {
  const c = spawnCloud([], 200, 140, "below", Math.random);
  assert.ok(c.y > 140 + c.rx - 1e-9);
});

test("wrap keeps values inside the margin band", () => {
  assert.equal(wrap(-10, 100, 4), 98);
  assert.equal(wrap(110, 100, 4), 2);
});
