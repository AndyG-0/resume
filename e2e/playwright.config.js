// Smoke suite for the resume site. BASE_URL is the site under test: the preview's published URL when the runner
// runs it (.preview/compose.yaml), or a local server (see "Preview copies" in the README).
// COVERAGE=1 also measures the JS coverage of script.js and writes it to coverage/ (see lib/coverage.js).
const { defineConfig, devices } = require('@playwright/test');

const coverage =
  process.env.COVERAGE === '1'
    ? {
        globalSetup: require.resolve('./lib/coverage-setup.js'),
        globalTeardown: require.resolve('./lib/coverage-teardown.js'),
      }
    : {};

module.exports = defineConfig({
  ...coverage,
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: false,
  workers: 1,
  retries: 1,
  reporter: [['list']],
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:8000',
    trace: 'off',
    screenshot: 'off',
    video: 'off',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
