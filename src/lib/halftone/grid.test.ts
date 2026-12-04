import { test } from "node:test";
import assert from "node:assert/strict";
import {
  areaSampler,
  dissolve,
  edgeFade,
  fitFigure,
  HERO_BANDS,
  solidMask,
} from "./grid.ts";

test("areaSampler averages a box", () => {
  const g = { width: 2, height: 2, light: new Float32Array([0, 1, 1, 0]) };
  assert.equal(areaSampler(g)(0, 0, 2, 2), 0.5);
  assert.equal(areaSampler(g)(1, 0, 2, 1), 1);
});

test("edgeFade is 0 at every edge and 1 well inside", () => {
  for (const [u, v] of [
    [0, 0.5],
    [1, 0.5],
    [0.5, 0],
    [0.5, 1],
  ])
    assert.equal(edgeFade(u, v, HERO_BANDS), 0);
  assert.equal(edgeFade(0.5, 0.5, HERO_BANDS), 1);
  assert.ok(edgeFade(0.5, 0.9, HERO_BANDS) < 1); // inside the 0.24 bottom band
});

test("dissolve drops cells past the fade", () => {
  assert.equal(dissolve(0.8, 0.4, 0.9), 0);
  assert.ok(Math.abs(dissolve(0.8, 0.4, 0.1) - 0.32) < 1e-9);
});

test("solidMask closes a one-cell hole", () => {
  const cols = 5,
    rows = 5,
    l = new Float32Array(25).fill(0.5);
  l[12] = 0;
  assert.equal(solidMask(l, cols, rows, 2)[12], 1);
});

test("fitFigure: portrait band and wide column", () => {
  assert.deepEqual(
    fitFigure(60, 50, 140, 160, {
      heightFrac: 0.9,
      maxWidthFrac: 0.92,
      align: "center",
      margin: 0,
    }),
    { fw: 39, fh: 45, fx: 11, fy: 5 },
  );
  const w = fitFigure(240, 120, 184, 160, {
    heightFrac: 1,
    maxWidthFrac: 0.64,
    align: "right",
    margin: 1,
  });
  assert.equal(w.fh, 120);
  assert.equal(w.fw, 138);
  assert.equal(w.fx, 240 - 138 - 1);
  const n = fitFigure(200, 120, 184, 160, {
    heightFrac: 1,
    maxWidthFrac: 0.64,
    align: "right",
    margin: 1,
  });
  assert.equal(n.fw, 128);
  assert.equal(n.fh, 111); // too wide: shrinks to 64% of the width
});
