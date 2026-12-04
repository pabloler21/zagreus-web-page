/** Cosmic clouds: where they spawn, how they wrap and their parallax. Units are cells. */
export type Cloud = {
  x: number;
  y: number;
  rx: number;
  ry: number;
  rot: number;
  vx: number;
  vy: number;
  seed: number;
};

export const PARALLAX = { stars: 0.15, clouds: 0.3, dust: [0.35, 0.55, 0.8] };

const clear = (a: Cloud, b: Cloud) =>
  Math.hypot(a.x - b.x, (a.y - b.y) * 1.2) > (a.rx + b.rx) * 0.85;

/** A cloud clear of every other one, after up to 30 tries; otherwise the last try. */
export function spawnCloud(
  existing: Cloud[],
  cols: number,
  rows: number,
  where: "any" | "above" | "below",
  rnd: () => number,
): Cloud {
  let k!: Cloud;
  for (let tries = 0; tries < 30; tries++) {
    const rx = 19.5 + Math.pow(rnd(), 1.2) * 22.5;
    const y =
      where === "any"
        ? rnd() * rows
        : where === "below"
          ? rows + rx + rnd() * 18
          : -rx - rnd() * 18;
    k = {
      rx,
      ry: rx * (0.5 + rnd() * 0.5),
      rot: rnd() * Math.PI,
      x: rnd() * cols,
      y,
      vy: 0.38 + rnd() * 0.75,
      vx: (rnd() - 0.5) * 0.6,
      seed: rnd() * 100,
    };
    if (existing.every((o) => clear(o, k))) return k;
  }
  return k;
}

/** Wraps v around [−margin, size + margin]. */
export function wrap(v: number, size: number, margin: number): number {
  if (v < -margin) return v + size + 2 * margin;
  if (v > size + margin) return v - size - 2 * margin;
  return v;
}
