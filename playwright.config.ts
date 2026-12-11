import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.PORT) || 3000;
const BASE_URL = `http://localhost:${PORT}`;

// Tests run in Playwright's own Chromium. Install it once with `npx playwright install chromium`.
// To use a browser that is already installed instead, set PW_CHANNEL, for example PW_CHANNEL=msedge or PW_CHANNEL=chrome.
const channel = process.env.PW_CHANNEL || undefined;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    locale: 'en-US',
    timezoneId: 'Europe/Berlin',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  expect: {
    toHaveScreenshot: { animations: 'disabled', maxDiffPixelRatio: 0.01 },
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], channel } },
  ],
  webServer: {
    command: 'node server.js',
    url: `${BASE_URL}/api/health`,
    reuseExistingServer: true,
    env: { PORT: String(PORT) },
  },
});
