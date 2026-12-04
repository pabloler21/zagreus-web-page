"""Placeholder carving stages derived from the hero light grid. TODO(assets).

Until the owner's four stage images exist, the carving shows the hero statue
emerging from procedural stone:

  stage 0  the hero silhouette, closed and dilated, filled with stone light
  stage 1  the hero light blurred (sigma 3)
  stage 2  the hero light blurred (sigma 1.5)
  stage 3  the hero light

Usage: python -I tools/halftone/placeholder_stages.py HERO_PNG OUT_DIR
Writes OUT_DIR/carve-stage-{0..3}.png (140 x 160, greyscale light grids).
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

SIZE = (140, 160)  # (width, height), the carving column's 7:8 frame
LIT = 0.03  # light above this counts as figure


def to_frame(hero: np.ndarray, size=SIZE) -> np.ndarray:
    """Pads the hero with black on top to the frame's aspect, so nothing is cropped or squashed."""
    h, w = hero.shape
    need_h = round(w * size[1] / size[0])
    if need_h <= h:
        return hero
    return np.vstack([np.zeros((need_h - h, w), hero.dtype), hero])


def resample(a: np.ndarray, size=SIZE) -> np.ndarray:
    img = Image.fromarray(a.astype(np.float32), mode="F").resize(size, Image.LANCZOS)
    return np.clip(np.asarray(img, dtype=np.float32), 0, 1)


def fbm(shape, seed=7) -> np.ndarray:
    """Three octaves of smooth value noise in [0, 1]."""
    rng = np.random.default_rng(seed)
    out = np.zeros(shape, np.float32)
    for octave, cells in enumerate((6, 12, 24)):
        coarse = rng.random((cells, cells)).astype(np.float32)
        layer = ndimage.zoom(coarse, (shape[0] / cells, shape[1] / cells), order=3)
        out += np.clip(layer[: shape[0], : shape[1]], 0, 1) * 0.5 ** (octave + 1)
    return out / 0.875


def make_stages(hero: np.ndarray, size=SIZE) -> list[np.ndarray]:
    work = to_frame(hero, size)
    mask = ndimage.binary_closing(work > LIT, iterations=3)
    mask = ndimage.binary_dilation(mask, iterations=6)
    rows = np.linspace(0, 1, work.shape[0], dtype=np.float32)[:, None]
    stone = (0.55 + 0.35 * fbm(work.shape)) * (1 - 0.3 * rows)  # darker toward the bottom
    stages = [
        np.where(mask, stone, 0),
        ndimage.gaussian_filter(work, 3),
        ndimage.gaussian_filter(work, 1.5),
        work,
    ]
    return [resample(s, size) for s in stages]


if __name__ == "__main__":
    hero_path, out_dir = Path(sys.argv[1]), Path(sys.argv[2])
    hero = np.asarray(Image.open(hero_path).convert("L"), dtype=np.float32) / 255
    stages = make_stages(hero)

    assert len(stages) == 4
    assert all(s.shape == (SIZE[1], SIZE[0]) for s in stages)
    assert (stages[0] > LIT).sum() >= (stages[3] > LIT).sum()
    assert np.allclose(stages[3], resample(to_frame(hero)))

    for k, s in enumerate(stages):
        Image.fromarray((s * 255).round().astype(np.uint8), mode="L").save(
            out_dir / f"carve-stage-{k}.png"
        )
    print("ok")
