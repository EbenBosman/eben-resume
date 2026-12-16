import { expect, type Page, test } from '@playwright/test';

const VIEWPORTS = {
  phone: { width: 390, height: 844 },
  tablet: { width: 820, height: 1180 },
  desktop: { width: 1440, height: 900 },
} as const;

const THEMES = ['light', 'dark'] as const;

// The load-in (wordmark typing, hero wipes, lead decode, photo glitch-in) finishes within ~1.5s
// and the scroll effects only run on scroll, so a still page is stable after this.
const SETTLE_MS = 2000;

async function open(page: Page, path = '/') {
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(SETTLE_MS);
}

// Jumps without the CSS smooth scroll, then waits for the scroll-driven frames to settle.
async function scrollToY(page: Page, y: number) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
  await page.waitForTimeout(800);
}

/**
 * Reduced motion: every [data-reveal] item is shown without scrolling, so a full-page shot covers
 * all content. The motion-specific layouts (pinned hero, card deck) are covered further down.
 */
test.describe('full page (reduced motion)', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const [name, viewport] of Object.entries(VIEWPORTS)) {
    for (const colorScheme of THEMES) {
      test(`home ${name} ${colorScheme}`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        await open(page);
        await expect(page).toHaveScreenshot(`home-${name}-${colorScheme}.png`, { fullPage: true });
      });
    }
  }

  test('resume preview', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    await open(page, '/resume-preview');
    await expect(page).toHaveScreenshot('resume-preview.png', { fullPage: true });
  });

  test('not found', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    await open(page, '/this-page-does-not-exist');
    await expect(page).toHaveScreenshot('not-found.png');
  });

  for (const name of ['phone', 'desktop'] as const) {
    test(`contact modal ${name}`, async ({ page }) => {
      await page.setViewportSize(VIEWPORTS[name]);
      await open(page);
      await page
        .locator('#about')
        .getByRole('button', { name: /contact/ })
        .click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.waitForTimeout(600);
      await expect(page).toHaveScreenshot(`contact-modal-${name}.png`);
    });
  }

  test('mobile menu open', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.phone);
    await open(page);
    await page.getByRole('button', { name: 'Toggle navigation menu' }).click();
    await page.waitForTimeout(600);
    await expect(page).toHaveScreenshot('mobile-menu.png');
  });
});

/** Motion on: what a visitor sees on load (first screen only, no scrolling). */
test.describe('first screen (motion)', () => {
  for (const [name, viewport] of Object.entries(VIEWPORTS)) {
    for (const colorScheme of THEMES) {
      test(`hero ${name} ${colorScheme}`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.emulateMedia({ colorScheme });
        await open(page);
        await expect(page).toHaveScreenshot(`hero-${name}-${colorScheme}.png`);
      });
    }
  }
});

/**
 * Motion on, large screen: the pinned hero under the sliding sheet and the experience card deck,
 * at fixed scroll positions (the deck is laid out by CardDeck from the scroll position).
 */
test.describe('scroll states (motion, desktop)', () => {
  test('pinned hero half covered', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    await open(page);
    await scrollToY(page, 450);
    await expect(page).toHaveScreenshot('scroll-hero-half.png');
  });

  for (const offset of [0, 600, 1400, 2400]) {
    test(`card deck +${offset}`, async ({ page }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      await open(page);
      // Test-only: Chrome rasterizes text on a moving card either on its own GPU layer or not,
      // depending on timing, which flips its anti-aliasing. Always promoting the cards keeps the
      // pixels stable; the layout is unchanged.
      await page.addStyleTag({ content: '.card-deck li { will-change: transform; }' });
      const top = await page.evaluate(
        () => document.getElementById('experience')!.getBoundingClientRect().top + window.scrollY,
      );
      // Scroll in steps so every card's reveal and decode fire as they would for a reader.
      for (let y = 0; y < top + offset; y += 400) await scrollToY(page, y);
      await scrollToY(page, top + offset);
      await page.waitForTimeout(SETTLE_MS);
      // Chrome's text anti-aliasing on cards in motion varies by up to ~1,100 pixels between runs
      // (measured on the original code too). These shots guard the deck layout, where a
      // regression moves whole cards; every word of the content is checked strictly by the
      // full-page shots above.
      await expect(page).toHaveScreenshot(`card-deck-${offset}.png`, { maxDiffPixels: 2000 });
    });
  }
  test('card deck finished, Skills arriving', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    await open(page);
    await page.addStyleTag({ content: '.card-deck li { will-change: transform; }' });
    const skillsTop = await page.evaluate(
      () => document.getElementById('skills')!.getBoundingClientRect().top + window.scrollY,
    );
    const target = skillsTop - VIEWPORTS.desktop.height / 2;
    for (let y = 0; y < target; y += 400) await scrollToY(page, y);
    await scrollToY(page, target);
    await page.waitForTimeout(SETTLE_MS);
    await expect(page).toHaveScreenshot('card-deck-end.png', { maxDiffPixels: 2000 });
  });
});
