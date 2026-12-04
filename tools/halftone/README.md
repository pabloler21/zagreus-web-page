# Halftone tools

Offline only: they turn statue images into the light-grid PNGs in [public/halftone/](../../public/halftone/README.md). Nothing here runs in the build or in the browser.

Requires Python 3 with `pillow numpy scipy` (`pip install pillow numpy scipy`).

- **`prep.py`** cuts a statue out of its background and writes a light grid plus a `-preview.png` beside it (delete the preview afterwards). Its docstring lists the modes and arguments. The hero:

  ```sh
  python -I tools/halftone/prep.py docs/superpowers/specs/2026-12-03-landing-look/hero-torso-source.png public/halftone/hero-torso.png 184 160 light:0.1 0.17 0.0 0.87 1.0
  ```

- **`placeholder_stages.py`** derives the four carving stages from the hero until the owner's images exist (`TODO(assets)`). It checks itself before writing:

  ```sh
  python -I tools/halftone/placeholder_stages.py public/halftone/hero-torso.png public/halftone
  ```
