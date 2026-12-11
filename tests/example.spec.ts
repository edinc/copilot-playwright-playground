import { test, expect } from '@playwright/test';
import { login, tableRows } from './helpers';

// Example tests to learn from. They show the most important building blocks:
// locators by role and name, automatic waiting and assertions with expect().

test.describe('Sign-in', () => {
  test('control center signs in and sees all roadworks', async ({ page }) => {
    await login(page, 'control');

    await expect(page).toHaveTitle(/Roadworks/);
    await expect(page.getByRole('banner')).toContainText('K. Lehmann');
    await expect(tableRows(page)).toHaveCount(13);
  });

  test('wrong password shows an error message', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Username').fill('control');
    await page.getByLabel('Password').fill('wrong');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page.getByRole('alert')).toHaveText('Incorrect username or password.');
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe('Roadworks', () => {
  test('filter "In review" shows only requested roadworks', async ({ page }) => {
    await login(page, 'control');

    await page.getByRole('button', { name: /^In review/ }).click();

    await expect(tableRows(page)).toHaveCount(4);
    for (const row of await tableRows(page).all()) {
      await expect(row).toContainText('In review');
    }
  });

  test('control center approves a request', async ({ page }) => {
    await login(page, 'control');

    await page.getByRole('link', { name: 'RW-26-0415' }).click();
    const details = page.getByRole('complementary', { name: 'Details for RW-26-0415' });
    await expect(details).toContainText('Conflict with RW-26-0412');

    await details.getByRole('button', { name: 'Approve' }).click();
    const dialog = page.getByRole('dialog', { name: 'Approve RW-26-0415?' });
    await dialog.getByRole('button', { name: 'Approve' }).click();

    await expect(page.getByRole('status')).toContainText('RW-26-0415 has been approved.');
    await expect(details).toContainText('Approved by K. Lehmann');
  });
});
