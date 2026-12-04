"""Cut a statue out of a photo and turn it into a light grid: one pixel per halftone cell.

usage: python -I halftone_prep.py <in> <out.png> <cols> <rows> <mode> x0 y0 x1 y1 [--flip] [--linear] [--relief]
  mode light:<v>   foreground = value above v (light statue on a dark background; used for every landing image)
  mode sat:<s>     foreground = low saturation or warmer hue (marble against a coloured wall)
  mode bronze:<v>  dark bronze on a light wall, keeping specular highlights
  mode dark:<v>    foreground = value below v
  x0..y1           crop as fractions of the image
Writes out.png (grey = light, 0 = empty, edges faded) and out-preview.png (a rough 9px render to eyeball).

Commands that produced the approved prototype (grids at 2x, area-sampled down at runtime):
  hero torso:   python -I halftone_prep.py hero-torso-source.png fig3-flex.png 184 160 light:0.1 0.17 0.0 0.87 1.0
  carve stages: python -I halftone_prep.py stage-<k>.png carve-g<k>.png 140 160 light:0.18 0 0 1 1   (k = 0..3)
"""
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageOps
from scipy import ndimage as ndi

src, dst, cols, rows, mode = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
x0, y0, x1, y1 = map(float, sys.argv[6:10])
flip = "--flip" in sys.argv

im = Image.open(src).convert("RGB")
W, H = im.size
im = im.crop((int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H)))
if flip:
    im = ImageOps.mirror(im)
work = im.resize((cols * 6, rows * 6), Image.LANCZOS)
hsv = np.asarray(work.convert("HSV"), dtype=np.float32) / 255
S, V = hsv[..., 1], hsv[..., 2]

kind, thr = mode.split(":")
thr = float(thr)
Hh = hsv[..., 0]
if kind == "sat":
    fg = ((S < thr) | (Hh > 0.075)) & (V > 0.25)
elif kind == "bronze":
    fg = (V < thr) | (Hh > 0.13) | ((S < 0.15) & (V > 0.8))
elif kind == "light":
    fg = V > thr
else:
    fg = V < thr
fg = ndi.binary_opening(fg, iterations=2)
fg = ndi.binary_closing(fg, iterations=3)
fg = ndi.binary_fill_holes(fg)
lab, n = ndi.label(fg)
if n > 1:
    sizes = ndi.sum(fg, lab, range(1, n + 1))
    fg = lab == (1 + int(np.argmax(sizes)))

# light: local contrast, then half rank-equalised, half linear stretch, inside the figure only
g = work.convert("L").filter(ImageFilter.UnsharpMask(radius=10, percent=220, threshold=1))
L = np.asarray(g, dtype=np.float32)
if kind == "dark":  # bronze: the highlights carry the form, keep them as light
    pass
vals = L[fg]
lo, hi = np.percentile(vals, 2), np.percentile(vals, 99.5)
lin = np.clip((L - lo) / max(hi - lo, 1), 0, 1)
ranks = np.zeros_like(L)
order = np.argsort(vals)
eq = np.empty_like(vals)
eq[order] = np.linspace(0, 1, len(vals))
ranks[fg] = eq
light = (0.55 * ranks + 0.45 * lin) ** 1.25
if "--linear" in sys.argv:
    light = lin ** 1.35
if "--relief" in sys.argv:
    # muscle relief: local deviation from a blurred version, normalised, then mixed with overall light
    Lf = np.asarray(work.convert("L"), dtype=np.float32)
    Lf = np.where(fg, Lf, np.median(Lf[fg]))
    base = ndi.gaussian_filter(Lf, sigma=14)
    dev = Lf - base
    sd = np.sqrt(ndi.gaussian_filter(dev ** 2, sigma=14)) + 4
    rel = 1 / (1 + np.exp(-dev / sd * 1.6))
    light = np.clip(0.7 * rel + 0.3 * light, 0, 1) ** 1.1

dist = ndi.distance_transform_edt(fg)
fade = np.clip(dist / 9.0, 0, 1)
out = light * fg * fade

grid = Image.fromarray((out * 255).astype(np.uint8)).resize((cols, rows), Image.BOX)
grid.save(dst)

a = np.asarray(grid, dtype=np.float32) / 255
cell = 9
prev = Image.new("RGB", (cols * cell, rows * cell), (13, 13, 13))
px = prev.load()
for r in range(rows):
    for c in range(cols):
        if a[r, c] < 0.04:
            continue
        s = 1 + int(round(a[r, c] * 6))
        o = (cell - s) // 2
        for yy in range(s):
            for xx in range(s):
                px[c * cell + o + xx, r * cell + o + yy] = (237, 237, 234)
prev.save(dst.replace(".png", "-preview.png"))
print("ok", dst, "fg %.0f%%" % (fg.mean() * 100))
