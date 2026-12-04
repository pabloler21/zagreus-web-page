# Hero Arm Trace Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Draw the approved "constellation" trace of the arms over the hero statue.

**Architecture:** A new module `src/lib/hero/trace.ts` holds the joints, the pure geometry and timing helpers, and `drawTrace`. `startHeroStatue` maps the joints with the statue's own fit and calls `drawTrace` after the front half of the dust ring, on the same canvas.

**Tech Stack:** TypeScript, Canvas 2D, `node --test`.

**Spec:** [docs/superpowers/specs/2026-12-04-hero-trace-design.md](../specs/2026-12-04-hero-trace-design.md)

## Global Constraints

- Colours: `ink` #ededea, `#bdbdb8`, `ground` #0d0d0d only. No glow, blur, halo or gradient.
- Joints in hero light-grid units: (41, 38), (27, 60), (13, 112), (60, 82), (98, 102), (149, 86), (166, 148), joined in that order; the elbow is index 2.
- Loop 7s: draw over 2.6s, hold, fade out over the last 1.4s. Reduced motion: complete and still.
- Line: 2px `ink` squares every 5px on 4px `ground` plates at 60%. Stars: core 4–5px, 1–3 pixel arms per side at 95 / 60 / 30%, `ground` plate at 70%. Arc: 2px `#bdbdb8` squares, radius 34px. Label: computed angle, `400 14px "DM Mono"`, `#bdbdb8`, on a `ground` plate at 75%.

## Review Focus

1. Two joints at the same point (a zero-length segment): the trace keeps drawing, with no NaN positions.
2. Reduced motion: the single static frame shows the whole trace, the arc and the label in DM Mono, not a fallback font.
3. Phone layout and resizes: the trace stays on the arms because it uses the statue's fit.

---

### Task 1: The trace

**Files:**

- Create: `src/lib/hero/trace.ts`
- Test: `src/lib/hero/trace.test.ts`
- Modify: `src/lib/hero/statue.ts` (map the joints in `init`, call `drawTrace` at the end of `draw`, redraw once DM Mono loads under reduced motion)
- Modify: `docs/ui/design-system.md` (Changes for the landing page, item 11), `AGENTS.md` (look decisions and Documentation)

**Interfaces:**

- Produces, in `trace.ts`:
  - `type Pt = [number, number]`
  - `TRACE_JOINTS: Pt[]`, `ELBOW = 2`
  - `jointDistances(pts: Pt[]): number[]`: the distance along the path at each joint, first 0.
  - `pointAt(pts: Pt[], s: number): Pt`: the point at distance `s`, clamped to the path.
  - `tracePhase(t: number, reduce: boolean): { reveal: number; alpha: number }`: `reveal` and `alpha` in [0, 1].
  - `jointAngle(a: Pt, b: Pt, c: Pt): number`: the angle at `b` in degrees, in [0, 180].
  - `drawTrace(ctx: CanvasRenderingContext2D, pts: Pt[], t: number, reduce: boolean): void`: `pts` in CSS px.

- [ ] **Step 1: Write the failing tests** in `src/lib/hero/trace.test.ts`

```ts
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
  assert.equal(tracePhase(7.65, false).reveal, 0.25);
});
test("tracePhase under reduced motion is complete", () =>
  assert.deepEqual(tracePhase(123, true), { reveal: 1, alpha: 1 }));
test("jointAngle", () => assert.equal(jointAngle([1, 0], [0, 0], [0, 1]), 90));
test("the hero elbow measures 42°", () => {
  const [w, e, s] = TRACE_JOINTS.slice(ELBOW - 1, ELBOW + 2);
  assert.equal(Math.round(jointAngle(w, e, s)), 42);
});
```

- [ ] **Step 2: Run `npm test`.** Expected: FAIL, `trace.ts` not found.

- [ ] **Step 3: Implement the helpers and `drawTrace`** in `src/lib/hero/trace.ts`, following the spec's Design section and the companion prototype's `drawC` (`.superpowers/brainstorm/5966-1796388254/content/trazo-brazos.html`). Twinkle per joint `0.5 + 0.5 * sin(t * (1.3 + i * 0.37) + i * 2.1)`; core 4 for the fist, elbow and shoulders, 3 for the wrist, chest and arm end, plus 1 in the trace.

- [ ] **Step 4: Run `npm test`.** Expected: PASS, the whole suite.

- [ ] **Step 5: Wire it into `statue.ts`.** Joint px = `((fx + gx * fw / SW) * CELL, (fy + gy * fh / SH) * CELL)`, recomputed in `init`. Under reduced motion, redraw once `document.fonts.load('400 14px "DM Mono"')` resolves.

- [ ] **Step 6: Log it** in the design system (item 11) and in AGENTS.md.

- [ ] **Step 7: Verify.** Run `npm run check && npm run format:check && npm run build && npm test`; expected: 0 errors, all tests pass. In headless Chrome at 1440×900 and 390×844, with and without reduced motion: the trace sits on the arms, the label reads 42°, and the console has no errors.

- [ ] **Step 8: Commit** `feat: arm trace over the hero statue`.
