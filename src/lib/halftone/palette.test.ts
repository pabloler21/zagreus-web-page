import { test } from "node:test";
import assert from "node:assert/strict";
import { CLOUD_STEPS, contrastRatio, squareSize } from "./palette.ts";

test("squares never touch on the 6px grid", () => {
  assert.equal(squareSize(1), 5);
  assert.equal(squareSize(0), 1);
});

test("ink-muted text stays readable over the brightest cloud", () => {
  assert.ok(contrastRatio("#a3a39e", CLOUD_STEPS.at(-1)!) >= 4.5);
});
