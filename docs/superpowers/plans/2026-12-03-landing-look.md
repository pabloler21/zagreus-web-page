# Landing page look Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the approved landing page: a cosmos behind the whole page, the flexing statue in the hero, and a scroll-driven carving figure fixed beside every section until the end, on desktop and phones.

**Architecture:**

- **Pure logic** (noise, grid sampling, edge fade, cloud spawning, carving progress, palette) lives in small TypeScript modules under `src/lib/`, tested with Node's built-in test runner.
- **Three canvas runtimes** use those modules: the cosmos, the hero statue and the carving. Each is mounted by an Astro component with a small `<script>`.
- **Statue images are precomputed offline** into light-grid PNGs by a Python tool and served from `public/halftone/`.
- **The sections** are static Astro components built from the design system's `ic-*` classes.

**Tech Stack:** Astro 7, Tailwind 4 (layout only), TypeScript run natively by Node 24 (`node --test`), Canvas 2D, Python 3 with Pillow, NumPy and SciPy (offline asset tool only).

**Spec:** [docs/superpowers/specs/2026-12-03-landing-look-design.md](../specs/2026-12-03-landing-look-design.md), plus [the display font](../specs/2026-12-03-display-font-design.md) for Task 5. The reference behaviour is in the three `<script>` blocks of [prototype.html](../specs/2026-12-03-landing-look/prototype.html). Read both. The rules come from [docs/ui/design-system.md](../../ui/design-system.md); read AGENTS.md before starting.

## Global Constraints

- **Colour and texture:** monochrome greys only, no hue. The only texture is squares. No rays, glows, decorative gradients or shadows.
- **Landing halftone grid:** `CELL = 6` px, squares 1–5px (`1 + round(d × 4)`), centred in the cell, never touching.
- **Statues:** squares drawn at `globalAlpha 0.82` over a `#0d0d0d` backing at `0.72 × edgeFade`. Grey ramp by light `d`: `< .25 #4a4a47`, `< .5 #8a8a84`, `< .75 #bdbdb8`, else `#ededea`.
- **Edge-fade bands** (fraction of the source frame): hero left .08, right .12, top .05, bottom .24. Carving: the same, with bottom .20. Dropout when `hash > fade × 1.25`.
- **Cosmos:**
  - **Clouds:** 7 at once, radius 19.5–42 cells, `ry = rx × (0.5–1)`, rotation 0–π, `vy` 0.38–1.13 cells/s, `vx` ±0.3 cells/s.
  - **Dust:** 1,100 squares. Depth shares 60/30/10 %, sizes 1/2/2–3 px, speeds 7/14/24 px/s.
  - **Stars:** 240.
  - **Parallax:** stars 0.15, clouds 0.3, dust 0.35/0.55/0.8.
- **Carving:**
  - **Progress:** `q = clamp((p − 0.01) / 0.87, 0, 1) × 3`, eased toward the target at rate 8/s, snapping when within 0.0005.
  - **Wave:** band ±0.07, threshold `clamp(pos × 0.85 + 0.075 + n × 0.3, 0.02, 0.98)` with `n ∈ [−0.5, 0.5]`, sweeping top→bottom, then left→right, then top→bottom.
  - **Chips:** a 0.14 chance per removed cell, 2–4px, gravity 520 px/s², a life of 0.8–1.5s.
  - **Strikes:** 18, shown as `Golpe NN / 18`.
- **`prefers-reduced-motion`:** the cosmos is static with no parallax. The carving follows the scroll with no easing and no chips.
- **Phones (< 720px):** the carving is a sticky band of 38vh at the top, with the sections scrolling underneath. The hero statue sits on top at full width, with the text below.
- **Display font:** Coelacanth Display, Semibold for `score-xl`, `display-1` and `display-2`, Bold for `heading`, `title` and the wordmark; figures always lining. It replaces Big Shoulders Display (wired in Task 5).
- **No new runtime dependencies.** Icons come from Tabler webfont 3.19.0 on jsDelivr. Copy is Rioplatense Spanish with voseo, sentence case, no exclamation marks.
- **Unknown data is a marked placeholder, never invented:**
  - repo URL: `TODO(repo)`;
  - APK URL, version, size and exercises: `TODO(W2)`;
  - carving stages: `TODO(assets)`.
