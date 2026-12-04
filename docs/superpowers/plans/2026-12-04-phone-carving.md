# Phone Carving Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On phones, the carving figure fills the screen behind the sections in the cloud greys, with no band, box or counter.

**Architecture:** `palette.ts` gains `ghostGrey`. `carving.ts` checks the phone breakpoint in `init`, centres the figure and draws in ghost greys. CSS in `Carving.astro` and `index.astro` turns the 38svh band into a full-screen layer behind the sections.

**Tech Stack:** Astro, TypeScript, Canvas 2D, `node --test`.

**Spec:** [docs/superpowers/specs/2026-12-04-phone-carving-design.md](../specs/2026-12-04-phone-carving-design.md)

## Global Constraints

- Desktop (720px and wider) does not change.
- Phone colours come only from `CLOUD_STEPS` (`#222221`, `#2a2a28`, `#323230`, `#383836`); `ink-muted` (#a3a39e) over any of them is at least 4.5:1.
- Phone breakpoint: `(max-width: 719.98px)`, as in the rest of the page.

## Review Focus

1. Tapping text, buttons and links over the figure on a phone reaches them: the stage must not catch taps.
2. Rotating or resizing across 720px switches palette and placement, because `init` runs again on resize.
3. Anchor links from the phone menu land on the section's heading, with no 38svh offset left over.

---

### Task 1: The ghost carving on phones

**Files:**

- Modify: `src/lib/halftone/palette.ts`, `src/lib/halftone/palette.test.ts`
- Modify: `src/lib/carving/carving.ts`, `src/components/Carving.astro`, `src/pages/index.astro`
- Modify: `docs/ui/design-system.md` (Changes, item 12), `AGENTS.md`, `docs/superpowers/specs/2026-12-03-landing-look-design.md` (a pointer to the new phone layout)

**Interfaces:**

- Produces: `ghostGrey(d: number): string` in `palette.ts`: `CLOUD_STEPS[min(3, floor(d * 4))]`.

- [ ] **Step 1: Write the failing tests** in `palette.test.ts`

```ts
test("ghostGrey spans the cloud greys", () => {
  assert.equal(ghostGrey(0), "#222221");
  assert.equal(ghostGrey(1), "#383836");
});
test("ink-muted reads over every ghost grey", () => {
  for (let d = 0; d <= 1; d += 0.05)
    assert.ok(contrastRatio("#a3a39e", ghostGrey(d)) >= 4.5);
});
```

- [ ] **Step 2: Run `npm test`.** Expected: FAIL, `ghostGrey` is not exported.
- [ ] **Step 3: Implement `ghostGrey`.**
- [ ] **Step 4: Run `npm test`.** Expected: PASS.
- [ ] **Step 5: `carving.ts`.** In `init`, set `ghost = matchMedia("(max-width: 719.98px)").matches`; when true, use `fy = Math.round((rows - fh) / 2)`. Squares: `ghost ? ghostGrey(d) : edge ? "#ededea" : statueGrey(d)`. Chips: `CLOUD_STEPS[3] / [2] / [1]` when ghost, the current colours otherwise.
- [ ] **Step 6: CSS.** In `Carving.astro`, the phone rules hide `.count` and keep the stage at 100svh with no background, border or pointer events. In `index.astro`, the phone `.sections` gets `position: relative; z-index: 1; padding: 0 var(--space-5)`, and the `scroll-margin-top` rule goes.
- [ ] **Step 7: Docs:** design system item 12, the AGENTS.md carving bullet, and a pointer in the landing-look spec's phone layout.
- [ ] **Step 8: Verify.** Run `npm run check && npm run format:check && npm run build && npm test`; expected: 0 errors, all pass. Then headless Chrome at 390×844, with and without reduced motion, at the top, middle and end of the sections. Expected: no counter or band, the figure behind the text, `elementFromPoint` on a heading returns the heading, and anchors land on their headings. At 1440×900, the desktop is unchanged and the counter is still visible.
- [ ] **Step 9: Commit** `feat: ghost carving behind the sections on phones`.
