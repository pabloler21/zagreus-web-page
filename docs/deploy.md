# CI and deploy

## Today

- No GitHub Actions. Checks run locally: `npm run check && npm run format:check && npm run build`.
- Hosting is not connected yet.

## Target setup (W1)

- **Host:** Cloudflare, connected to this GitHub repo. It builds on every push to `main`: build command `npm run build`, output directory `dist/`, and a Node version that satisfies `engines` in `package.json`. A build that fails does not deploy.
- **Pages or Workers:** the plan says Cloudflare Pages. Cloudflare now recommends Workers with static assets for new projects and puts its new features there, while Pages keeps working (checked 2026-12-03, [Cloudflare blog](https://blog.cloudflare.com/pages-and-workers-are-converging-into-one-experience/), [migration guide](https://developers.cloudflare.com/workers/static-assets/migrate-from-pages/)). For a fully static site either works. **The owner decides.**
- **Domain:** a subdomain of pablolerner.dev. A domain of its own can come once there are users.
- **Analytics:** Cloudflare Web Analytics only, with no cookies.

## Planned (W2): rebuild on app release

When the app repo publishes a release, its workflow calls the Cloudflare deploy hook (a URL stored as a secret in the app repo), and this site rebuilds with the new version and rules. Gate: publish a test release, and the page shows the new version without anyone touching this repo.

## Maybe later

A GitHub Action on pull requests running the checks above, plus Lighthouse CI for the W1 gate (mobile performance and accessibility ≥ 90). Add it when there are pull requests from other people.
