import { test } from '@playwright/test';
import { login } from './helpers';

// Starting point for the Playwright agents (planner, generator, healer):
// they run this test first and then keep working in the signed-in browser.
test.describe('Seed', () => {
  test('seed', async ({ page }) => {
    await login(page, 'control');
  });
});
