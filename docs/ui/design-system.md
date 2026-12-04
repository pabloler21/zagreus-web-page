Zagreus is an open-source app that films one set of an exercise, counts the reps, scores each one and marks what to correct. Zagreus is a little-known Greek god, the first Dionysus of the Orphic myths. The visual direction is called Ícor, after ichor, the blood of the gods: it takes from classical statuary the idea of a correct form to measure against. For now the whole system is monochrome: black, white and greys.

The same system serves two surfaces:

- **The app** (Flutter, Android first) always uses the `night` theme. It is used in a gym, between sets, often over video.
- **The landing page** uses the `night` theme too: a dark cosmos built from the same greys and squares, with the app shown inside a `PhoneFrame`. `marble` stays in the tokens but the landing page does not use it.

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

- `display` (Coelacanth Display, semibold and bold) for numbers and titles. Semibold for big numbers and landing headlines (`score-xl`, `display-1`, `display-2`); bold for screen titles, card titles and the wordmark (`heading`, `title`). Figures are always lining: Coelacanth defaults to old-style figures, and a measured number has to sit on the line. Coelacanth is an open-source revival (SIL OFL 1.1) of Centaur, which revives the roman Nicolas Jenson printed in Venice around 1470.
- `sans` (Instrument Sans) for reading: `lead` on the landing page, `body`, `body-strong`, `small`.
- `mono` (DM Mono) for anything measured or labelled: `label` (uppercase, 1.2px tracking), `data`, `code`.
- Never set a paragraph in display or mono. Never set a number that was measured in sans.

### The halftone

The signature motif is the square halftone: white squares on `ground` whose size follows the light, never touching. It renders the statue faces, the app icon and the small mark, and it is the only texture (`texture` token, `assets/Patterns/halftone-squares.svg`). There are no rays, lines radiating from a point or glows anywhere in the system: a measured number stands alone, in `signal`.

On the landing page the halftone also renders the cosmos. There it uses a finer grid: **6px cells, with squares of at most 5px and 1px between them** (the brand assets and the app keep the 9px grid).

- **Statues:**
  - Square size is continuous (1–5px) and follows a grey ramp from `rep-neutral` up to `ink`, so muscle shading reads.
  - They are drawn at 82% opacity over a backing that hides 72% of the cosmos behind them. They look solid, yet still part of space.
  - Their edges dissolve: near the borders of the source image the squares shrink and drop out irregularly, with a wider band at the bottom. A straight image edge is never visible.
- **Cosmic clouds** are separate, irregular clouds of dim squares (`#222221` up to `#383836`, the brightest grey that keeps `ink-muted` text at 4.5:1 over it), large (about 230–500px), at random positions, sizes and rotations, with black space between them.
- **Cosmic dust** is loose squares of 1–3px in three depths: the nearer, the larger, brighter and faster. Far stars twinkle.

### Imagery

- In the app the only image is the user's own video with the skeleton (`PoseOverlay`).
- The face of the brand is a classical marble bust of a lean, athletic youth (Herakles or a victorious athlete) rendered as a square halftone: white squares on `ground`, their size following the light, no greys and no colour. `assets/Brand/zagreus-face.png` (transparent) is used for the app icon and brand marks. It stands for Zagreus.
- The landing hero is a marble statue of a god with a very muscular, very lean body, flexing his biceps. It is rendered as halftone and made of cosmic matter (see Motion). The source image was AI-generated by the project owner (2026-12).
- The carving section shows a figure that carves itself out of rock with hammer and chisel, in three stages: rock → rough figure → finished figure. Its source images are to be generated by the owner, keeping the same framing in every stage.
  - The pose and composition must be our own. The idea of a man carving himself is free, but it must not copy "Self Made Man" by Bobbie Carlyle, a copyrighted modern sculpture.
  - The current stage images come from a reference mockup and are placeholders for prototyping only.
