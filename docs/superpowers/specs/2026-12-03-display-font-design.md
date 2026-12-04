# Display font: Coelacanth

- **Date:** 2026-12-03
- **Status:** chosen by the owner in the brainstorming companion after seeing it on the full prototype; this document approved by the owner on 2026-12-03. Built by Task 5 of the implementation plan.
- **Related:** [design system → Type](../../ui/design-system.md), [landing look](2026-12-03-landing-look-design.md), [implementation plan](../plans/2026-12-03-landing-look.md).

## Intent

The owner found Big Shoulders Display too generic. Zagreus takes its look from classical statuary, so the titles should feel ancient, close to Greek. They should also not be one of the fonts that AI-made designs keep using. The owner asked for a letter taken from real old books.

## Decision

- **Family:** Coelacanth, by Ben Whitmore. It is an open-source version of Bruce Rogers' Centaur (1914), which revives the roman Nicolas Jenson printed in Venice around 1470. Licence: SIL OFL 1.1. Source: [github.com/Fuzzypeg/Coelacanth](https://github.com/Fuzzypeg/Coelacanth), commit `02fa2be`, `interpolatedFonts/`.
- **Cut:** the Display optical size at every display use. It was approved on the prototype at sizes from 18px (the wordmark) up to 96px.
- **Weights:**
  - Semibold (`CoelacanthDisplaySemibd`) for big numbers and headlines: `score-xl`, `display-1`, `display-2`.
  - Bold (`CoelacanthDisplayBold`) for `heading`, `title` and the wordmark.
  - The owner rejected the light and normal weights ("más gordita"), and also bold for the headlines.
- **Figures:** always lining (`font-variant-numeric: lining-nums`). By default Coelacanth uses old-style figures, which drop below the line ("07" reads "o7"), and a measured score has to read straight.
- **Scope:** the app and the page. It is one brand, and the wordmark and the app screens shown on the page would not match otherwise.
- **Unchanged:** Instrument Sans for reading text and DM Mono for labels and data.

## Approaches considered

1. **Carved inscriptional and neoclassical fonts:** Castoro Titling, Aboreto, Marcellus, Cormorant and Imbue. The owner rejected all five.
2. **Revivals of old book types:** Coelacanth (Jenson, 1470), Cardo (Aldus Manutius, 1495), IM Fell (Oxford, from 1668), Old Standard (books of the late 19th century) and GFS Neohellenic (a Greek type, Venice, 1492). The owner picked Coelacanth. My reasons for recommending it: it has a range of weights, unlike the others, it has lining figures, and it sits well beside the halftone statues.
3. **Weights of Coelacanth on the full prototype:** light was too thin and bold too heavy. Semibold won.

Left out on purpose: fonts common in AI-made designs (Cinzel, Cormorant, Playfair Display, Fraunces, Instrument Serif, EB Garamond).

## How it gets built (my calls, for the owner to check)

- **`tokens.css` stays a verbatim copy of the export.** `global.css` overrides `--font-display` and declares Coelacanth's two files at the weight slots the tokens already use: Semibold at 300 and Bold at 500. That way every class in `tokens.css` and `bundle.css` picks it up without editing either file. A comment there says which real weight sits in each slot.
- **Tracking:** the hero headline goes from -1.5px to -0.5px, as on the approved prototype, because Coelacanth is wider than Big Shoulders. Check the other display classes on the page and loosen them only if they look cramped.
- **Files:** convert the two OTFs to woff2 offline and put them in `src/styles/fonts/` together with the OFL text. Record the source and commit in the fonts README. Keep the Big Shoulders files while `tokens.css` still references them.
- **Docs:**
  - `design-system.md`, Type and Logo: Coelacanth for both app and web.
  - "Changes for the landing page": a new item, so the change is applied again if the system is exported again.
  - AGENTS.md and README: the font names, and the rejected fonts added to the list of things the owner rejected.
  - The implementation plan gets the font in its first task.
- **Left to the builder:** the woff2 conversion tool, and whether the component previews in `docs/ui/components/` load the new font (they are reference markup only).
