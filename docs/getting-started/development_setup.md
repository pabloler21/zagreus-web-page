# Development setup

## Requirements

- Node.js matching `engines` in `package.json` (`>=22.23.4`), with npm.
- Git.

## Install and run

```sh
npm install
npx astro dev --background   # http://localhost:4321
```

## How the project was set up

1. `npm create astro@latest` with the `minimal` template (Astro 7).
2. `npx astro add tailwind`, which installs Tailwind 4 as a Vite plugin (`@tailwindcss/vite` in `astro.config.mjs`).
3. The Ícor design system was copied in as-is:
   - `tokens.css` and `components/bundle.css` → `src/styles/`
   - fonts → `src/styles/fonts/` (the relative URLs in `tokens.css` resolve from there, and Vite fingerprints them)
   - brand and pattern assets → `src/assets/`
   - `README.md` → `docs/ui/design-system.md`, and each component's `README.md` and `preview.html` → `docs/ui/components/<Name>/`
4. `src/styles/global.css` imports Tailwind, the tokens and the components, then maps every colour token into Tailwind (`@theme inline`) and turns off Tailwind's default palette.
5. Prettier with `prettier-plugin-astro` formats the code. Oxfmt was not used because its `.astro` support was still partial (2026-12). The `.prettierignore` file skips the design-system copies.
6. `@astrojs/check` and `typescript` power `npm run check`.

## Updating the design system

Export it again, then overwrite `src/styles/tokens.css`, `src/styles/bundle.css`, `src/styles/fonts/`, `src/assets/` and `docs/ui/` with the new files. Then re-apply the "Changes for the landing page" section of `docs/ui/design-system.md`, which the original export does not have. Do not edit `tokens.css` or `bundle.css` by hand.
