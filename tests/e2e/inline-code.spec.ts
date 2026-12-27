import { expect, test } from '@playwright/test';

test('renders inline code in an assistant response across viewport and text sizes', async ({
  page,
}) => {
  await page.route('**/api/auth/session', (route) =>
    route.fulfill({
      json: { user: { id: 'user', email: 'reader@example.test' } },
    }),
  );
  await page.route('**/api/chat/messages', (route) =>
    route.fulfill({ json: { answer: 'Use `firstName` and `lastName`.' } }),
  );
  await page.goto('/');
  await page
    .getByRole('textbox', { name: 'Message OpenMind' })
    .fill('Question');
  await page.getByRole('button', { name: 'Send message' }).click();

  const response = page.locator('.message-assistant');
  const paragraph = response.locator('p');
  const code = paragraph.locator('code');
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 900 });
    for (const fontSize of ['16px', '24px']) {
      await page.evaluate((size) => {
        document.documentElement.style.fontSize = size;
      }, fontSize);
      await expect(paragraph).toHaveText('Use firstName and lastName.');
      await expect(code).toHaveCount(2);
      await expect(code.nth(0)).toHaveText('firstName');
      await expect(code.nth(1)).toHaveText('lastName');
      await expect(code.nth(0)).toBeVisible();
      await expect(code.nth(1)).toBeVisible();
      await expect(code.nth(0)).toBeInViewport({ ratio: 1 });
      await expect(code.nth(1)).toBeInViewport({ ratio: 1 });
    }
  }
});
