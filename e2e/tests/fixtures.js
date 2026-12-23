// Shared set-up for every test: keep the run hermetic and record anything that goes wrong on the page.
//
// - Requests to other origins (Google Fonts, the Font Awesome CDN) are answered locally with an empty body, so the
//   suite never depends on an outside service and still works where the preview network has no internet access.
// - Console errors, uncaught page errors and failed same-origin requests are collected; `expectCleanPage()` fails
//   the test if there were any.
const base = require('@playwright/test');

const STUB_TYPES = { stylesheet: 'text/css', script: 'text/javascript', font: 'font/woff2' };

const test = base.test.extend({
  // auto: set up before every test body runs, so nothing that happens during page load is missed.
  problems: [
    async ({ page, baseURL }, use) => {
      const origin = new URL(baseURL).origin;
      const problems = [];

      await page.route('**/*', (route) => {
        const req = route.request();
        if (new URL(req.url()).origin === origin) return route.continue();
        return route.fulfill({ status: 200, contentType: STUB_TYPES[req.resourceType()] || 'text/plain', body: '' });
      });

      page.on('console', (msg) => {
        if (msg.type() === 'error') problems.push(`console error: ${msg.text()}`);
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
});

module.exports = { test, expect: base.expect };
