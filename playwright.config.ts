import { defineConfig, devices } from '@playwright/test';

// Visual regression and behavior tests against the production build. Screenshots are compared with
// the committed baselines in tests/visual.spec.ts-snapshots/. Run `npm run test:visual`; after an
// intended visual change, review the diff and run `npm run test:visual:update`.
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
    // A fixed pixel budget, not a ratio: on a tall full-page shot even 0.1% is ~10,000 pixels,
    // enough to hide a changed heading. 100 pixels allows anti-aliasing noise only.
    toHaveScreenshot: { maxDiffPixels: 100, animations: 'disabled', caret: 'hide' },
  },
  // The production server (what Heroku runs), so CSP, headers and static rendering match the site.
  webServer: {
    command: 'npm run build && node .next/standalone/server.js',
    url: `http://localhost:${PORT}`,
    // Placeholder mail settings so /api/message reaches its validation; the tests never send a
    // valid message to the real endpoint, so the key is never used.
    env: {
      ...process.env,
      PORT: String(PORT),
      RESEND_API_KEY: 're_placeholder_for_tests',
      MAILBOX_TO_MONITOR: 'tests@example.invalid',
    },
    timeout: 300_000,
    reuseExistingServer: false,
  },
});
