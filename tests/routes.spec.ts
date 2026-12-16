import fs from 'node:fs';

import { expect, test } from '@playwright/test';

test('the resume PDF downloads with an ISO-dated filename', async ({ request }) => {
  const res = await request.get('/api/pdf-resume');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toBe('application/pdf');
  expect(res.headers()['content-disposition']).toMatch(
    /^attachment; filename="Resume of Eben Bosman \(\d{4}-\d{2}-\d{2}\)\.pdf"$/,
  );
  // It serves the committed file as is.
  expect(Buffer.compare(await res.body(), fs.readFileSync('src/generated/resume.pdf'))).toBe(0);
});

test('the footer shows the current year, read in the browser', async ({ page }) => {
  // A browser clock in a later year than the build: the footer must follow the browser.
  await page.clock.setFixedTime(new Date('2031-03-01T12:00:00'));
  await page.goto('/');
  await expect(page.locator('footer')).toContainText('© 2031');
});

test('pages load without console errors (hydration, React, CSP)', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
  page.on('pageerror', (err) => errors.push(err.message));
  for (const path of ['/', '/resume-preview']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
  }
  // Scroll the home page through, so every client effect (deck, decode, glitch) has run.
  await page.goto('/');
  for (let y = 0; y < 8000; y += 600) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
    await page.waitForTimeout(100);
  }
  expect(errors).toEqual([]);
});

test('resume.json is not shipped in the browser JavaScript', () => {
  // Server components render the resume; a client component importing resume.json (directly or
  // through src/lib/site.ts) would add the whole file to every page load.
  const dir = '.next/static/chunks';
  const leaking = fs
    .readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.js'))
    .filter((f) => fs.readFileSync(`${dir}/${f}`, 'utf8').includes('business_email'));
  expect(leaking).toEqual([]);
});
