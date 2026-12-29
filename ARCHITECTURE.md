# Architecture

A single static page. There is no server code, no database, no user input and no build-time templating: what is in
`index.html` is what visitors get, minified.

## Components

| Part                   | What it is                                                                           | Talks to                                          |
| ---------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------- |
| `index.html`           | All resume content, in `<section>`s with ids used by the nav (`#about`, `#skills`…)  | loads `styles.css`, `script.js`, two CDNs (below) |
| `styles.css`           | All styles, including `@media print` and `prefers-reduced-motion`                    | classes that `script.js` toggles                  |
| `script.js`            | Browser script: one `DOMContentLoaded` handler calls an `init*` function per feature | the DOM only; no network calls, no storage        |
| `scripts/seo-files.js` | Node build step: writes `robots.txt` and `sitemap.xml` into `dist/`                  | `SOURCE_DATE_EPOCH` env var                       |
| `e2e/`                 | Playwright smoke suite and coverage helper, its own npm package                      | the site over HTTP at `BASE_URL`                  |
| `Dockerfile`           | Two stages: `npm run build`, then nginx-unprivileged serving `dist/` on 8080         | nothing at run time                               |
| `.preview/`            | claude-queue preview contract: `site` (the Dockerfile) and `e2e` services            | the runner                                        |

External resources loaded by the page: Google Fonts (Inter, JetBrains Mono) and Font Awesome 6.4.0 from cdnjs.

## Build and delivery

`npm run build` = html-minifier-terser, clean-css and terser over the three sources, then `scripts/seo-files.js`.
The output in `dist/` goes two ways from the same command:

- GitHub Pages: `.github/workflows/deploy.yml` builds `main` and publishes `dist/`. This is the public site.
- Container: the `Dockerfile` runs the same build and serves it with nginx (preview copies today).

`.github/workflows/ci.yml` runs on every PR: `npm run lint`, `format:check`, `typecheck`, `npm test`, the build,
HTML validation, then the e2e suite against `dist/` served by `python3 -m http.server`.

## State and data

- Content lives only in `index.html` (`resume.txt` is a plain-text copy, not used by anything).
- Run-time state is the DOM: CSS classes (`active`, `visible`, `show`, `scrolled`, `fade-in`), `hidden`,
  `aria-expanded` and `<details open>`. Nothing is persisted, nothing is fetched.

## Boundaries

- All content is in the HTML: `script.js` only adds behaviour to markup that is already there (filters, the
  earlier experience toggle, scroll reveal, back-to-top, mobile menu, opening `<details>` for print). It never
  creates content.
- `script.js` stays a classic script with no imports and no dependencies, so the build stays a plain minify.
- Build tooling (`scripts/`, devDependencies) never ships to the browser.
- Tests never depend on outside services: the e2e fixtures answer every cross-origin request with an empty stub.
- `deploy.yml` holds the only write permissions (`pages`, `id-token`); other automation goes in separate workflows.

## Non-obvious choices

- `<details>` for job details instead of JS accordions, so they open without any script; `initPrintExpand` opens the
  closed ones only while printing.
- One passive scroll listener (`initScrollState`) drives both the navbar shade and the back-to-top button.
- Skill filters set `hidden` at once rather than animating, so fast clicks can't leave categories half-shown.
- Exact versions for the minifiers in `package.json`, so the output changes only on purpose.
- The container uses `nginxinc/nginx-unprivileged` so it runs as uid 101 on port 8080 with a read-only root
  filesystem (`.preview/compose.yaml` mounts only `/tmp` as tmpfs).

## Known issues

- The Font Awesome stylesheet from cdnjs has no Subresource Integrity (`integrity`) attribute.
- Without JavaScript the earlier roles stay hidden on screen: `.timeline-hidden` is `display: none` until
  `initEarlierExperience` adds `show`.
- `initNavigation` assumes `#navbar` exists (no early return), unlike the other `init*` functions.
- No container image is published yet; the `[edge]` contract in `.preview/preview.toml` names the image a release
  workflow is expected to push.
