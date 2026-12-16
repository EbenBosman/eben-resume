import { expect, type Page, test } from '@playwright/test';

// Behavior of the contact form. The browser tests replace /api/message with a stub, so no email
// is ever sent; the API tests only send invalid payloads, which are rejected before sending.
const VALID_MESSAGE = 'Hello Eben, this is a test message that is comfortably over fifty chars.';

async function openForm(page: Page) {
  await page.goto('/');
  await page
    .locator('#about')
    .getByRole('button', { name: /contact/ })
    .click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  return dialog;
}

test.describe('contact form', () => {
  test.use({ reducedMotion: 'reduce' });

  test('feedback never resizes the form; the email error waits until the field is left', async ({
    page,
  }) => {
    const dialog = await openForm(page);
    const send = dialog.getByRole('button', { name: /send message/ });
    const email = dialog.getByLabel('email.address');
    const message = dialog.getByLabel('message');
    const counter = dialog.locator('#message-text-count');
    const emailError = dialog.getByText('Please provide a valid email address.');
    const height = async () => (await dialog.boundingBox())!.height;
    const startHeight = await height();
    await expect(send).toBeDisabled();

    // Tabbing past the empty email field is not an error.
    await email.focus();
    await message.focus();
    await expect(dialog.getByText(/Please provide/)).toHaveCount(0);

    // Not while typing; once the field is left.
    await email.fill('not-an-email');
    await expect(emailError).toHaveCount(0);
    await message.focus();
    await expect(emailError).toBeVisible();
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(await height()).toBe(startHeight);

    // Cleared the moment it is fixed, while still typing.
    await email.fill('visitor@example.com');
    await expect(emailError).toHaveCount(0);
    await expect(email).not.toHaveAttribute('aria-invalid', 'true');

    // The message has one piece of feedback: the counter, red while too short.
    await message.fill('Too short');
    await expect(counter).toContainText('9 / 50 min');
    await expect(counter).toHaveClass(/text-red-600/);
    await expect(message).toHaveAttribute('aria-invalid', 'true');
    await expect(message).toHaveAccessibleDescription('9 of at least 50 characters');
    await expect(dialog.getByText(/minimum required message length/)).toHaveCount(0);
    await expect(send).toBeDisabled();
    expect(await height()).toBe(startHeight);

    await message.fill(VALID_MESSAGE);
    await expect(counter).toContainText(`${VALID_MESSAGE.length} chars ✓`);
    await expect(counter).not.toHaveClass(/text-red-600/);
    await expect(message).not.toHaveAttribute('aria-invalid', 'true');
    await expect(send).toBeEnabled();
    expect(await height()).toBe(startHeight);
  });

  test('sends, shows the success banner and clears the form', async ({ page }) => {
    let posted: unknown;
    await page.route('/api/message', async (route) => {
      posted = route.request().postDataJSON();
      await route.fulfill({ status: 200, body: 'Email sent' });
    });
    const dialog = await openForm(page);
    await dialog.getByLabel('email.address').fill('visitor@example.com');
    await dialog.getByLabel('message').fill(VALID_MESSAGE);
    await dialog.getByRole('button', { name: /send message/ }).click();

    await expect(dialog.getByRole('alert')).toContainText('// SENT');
    expect(posted).toEqual({ email: 'visitor@example.com', message: VALID_MESSAGE, company: '' });
    await expect(dialog.getByLabel('email.address')).toHaveValue('');
    await expect(dialog.getByLabel('message')).toHaveValue('');
    await expect(dialog.getByText(/Please provide/)).toHaveCount(0);
  });

  test('shows the server error text when sending fails', async ({ page }) => {
    await page.route('/api/message', (route) =>
      route.fulfill({ status: 429, body: 'Too many messages. Please try again later.' }),
    );
    const dialog = await openForm(page);
    await dialog.getByLabel('email.address').fill('visitor@example.com');
    await dialog.getByLabel('message').fill(VALID_MESSAGE);
    await dialog.getByRole('button', { name: /send message/ }).click();

    await expect(dialog.getByRole('alert')).toContainText('Too many messages.');
    await expect(dialog.getByLabel('message')).toHaveValue(VALID_MESSAGE);
  });

  test('the close button clears the form; Escape keeps it', async ({ page }) => {
    const dialog = await openForm(page);
    await dialog.getByLabel('email.address').fill('visitor@example.com');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    await page
      .locator('#about')
      .getByRole('button', { name: /contact/ })
      .click();
    await expect(dialog.getByLabel('email.address')).toHaveValue('visitor@example.com');
    await dialog.getByRole('button', { name: /close/ }).last().click();
    await page
      .locator('#about')
      .getByRole('button', { name: /contact/ })
      .click();
    await expect(dialog.getByLabel('email.address')).toHaveValue('');
  });
});

test.describe('POST /api/message validation', () => {
  const cases: [string, unknown][] = [
    ['bad JSON', 'not json'],
    ['bad email', { email: 'nope', message: VALID_MESSAGE }],
    ['short message', { email: 'visitor@example.com', message: 'Too short' }],
    ['long message', { email: 'visitor@example.com', message: 'x'.repeat(5001) }],
  ];
  for (const [name, body] of cases) {
    test(`rejects ${name}`, async ({ request }) => {
      const res = await request.post('/api/message', {
        data: body,
        headers: { 'Content-Type': 'application/json' },
      });
      expect(res.status()).toBe(400);
    });
  }

  test('the honeypot pretends success without sending', async ({ request }) => {
    const res = await request.post('/api/message', {
      data: { email: 'bot@example.com', message: VALID_MESSAGE, company: 'Spam Inc' },
    });
    expect(res.status()).toBe(200);
  });
});
