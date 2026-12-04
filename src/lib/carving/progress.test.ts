import { test } from "node:test";
import assert from "node:assert/strict";
import {
  blend,
  capNewChips,
  carveTarget,
  chipsEnabled,
  counterText,
  easeToward,
  strikeCount,
  waveThreshold,
} from "./progress.ts";

test("carving maps scroll to three stages and is done at 88%", () => {
  assert.equal(carveTarget(0), 0);
  assert.equal(carveTarget(0.01), 0);
  assert.equal(carveTarget(0.88), 3);
  assert.equal(carveTarget(1), 3);
  assert.ok(Math.abs(carveTarget(0.445) - 1.5) < 1e-9);
});

test("strikes and counter", () => {
  assert.equal(strikeCount(0), 0);
  assert.equal(strikeCount(1), 6);
  assert.equal(strikeCount(3), 18);
  assert.deepEqual(counterText(7 / 6), { strike: "07", total: "18" });
});

test("easing converges, snaps, and is instant with reduced motion", () => {
  assert.ok(easeToward(0, 3, 0.016, false) < 3);
  assert.equal(easeToward(2.9996, 3, 0.016, false), 3);
  assert.equal(easeToward(0, 3, 0.016, true), 3);
});

test("wave order: stage 1 sweeps left→right, others top→bottom", () => {
  assert.ok(waveThreshold(0, 0.5, 0.1, 0) < waveThreshold(0, 0.5, 0.9, 0));
  assert.ok(waveThreshold(1, 0.1, 0.5, 0) < waveThreshold(1, 0.9, 0.5, 0));
  assert.equal(waveThreshold(0, 0, 0, -0.5), 0.02);
});

test("blend is a narrow smoothstep around the threshold", () => {
  assert.equal(blend(0.5, 0.42), 0);
  assert.equal(blend(0.5, 0.58), 1);
  assert.equal(blend(0.5, 0.5), 0.5);
});

test("chips: off with reduced motion, capped per frame and alive", () => {
  assert.equal(chipsEnabled(true), false);
  assert.equal(capNewChips(1000, 0), 60);
  assert.equal(capNewChips(100, 380), 20);
  assert.equal(capNewChips(5, 400), 0);
});
