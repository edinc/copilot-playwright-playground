import { test } from '@playwright/test';
import { login } from './helpers';

// Like seed.spec.ts, but signed in as Planning. Good for everything around "New roadworks".
test.describe('Seed planning', () => {
  test('seed planning', async ({ page }) => {
    await login(page, 'planning');
  });
});
