import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ELBOW,
  jointAngle,
  jointDistances,
  pointAt,
  TRACE_JOINTS,
  traceJoints,
  tracePhase,
  type Pt,
} from "./trace.ts";

const P: Pt[] = [
  [0, 0],
  [3, 4],
  [3, 10],
];

test("jointDistances accumulates", () =>
  assert.deepEqual(jointDistances(P), [0, 5, 11]));

test("pointAt walks the path", () => {
  assert.deepEqual(pointAt(P, 5), [3, 4]);
  assert.deepEqual(pointAt(P, 8), [3, 7]);
});

test("pointAt clamps", () => {
  assert.deepEqual(pointAt(P, -1), [0, 0]);
  assert.deepEqual(pointAt(P, 99), [3, 10]);
});

test("pointAt survives a zero-length segment", () =>
  assert.deepEqual(
    pointAt(
      [
        [0, 0],
        [0, 0],
        [0, 2],
      ],
      1,
    ),
    [0, 1],
  ));

test("tracePhase draws, holds, fades and loops", () => {
  assert.deepEqual(tracePhase(0, false), { reveal: 0, alpha: 1 });
  assert.deepEqual(tracePhase(1.3, false), { reveal: 0.5, alpha: 1 });
  assert.deepEqual(tracePhase(4, false), { reveal: 1, alpha: 1 });
  assert.ok(Math.abs(tracePhase(6.3, false).alpha - 0.5) < 1e-9);
  assert.ok(Math.abs(tracePhase(7.65, false).reveal - 0.25) < 1e-9);
});

test("tracePhase under reduced motion is complete", () =>
  assert.deepEqual(tracePhase(123, true), { reveal: 1, alpha: 1 }));

test("jointAngle", () =>
  assert.ok(Math.abs(jointAngle([1, 0], [0, 0], [0, 1]) - 90) < 1e-9));

test("the hero elbow measures 42°", () => {
  const [w, e, s] = TRACE_JOINTS.slice(ELBOW - 1, ELBOW + 2);
  assert.equal(Math.round(jointAngle(w, e, s)), 42);
});

test("on phones the trace ends at the far shoulder, above the headline", () => {
  assert.deepEqual(traceJoints(true), TRACE_JOINTS.slice(0, -1));
  assert.deepEqual(traceJoints(true).at(-1), [149, 86]);
  assert.deepEqual(traceJoints(false), TRACE_JOINTS);
});
