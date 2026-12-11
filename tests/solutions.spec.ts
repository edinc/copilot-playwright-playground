import { test, expect } from '@playwright/test';
import { login, tableRows } from './helpers';

// Solutions for the bug hunt: each test checks the correct behavior. B1 to B8 fail until the bug is fixed, X passes already.

test('B1 motorway filter A 1 shows only the A 1', async ({ page }) => {
  await login(page, 'control');
  await page.getByLabel('Motorway', { exact: true }).selectOption('A 1');
  await expect(tableRows(page)).toHaveCount(1);
});

test('B2 sorting by period is chronological', async ({ page }) => {
  await login(page, 'control');
  await page.getByRole('button', { name: 'Period' }).click();
  await expect(tableRows(page).first()).toContainText('RW-26-0377');
});

test('B3 search ignores upper and lower case', async ({ page }) => {
  await login(page, 'control');
  await page.getByLabel('Search').fill('bridge');
  await expect(tableRows(page)).toHaveCount(4);
});

test('B4 counts update after approving', async ({ page }) => {
  await login(page, 'control');
  await page.getByRole('link', { name: 'RW-26-0415' }).click();
  await page.getByRole('complementary').getByRole('button', { name: 'Approve' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Approve' }).click();
  await expect(page.getByRole('status')).toContainText('approved');
  await expect(page.getByRole('button', { name: /^In review/ })).toContainText('3');
});

test('B5 km check compares numbers', async ({ page }) => {
  await login(page, 'planning');
  await page.getByRole('link', { name: 'New roadworks' }).first().click();
  await page.getByLabel('From km').fill('98.3');
  await page.getByLabel('To km').fill('101.0');
  await page.getByRole('button', { name: 'Submit for review' }).click();
  await expect(page.getByText('The section must end after it starts.').first()).not.toBeVisible();
});

test('B6 conflict check takes the period into account', async ({ page }) => {
  await login(page, 'planning');
  await page.getByRole('link', { name: 'New roadworks' }).first().click();
  await page.getByLabel('Motorway').selectOption('A 10');
  await page.getByLabel('Direction').selectOption('towards AK Schönefeld');
  await page.getByLabel('From km').fill('116.0');
  await page.getByLabel('To km').fill('119.5');
  await page.getByLabel('Start').fill('2026-12-20');
  await page.getByLabel('End').fill('2026-12-22');
  await expect(page.getByText('No overlap')).toBeVisible();
});

test('B7 close button has an understandable name', async ({ page }) => {
  await login(page, 'control');
  await page.getByRole('link', { name: 'RW-26-0415' }).click();
  await expect(page.getByRole('button', { name: /close/i })).toBeVisible({ timeout: 3000 });
});

test('B8 switching roles shows the new role', async ({ page }) => {
  await login(page, 'control');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.getByLabel('Username').fill('planning');
  await page.getByLabel('Password').fill('planning');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('banner')).toContainText('A. Baum', { timeout: 3000 });
});

test('X two roles share one dataset', async ({ page, browser }) => {
  await login(page, 'planning');
  await page.getByRole('link', { name: 'New roadworks' }).first().click();
  await page.getByLabel('Motorway').selectOption('A 10');
  await page.getByLabel('Direction').selectOption('towards AK Schönefeld');
  await page.getByLabel('From km').fill('121.0');
  await page.getByLabel('To km').fill('124.0');
  await page.getByLabel('Start').fill('2026-12-20');
  await page.getByLabel('End').fill('2026-12-22');
  await page.getByLabel('Day 9:00–15:00').check();
  await page.getByLabel('Work type').selectOption('Road markings');
  await page.getByLabel('Traffic management').selectOption('1 lane closed');
  await page.getByRole('button', { name: 'Submit for review' }).click();
  await expect(page.getByRole('status')).toContainText('RW-26-0425 has been submitted for review.');

  const control = await (await browser.newContext()).newPage();
  await login(control, 'control');
  await control.getByRole('link', { name: 'RW-26-0425' }).click();
  await control.getByRole('complementary').getByRole('button', { name: 'Approve' }).click();
  await control.getByRole('dialog').getByRole('button', { name: 'Approve' }).click();
  await expect(control.getByRole('status')).toContainText('RW-26-0425 has been approved.');
});
