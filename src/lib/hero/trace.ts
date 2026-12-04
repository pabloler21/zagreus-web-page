/** The arm trace over the hero statue: a constellation that draws itself, as if the tracking found the body. */
import { GROUND } from "../halftone/palette.ts";

export type Pt = [number, number];

/** Joints in hero light-grid units (184×160): fist, wrist, elbow, shoulder, chest, shoulder, arm. */
export const TRACE_JOINTS: Pt[] = [
  [41, 38],
  [27, 60],
  [13, 112],
  [60, 82],
  [98, 102],
  [149, 86],
  [166, 148],
];
export const ELBOW = 2;

/** On phones the headline sits over the statue's base, so the trace ends at the far shoulder. */
export const traceJoints = (phone: boolean): Pt[] =>
  phone ? TRACE_JOINTS.slice(0, -1) : TRACE_JOINTS;
/** The `data` type style, the design system's style for angles. */
export const LABEL_FONT = '400 14px "DM Mono"';

const CORE = [5, 4, 5, 5, 4, 5, 4];
const LOOP = 7,
  DRAW = 2.6,
  FADE = 1.4,
  DOT_STEP = 5,
  ARC_R = 34;
const INK = "#ededea",
  DIM = "#bdbdb8";

export function jointDistances(pts: Pt[]): number[] {
  const d = [0];
  for (let i = 1; i < pts.length; i++)
    d.push(
      d[i - 1] +
        Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]),
    );
  return d;
}

export function pointAt(pts: Pt[], s: number): Pt {
  const d = jointDistances(pts);
  if (s <= 0) return [pts[0][0], pts[0][1]];
  for (let i = 1; i < pts.length; i++)
    if (s <= d[i] && d[i] > d[i - 1]) {
      const u = (s - d[i - 1]) / (d[i] - d[i - 1]),
        [ax, ay] = pts[i - 1],
        [bx, by] = pts[i];
      return [ax + (bx - ax) * u, ay + (by - ay) * u];
    }
  const [x, y] = pts[pts.length - 1];
  return [x, y];
}

/** How much of the path is drawn and how visible it is, along a 7s loop. */
export function tracePhase(
  t: number,
  reduce: boolean,
): { reveal: number; alpha: number } {
  if (reduce) return { reveal: 1, alpha: 1 };
  const p = t - Math.floor(t / LOOP) * LOOP;
  return {
    reveal: Math.min(1, p / DRAW),
    alpha: p > LOOP - FADE ? (LOOP - p) / FADE : 1,
  };
}

/** The angle at b, in degrees. */
export function jointAngle(a: Pt, b: Pt, c: Pt): number {
  const d =
    (Math.abs(
      Math.atan2(a[1] - b[1], a[0] - b[0]) -
        Math.atan2(c[1] - b[1], c[0] - b[0]),
    ) *
      180) /
    Math.PI;
  return d > 180 ? 360 - d : d;
}

const ANGLE = Math.round(
  jointAngle(
    TRACE_JOINTS[ELBOW - 1],
    TRACE_JOINTS[ELBOW],
    TRACE_JOINTS[ELBOW + 1],
  ),
);
const twinkle = (t: number, i: number) =>
  0.5 + 0.5 * Math.sin(t * (1.3 + i * 0.37) + i * 2.1);

/** A star made of squares: a core, and pixel arms that come and go as it twinkles. */
function star(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  core: number,
  tw: number,
  alpha: number,
) {
  x = Math.round(x);
  y = Math.round(y);
  const h = core >> 1,
    even = core % 2 ? 0 : 1;
  ctx.globalAlpha = alpha * 0.7;
  ctx.fillStyle = GROUND;
  ctx.fillRect(x - h - 2, y - h - 2, core + 4, core + 4);
  ctx.fillRect(x - 1, y - h - 7, 2, core + 14);
  ctx.fillRect(x - h - 7, y - 1, core + 14, 2);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = INK;
  ctx.fillRect(x - h, y - h, core, core);
  const arms = tw > 0.66 ? 3 : tw > 0.33 ? 2 : 1;
  for (let a = 1; a <= arms; a++) {
    const r = h + a * 2;
    ctx.globalAlpha = alpha * [0.95, 0.6, 0.3][a - 1];
    ctx.fillRect(x + r, y, 1, 1);
    ctx.fillRect(x - r - even, y, 1, 1);
    ctx.fillRect(x, y + r, 1, 1);
    ctx.fillRect(x, y - r - even, 1, 1);
  }
}

/** The dotted arc between forearm and upper arm, with the measured angle. */
function elbowArc(ctx: CanvasRenderingContext2D, pts: Pt[], alpha: number) {
  const [w, e, s] = [pts[ELBOW - 1], pts[ELBOW], pts[ELBOW + 1]];
  const a1 = Math.atan2(w[1] - e[1], w[0] - e[0]);
  const raw = Math.atan2(s[1] - e[1], s[0] - e[0]) - a1,
    da = Math.atan2(Math.sin(raw), Math.cos(raw));
  const steps = Math.max(2, Math.round((Math.abs(da) * ARC_R) / DOT_STEP));
  ctx.globalAlpha = 0.8 * alpha;
  ctx.fillStyle = DIM;
  for (let i = 0; i <= steps; i++) {
    const a = a1 + (da * i) / steps;
    ctx.fillRect(
      Math.round(e[0] + Math.cos(a) * ARC_R) - 1,
      Math.round(e[1] + Math.sin(a) * ARC_R) - 1,
      2,
      2,
    );
  }
  const mid = a1 + da / 2,
    lx = e[0] + Math.cos(mid) * (ARC_R + 26),
    ly = e[1] + Math.sin(mid) * (ARC_R + 26),
    label = `${ANGLE}°`;
  ctx.font = LABEL_FONT;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const lw = ctx.measureText(label).width;
  ctx.globalAlpha = 0.75 * alpha;
  ctx.fillStyle = GROUND;
  ctx.fillRect(lx - lw / 2 - 4, ly - 10, lw + 8, 20);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = DIM;
  ctx.fillText(label, lx, ly);
}

/** Draws the trace; `pts` are the joints in CSS px. */
export function drawTrace(
  ctx: CanvasRenderingContext2D,
  pts: Pt[],
  t: number,
  reduce: boolean,
): void {
  const d = jointDistances(pts),
    { reveal, alpha } = tracePhase(t, reduce),
    head = reveal * d[d.length - 1];
  for (let s = 0; s <= head; s += DOT_STEP) {
    const [x, y] = pointAt(pts, s).map(Math.round);
    ctx.globalAlpha = 0.6 * alpha;
    ctx.fillStyle = GROUND;
    ctx.fillRect(x - 2, y - 2, 4, 4);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = INK;
    ctx.fillRect(x - 1, y - 1, 2, 2);
  }
  if (reveal < 1) {
    const [x, y] = pointAt(pts, head).map(Math.round);
    ctx.globalAlpha = 1;
    ctx.fillStyle = INK;
    ctx.fillRect(x - 2, y - 2, 4, 4);
  }
  pts.forEach(([x, y], i) => {
    if (d[i] <= head + 0.5) star(ctx, x, y, CORE[i], twinkle(t, i), alpha);
  });
  if (head >= d[ELBOW + 1]) elbowArc(ctx, pts, alpha);
  ctx.globalAlpha = 1;
}
