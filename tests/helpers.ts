import { expect, test, type Page } from '@playwright/test';

export type Role = 'planning' | 'control';

const datasets = new Map<string, string>();

/**
 * A fresh dataset for every test run. This way tests don't interfere with each other,
 * not even when they run in parallel or when you start them several times in a row.
 */
export function dataset() {
  const info = test.info();
  const run = `${info.testId}-${info.repeatEachIndex}-${info.retry}`;
  if (!datasets.has(run)) datasets.set(run, `t-${run}-${Date.now().toString(36)}`);
  return datasets.get(run)!;
}

/**
 * Signs in with a demo account and waits until the list of roadworks is shown.
 * All logins in the same test share one dataset.
 * That way Planning can, for example, register roadworks that the control center then approves.
 */
export async function login(page: Page, role: Role, { dataset: key = dataset() } = {}) {
  await page.goto(`/login?dataset=${encodeURIComponent(key)}`);
  await page.getByLabel('Username').fill(role);
  await page.getByLabel('Password').fill(role);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Roadworks', level: 1 })).toBeVisible();
}

/** The rows of the roadworks table, without the header row. */
export function tableRows(page: Page) {
  return page.getByRole('table').locator('tbody').getByRole('row');
}
