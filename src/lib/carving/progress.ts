/** Scroll → carving progress: stages, strikes, easing, the wave and chip limits. */

export const STAGES = 4;
export const STRIKES = 18;
const MAX_NEW_CHIPS = 60,
  MAX_ALIVE_CHIPS = 400;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Stage position q in [0, 3] for scroll travel p in [0, 1]; fully carved at p = 0.88. */
export const carveTarget = (p: number): number =>
  clamp((p - 0.01) / 0.87, 0, 1) * (STAGES - 1);

/** Strikes done at q: 6 per transition, 18 in all. */
export const strikeCount = (q: number): number =>
  Math.min(STRIKES, Math.floor((q / (STAGES - 1)) * STRIKES + 1e-6));

export const counterText = (q: number): { strike: string; total: string } => ({
  strike: String(strikeCount(q)).padStart(2, "0"),
  total: String(STRIKES),
});

/** Eases cur toward goal at `rate`/s, snapping within 0.0005; instant with reduced motion. */
export function easeToward(
  cur: number,
  goal: number,
  dt: number,
  reduce: boolean,
  rate = 8,
): number {
  if (reduce) return goal;
  const next = cur + (goal - cur) * Math.min(1, dt * rate);
  return Math.abs(goal - next) < 0.0005 ? goal : next;
}

/** When the wave reaches a cell: stage 1 sweeps left→right, stages 0 and 2 top→bottom. n ∈ [−0.5, 0.5]. */
export const waveThreshold = (
  stage: number,
  colFrac: number,
  rowFrac: number,
  n: number,
): number =>
  clamp((stage === 1 ? colFrac : rowFrac) * 0.85 + 0.075 + n * 0.3, 0.02, 0.98);

/** How far a cell has moved from one stage to the next as the front u passes its threshold tau. */
export function blend(tau: number, u: number, band = 0.07): number {
  const t = clamp((u - (tau - band)) / (2 * band), 0, 1);
  return t * t * (3 - 2 * t);
}

export const chipsEnabled = (reduce: boolean): boolean => !reduce;

/** New chips allowed this frame: at most 60, and at most 400 alive. */
export const capNewChips = (wanted: number, alive: number): number =>
  Math.max(0, Math.min(wanted, MAX_NEW_CHIPS, MAX_ALIVE_CHIPS - alive));
