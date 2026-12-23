# Resume

Andy Gilbreath's personal resume site. Plain HTML, CSS, and JavaScript, hosted on GitHub Pages at https://AndyG-0.github.io/resume/.

## Running locally

```bash
./dev.sh        # serves the unminified sources on http://localhost:8000 (same as npm start / npm run dev)
./dev.sh 3000   # or pick a port
```

Requires Python 3.

## Building

```bash
npm ci          # installs the pinned minifiers from package-lock.json (Node 18+)
npm run build   # minified index.html, styles.css, script.js plus robots.txt and sitemap.xml in dist/
npm test        # unit tests for scripts/seo-files.js
```

The sitemap's `<lastmod>` is the build date (UTC); set `SOURCE_DATE_EPOCH` to pin it. HTML validation uses the
Python tool `html5validator` (`pip install html5validator && html5validator --root dist/`).

## Deployment

Pushes to `main` deploy through the GitHub Actions workflow in `.github/workflows`. That workflow still runs its own
copy of the minify steps into `_site/` rather than `npm run build`; switching it over is a separate change.

## Preview copies

Each pull request can be started as a throwaway copy by claude-queue, the owner's homelab runner, which then runs a
small end-to-end smoke suite against it. GitHub Pages deployment is unchanged. The files:

- `Dockerfile` runs the same `npm run build` (minified HTML, CSS and JS in `dist/`) and serves `dist/` with nginx as
  a non-root user on port 8080.
- `.preview/compose.yaml` builds that image as the `site` service, plus an `e2e` service (profile `e2e`, so
  `up` never starts it) built from `e2e/Dockerfile` on the Playwright 1.63.0 image. No published ports, host paths
  or secrets: the runner publishes the port and removes the copy when the PR closes.
- `.preview/preview.toml` exposes `site` on port 8080, waits for `/` to answer, then runs
  `e2e: npx playwright test` with `BASE_URL` set to the preview's URL.
- `e2e/tests/smoke.spec.js` checks, read-only and in Chromium only: the page answers 200 and every section heading
  renders; the site's own CSS and JS load; every `#anchor` link has a target and nav links scroll to it; every
  same-origin link and asset answers 200; no broken images; no console errors, page errors or failed requests
  (also while using the skill filters, the experience toggles and back-to-top); the print view hides the nav and
  produces a PDF; and on a 375 px phone screen there is no horizontal overflow and the menu works. Requests to
  other sites (Google Fonts, the Font Awesome CDN) are answered with an empty response, so the suite never
  depends on an outside service.

Run the suite locally against a production build:

```bash
npm ci && npm run build
python3 -m http.server 8000 -d dist & # or ./dev.sh to test the unminified sources
cd e2e && npm ci && npx playwright install chromium
BASE_URL=http://localhost:8000 npx playwright test
```

Or the way the runner does, with Docker:

```bash
docker build -t resume-site . && docker run --rm -p 8080:8080 resume-site &
docker build -t resume-e2e e2e && docker run --rm --network host -e BASE_URL=http://localhost:8080 resume-e2e
```

Check the contract with claude-queue's linter: `python3 <claude-queue>/scripts/preview-lint.py .`
