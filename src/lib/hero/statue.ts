/** The hero statue: a light grid drawn as halftone matter, with a ring of dust orbiting it. */
import { createNoise } from "../halftone/noise.ts";
import {
  areaSampler,
  boxBlur,
  dissolve,
  edgeFade,
  fitFigure,
  HERO_BANDS,
  type LightGrid,
} from "../halftone/grid.ts";
import {
  BACKING_ALPHA,
  CELL,
  CLOUD_STEPS,
  GROUND,
  squareSize,
  statueGrey,
  STATUE_ALPHA,
} from "../halftone/palette.ts";
import { onVisible } from "../motion.ts";
import { drawTrace, LABEL_FONT, traceJoints, type Pt } from "./trace.ts";

const PHONE = "(max-width: 719.98px)";
const RING = 620;
// Halo steps stay within the cloud greys, so text over them keeps 4.5:1.
const HALO = [CLOUD_STEPS[1], CLOUD_STEPS[3]];

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Decodes a greyscale PNG into a light grid through an offscreen canvas. */
export async function loadLightGrid(url: string): Promise<LightGrid> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const bmp = await createImageBitmap(await res.blob());
  const c = document.createElement("canvas");
  c.width = bmp.width;
  c.height = bmp.height;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(bmp, 0, 0);
  const px = g.getImageData(0, 0, c.width, c.height).data;
  const light = new Float32Array(c.width * c.height);
  for (let i = 0; i < light.length; i++) light[i] = px[i * 4] / 255;
  return { width: c.width, height: c.height, light };
}

type RingMote = {
  th: number;
  R: number;
  s: number;
  col: string;
  w: number;
};

