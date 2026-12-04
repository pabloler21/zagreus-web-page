/** The page background: stars, cosmic clouds and dust, with parallax on scroll. */
import { createNoise } from "../halftone/noise.ts";
import { CELL, CLOUD_STEPS, DUST_GREYS, GROUND } from "../halftone/palette.ts";
import { onVisible } from "../motion.ts";
import { PARALLAX, spawnCloud, wrap, type Cloud } from "./clouds.ts";

const CLOUDS = 7,
  DUST = 1100,
  STARS = 240;
const DUST_SPEED = [7, 14, 24],
  DUST_SIZE = [1, 2, 2];

type Mote = { x: number; y: number; ph: number; f: number };
type Dust = Mote & { depth: number };

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function startCosmos(
  canvas: HTMLCanvasElement,
  reduce: boolean,
): () => void {
  const ctx = canvas.getContext("2d")!;
  const { noise3, fbm3 } = createNoise(1337);
  let W = 0,
    H = 0,
    cols = 0,
    rows = 0,
    field = new Float32Array(0);
  let clouds: Cloud[] = [],
    dust: Dust[] = [],
    stars: Mote[] = [];

  function init() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    cols = Math.ceil(W / CELL);
    rows = Math.ceil(H / CELL);
    field = new Float32Array(cols * rows);
    clouds = [];
    for (let i = 0; i < CLOUDS; i++)
      clouds.push(spawnCloud(clouds, cols, rows, "any", Math.random));
    dust = Array.from({ length: DUST }, () => {
      const z = Math.random();
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        depth: z < 0.6 ? 0 : z < 0.9 ? 1 : 2,
        ph: Math.random() * 7,
        f: 0.5 + Math.random() * 1.5,
      };
    });
    stars = Array.from({ length: STARS }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      ph: Math.random() * 7,
      f: 0.4 + Math.random() * 1.4,
    }));
  }

  function drawClouds(t: number) {
    field.fill(0);
    for (const k of clouds) {
      const c0 = Math.max(0, Math.floor(k.x - k.rx * 1.5)),
        c1 = Math.min(cols - 1, Math.ceil(k.x + k.rx * 1.5));
      const r0 = Math.max(0, Math.floor(k.y - k.rx * 1.5)),
        r1 = Math.min(rows - 1, Math.ceil(k.y + k.rx * 1.5));
      const cr = Math.cos(k.rot),
        sr = Math.sin(k.rot);
      for (let r = r0; r <= r1; r++)
        for (let c = c0; c <= c1; c++) {
          const ux = c - k.x,
            uy = r - k.y;
          const dx = (ux * cr + uy * sr) / k.rx,
            dy = (-ux * sr + uy * cr) / k.ry;
          const q = Math.sqrt(dx * dx + dy * dy);
          const edge =
            1 +
            0.7 * (noise3(c * 0.06 + k.seed, r * 0.06, t * 0.05) - 0.5) +
            0.45 * (noise3(c * 0.147 + k.seed, r * 0.147, t * 0.07) - 0.5);
          const inside = clamp((edge - q) / 0.18, 0, 1);
          if (inside <= 0) continue;
          const v =
            inside *
            (0.62 +
              0.7 *
                (fbm3(c * 0.067 + k.seed, r * 0.067 + t * 0.033, t * 0.05) -
                  0.45));
          const i = r * cols + c;
          if (v > field[i]) field[i] = v;
        }
    }
    for (let i = 0; i < field.length; i++) {
      const step = Math.round(clamp(field[i], 0, 1) * 4);
      if (step <= 0) continue;
      const r = (i / cols) | 0,
        c = i % cols,
        s = Math.round(step * 1.25);
      ctx.fillStyle = CLOUD_STEPS[step - 1];
      ctx.fillRect(
        c * CELL + ((CELL - s) >> 1),
        r * CELL + ((CELL - s) >> 1),
        s,
        s,
      );
    }
  }

  let raf = 0,
    visible = true,
    last = performance.now(),
    lastTop = scrollY;

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const top = scrollY,
      dy = reduce ? 0 : top - lastTop;
    lastTop = top;
    if (!visible) return;
    const t = reduce ? 0 : now / 1000;

    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    ctx.fillStyle = GROUND;
    ctx.fillRect(0, 0, W, H);

    for (const s of stars) {
      s.y = wrap(s.y - dy * PARALLAX.stars, H, 2);
      const tw = 0.5 + 0.5 * Math.sin(t * s.f + s.ph);
      ctx.fillStyle = tw > 0.8 ? "#ededea" : tw > 0.5 ? "#6e6e6a" : "#2e2e2c";
      const size = tw > 0.8 ? 2 : 1;
      ctx.fillRect(s.x | 0, s.y | 0, size, size);
    }

    for (let n = 0; n < clouds.length; n++) {
      const k = clouds[n];
      k.y -= (reduce ? 0 : k.vy * dt) + (dy * PARALLAX.clouds) / CELL;
      k.x += reduce ? 0 : k.vx * dt;
      if (k.y < -k.rx - 21)
        Object.assign(k, spawnCloud(clouds, cols, rows, "below", Math.random));
      else if (k.y > rows + k.rx + 21)
        Object.assign(k, spawnCloud(clouds, cols, rows, "above", Math.random));
    }
    drawClouds(t);

    for (const p of dust) {
      if (!reduce) {
        const a = noise3(p.x * 0.0035, p.y * 0.0035, t * 0.04) * Math.PI * 4,
          sp = DUST_SPEED[p.depth];
        p.x += Math.cos(a) * sp * 0.8 * dt;
        p.y += (Math.sin(a) * sp * 0.8 - sp * 0.55) * dt;
      }
      const y = wrap(p.y - dy * PARALLAX.dust[p.depth], H, 4);
      if (y !== p.y - dy * PARALLAX.dust[p.depth]) p.x = Math.random() * W;
      p.y = y;
      p.x = wrap(p.x, W, 4);
      let col = DUST_GREYS[p.depth],
        s = DUST_SIZE[p.depth];
      if (p.depth === 2) {
        const tw = 0.5 + 0.5 * Math.sin(t * p.f + p.ph);
        col = tw > 0.6 ? "#ededea" : "#8a8a84";
        s = tw > 0.6 ? 3 : 2;
      }
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), s, s);
    }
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
