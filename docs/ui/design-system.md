Zagreus is an open-source app that films one set of an exercise, counts the reps, scores each one and marks what to correct. Zagreus is a little-known Greek god, the first Dionysus of the Orphic myths. The visual direction is called Ícor, after ichor, the blood of the gods: it takes from classical statuary the idea of a correct form to measure against. For now the whole system is monochrome: black, white and greys.

The same system serves two surfaces:

- **The app** (Flutter, Android first) always uses the `night` theme. It is used in a gym, between sets, often over video.
- **The landing page** uses the `marble` theme: white, black and grey, with the app shown inside a `PhoneFrame` in night.

## Content fundamentals

- Write UI copy in Rioplatense Spanish with voseo: "Grabá una serie", "Pegá el brazo al torso", "Alejate hasta que se vea el cuerpo entero".
- Be concrete. Every message says which rep, what moved and by how much: "Reps 07 · 09 · Δ 18°", not "mejorá tu forma".
- Name errors in plain words ("El codo se adelanta"), never with rule ids (`codo_adelantado`). Ids stay in code and logs.
- Recommendations are an action the user can take now: "Bajá el peso o apoyá la espalda en la pared."
- Never promise to prevent injuries and never give medical advice. Use the fixed wording of `ConsentSheet` for the disclaimer: "Esto es feedback de técnica, no consejo médico."
- No exclamation marks, no emoji, no "perfecto", "increíble" or "potenciá". Praise is a number.
- Sentence case everywhere. Uppercase is reserved for mono labels and buttons, and CSS does it (`label` style), so the source text stays in sentence case.
- Scores have one decimal with a point (`7.8`), as the analysis reports them. Rep numbers have two digits (`07`).
- The UI speaks as the product ("Tus videos quedan en este celular"). The LLM coach's text sits inside a `FlagCard` body and nowhere else.

## Visual foundations

### Colour

- Build every screen from greys: `ground`, `surface`, `surface-raised`, `line`, `line-strong`, `ink`, `ink-muted`.
- The system has no hue. Everything is `ground`, `surface`, `surface-raised`, `line`, `line-strong`, `texture`, `rep-neutral`, `ink` and `ink-muted`.
- `signal` marks "this was measured" or "look here": the series score, flagged reps, the main flag card, the focus ring and links on the web. Today it is an alias of `ink`, so a signal stands out by brightness against the greys, by weight and by shape. To bring a colour back later, re-point `signal`, `on-signal` and `signal-soft` and nothing else.
- Fill the most important error with `signal` and `on-signal` (`FlagCard`, an inverted block). Every other error uses the quiet card.
- Use `alert` only for app failures (upload, detection, provider rejected the key). It is also an alias of `ink`, so a failure is always a warning icon, a square marker and a sentence. Technique errors are never `alert`.
- On video, draw with `overlay-bone` and put text on `overlay-scrim`. These two do not change with the theme.
- Since there is no colour, state is carried by shape and weight: flagged reps are the bright bars with a diamond above, the flagged limb is thicker with square joints, the active job step is a thick ring, a failure is a square with a warning icon.
- Contrast is checked for both themes: `ink` (and so `signal`) and `ink-muted` hold at least 6.2:1 on `ground`, `surface` and `surface-raised`; `line-strong` and `rep-neutral` hold 3:1 on `ground` and `surface`; flagged bars (`signal`) and neutral bars (`rep-neutral`) differ by at least 4.7:1 in both themes.

### Type

- `display` (Big Shoulders Display, light 300 and medium 500) for numbers and titles. Light for big numbers and landing headlines (`score-xl`, `display-1`, `display-2`); medium for screen titles and card titles (`heading`, `title`).
- `sans` (Instrument Sans) for reading: `lead` on the landing page, `body`, `body-strong`, `small`.
- `mono` (DM Mono) for anything measured or labelled: `label` (uppercase, 1.2px tracking), `data`, `code`.
- Never set a paragraph in display or mono. Never set a number that was measured in sans.

### The halftone

