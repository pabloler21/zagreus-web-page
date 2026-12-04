/** Sampling and shaping of statue light grids on the landing halftone. */

/** Light in [0, 1], row-major, one value per source pixel. */
export type LightGrid = { width: number; height: number; light: Float32Array };

/** Edge-fade band widths, as fractions of the source frame. */
export type Bands = {
  left: number;
  right: number;
  top: number;
  bottom: number;
};

export const HERO_BANDS: Bands = {
  left: 0.08,
  right: 0.12,
  top: 0.05,
  bottom: 0.24,
};
export const CARVE_BANDS: Bands = {
  left: 0.08,
  right: 0.12,
  top: 0.05,
  bottom: 0.2,
};

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Mean light in the pixel box [x0, x1) × [y0, y1), from an integral image. */
export function areaSampler(
  g: LightGrid,
): (x0: number, y0: number, x1: number, y1: number) => number {
  const W = g.width + 1;
  const I = new Float64Array(W * (g.height + 1));
  for (let y = 0; y < g.height; y++) {
    let row = 0;
    for (let x = 0; x < g.width; x++) {
      row += g.light[y * g.width + x];
      I[(y + 1) * W + x + 1] = I[y * W + x + 1] + row;
    }
  }
  return (x0, y0, x1, y1) =>
    (I[y1 * W + x1] - I[y0 * W + x1] - I[y1 * W + x0] + I[y0 * W + x0]) /
    Math.max(1, (x1 - x0) * (y1 - y0));
}

/** 0 at every edge of the source frame, 1 inside all four bands. */
export function edgeFade(u: number, v: number, b: Bands): number {
  return (
    smoothstep(0, b.left, u) *
    smoothstep(0, b.right, 1 - u) *
    smoothstep(0, b.top, v) *
    smoothstep(0, b.bottom, 1 - v)
  );
}

/** Drops a cell irregularly near the edges; otherwise fades its light. */
export function dissolve(light: number, fade: number, hash: number): number {
  return hash > fade * 1.25 ? 0 : light * fade;
}

/** Separable box blur with edge-clamped averaging. */
export function boxBlur(
  src: Float32Array,
  cols: number,
  rows: number,
  radius: number,
): Float32Array {
  const tmp = new Float32Array(src.length),
    out = new Float32Array(src.length);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      let s = 0,
        n = 0;
      for (let k = -radius; k <= radius; k++) {
        const cc = c + k;
        if (cc >= 0 && cc < cols) {
          s += src[r * cols + cc];
          n++;
        }
      }
      tmp[r * cols + c] = s / n;
    }
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      let s = 0,
        n = 0;
      for (let k = -radius; k <= radius; k++) {
        const rr = r + k;
        if (rr >= 0 && rr < rows) {
          s += tmp[rr * cols + c];
          n++;
        }
      }
      out[r * cols + c] = s / n;
    }
  return out;
}

/** 1 where the figure is lit, or where the blurred lit mask closes a small hole. */
export function solidMask(
  light: Float32Array,
  cols: number,
  rows: number,
  radius: number,
  threshold = 0.03,
): Uint8Array {
  const m = new Float32Array(light.length);
  for (let i = 0; i < light.length; i++) m[i] = light[i] > threshold ? 1 : 0;
  const blurred = boxBlur(m, cols, rows, radius);
  const out = new Uint8Array(light.length);
  for (let i = 0; i < light.length; i++)
    out[i] = m[i] || blurred[i] > 0.5 ? 1 : 0;
  return out;
}

/** Places a source frame on the cell grid, bottom-aligned, keeping its aspect. */
export function fitFigure(
  cols: number,
  rows: number,
  srcW: number,
  srcH: number,
  o: {
    heightFrac: number;
    maxWidthFrac: number;
    align: "right" | "center";
    margin: number;
  },
): { fw: number; fh: number; fx: number; fy: number } {
  let fh = Math.round(rows * o.heightFrac),
    fw = Math.round((fh * srcW) / srcH);
  const maxW = Math.round(cols * o.maxWidthFrac);
  if (fw > maxW) {
    fw = maxW;
    fh = Math.round((fw * srcH) / srcW);
  }
  const fx =
    o.align === "right" ? cols - fw - o.margin : Math.round((cols - fw) / 2);
  return { fw, fh, fx, fy: rows - fh };
}
