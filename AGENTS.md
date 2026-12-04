# Intro

Zagreus is an open-source mobile app (Flutter, Android first) that films one set of an exercise, counts the reps, scores each one and marks what to correct. It is a personal open-source project, licensed Apache-2.0, with no company or server behind it. This repo is only its landing page: a static, single-page site built with Astro and Tailwind CSS, served from Cloudflare on a subdomain of pablolerner.dev. The page explains what the app does and links to the code and the downloads. It does not run the product. The app lives in its own repo (URL TBD).

**Status (2026-12-03):**

- **Done:**
  - The environment (Astro 7, Tailwind 4, the design system imported).
  - The look of the page: designed with the owner in a browser prototype, approved, and written down.
  - The implementation plan, executed on branch `landing-look`: cosmos, hero statue, carving, all sections, phone layout, display font Coelacanth. Lighthouse mobile: performance 99, accessibility 100 (W1 gate met, 2026-12-03).
- **Not done:**
  - Cloudflare is not connected yet.
  - Placeholders still in the page: `TODO(repo)` (repo URL and command), `TODO(W2)` (APK URL, release data, the "Qué detecta hoy" list), `TODO(owner)` (the hero generator; the "nothing is uploaded" copy).
- **Next step:** the owner reviews the built page on branch `landing-look` and decides whether to merge it.
- **Waiting on the owner:**
  - which tool generated the hero statue;
  - the app repo URL;
  - confirmation that the app uploads nothing (for the Privacidad copy);
  - the final copy;
  - Cloudflare Pages or Workers.

  Until each arrives, the code uses a marked placeholder: `TODO(assets)`, `TODO(owner)`, `TODO(repo)` or `TODO(W2)`. Never invent the value.

**Decisions that override [docs/plan.md](docs/plan.md):**

