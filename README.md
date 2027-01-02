# Resume

Andy Gilbreath's personal resume site. Plain HTML, CSS, and JavaScript, hosted on GitHub Pages at https://AndyG-0.github.io/resume/.

## Running locally

```bash
./dev.sh        # serves the unminified sources on http://localhost:8000 (same as npm start / npm run dev)
./dev.sh 3000   # or pick a port
```

Requires Python 3.

## Building and checking

Needs Node 22.13 or later (`nvm use` reads `.nvmrc`).

```bash
npm ci                # installs the pinned tools from package-lock.json
npm run build         # minified index.html, styles.css, script.js plus robots.txt and sitemap.xml in dist/
npm run check         # everything CI checks except the build: lint, format:check, typecheck, test
npm run lint          # ESLint (JS) and Stylelint (CSS)
npm run format        # Prettier, in place
npm run typecheck     # TypeScript over the JS (checkJs, no emit)
npm test              # unit tests for scripts/seo-files.js
```

The sitemap's `<lastmod>` is the build date (UTC); set `SOURCE_DATE_EPOCH` to pin it. HTML validation uses the
Python tool `html5validator` (`pipx run html5validator --root dist/`; it also needs Java).

To make `git blame` skip the bulk Prettier reformat: `git config blame.ignoreRevsFile .git-blame-ignore-revs`.

## CI and deployment

- `.github/workflows/ci.yml` runs on every pull request and push to `main`: lint, format check, type check, unit
  tests, build, HTML validation, then the e2e smoke suite against the built `dist/`.
- `.github/workflows/deploy.yml` builds `main` the same way and publishes `dist/` to GitHub Pages.
- `.github/workflows/edge.yml` runs on every push to `main`: `npm run check`, builds the root `Dockerfile` for
  `linux/amd64` and pushes `ghcr.io/andyg-0/resume:edge` and `:sha-<commit>` with only `GITHUB_TOKEN`, then moves
  the git tag `edge` to the commit. The homelab's edge copy pulls `:edge` (named under `[edge]` in
  `.preview/preview.toml`). It never pushes `latest`, `test`, `stable` or version tags.
- `.github/workflows/promote.yml` runs `scripts/release.sh` manually (`workflow_dispatch`, or
  `gh workflow run promote.yml -f channel=stable`) to promote the `edge` commit and its `:sha-<commit>` image
  directly to `stable` (no test channel): creates a `vX.Y.Z` GitHub release with generated notes, retags the image
  `:stable`, `:vX.Y.Z` and `:latest`, and moves the git tag `stable`. Never rebuilds.
- Dependabot opens weekly grouped updates for npm and GitHub Actions. The Playwright version is held back:
  `e2e/package.json` and the image in `e2e/Dockerfile` have to move together, by hand.

## Preview copies

Each pull request can be started as a throwaway copy by claude-queue, the owner's homelab runner, which then runs a
small end-to-end smoke suite against it. GitHub Pages deployment is unchanged. The files:

- `Dockerfile` runs the same `npm run build` (minified HTML, CSS and JS in `dist/`) and serves `dist/` with nginx as
  a non-root user on port 8080.
- `.preview/compose.yaml` builds that image as the `site` service, plus an `e2e` service (profile `e2e`, so
  `up` never starts it) built from `e2e/Dockerfile` on the Playwright 1.66.1 image. No published ports, host paths
  or secrets: the runner publishes the port and removes the copy when the PR closes.
- `.preview/preview.toml` exposes `site` on port 8080, waits for `/` to answer, then runs
  `e2e: npx playwright test` with `BASE_URL` set to the preview's URL.
- `e2e/tests/smoke.spec.js` checks, read-only and in Chromium only: the page answers 200 and every section heading
  renders; the site's own CSS and JS load; every `#anchor` link has a target and nav links scroll to it; every
  same-origin link and asset answers 200; no broken images; no console errors, page errors or failed requests
  (also while using the skill filters, the experience toggles and back-to-top); the print view hides the nav,
  shows every section, every earlier role and every job's details, and produces a PDF; reduced motion skips the
  scroll-reveal animation; and on a 375 px phone screen there is no horizontal overflow and the menu works. Requests to
  other sites (Google Fonts, the Font Awesome CDN) are answered with an empty response, so the suite never
  depends on an outside service.

Run the suite locally against a production build:

```bash
npm ci && npm run build
python3 -m http.server 8000 -d dist & # or ./dev.sh to test the unminified sources
cd e2e && npm ci && npx playwright install chromium
BASE_URL=http://localhost:8000 npx playwright test
```

To see how much of `script.js` the suite runs, add `COVERAGE=1` (Chromium only; no extra dependencies):

```bash
./dev.sh &                     # the unminified script.js, so line numbers match the source
cd e2e && BASE_URL=http://localhost:8000 npm run coverage
```

It prints byte, line and function coverage, the functions no test called and the lines that never ran, and writes
them to `e2e/coverage/summary.txt` and `summary.json` (gitignored). Against the minified `dist/` the byte and
function numbers still hold (the `init*` names survive minification), but every line number is 1. The summary logic
in `e2e/lib/coverage.js` has unit tests in the root `npm test`.

Or the way the runner does, with Docker:

```bash
docker build -t resume-site . && docker run --rm -p 8080:8080 resume-site &
docker build -t resume-e2e e2e && docker run --rm --network host -e BASE_URL=http://localhost:8080 resume-e2e
```

Check the contract with claude-queue's linter: `python3 <claude-queue>/scripts/preview-lint.py .`
