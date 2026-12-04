/** Seeded value noise from a permutation table, ported from the approved prototype. */
export type Noise = {
  hash3(i: number, j: number, k: number): number;
  noise3(x: number, y: number, z: number): number;
  fbm3(x: number, y: number, z: number): number;
};

export function createNoise(seed: number): Noise {
  const P = new Uint8Array(512),
    R = new Float32Array(256);
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const p = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) P[i] = p[i & 255];
  for (let i = 0; i < 256; i++) R[i] = rnd();

  const hash3 = (i: number, j: number, k: number) =>
    R[P[P[P[i & 255] + (j & 255)] + (k & 255)]];

  function noise3(x: number, y: number, z: number): number {
    const xi = Math.floor(x),
      yi = Math.floor(y),
      zi = Math.floor(z);
    const xf = x - xi,
      yf = y - yi,
      zf = z - zi;
    const u = xf * xf * (3 - 2 * xf),
      v = yf * yf * (3 - 2 * yf),
      w = zf * zf * (3 - 2 * zf);
    const a = hash3(xi, yi, zi),
      b = hash3(xi + 1, yi, zi),
      c = hash3(xi, yi + 1, zi),
      d = hash3(xi + 1, yi + 1, zi);
    const e = hash3(xi, yi, zi + 1),
      f = hash3(xi + 1, yi, zi + 1),
      g = hash3(xi, yi + 1, zi + 1),
      h = hash3(xi + 1, yi + 1, zi + 1);
    const l1 = a + (b - a) * u,
      l2 = c + (d - c) * u,
      l3 = e + (f - e) * u,
      l4 = g + (h - g) * u;
    const m1 = l1 + (l2 - l1) * v,
      m2 = l3 + (l4 - l3) * v;
    return m1 + (m2 - m1) * w;
  }

  const fbm3 = (x: number, y: number, z: number) =>
    (noise3(x, y, z) * 0.5 +
      noise3(x * 2.03, y * 2.03, z * 2.03) * 0.25 +
      noise3(x * 4.1, y * 4.1, z * 4.1) * 0.125) /
    0.875;

  return { hash3, noise3, fbm3 };
}
