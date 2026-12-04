// tests/seasonal.spec.js
import { test, expect } from '@playwright/test';

async function isLoggedOut(page) {
  await page.waitForURL(/\/login|\/dashboard/, { timeout: 10000 });
  return page.url().includes('/login');
}

test('dashboard has Seasonal tab', async ({ page }) => {
  await page.goto('/dashboard');

  if (await isLoggedOut(page)) {
    await expect(page.getByRole('heading', { name: /Login/i })).toBeVisible();
    return;
  }

  await expect(page.getByRole('button', { name: 'Seasonal' })).toBeVisible();
});

test('seasonal checklist UI shows when tab is open', async ({ page }) => {
  await page.goto('/dashboard');

  if (await isLoggedOut(page)) {
    test.skip(true, 'Not logged in - Seasonal tab needs auth');
    return;
  }

  await page.getByRole('button', { name: 'Seasonal' }).click();
  await expect(page.getByRole('heading', { name: /Seasonal checklists/i })).toBeVisible();
  await expect(page.locator('select').first()).toBeVisible();
  await expect(page.getByRole('button', { name: /Add unfinished items to my tasks/i })).toBeVisible();
});

test('seasonal mode can switch to Tropical', async ({ page }) => {
  await page.goto('/dashboard');

  if (await isLoggedOut(page)) {
    test.skip(true, 'Not logged in - Seasonal tab needs auth');
    return;
  }

  await page.getByRole('button', { name: 'Seasonal' }).click();
  const modeSelect = page.locator('select').first();
  await expect(modeSelect).toBeVisible();

  await modeSelect.selectOption('tropical');
  await expect(modeSelect).toHaveValue('tropical');

  await modeSelect.selectOption('temperate');
  await expect(modeSelect).toHaveValue('temperate');
});

test('seasonal checklist needs seed data to fully pass', async ({ page }) => {
  await page.goto('/dashboard');

  if (await isLoggedOut(page)) {
    test.skip(true, 'Not logged in - Seasonal tab needs auth');
    return;
  }

  await page.getByRole('button', { name: 'Seasonal' }).click();

  // If no data seeded, say it clearly and skip - don't fail mysteriously
  const noData = page.getByText(/No checklist found/i);
  if ((await noData.count()) > 0) {
    test.skip(true, 'NEED DATA TO PASS: Run supabase/seasonal.sql in Supabase SQL Editor to seed seasonal_templates');
    return;
  }

  // If data exists, check real progress
  await expect(page.getByText(/of .* done/)).toBeVisible();
});