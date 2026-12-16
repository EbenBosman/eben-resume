import { expect, test } from '@playwright/test';

// Every content section ends 80px (py-20) below its content. The experience card deck must keep
// that rhythm too: at any scroll position where both are on screen, the gap from the last card
// to the Skills section is the same 80px, never an empty stretch while the stack completes.
for (const viewport of [
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 1024, height: 768 },
]) {
  test(`deck to Skills gap stays 80px at ${viewport.width}x${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await page.waitForTimeout(1000);
    await expect(page.locator('#experience .card-deck')).toHaveCount(1); // deck is active
    const skillsTop = await page.evaluate(
      () => document.getElementById('skills')!.getBoundingClientRect().top + window.scrollY,
    );
    const gaps: number[] = [];
    for (let y = skillsTop - viewport.height * 2; y <= skillsTop; y += 50) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
      await page.waitForTimeout(30);
      const gap = await page.evaluate((vh) => {
        const cards = document.querySelectorAll<HTMLElement>('#experience li');
        const last = cards[cards.length - 1].getBoundingClientRect();
        const skills = document.getElementById('skills')!.getBoundingClientRect();
        const bothVisible = last.bottom > 0 && skills.top < vh;
        return bothVisible ? Math.round(skills.top - last.bottom) : null;
      }, viewport.height);
      if (gap !== null) gaps.push(gap);
    }
    expect(gaps.length).toBeGreaterThan(5);
    for (const gap of gaps) expect(gap).toBeGreaterThanOrEqual(78);
    for (const gap of gaps) expect(gap).toBeLessThanOrEqual(82);
  });
}
