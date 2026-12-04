import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CLOUD_STEPS,
  contrastRatio,
  ghostGrey,
  squareSize,
} from "./palette.ts";

test("squares never touch on the 6px grid", () => {
  assert.equal(squareSize(1), 5);
  assert.equal(squareSize(0), 1);
});

test("ink-muted text stays readable over the brightest cloud", () => {
  assert.ok(contrastRatio("#a3a39e", CLOUD_STEPS.at(-1)!) >= 4.5);
});

test("ghostGrey spans the cloud greys", () => {
  assert.equal(ghostGrey(0), "#222221");
  assert.equal(ghostGrey(1), "#383836");
});

test("ink-muted reads over every ghost grey", () => {
  for (let d = 0; d <= 1; d += 0.05)
    assert.ok(contrastRatio("#a3a39e", ghostGrey(d)) >= 4.5);
});
