/** Values of the landing halftone (design system → The halftone). */

export const CELL = 6;
export const GROUND = "#0d0d0d";
export const STATUE_ALPHA = 0.82;
export const BACKING_ALPHA = 0.72;

/** Cosmic cloud greys, dimmest first. The top step keeps `ink-muted` text at 4.5:1. */
export const CLOUD_STEPS = ["#222221", "#2a2a28", "#323230", "#383836"];
export const DUST_GREYS = ["#3a3a38", "#6e6e6a", "#bdbdb8"];

/** Square side in px for light d in [0, 1]: 1–5, so squares never touch on the 6px grid. */
export const squareSize = (d: number): number => 1 + Math.round(d * 4);

/** Statue grey ramp by light, from `rep-neutral`-ish up to `ink`. */
export const statueGrey = (d: number): string =>
  d < 0.25 ? "#4a4a47" : d < 0.5 ? "#8a8a84" : d < 0.75 ? "#bdbdb8" : "#ededea";

/** The carving on phones sits behind text, so it is drawn in the cloud greys only. */
export const ghostGrey = (d: number): string =>
  CLOUD_STEPS[Math.min(3, Math.floor(d * 4))];

const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG contrast ratio between two #rrggbb colours. */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
