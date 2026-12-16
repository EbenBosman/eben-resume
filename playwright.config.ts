import { defineConfig, devices } from '@playwright/test';

// Visual regression tests: screenshots of the production build, compared with the committed
// baselines in tests/visual.spec.ts-snapshots/. Run `npm run test:visual`; after an intended
// visual change, review the diff and run `npm run test:visual:update`.
const PORT = 3100;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    ...devices['Desktop Chrome'],
  },
  expect: {
    // Tiny anti-aliasing differences only; any real layout or color change is far bigger.
    toHaveScreenshot: { maxDiffPixelRatio: 0.001, animations: 'disabled', caret: 'hide' },
  },
  // The production server (what Heroku runs), so CSP, headers and static rendering match the site.
  webServer: {
    command: 'npm run build && node .next/standalone/server.js',
    url: `http://localhost:${PORT}`,
    env: { PORT: String(PORT) },
    timeout: 300_000,
    reuseExistingServer: false,
  },
});