- On the landing page use real app screens in a `PhoneFrame`.
- Further statues follow the same treatment: cut out, local contrast pushed, square halftone with squares never touching, faded to nothing at the edges. Use the 6px grid on the landing page; brand assets use the 9px grid in `assets/Patterns/halftone-squares.svg`. Sources:
  - **Public-domain photographs** (CC0 or public domain). Search Wikimedia Commons first: The Met's collection search API was retired in 2026, though its object pages still work.
  - **AI-generated statues.** They must look like sculpture: stone or bronze, never a realistic person.
  - Prefer sources lit from the side on a plain dark background: the shadows between muscles are what survives the grid.
  - Record every image's source and licence next to the file.
- No stock photos of people training, no AI-generated images of real-looking people, no colour photography.

### Shape, borders and depth

- Small radii only: `radius-sm` for buttons, chips and flag cards; `radius-md` for cards, tiles and the video; `radius-lg` for bottom sheets. `radius-full` is reserved for the record button and progress dots.
- Separate with `line` hairlines and surface steps, not shadows. There are no shadow tokens.
- Focus ring: a solid 2px `signal` outline offset by 2px, on every interactive element, in both themes.

### Layout

- **App**: `space-4` side margins, `space-5` between blocks. The main action sits at the bottom, full width, `button-lg` tall. Every control is at least `tap-min` (48px) because hands are sweaty and the phone is often on a bench.
- **App screens (MVP)**: pick the exercise (`ExerciseTile` list) → capture (camera preview, `RecordControl`) → processing (`JobStatus`) → report (`Score`, `RepBars`, `FlagCard`s, replay thumbnail) → replay (`PoseOverlay` full screen). First run shows `ConsentSheet`; Settings holds `KeyField`.
- **Landing page**: the cosmos is a background layer behind the whole page, from the nav to the footer, with no empty band anywhere.
  - **Nav:** `SiteNav`, transparent over the cosmos, with a `line` divider.
  - **Hero:** fills the viewport. The headline (`display-1`), `lead`, and the "Descargar APK" and "Ver en GitHub" buttons sit on the left. The flexing statue sits on the right.
  - **After the hero: two columns until the end of the page.**
    - **Left:** the carving figure stays fixed (sticky, one viewport tall) and is carved as the visitor scrolls.
    - **Right:** every section scrolls past, in this order:
      1. Cómo funciona, with three numbered steps, each with a real app screen in a `PhoneFrame`: Grabá (capture), Analizá (`JobStatus`), Corregí (report).
      2. La repetición (phone with `PoseOverlay`).
      3. Qué detecta hoy (from the app's rule YAMLs).
      4. Privacidad.
      5. Open source (`RepoCard`).
      6. Descargá (`DownloadPanel`).
  - **Footer:** full width, with the disclaimer, privacy, the Apache-2.0 licence and credits.
  - **Sections:** numbered with mono labels (`№ 01 · Grabá`), titles in `display-2`.
- **`PhoneFrame` on `night`:** the bezel is `surface-raised` with a 1px `line-strong` border. The screen is `night`.
- The landing page never says the app is in a store before it is: stores show as `ic-btn--soon` until published.

### Motion

In the app, keep motion functional: the active `JobStatus` dot pulses, bars grow once when the report opens (200ms), sheets slide in. Nothing loops on the report screen, and the score never moves.

The landing page is the one place with ambient motion.

**The cosmos** runs behind the whole page:

- **What moves:**
  - Cosmic dust flows in slow currents and rises.
  - Large clouds drift upward at different speeds and reappear on the other side in new places.
  - Matter rises through the hero statue, and a ring of dust orbits it, passing in front and behind.
- **Scrolling adds depth through parallax:** stars move slowest (0.15×), then clouds (0.3×), then dust by depth (0.35×, 0.55×, 0.8×).
- **How it moves:** slowly, with nothing faster than about 25px/s, and made only of squares: no rays, glows or trails.
- **When it stops:** it pauses when off screen and stops entirely with `prefers-reduced-motion`.

**The carving** moves with the scroll, never on its own:

- **Pace:** it follows the scroll smoothly, easing toward the scroll position so wheel steps never jump, and it never shakes.
- **The three stages:** each change from one stage to the next is a wave with a ragged front. The waves go top to bottom, then left to right, then top to bottom again.
- **As the wave passes:**
  - Squares change gradually from stone to sculpture.
  - The squares at the front catch the light, like the chisel's edge.
  - Chips of stone fall with gravity.
- **Strike count:** a mono counter shows "Golpe 07 / 18".
- **End:** the figure is fully carved at about 88% of the two-column stretch, a little before the end of the page. Scrolling back up brings the stone back, without chips.

## Iconography

Use Tabler Icons, outline style only, 18px in buttons, 20px in lists, inheriting the text colour. On the web load the webfont from a pinned jsDelivr version; in Flutter use a Tabler Icons package for Flutter (pick one maintained at build time). Exercise pictograms are drawn from the skeleton, 2px strokes, round caps. No emoji anywhere.

## Logo and app icon

- **App icon**: `assets/Brand/zagreus-app-icon.png` (1024px). The face as a black-and-white square halftone on `ground`, nothing else: no rays, no colour. Use it for the launcher, the store listings, the favicon at 32px and up, and social cards.
- **Small mark**: a "Z" built from 13 squares on a 5×5 grid, for sizes where a face cannot be read (under 32px, the nav next to the wordmark, notification icons). Single-ink: `zagreus-mark-ink.svg` (ink `#111111`) on marble, `zagreus-mark-bone.svg` (ink `#ededea`) on night.
- **Wordmark**: "ZAGREUS" set in Coelacanth Display bold, uppercase, 1px tracking, in `ink`.
- Keep a clear space of half the mark's width around mark and wordmark. Don't recolour the face, add rays or a halo around it, crop it above the eyes or put text over it.
- The bust photograph is The Met's "Marble bust of a youth" (object 249049, Roman, 1st–2nd century CE), released under Open Access (CC0). Credit it in the repo's README and the landing footer.

## Changes for the landing page

The original export of this system set the landing page on `marble`. These decisions, taken with the project owner on 2026-12-03, replace it. If the system is exported again, apply them again.

1. **Theme:** the landing page is `night`, a dark cosmos.
2. **Motion:** the hero has ambient motion (cosmic dust, clouds, the statue made of matter). Everywhere else motion stays functional.
3. **AI-generated imagery:** AI-generated statues are allowed. AI-generated real-looking people are not.
4. **Photo source:** public-domain photos come from Wikimedia Commons, since The Met's search API was retired.
5. **Finer grid:** the landing halftone (cosmos and statues) uses a 6px grid, with squares up to 5px and a 1px gap.
6. **The cosmos covers the whole page,** with parallax on scroll.
7. **Statues are part of space:** 82% opacity, a backing that hides 72% of the cosmos, and edges that dissolve.
8. **Layout:** after the hero, the carving figure stays on the left until the end of the page, and the sections scroll past on the right.
9. **`PhoneFrame` and `SiteNav` on `night`:**
   - **`PhoneFrame`:** the bezel is `surface-raised` with a `line-strong` border.
   - **`SiteNav`:** transparent over the cosmos.
10. **Display font (app and web):** Coelacanth Display replaces Big Shoulders Display, semibold in the light slot and bold in the medium slot, with lining figures (see Type). The exported `tokens.css` still names Big Shoulders; on the web, `global.css` overrides it.
11. **Arm trace on the hero (2026-12-04):** a constellation over the statue's arms, as a nod to what the app does. Fine `ink` dots draw themselves from the fist to the other arm, the joints are stars made of squares, and the elbow shows its angle in `data` over a dotted arc. It runs on a 7s loop, and is complete and still under reduced motion. There is no glow: the light comes from `ink`, motion and twinkle. See [the trace's design doc](../superpowers/specs/2026-12-04-hero-trace-design.md).
12. **Carving on phones (2026-12-04):** under 720px the carving fills the screen behind the sections, centred, in the cloud greys only (`#222221` → `#383836`), so `ink-muted` text over it keeps 4.5:1. There is no band, box or strike counter. See [the design doc](../superpowers/specs/2026-12-04-phone-carving-design.md).

The approved prototype is `.superpowers/brainstorm/*/content/pagina-completa-v6.html`, which is local and not committed.
