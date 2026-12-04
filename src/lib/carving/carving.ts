/** The carving: a figure that emerges from stone in waves as the visitor scrolls. */
import { createNoise } from "../halftone/noise.ts";
import {
  areaSampler,
  CARVE_BANDS,
  dissolve,
  edgeFade,
  fitFigure,
  solidMask,
  type LightGrid,
} from "../halftone/grid.ts";
import {
  BACKING_ALPHA,
  CELL,
  CLOUD_STEPS,
  ghostGrey,
  GROUND,
  squareSize,
  statueGrey,
  STATUE_ALPHA,
} from "../halftone/palette.ts";
import { loadLightGrid } from "../hero/statue.ts";
import { onVisible } from "../motion.ts";
import {
  blend,
  capNewChips,
  carveTarget,
  chipsEnabled,
  counterText,
  easeToward,
  STAGES,
  waveThreshold,
} from "./progress.ts";

type Chip = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  s: number;
};

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const PHONE = "(max-width: 719.98px)";
const CHIPS = ["#ededea", "#a3a39e", "#6e6e6a"],
  GHOST_CHIPS = [CLOUD_STEPS[3], CLOUD_STEPS[2], CLOUD_STEPS[1]];

export async function startCarving(
  canvas: HTMLCanvasElement,
  track: HTMLElement,
  counter: HTMLElement,
  stageUrls: string[],
  reduce: boolean,
): Promise<() => void> {
  let grids: LightGrid[];
  try {
    grids = await Promise.all(stageUrls.map(loadLightGrid));
  } catch {
    return () => {};
  }
  const ctx = canvas.getContext("2d")!;
  const stage = canvas.parentElement!;
  const strike = counter.querySelector("b")!;
  const { hash3, noise3 } = createNoise(1337);
  const areas = grids.map(areaSampler);
  const SW = grids[0].width,
    SH = grids[0].height;

  let W = 0,
    H = 0,
    cols = 0,
    rows = 0;
  let L: Float32Array[] = [],
    fade = new Float32Array(0);
  let tau: Float32Array[] = [],
    side: Uint8Array[] = [],
    solid: Uint8Array[] = [];
  let chips: Chip[] = [],
    q = 0,
    ghost = false;

  function init() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    cols = Math.ceil(W / CELL);
    rows = Math.ceil(H / CELL);
    const n = cols * rows;
    // On phones the figure sits behind the text: centred, in the cloud greys.
    ghost = matchMedia(PHONE).matches;
    const fit = fitFigure(cols, rows, SW, SH, {
      heightFrac: 0.9,
      maxWidthFrac: 0.92,
      align: "center",
      margin: 0,
    });
    const { fw, fh, fx } = fit,
      fy = ghost ? Math.round((rows - fh) / 2) : fit.fy;
    L = grids.map(() => new Float32Array(n));
    fade = new Float32Array(n);
    for (let r = 0; r < fh; r++)
      for (let c = 0; c < fw; c++) {
        const gc = fx + c,
          gr = fy + r;
        if (gc < 0 || gc >= cols || gr < 0 || gr >= rows) continue;
        const x0 = Math.floor((c * SW) / fw),
          y0 = Math.floor((r * SH) / fh),
          x1 = Math.ceil(((c + 1) * SW) / fw),
          y1 = Math.ceil(((r + 1) * SH) / fh);
        const fe = edgeFade((c + 0.5) / fw, (r + 0.5) / fh, CARVE_BANDS),
          h = hash3(c, r, 5),
          i = gr * cols + gc;
        fade[i] = fe;
        for (let s = 0; s < STAGES; s++)
          L[s][i] = dissolve(areas[s](x0, y0, x1, y1), fe, h);
      }
    tau = [];
    side = [];
    for (let s = 0; s < STAGES - 1; s++) {
      const t = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const r = (i / cols) | 0,
          c = i % cols;
        t[i] = waveThreshold(
          s,
          (c - fx) / fw,
          (r - fy) / fh,
          noise3(c * 0.053, r * 0.053, s + 1) - 0.5,
        );
      }
      tau.push(t);
      side.push(new Uint8Array(n));
    }
    solid = L.map((l) => solidMask(l, cols, rows, 3));
    chips = [];
    const s0 = Math.min(STAGES - 2, Math.floor(q)),
      u0 = q - s0;
    for (let s = 0; s < STAGES - 1; s++)
      for (let i = 0; i < n; i++)
        side[s][i] =
          s < s0 || q >= STAGES - 1
            ? 1
            : s > s0
              ? 0
              : blend(tau[s][i], u0) > 0.5
                ? 1
                : 0;
  }

  function progress(): number {
    const rect = track.getBoundingClientRect();
    return clamp(
      -rect.top / Math.max(1, rect.height - stage.offsetHeight),
      0,
      1,
    );
  }

  let raf = 0,
    visible = true,
    last = performance.now(),
    shown = "";

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!visible) return;
    q = easeToward(q, carveTarget(progress()), dt, reduce);
    const { strike: text } = counterText(q);
    if (text !== shown) strike.textContent = shown = text;

    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const s = Math.min(STAGES - 2, Math.floor(q)),
      u = q - s;
    const A = L[s],
      B = L[s + 1],
      T = tau[s],
      SD = side[s],
      SA = solid[s],
      SB = solid[s + 1];
    const spawn: number[] = [];
    for (let i = 0; i < cols * rows; i++) {
      if (!SA[i] && !SB[i]) continue;
      const m = q >= STAGES - 1 ? 1 : blend(T[i], u);
      let d = Math.min(1, (A[i] + (B[i] - A[i]) * m) * 0.98);
      const r = (i / cols) | 0,
        c = i % cols;
      if ((m < 0.5 ? SA[i] : SB[i]) && fade[i] > 0) {
        ctx.globalAlpha = BACKING_ALPHA * fade[i];
        ctx.fillStyle = GROUND;
        ctx.fillRect(c * CELL, r * CELL, CELL, CELL);
        ctx.globalAlpha = 1;
      }
      // Stone leaves as the wave passes forward; going back restores it without chips.
      const past = m > 0.5 ? 1 : 0;
      if (past !== SD[i]) {
        if (
          past &&
          chipsEnabled(reduce) &&
          A[i] > 0.03 &&
          B[i] <= 0.03 &&
          hash3(i, i >> 8, s) < 0.14
        )
          spawn.push(i);
        SD[i] = past;
      }
      // The cutting edge: cells mid-transition catch the light.
      const edge = m > 0.12 && m < 0.88 && Math.abs(B[i] - A[i]) > 0.12;
      if (edge) d = Math.max(d, 0.8);
      if (d < 0.05) continue;
      const sz = squareSize(d);
      ctx.globalAlpha = STATUE_ALPHA;
      ctx.fillStyle = ghost ? ghostGrey(d) : edge ? "#ededea" : statueGrey(d);
      ctx.fillRect(
        c * CELL + ((CELL - sz) >> 1),
        r * CELL + ((CELL - sz) >> 1),
        sz,
        sz,
      );
      ctx.globalAlpha = 1;
    }

    const allowed = capNewChips(spawn.length, chips.length);
    for (let k = 0; k < allowed; k++) {
      const i = spawn[k],
        sp = 40 + Math.random() * 110,
        ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      chips.push({
        x: (i % cols) * CELL + 3,
        y: ((i / cols) | 0) * CELL + 3,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp,
        life: 0,
        max: 0.8 + Math.random() * 0.7,
        s: 2 + Math.floor(Math.random() * 3),
      });
    }
    for (const p of chips) {
      p.life += dt;
      p.vy += 520 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const f = p.life / p.max;
      ctx.fillStyle = (ghost ? GHOST_CHIPS : CHIPS)[
        f < 0.15 ? 0 : f < 0.6 ? 1 : 2
      ];
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
    }
    chips = chips.filter((p) => p.life < p.max && p.y < H + 10);
  }

  const onResize = () => {
    if (canvas.clientWidth !== W || canvas.clientHeight !== H) init();
  };
  init();
  addEventListener("resize", onResize);
  onVisible(canvas, (v) => (visible = v));
  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    removeEventListener("resize", onResize);
  };
}