- **Before each commit:** run `npm run check && npm run format:check && npm run build && npm test`. Commits use the repo-local email and never mention Claude or AI.

## Review Focus

1. **Jumping to an anchor or flinging the scroll** (for example the nav's "Privacidad" link): the carving catches up within a second, and the chips spawned are capped. A thousand-chip burst must not stall the page. → Task 6, `capNewChips` test.
2. **Rotating a phone or resizing the window:** every canvas rebuilds its grid at the new size, and squares never stretch. The figure still fits: portrait band versus desktop column. → Task 4, `fitFigure` tests for a portrait band and a wide column, plus the resize check in Tasks 5–6.
3. **`prefers-reduced-motion`:** the cosmos does not drift or parallax. The carving still follows the scroll, but snaps without easing and spawns no chips. → Task 6, `easeToward` reduce test and `chipsEnabled` test, plus Task 7's manual check.
4. **A light-grid PNG fails to load** (offline or 404): that canvas stays empty, nothing throws, and the text and links work. → Tasks 5–6 manual check, with the file renamed.
5. **Body text over the brightest cloud:** `ink-muted` text must stay at 4.5:1 or above. The approved prototype's top cloud grey `#4a4a47` gives 3.51:1, so the top step drops to `#383836`. → Task 2, contrast test.

---

### Task 1: Test runner and seeded noise

**Files:**

- Modify: `package.json` (scripts)
- Create: `src/lib/halftone/noise.ts`
- Test: `src/lib/halftone/noise.test.ts`

**Interfaces:**

- Produces: `createNoise(seed: number): { hash3(i: number, j: number, k: number): number; noise3(x: number, y: number, z: number): number; fbm3(x: number, y: number, z: number): number }`. This is a permutation-table value noise. All outputs are in `[0, 1]`, and the same seed gives the same values.
- Produces: `npm test` = `node --test "src/**/*.test.ts"`. Imports between `.ts` files use the `.ts` extension.

- [ ] **Step 1: Write the failing test**

```ts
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
```

- [ ] **Step 2: Add `"test": "node --test \"src/**/*.test.ts\""` to `package.json`, run `npm test`, and expect FAIL: it cannot find `./noise.ts`**

- [ ] **Step 3: Implement `createNoise` in `src/lib/halftone/noise.ts`**

Port the prototype's `P`/`R` tables (a Park-Miller shuffle seeded with `seed`), `hs`, trilinear `noise` and three-octave `fbm` (× 2.03, × 4.1, divided by 0.875).

- [ ] **Step 4: Run `npm test`. Expected: PASS. Then run `npm run check`. Expected: 0 errors.**

If `.ts` import extensions error, add `"allowImportingTsExtensions": true` to `tsconfig.json` `compilerOptions`.

- [ ] **Step 5: Commit** `feat: seeded noise and node test runner`

### Task 2: Halftone grid utilities and palette

**Files:**

- Create: `src/lib/halftone/grid.ts`, `src/lib/halftone/palette.ts`
- Test: `src/lib/halftone/grid.test.ts`, `src/lib/halftone/palette.test.ts`

**Interfaces:**

- Produces (`grid.ts`):
  - `type LightGrid = { width: number; height: number; light: Float32Array }`: light in `[0, 1]`, row-major.
  - `areaSampler(g: LightGrid): (x0: number, y0: number, x1: number, y1: number) => number`: the mean light in a pixel box, from an integral image.
  - `type Bands = { left: number; right: number; top: number; bottom: number }`.
  - `HERO_BANDS`, `CARVE_BANDS`: the values in Global Constraints.
  - `edgeFade(u: number, v: number, b: Bands): number`: the product of smoothsteps; `u` and `v` in `[0, 1]` across the source frame.
  - `dissolve(light: number, fade: number, hash: number): number`: returns `0` when `hash > fade × 1.25`, otherwise `light × fade`.
  - `boxBlur(src: Float32Array, cols: number, rows: number, radius: number): Float32Array`.
  - `solidMask(light: Float32Array, cols: number, rows: number, radius: number, threshold = 0.03): Uint8Array`: 1 where `light > threshold` or where the blurred binary mask is above 0.5.
  - `fitFigure(cols: number, rows: number, srcW: number, srcH: number, o: { heightFrac: number; maxWidthFrac: number; align: "right" | "center"; margin: number }): { fw: number; fh: number; fx: number; fy: number }`: keeps the source aspect, takes the height from `rows × heightFrac`, and shrinks to `cols × maxWidthFrac` if wider. It is bottom-aligned (`fy = rows − fh`). `fx = cols − fw − margin` for right alignment, and centred otherwise.
- Produces (`palette.ts`):
  - `CELL = 6`, `GROUND = "#0d0d0d"`, `STATUE_ALPHA = 0.82`, `BACKING_ALPHA = 0.72`.
  - `squareSize(d: number): number` (1–5).
  - `statueGrey(d: number): string`.
  - `CLOUD_STEPS = ["#222221", "#2a2a28", "#323230", "#383836"]`.
  - `DUST_GREYS = ["#3a3a38", "#6e6e6a", "#bdbdb8"]`.
  - `contrastRatio(a: string, b: string): number` (WCAG relative luminance).

- [ ] **Step 1: Write the failing tests**

```ts
// grid.test.ts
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
// palette.test.ts
test("squares never touch on the 6px grid", () => {
  assert.equal(squareSize(1), 5);
  assert.equal(squareSize(0), 1);
});
test("ink-muted text stays readable over the brightest cloud", () => {
  assert.ok(contrastRatio("#a3a39e", CLOUD_STEPS.at(-1)!) >= 4.5);
});
```

- [ ] **Step 2: Run `npm test`. Expected: FAIL (modules not found).**
- [ ] **Step 3: Implement `grid.ts` and `palette.ts` with the signatures above.**
- [ ] **Step 4: Run `npm test`. Expected: PASS.**
- [ ] **Step 5: Commit** `feat: halftone grid utilities and palette`

### Task 3: Statue assets and the offline halftone tool

**Files:**

- Create: `tools/halftone/prep.py` (copied from `docs/superpowers/specs/2026-12-03-landing-look/halftone_prep.py`)
- Create: `tools/halftone/placeholder_stages.py`, `tools/halftone/README.md`
- Create: `public/halftone/hero-torso.png`, `public/halftone/carve-stage-0.png` … `carve-stage-3.png`, `public/halftone/README.md`

**Interfaces:**

- Produces: light-grid PNGs, greyscale, one pixel per cell at 2× density, that Tasks 5–6 load by URL:
  - `/halftone/hero-torso.png` (184 × 160);
  - `/halftone/carve-stage-{0..3}.png` (140 × 160, same framing).

- [ ] **Step 1: Generate the hero grid**

Run: `python -I tools/halftone/prep.py docs/superpowers/specs/2026-12-03-landing-look/hero-torso-source.png public/halftone/hero-torso.png 184 160 light:0.1 0.17 0.0 0.87 1.0`

Expected: `ok … fg ~47%`. The `-preview.png` it writes beside the output shows the flexing torso. Delete the preview file afterwards.

- [ ] **Step 2: Write `placeholder_stages.py`: `make_stages(hero: np.ndarray, size=(140, 160)) -> list[np.ndarray]`**

It returns 4 arrays, all in the hero's framing, resampled to `size`:

- **Stage 0:** the hero mask closed and dilated by 6px at work size, filled with stone light. That is `0.55 + 0.35 × fbm noise`, darker toward the bottom.
- **Stage 1:** the hero light blurred with sigma 3.
- **Stage 2:** the hero light blurred with sigma 1.5.
- **Stage 3:** the hero light.

End the file with an `assert`-based `__main__` self-check: 4 stages; the shape is the same for all; stage 0 covers at least as many cells as stage 3; stage 3 equals the resampled hero.

- [ ] **Step 3: Run `python -I tools/halftone/placeholder_stages.py public/halftone/hero-torso.png public/halftone`. Expected: `ok` and four `carve-stage-*.png` files.**
- [ ] **Step 4: Write `public/halftone/README.md` and `tools/halftone/README.md`**

`public/halftone/README.md` records, for each file, its source, licence and command:

- **The hero:** AI-generated by the owner, 2026-12; generator `TODO(owner)`.
- **The stages:** `TODO(assets)` placeholders derived from the hero, to be replaced by the owner's four stages, processed with `light:0.18 0 0 1 1` at 140 × 160.

`tools/halftone/README.md` covers the Python dependencies (`pillow numpy scipy`) and the two commands.

- [ ] **Step 5: Commit** `feat: light-grid assets and offline halftone tool`

### Task 4: Cosmos layer behind the whole page

**Files:**

- Create: `src/lib/motion.ts`, `src/lib/cosmos/clouds.ts`, `src/lib/cosmos/cosmos.ts`, `src/components/Cosmos.astro`
- Test: `src/lib/cosmos/clouds.test.ts`
- Modify: `src/layouts/Layout.astro` (mount `<Cosmos />` first inside `<body>`)

**Interfaces:**

- Consumes: `createNoise`, `CELL`, `CLOUD_STEPS`, `DUST_GREYS`, `GROUND`.
- Produces (`motion.ts`):
  - `prefersReducedMotion(): boolean`;
  - `onVisible(el: Element, cb: (visible: boolean) => void): void` (an `IntersectionObserver`).
- Produces (`clouds.ts`):
  - `type Cloud = { x: number; y: number; rx: number; ry: number; rot: number; vx: number; vy: number; seed: number }` (units are cells).
  - `spawnCloud(existing: Cloud[], cols: number, rows: number, where: "any" | "above" | "below", rnd: () => number): Cloud`: up to 30 tries for a spot clear of every other cloud. A spot is clear when `hypot(dx, dy × 1.2) > (rxA + rxB) × 0.85`; otherwise it returns the last try. Clouds spawned `above` or `below` start off-screen by `rx` plus up to 18 cells.
  - `PARALLAX = { stars: 0.15, clouds: 0.3, dust: [0.35, 0.55, 0.8] }`.
  - `wrap(v: number, size: number, margin: number): number`: a value below `−margin` gains `size + 2 × margin`; a value above `size + margin` loses it; anything else is unchanged.
- Produces (`cosmos.ts`): `startCosmos(canvas: HTMLCanvasElement, reduce: boolean): () => void`. It returns a stop function.

- [ ] **Step 1: Write the failing tests**

```ts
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
```

- [ ] **Step 2: Run `npm test`. Expected: FAIL.**
- [ ] **Step 3: Implement `clouds.ts`, then `cosmos.ts`.**

`cosmos.ts` ports the prototype's third script:

- Read the scroll from `window.scrollY`.
- Each frame, apply `dy × PARALLAX`; when `reduce`, the frame has no time drift and no parallax.
- Clouds are rasterised only inside their bounding boxes.
- Rebuild on `resize`.
- Pause with `onVisible` when the page is hidden.

`Cosmos.astro` is a `<div id="cosmos" aria-hidden="true">` holding the canvas.

- **Layout:** `position: sticky; top: 0; height: 100lvh; margin-bottom: -100lvh; z-index: 0; pointer-events: none`.
- **Everything else:** gets `position: relative; z-index: 1`.

- [ ] **Step 4: Run `npm test`. Expected: PASS. Then `npx astro dev --background` and open `/`.**

Expected:

- clouds, dust and stars across the full page height while scrolling;
- with DevTools "Emulate prefers-reduced-motion: reduce", everything is still.

- [ ] **Step 5: Commit** `feat: cosmos background across the page`

### Task 5: Nav and hero with the statue

**Files:**

- Create: `src/lib/site.ts`, `src/lib/hero/statue.ts`, `src/components/SiteNav.astro`, `src/components/Hero.astro`
- Create: `src/styles/fonts/CoelacanthDisplay-Semibold.woff2`, `src/styles/fonts/CoelacanthDisplay-Bold.woff2`, `src/styles/fonts/OFL-Coelacanth.txt`, `src/styles/fonts/README.md`
- Modify: `src/pages/index.astro`, `src/styles/global.css`

**Interfaces:**

- Consumes: `areaSampler`, `edgeFade`, `HERO_BANDS`, `dissolve`, `boxBlur`, `fitFigure`, `squareSize`, `statueGrey`, `STATUE_ALPHA`, `BACKING_ALPHA`, `createNoise`, `prefersReducedMotion`, `onVisible`.
- Produces (`site.ts`):
  - `REPO_URL = "TODO(repo)"`;
  - `APK_URL = "TODO(W2)"`;
  - `RELEASE = { version: "TODO(W2)", minAndroid: "TODO(W2)", size: "TODO(W2)" }`.

  Every link and meta line reads from these constants.

- Produces: `loadLightGrid(url: string): Promise<LightGrid>`, exported from `statue.ts` for Task 6. It decodes a PNG through an offscreen canvas.
- Produces: `startHeroStatue(canvas: HTMLCanvasElement, gridUrl: string, reduce: boolean): Promise<() => void>`. If loading fails, it resolves to a no-op stop.

- [ ] **Step 1: Wire the display font (Coelacanth)**

- **Files:** take `CoelacanthDisplaySemibd.otf` and `CoelacanthDisplayBold.otf` from `interpolatedFonts/` at commit `02fa2be` of github.com/Fuzzypeg/Coelacanth, and its `LICENSE.md` as `OFL-Coelacanth.txt`. Convert both to woff2 offline (for example fontTools with brotli). The converter is not a project dependency.
- **`README.md` in `src/styles/fonts/`:** one line per family with its source, version or commit, and licence. Big Shoulders stays because `tokens.css` still references it.
- **`global.css`, right after `@import "./bundle.css";`:** do not edit `tokens.css` or `bundle.css`.
  - Two `@font-face` rules, family `"Coelacanth Display"`, `font-display: swap`. Semibold goes in the `font-weight: 300` slot and Bold in the `500` slot, because those are the weights `tokens.css` and `bundle.css` ask for. Add a comment saying so.
  - `:root, [data-theme] { --font-display: "Coelacanth Display", Georgia, serif; font-variant-numeric: lining-nums; }`
  - `.display-1 { letter-spacing: -0.5px; }`, as on the approved prototype.
- **Check:** run `npm run build`, then `grep -l "Coelacanth Display" dist/_astro/*.css` and `ls dist/_astro/*.woff2`. Expected: one CSS file, and both Coelacanth woff2 files.

- [ ] **Step 2: Write `SiteNav.astro` from the `SiteNav` README and preview**

- **Look:** transparent, `line` divider, mark `zagreus-mark-bone.svg`.
- **Links:** `#como-funciona`, `#privacidad`, `#open-source`; GitHub → `REPO_URL`; Descargar → `#descargar`.
- **Under 720px:** the links collapse into a menu button and "Descargar" stays.
- **Not sticky.**

- [ ] **Step 3: Write `Hero.astro`**

- **Size:** `min-height: 100svh`.
- **Desktop:** copy on the left: `display-1` "La forma correcta, medida.", `lead` "Contá tus reps y marcá tus errores de técnica, todo en tu celular.", buttons `ic-btn--primary` "Descargar APK" → `APK_URL` and `ic-btn--secondary` "Ver en GitHub" → `REPO_URL`. The canvas fills the hero.
- **Under 720px:** the statue on top at full width, and the copy below it, over the dissolved edge.

- [ ] **Step 4: Implement `startHeroStatue` from the prototype's first script**

- **No clouds or dust** of its own: those come from the cosmos.
- **Figure:** `fitFigure(…, { heightFrac: 1, maxWidthFrac: 0.64, align: "right", margin: 1 })` on desktop. On phones, `heightFrac: 0.62` and `maxWidthFrac: 1`, centred.
- **Halo:** `boxBlur` radius 6, 3 passes.
- **Backing:** solid where `light > 0.02` or `halo > 0.55`, at `BACKING_ALPHA × fade`.
- **Living matter:** light × `(0.95 + 0.3 × (fbm(c × .047, r × .047 + t × .06, t × .05) − .5))`.
- **Ring:** 620 dust squares on an ellipse (`RS = fw × CELL × 0.6`, y × 0.28, tilt −0.32). The back half is drawn before the figure, the front half after.
- **Rebuild on resize.**

- [ ] **Step 5: Check it by hand**

Run `npm run check && npm run build`, then the dev server.

Expected:

- **Desktop:** the statue sits on the right, its bottom and right edges dissolve, and clouds pass behind it.
- **Phone width (DevTools, 390px):** the statue is on top and the copy below.
- **Font:** the headline and the wordmark are Coelacanth, and DevTools shows `font-variant-numeric: lining-nums` on `.display-1`.
- **Failure:** rename `public/halftone/hero-torso.png` and reload. There is no console error and the text and buttons still work. Rename it back.

- [ ] **Step 6: Commit** `feat: display font, nav and hero statue`

### Task 6: Scroll-driven carving figure

**Files:**

- Create: `src/lib/carving/progress.ts`, `src/lib/carving/carving.ts`, `src/components/Carving.astro`
- Test: `src/lib/carving/progress.test.ts`

**Interfaces:**

- Consumes: everything Task 5 consumes, plus `CARVE_BANDS`, `solidMask` and `loadLightGrid` (exported from `statue.ts`).
- Produces (`progress.ts`):
  - `carveTarget(p: number): number` (0–3).
  - `easeToward(cur: number, goal: number, dt: number, reduce: boolean, rate = 8): number`.
  - `strikeCount(q: number): number` (0–18).
  - `counterText(q: number): { strike: string; total: string }`, for example `{ strike: "07", total: "18" }`.
  - `waveThreshold(stage: number, colFrac: number, rowFrac: number, n: number): number`.
  - `blend(tau: number, u: number, band = 0.07): number`.
  - `chipsEnabled(reduce: boolean): boolean`.
  - `capNewChips(wanted: number, alive: number): number`: allows at most 60 new chips per frame and 400 alive.
- Produces (`carving.ts`): `startCarving(canvas: HTMLCanvasElement, track: HTMLElement, counter: HTMLElement, stageUrls: string[], reduce: boolean): Promise<() => void>`.

- [ ] **Step 1: Write the failing tests**

```ts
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
```

- [ ] **Step 2: Run `npm test`. Expected: FAIL.**
- [ ] **Step 3: Implement `progress.ts`, then `carving.ts` from the prototype's second script**

- **Transparent canvas** with no stars of its own.
- **Backing and grey:** a per-stage `solidMask` (radius 3) as backing at `BACKING_ALPHA × fade`; light × 0.98 (the prototype's final value).
- **Cutting edge:** cells with `m` in (0.12, 0.88) and |ΔL| > 0.12 are drawn `#ededea`.
- **Chips:** they spawn when a cell crosses `m = 0.5` forward from lit to empty, at `hs < 0.14`, only if `chipsEnabled` and within `capNewChips`. Moving backward resets cell state without chips.
- **Progress:** `p` = the stage's travel through `track`, from `getBoundingClientRect`.
- **Rebuild on resize.**

- [ ] **Step 4: Write `Carving.astro`: a `<div class="carving-track">` containing a sticky stage with the canvas and `<div class="count">Golpe <b>00</b> <span>/ 18</span></div>`**

- **Desktop:** the stage is one viewport tall, left column.
- **Under 720px:** the stage is `height: 38svh`, at the top.

- [ ] **Step 5: Run `npm test`. Expected: PASS. Then check by hand on the dev server once Task 7 provides the page.**
- [ ] **Step 6: Commit** `feat: scroll-driven carving figure`

### Task 7: Sections, page composition and phone layout

**Files:**

- Create: `src/components/PhoneFrame.astro`, `src/components/sections/HowItWorks.astro`, `Replay.astro`, `Detects.astro`, `Privacy.astro`, `OpenSource.astro`, `Download.astro`, `src/components/Footer.astro`
- Modify: `src/pages/index.astro`, `docs/features/landing.md` (status), `AGENTS.md` (status line)

**Interfaces:**

- Consumes: `Carving.astro`, `Hero.astro`, `SiteNav.astro`, `site.ts` constants, the `ic-*` classes from `bundle.css`.

- [ ] **Step 1: Write `PhoneFrame.astro` and the sections**

- **`PhoneFrame.astro`:** a slot inside `ic-phone`. The bezel is `surface-raised` with a 1px `line-strong` border; the screen has `data-theme="night"`.
- **Sections:** markup and copy follow `prototype.html`. Section ids:
  - `como-funciona`: three steps, № 01 Grabá / № 02 Analizá / № 03 Corregí, each with its phone screen;
  - `repeticion`;
  - `detecta`: rows marked `TODO(W2)`, with no invented exercises in production. Show one row reading "Lista en preparación", in `ink-muted`.
  - `privacidad`;
  - `open-source`: `RepoCard`, using `REPO_URL` and the command `TODO(repo)`;
  - `descargar`: `DownloadPanel` with `RELEASE` and the stores as `ic-btn--soon` with `role="note"`.
- **Footer:** "Esto es feedback de técnica, no consejo médico.", Privacidad, Licencia Apache-2.0, Créditos.

- [ ] **Step 2: Compose `index.astro`**

Order: `SiteNav` → `Hero` → a two-column grid (`Carving` left, sections right) → `Footer`.

- **Under 720px:** a single column, with `Carving` (the 38svh sticky band) first and the sections after.
- **Right-column sections:** `padding: 140px 40px 0`, single-column internals.

- [ ] **Step 3: Check it by hand**

Run `npm run check && npm run format:check && npm run build && npm test`, then the dev server.

Expected:

- **Desktop:** the figure carves while scrolling and reads "Golpe 18 / 18" near "Descargá". It stays on the left until the footer.
- **390px wide:** the band stays at the top while the sections pass underneath.
- **Nav link "Privacidad":** jumps there, the carving catches up within about 1s and the page does not stall.
- **Reduced motion emulated:** no drift and no chips; the carving still follows the scroll.

- [ ] **Step 4: Run Lighthouse on mobile against `npm run preview`**

Run: `npx lighthouse http://localhost:4321 --form-factor=mobile --only-categories=performance,accessibility --quiet --chrome-flags="--headless"`

Expected: performance ≥ 90 and accessibility ≥ 90, the W1 gate. If performance is lower:

- skip empty cells;
- cache the static masks;
- cap dpr at 2;
- re-measure.

Report the actual scores either way.

- [ ] **Step 5: Update the status in `AGENTS.md` and `docs/features/landing.md`: built, with placeholders `TODO(repo)`, `TODO(W2)` and `TODO(assets)` listed**
- [ ] **Step 6: Commit** `feat: landing sections and phone layout`