export async function startHeroStatue(
  canvas: HTMLCanvasElement,
  gridUrl: string,
  reduce: boolean,
): Promise<() => void> {
  let grid: LightGrid;
  try {
    grid = await loadLightGrid(gridUrl);
  } catch {
    return () => {};
  }
  const ctx = canvas.getContext("2d")!;
  const { hash3, fbm3 } = createNoise(1337);
  const area = areaSampler(grid);
  const SW = grid.width,
    SH = grid.height;

  let W = 0,
    H = 0,
    cols = 0,
    rows = 0;
  let fit = { fw: 0, fh: 0, fx: 0, fy: 0 };
  let light = new Float32Array(0),
    fade = new Float32Array(0),
    halo: Float32Array = new Float32Array(0);
  let ring: RingMote[] = [],
    trace: Pt[] = [];

  function init() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    cols = Math.ceil(W / CELL);
    rows = Math.ceil(H / CELL);
    const phone = matchMedia(PHONE).matches;
    fit = fitFigure(
      cols,
      rows,
      SW,
      SH,
      phone
        ? { heightFrac: 1, maxWidthFrac: 1, align: "center", margin: 0 }
        : { heightFrac: 1, maxWidthFrac: 0.64, align: "right", margin: 1 },
    );
    const { fw, fh, fx, fy } = fit;
    trace = traceJoints(phone).map(([gx, gy]): Pt => [
      (fx + (gx * fw) / SW) * CELL,
      (fy + (gy * fh) / SH) * CELL,
    ]);
    light = new Float32Array(cols * rows);
    fade = new Float32Array(cols * rows);
    const mask = new Float32Array(cols * rows);
    for (let r = 0; r < fh; r++)
      for (let c = 0; c < fw; c++) {
        const gc = fx + c,
          gr = fy + r;
        if (gc < 0 || gc >= cols || gr < 0 || gr >= rows) continue;
        const fe = edgeFade((c + 0.5) / fw, (r + 0.5) / fh, HERO_BANDS);
        const v = dissolve(
          area(
            Math.floor((c * SW) / fw),
            Math.floor((r * SH) / fh),
            Math.ceil(((c + 1) * SW) / fw),
            Math.ceil(((r + 1) * SH) / fh),
          ),
          fe,
          hash3(c, r, 5),
        );
        const i = gr * cols + gc;
        light[i] = v;
        fade[i] = fe;
        mask[i] = v > 0.02 ? 1 : 0;
      }
    halo = mask;
    for (let i = 0; i < 3; i++) halo = boxBlur(halo, cols, rows, 6);
    ring = Array.from({ length: RING }, () => {
      const z = Math.random(),
        depth = z < 0.6 ? 0 : z < 0.9 ? 1 : 2;
      return {
        th: Math.random() * Math.PI * 2,
        R:
          0.82 +
          Math.random() * 0.38 +
          (Math.random() < 0.25 ? Math.random() * 0.5 : 0),
        s: [1, 2, 3][depth],
        col: ["#4a4a47", "#8a8a84", "#ededea"][depth],
        w: 0.05 + depth * 0.02 + Math.random() * 0.02,
      };
    });
  }

  const sq = (x: number, y: number, s: number) =>
    ctx.fillRect(x + ((CELL - s) >> 1), y + ((CELL - s) >> 1), s, s);

  function draw(t: number) {
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const { fw, fh, fx, fy } = fit;
    const ocx = (fx + fw / 2) * CELL,
      ocy = (fy + fh * 0.42) * CELL,
      RS = fw * CELL * 0.6,
      ct = Math.cos(-0.32),
      st = Math.sin(-0.32);
    const drawRing = (front: boolean) => {
      for (const p of ring) {
        const th = p.th + t * p.w;
        if (Math.sin(th) > 0 !== front) continue;
        const ex = Math.cos(th) * p.R * RS,
          ey = Math.sin(th) * p.R * RS * 0.28;
        ctx.fillStyle = p.col;
        ctx.fillRect(
          Math.round(ocx + ex * ct - ey * st),
          Math.round(ocy + ex * st + ey * ct),
          p.s,
          p.s,
        );
      }
    };

    drawRing(false);
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c,
          L = light[i],
          hl = halo[i],
          x = c * CELL,
          y = r * CELL;
        const solid = L > 0.02 || hl > 0.55;
        if (solid && fade[i] > 0) {
          ctx.globalAlpha = BACKING_ALPHA * fade[i];
          ctx.fillStyle = GROUND;
          ctx.fillRect(x, y, CELL, CELL);
          ctx.globalAlpha = 1;
        }
        if (L > 0.02) {
          const gas = fbm3(c * 0.047, r * 0.047 + t * 0.06, t * 0.05);
          const d = clamp(L * (0.95 + 0.3 * (gas - 0.5)), 0, 1);
          if (d < 0.04) continue;
          ctx.globalAlpha = STATUE_ALPHA;
          ctx.fillStyle = statueGrey(d);
          sq(x, y, squareSize(d));
          ctx.globalAlpha = 1;
        } else if (!solid && hl > 0.02) {
          const gas = fbm3(c * 0.047, r * 0.047 + t * 0.06, t * 0.05);
          const step = Math.round(
            Math.min(0.5, hl * clamp((gas - 0.42) * 2.4, 0, 1) * 1.1) * 4,
          );
          if (step > 0) {
            ctx.fillStyle = HALO[step - 1];
            sq(x, y, Math.round(step * 1.25));
          }
        }
      }
    drawRing(true);
    drawTrace(ctx, trace, t, reduce);
  }

  let raf = 0,
    visible = true;
  const t0 = performance.now();
  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    if (visible) draw((now - t0) / 1000);
  }
  const onResize = () => {
    if (canvas.clientWidth === W && canvas.clientHeight === H) return;
    init();
    if (reduce) draw(0);
  };

  init();
  addEventListener("resize", onResize);
  if (reduce) {
    draw(0);
    // The angle label is text: draw again once its font is in.
    document.fonts.load(LABEL_FONT).then(() => draw(0));
  } else {
    onVisible(canvas, (v) => (visible = v));
    raf = requestAnimationFrame(frame);
  }
  return () => {
    cancelAnimationFrame(raf);
    removeEventListener("resize", onResize);
  };
}