The signature motif is the square halftone: white squares on `ground` whose size follows the light, never touching. It renders the statue faces, the app icon and the small mark, and it is the only texture (`texture` token, `assets/Patterns/halftone-squares.svg`). There are no rays, lines radiating from a point or glows anywhere in the system: a measured number stands alone, in `signal`.

### Imagery

- In the app the only image is the user's own video with the skeleton (`PoseOverlay`).
- The face of the brand is a classical marble bust of a lean, athletic youth (Herakles or a victorious athlete) rendered as a square halftone: white squares on `ground`, their size following the light, no greys and no colour. `assets/Brand/zagreus-face.png` (transparent) is the landing hero; the app icon uses the same render. It stands for Zagreus.
- On the landing page use real app screens in a `PhoneFrame`. Further statues follow the same treatment: public-domain photographs only (The Met Open Access, CC0), cut out, local contrast pushed, square halftone on a 9px grid at 1024px with squares never touching, faded to nothing at the edges. The grid is the one in `assets/Patterns/halftone-squares.svg`.
- No stock photos of people training, no AI-generated faces, no colour photography.

### Shape, borders and depth

- Small radii only: `radius-sm` for buttons, chips and flag cards; `radius-md` for cards, tiles and the video; `radius-lg` for bottom sheets. `radius-full` is reserved for the record button and progress dots.
- Separate with `line` hairlines and surface steps, not shadows. There are no shadow tokens.
- Focus ring: a solid 2px `signal` outline offset by 2px, on every interactive element, in both themes.

### Layout

- **App**: `space-4` side margins, `space-5` between blocks. The main action sits at the bottom, full width, `button-lg` tall. Every control is at least `tap-min` (48px) because hands are sweaty and the phone is often on a bench.
- **App screens (MVP)**: pick the exercise (`ExerciseTile` list) → capture (camera preview, `RecordControl`) → processing (`JobStatus`) → report (`Score`, `RepBars`, `FlagCard`s, replay thumbnail) → replay (`PoseOverlay` full screen). First run shows `ConsentSheet`; Settings holds `KeyField`.
- **Landing page**: a column of `content-max` (1120px), `space-7` side margins, `space-9` between sections. Sections in order: hero (`display-1` headline, `lead`, `DownloadPanel`, phone with the report) → Cómo funciona (three `StepCard`s) → the replay (phone with `PoseOverlay`) → Privacidad (local-first, your own key, nothing on a server) → Open source (`RepoCard`) → download again → footer with the disclaimer and the Apache-2.0 licence.
- The landing page never says the app is in a store before it is: stores show as `ic-btn--soon` until published.

### Motion

Keep motion functional: the active `JobStatus` dot pulses, bars grow once when the report opens (200ms), sheets slide in. Nothing loops on the report screen, and the score never moves.

## Iconography

Use Tabler Icons, outline style only, 18px in buttons, 20px in lists, inheriting the text colour. On the web load the webfont from a pinned jsDelivr version; in Flutter use a Tabler Icons package for Flutter (pick one maintained at build time). Exercise pictograms are drawn from the skeleton, 2px strokes, round caps. No emoji anywhere.

## Logo and app icon

- **App icon**: `assets/Brand/zagreus-app-icon.png` (1024px). The face as a black-and-white square halftone on `ground`, nothing else: no rays, no colour. Use it for the launcher, the store listings, the favicon at 32px and up, and social cards.
- **Small mark**: a "Z" built from 13 squares on a 5×5 grid, for sizes where a face cannot be read (under 32px, the nav next to the wordmark, notification icons). Single-ink: `zagreus-mark-ink.svg` (ink `#111111`) on marble, `zagreus-mark-bone.svg` (ink `#ededea`) on night.
- **Wordmark**: "ZAGREUS" set in Big Shoulders Display 500, uppercase, 1px tracking, in `ink`.
- Keep a clear space of half the mark's width around mark and wordmark. Don't recolour the face, add rays or a halo around it, crop it above the eyes or put text over it.
- The bust photograph is The Met's "Marble bust of a youth" (object 249049, Roman, 1st–2nd century CE), released under Open Access (CC0). Credit it in the repo's README and the landing footer.