- **Visuals follow the design system ("Ícor"), not the plan.** The plan's gold or bronze accents and serif titles are replaced by a monochrome system (black, white and greys, no hue) set in Coelacanth Display, Instrument Sans and DM Mono. See [docs/ui/design-system.md](docs/ui/design-system.md).
- **Display font (decided 2026-12-03):** Coelacanth Display replaces Big Shoulders Display in the app and on the web: semibold for headlines and big numbers, bold for titles and the wordmark, lining figures. On the web, `global.css` overrides the exported tokens. See [the font's design doc](docs/superpowers/specs/2026-12-03-display-font-design.md).
- **The look of the page (decided 2026-12-03):**
  - **Theme:** the page is dark (`night`), a cosmos of the gods.
  - **Hero:** a marble god flexing his biceps, made of halftone squares, with cosmic dust, drifting clouds and a ring of dust around him.
  - **Arm trace (decided 2026-12-04):** over the hero statue, a constellation of fine white dots traces the arms, with stars at the joints and the elbow angle. It draws itself on a 7s loop. See [the trace's design doc](docs/superpowers/specs/2026-12-04-hero-trace-design.md).
  - **Carving:** after the hero, a figure that carves itself out of rock stays fixed on the left until the end of the page, carved as you scroll. All sections scroll past on the right. On phones it fills the screen behind the text in the cloud greys, with no band or counter ([design](docs/superpowers/specs/2026-12-04-phone-carving-design.md)).
  - **Grid:** the landing halftone uses a finer 6px grid.
  - **Recorded in:** the "Changes for the landing page" section of the design system.
- **Language:** Rioplatense Spanish with voseo for now. English can come later through Astro's i18n support.
- **Sections:** the order and content were approved on 2026-12-03 and are listed in [docs/features/landing.md](docs/features/landing.md).
- **The brightest cloud grey drops** from the prototype's `#4a4a47` to `#383836`. `ink-muted` text over it has to keep 4.5:1, and `#4a4a47` only gives 3.51:1.

# Documentation

- [docs/plan.md](docs/plan.md): the website plan, with phases W0–W3, their gates, and the open risks.
- [docs/getting-started/development_setup.md](docs/getting-started/development_setup.md): requirements, install, and the project setup.
- [docs/features/landing.md](docs/features/landing.md): the page's sections, the copy rules for each, and the data the page reads from the app repo.
- [docs/ui/design-system.md](docs/ui/design-system.md): the Ícor design system (colour, type, imagery, layout, motion, logo). Read it before any visual change.
- [docs/ui/components/](docs/ui/components/): one folder per component, each with a `README.md` (rules) and a `preview.html` (reference markup). Only some are used on the web: SiteNav, Button, DownloadPanel, StepCard, PhoneFrame, PoseOverlay, RepBars, Score, FlagCard, RepoCard and Label. The rest are app-only, and only appear on the page inside a `PhoneFrame` screen.
- [docs/deploy.md](docs/deploy.md): CI and deploy in detail.
- [docs/superpowers/specs/2026-12-03-landing-look-design.md](docs/superpowers/specs/2026-12-03-landing-look-design.md): the approved design of the page's look and motion. It covers the why, the options considered, every value, the phone layout, and what the owner still has to provide. The folder beside it holds:
  - `prototype.html`, the approved prototype; its three `<script>` blocks are the reference behaviour;
  - `halftone_prep.py`, the statue → light-grid tool;
  - `hero-torso-source.png`, the hero statue's source image.
- [docs/superpowers/specs/2026-12-03-display-font-design.md](docs/superpowers/specs/2026-12-03-display-font-design.md): why the display font is Coelacanth, the fonts considered, and how it is wired.
- [docs/superpowers/specs/2026-12-04-hero-trace-design.md](docs/superpowers/specs/2026-12-04-hero-trace-design.md): the arm trace over the hero statue, the three options shown and the one picked.
- [docs/superpowers/plans/2026-12-03-landing-look.md](docs/superpowers/plans/2026-12-03-landing-look.md): the implementation plan. It has 7 TDD tasks, with exact file names, signatures and test values.

There is no `api/`, `testing/` or `code_style.md`. The site has no API, tests sit next to the code they test (`*.test.ts`), and the style rules live under Conventions below. Add those docs when there is something to put in them.

# Code structure

```
src/
  pages/index.astro      the only page
  layouts/Layout.astro   <html>, <head>, global.css; sets lang="es" and data-theme="night"
  components/            (empty) one .astro file per design-system component, named like it (SiteNav.astro)
  styles/
    global.css           Tailwind + tokens + components, and maps the colour tokens into Tailwind
    tokens.css           design tokens, copied verbatim from the design system
    bundle.css           .ic-* component classes, copied verbatim from the design system
    fonts/               self-hosted woff2 files used by tokens.css
  assets/
    brand/               app icon, face (hero), small mark (ink/bone); README with sources and rules
    patterns/            halftone-squares.svg, the only texture
public/                  files served as-is (favicon)
docs/                    see Documentation
```

Planned by the implementation plan, not built yet:

```
src/lib/halftone/        noise.ts (seeded value noise), grid.ts (sampling, edge fade, masks, fitFigure), palette.ts
src/lib/cosmos/          clouds.ts (spawn, parallax, wrap), cosmos.ts (page background canvas)
src/lib/hero/statue.ts   hero statue canvas; also exports loadLightGrid
src/lib/carving/         progress.ts (scroll → stages, easing, wave, chip caps), carving.ts (canvas)
src/lib/motion.ts        prefersReducedMotion, onVisible
src/lib/site.ts          REPO_URL, APK_URL, RELEASE (placeholders until known)
src/components/          Cosmos, SiteNav, Hero, Carving, PhoneFrame, Footer, sections/*
public/halftone/         light-grid PNGs loaded by the canvases (hero-torso, carve-stage-0..3) + README with provenance
tools/halftone/          prep.py (Python: pillow, numpy, scipy), offline only
```

# CI

There are no GitHub Actions yet. The only automated check is Cloudflare's build on every push to `main`: if `npm run build` fails, the push does not deploy. Run the checks under Commands yourself before you call a task done. The W1 gate (Lighthouse mobile ≥ 90 for performance and accessibility) is still checked by hand. Planned for W2: a workflow in the app repo that triggers a rebuild of this site when it publishes a release. Details are in [docs/deploy.md](docs/deploy.md).

# Deploy

Cloudflare builds and deploys on every push to `main` (build command `npm run build`, output `dist/`), on a subdomain of pablolerner.dev. **Not connected yet.** The plan says Cloudflare Pages, but Cloudflare now recommends Workers with static assets for new projects. The owner decides this in W1. See [docs/deploy.md](docs/deploy.md).

# Commands

```sh
npm install                 # install dependencies
npx astro dev --background  # start the dev server in the background (http://localhost:4321)
npx astro dev status        # also: stop, logs
npm run build               # static build into dist/
npm run preview             # serve dist/ locally
npm run check               # astro check: type and template diagnostics
npm run format              # prettier --write . (with prettier-plugin-astro)
npm run format:check        # check formatting without writing
npm test                    # added by the plan's Task 1: node --test "src/**/*.test.ts" (Node 24 runs TypeScript natively)
```

Before you finish any task, run `npm run check && npm run format:check && npm run build`, plus `npm test` once it exists.

# Conventions

**Styling**

- Use the design system first. If a component exists in [docs/ui/components/](docs/ui/components/), build it with its `ic-*` classes from `bundle.css` and follow its README. Use Tailwind only for layout: flex, grid, gap, responsive breakpoints and widths.
- Colours come only from tokens: `bg-ground`, `bg-surface`, `text-ink`, `text-ink-muted`, `border-line` and so on. Tailwind's default palette is turned off in `global.css`, so `bg-gray-900` or `text-white` simply won't generate.
- Spacing uses the token scale, not Tailwind's numbers: write `gap-(--space-5)` and `px-(--space-7)`, not `gap-6`. The two scales differ, because `space-5` is 24px but `gap-5` is 20px.
- Radius: `rounded-xs`, `-sm`, `-md` and `-lg` already resolve to the design-system radii. Use `rounded-full` only for progress dots.
- Type: use the type classes from `tokens.css`: `display-1`, `display-2`, `heading`, `title`, `lead`, `body`, `body-strong`, `small`, `label`, `data`, `code`. Do not combine Tailwind `text-*` sizes with font utilities to rebuild them.
- Theme: the whole page is `night`, set on `<html>`. Do not add `marble` sections.
- Icons: Tabler Icons, outline only, 18px in buttons and 20px in lists, from the webfont pinned on jsDelivr (version 3.19.0, as in the component previews).
- Images go through `astro:assets` (`<Image>`) from `src/assets/`. Every image's source and licence is recorded in the README of its folder. The exception is the statues: they ship as light-grid PNGs in `public/halftone/`, generated offline with `tools/halftone/`, and drawn by canvases.
- Landing halftone: a 6px grid with squares of 1–5px. Statues are drawn at 0.82 opacity over a 0.72 backing, with edges that dissolve and never show a straight edge. All values are in the design system and the plan's Global Constraints.

**Copy** (the full rules are in [docs/ui/design-system.md](docs/ui/design-system.md) → Content fundamentals)

- Rioplatense Spanish with voseo ("Grabá una serie"). Sentence case everywhere. Uppercase comes only from CSS (`label`, buttons); never type it in the source.
- Be concrete: say which rep, what moved and by how much. Scores use one decimal with a point (`7.8`); rep numbers use two digits (`07`).
- Do not use exclamation marks, emoji, "perfecto", "increíble" or "potenciá".
- Name errors in plain words ("El codo se adelanta"), never by rule id (`codo_adelantado`).

**Code**

- Ship no client JavaScript unless a feature needs it. An Astro component with a `<script>` is enough; do not add React, Vue or similar.
- Read data at build time (GitHub releases, the app's rule YAMLs) in the component frontmatter, never in the browser.

**Working with the owner**

- For anything visual, show options the owner can see before building: prototypes in the brainstorming visual companion, two or three variants side by side. The owner decides by looking, often with an annotated screenshot.
- The owner rejected these during the design. Do not bring them back:
  - shaking or flashing on impact;
  - visible rectangular image edges;
  - a cosmos limited to the hero;
  - squares that are coarse or too far apart;
  - statues that clouds show through;
  - a carving that stops before the end of the page;
  - generic display fonts, and fonts common in AI-made designs (Cinzel, Cormorant, Playfair Display, Fraunces, Instrument Serif, EB Garamond); also Castoro Titling, Aboreto, Marcellus and Imbue;
  - thin display weights (Coelacanth light and normal); bold headlines are too heavy.

**Agent mistakes to avoid** (add a line here each time an agent gets something wrong)

- Measure before you threshold. When cutting a statue out of a photo, sample the real background and statue colours (HSV) first. Guessed thresholds cut the figure apart.
- Statue photos only read on the grid if they are lit from the side on a plain dark background. Flat museum lighting and shiny bronze lose the muscles.
- Inside the brainstorming companion, `.card` has `overflow: hidden` and a hover transform. Both break `position: sticky` inside it, so override them.
- Check contrast against the brightest thing that can sit behind text (the top cloud grey), not just against `ground`.

# Constraints

- Do not edit `src/styles/tokens.css` or `src/styles/bundle.css`. They are verbatim copies of the design system.
- `docs/ui/**` is this site's design system. Change it only when the owner decides, and log the change under "Changes for the landing page".
- Do not add colours, gradients, shadows, glows, rays or halos. The system has no hue and no shadow tokens.
- Do not use images from games (Hades included), stock photos of people training, AI-generated images of real-looking people, or colour photographs.
- Use only these images, each with its source and licence recorded next to the file:
  - your own;
  - public-domain photos (CC0 or PD; search Wikimedia Commons);
  - AI-generated statues the owner approved.
- Do not crop the brand face above the eyes, recolour it or put text over it.
- Do not promise injury prevention or give medical advice. The disclaimer is always the fixed wording "Esto es feedback de técnica, no consejo médico."
- Do not list exercises or errors that are not in the app's rule YAMLs, and never hard-code that list once W2 reads it from the app repo.
- Do not show Google Play or App Store badges before the app is published in that store. Until then, use `ic-btn--soon` with `role="note"`.
- Do not show invented numbers (stars, users, downloads, ratings).
- Do not add analytics other than Cloudflare Web Analytics, and do not set cookies.
- Do not add a dependency for something a few lines can do.
- Do not commit secrets, `.claude/settings.local.json` or the design-system zip. Do not push or deploy unless the owner asks.
- Every commit in this repo is authored with `pabloo.ale1111@gmail.com`, set only in the repo-local config (`git config --local user.email`). Before committing, check that `git config --local user.email` prints that address; if it does not, set it locally. Never touch the global git config, which stays as it is, and never pass `--author`.
- Do not mention Claude or any AI in commits or PRs (no `Co-Authored-By`, no "Generated with").
