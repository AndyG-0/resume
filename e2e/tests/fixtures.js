// Shared set-up for every test: keep the run hermetic and record anything that goes wrong on the page.
//
// - Requests to other origins (Google Fonts, the Font Awesome CDN) are answered locally with an empty body, so the
//   suite never depends on an outside service and still works where the preview network has no internet access.
//   An SRI mismatch caused by that empty stub body is ignored (only for stubbed cross-origin URLs).
// - Console errors, uncaught page errors and failed same-origin requests are collected; `expectCleanPage()` fails
//   the test if there were any.
// - With COVERAGE=1, the JS coverage of script.js is recorded for every test (see ../lib/coverage.js).
const crypto = require('crypto');
const base = require('@playwright/test');
const coverage = require('../lib/coverage');

const STUB_TYPES = { stylesheet: 'text/css', script: 'text/javascript', font: 'font/woff2' };
const EMPTY_DIGESTS = {
  256: crypto.createHash('sha256').update('').digest('base64'),
  384: crypto.createHash('sha384').update('').digest('base64'),
  512: crypto.createHash('sha512').update('').digest('base64'),
};
const SRI_ERROR_RE =
  /^Failed to find a valid digest in the 'integrity' attribute for resource '([^']+)' with computed SHA-(256|384|512) integrity '([^']+)'\. The resource has been blocked\.$/;

function isStubSriMismatch(text, stubbedUrls) {
  const match = SRI_ERROR_RE.exec(text);
  return Boolean(match && stubbedUrls.has(match[1]) && EMPTY_DIGESTS[match[2]] === match[3]);
}

const test = base.test.extend({
  // auto: set up before every test body runs, so nothing that happens during page load is missed.
  problems: [
    async ({ page, baseURL }, use) => {
      const origin = new URL(baseURL).origin;
      const problems = [];
      const stubbedUrls = new Set();

      await page.route('**/*', (route) => {
        const req = route.request();
        const url = req.url();
        if (new URL(url).origin === origin) return route.continue();
        stubbedUrls.add(url);
        return route.fulfill({ status: 200, contentType: STUB_TYPES[req.resourceType()] || 'text/plain', body: '' });
      });

      page.on('console', (msg) => {
        if (msg.type() !== 'error') return;
        const text = msg.text();
        if (isStubSriMismatch(text, stubbedUrls)) return;
        problems.push(`console error: ${text}`);
      });
      page.on('pageerror', (err) => problems.push(`page error: ${err.message}`));
      page.on('requestfailed', (req) => {
        if (new URL(req.url()).origin === origin)
          problems.push(`request failed: ${req.url()} (${req.failure()?.errorText})`);
      });
      page.on('response', (res) => {
        if (new URL(res.url()).origin === origin && res.status() >= 400)
          problems.push(`HTTP ${res.status()}: ${res.url()}`);
      });

      await use(problems);
    },
    { auto: true },
  ],

  // Only with COVERAGE=1, and only in Chromium (the one browser with a coverage API): record which parts of
  // script.js this test ran. Started before the test body, so the code that runs on page load is counted too.
  jsCoverage: [
    async ({ page, browserName }, use, testInfo) => {
      if (!coverage.ENABLED || browserName !== 'chromium') return use(undefined);
      await page.coverage.startJSCoverage({ resetOnNavigation: false });
      await use(undefined);
      coverage.saveRaw(`${testInfo.testId}-${testInfo.retry}`, await page.coverage.stopJSCoverage());
    },
    { auto: true },
  ],
});

module.exports = { test, expect: base.expect };
