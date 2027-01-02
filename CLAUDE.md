# CLAUDE.md

Andy Gilbreath's resume site: one static page (`index.html`, `styles.css`, `script.js`), no framework, no backend,
no user input. Published to GitHub Pages; also built into an nginx image for preview copies. How the pieces fit:
[ARCHITECTURE.md](ARCHITECTURE.md). Commands and the preview contract in more detail: [README.md](README.md).

## Install, run, test

Node 22.13+ (`.nvmrc`); Python 3 for the dev server.

```bash
npm ci                 # pinned tools from package-lock.json
./dev.sh [port]        # serves the unminified sources on http://localhost:8000 (npm start / npm run dev)
npm run check          # lint (ESLint + Stylelint), format:check (Prettier), typecheck (tsc), unit tests
npm run build          # minified HTML/CSS/JS + robots.txt + sitemap.xml into dist/
```

CI (`.github/workflows/ci.yml`) runs the same steps one by one, then validates `dist/` with
`pipx run --spec html5validator==0.4.2 html5validator --root dist/` (needs Java), then the e2e suite.

E2E smoke suite (Playwright, Chromium only), against a running site:

```bash
cd e2e && npm ci && npx playwright install chromium
BASE_URL=http://localhost:8000 npx playwright test
BASE_URL=http://localhost:8000 npm run coverage   # also JS coverage of script.js (use ./dev.sh for real line numbers)
```

## Layout

- `index.html`: all content (sections `home`, `about`, `skills`, `experience`, `projects`, `education`,
  `contact`). Content changes go here.
- `styles.css`: all styles, including `@media print` and `prefers-reduced-motion`.
- `script.js`: progressive enhancement only. One `DOMContentLoaded` handler calls an `init*` function per feature.
- `scripts/seo-files.js`: build step that writes `robots.txt` and `sitemap.xml`; tests in
  `scripts/seo-files.test.js`.
- `scripts/release.sh`: promotes the `edge` tag and its `:sha-<commit>` image to `stable` (run by
  `.github/workflows/promote.yml`); kept verbatim from claude-queue's template.
- `e2e/`: Playwright suite (`tests/smoke.spec.js`, shared fixtures in `tests/fixtures.js`) and the coverage helper
  (`lib/coverage.js`, unit-tested by `lib/coverage.test.js` in the root `npm test`). Own `package.json`.
- `Dockerfile`: builds `dist/` and serves it with nginx-unprivileged on port 8080, as uid 101.
- `.preview/`: claude-queue preview contract (`preview.toml`, `compose.yaml`).
- `resume.txt`: plain-text copy of the resume; not used by the build.

## Conventions

- Prettier formats everything except what `.prettierignore` lists; run `npm run format` before committing.
- `script.js` is a classic browser script (no modules, no build-time bundling), checked by `tsc` with `checkJs`.
  New behaviour: add an `initFoo()` function and call it from the `DOMContentLoaded` handler. It looks up its
  elements and returns early (or uses `?.`) when they are missing, as `initSkillFilters` and `initBackToTop` do.
  All content is in the HTML; JS only adds behaviour (filters, toggles, scroll reveal, menu).
- Node scripts under `scripts/` and `e2e/` are CommonJS. Unit tests use the built-in `node --test` runner; add new
  test files to the `test` script in `package.json`.
- A visible change updates `e2e/tests/smoke.spec.js` in the same PR. The suite is read-only. Its `problems` fixture
  already fails a test on any console error, page error or broken same-origin request: don't add separate checks.
- Outside requests (Google Fonts, Font Awesome CDN) are stubbed in the e2e suite; never make a test depend on them.
- No new dependency without a reason in the PR.

## Gotchas

- `e2e/` is linted and formatted but not type-checked (`tsconfig.json` includes only `script.js` and `scripts/`).
- `@playwright/test` in `e2e/package.json` and the image tag in `e2e/Dockerfile` must move together, by hand
  (Dependabot ignores both).
- The `node:22-alpine@sha256:…` pin in the `Dockerfile` is repeated in `.github/workflows/edge.yml` (its test job).
  Dependabot only bumps the Dockerfile; `scripts/image-pins.test.js` fails until edge.yml is updated to match.
- The sitemap's `<lastmod>` is the build date; set `SOURCE_DATE_EPOCH` to pin it (deploy uses the commit date).
- terser keeps top-level function names (`init*`) in `dist/script.js`, so coverage by function name also works on the
  minified build; line numbers do not.
- `.github/workflows/deploy.yml` needs `pages: write` and `id-token: write`; keep new CI in `ci.yml`.
