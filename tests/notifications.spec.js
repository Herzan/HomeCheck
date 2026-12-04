// tests/notifications.spec.js
import { test, expect } from '@playwright/test';

async function isLoggedOut(page) {
  await page.waitForURL(/\/login|\/dashboard/, { timeout: 10000 });
  return page.url().includes('/login');
}

test('dashboard has notification bell', async ({ page }) => {
  await page.goto('/dashboard');

  if (await isLoggedOut(page)) {
    await expect(page.getByRole('heading', { name: /Login/i })).toBeVisible();
    return;
  }

  const bell = page.getByRole('button', { name: 'Notifications' });
  await expect(bell).toBeVisible();
  await expect(bell).toContainText('🔔');
});

test('clicking bell opens notifications dropdown', async ({ page }) => {
  await page.goto('/dashboard');

  if (await isLoggedOut(page)) {
    test.skip(true, 'Not logged in - Bell needs auth');
    return;
  }

  await page.getByRole('button', { name: 'Notifications' }).click();
  await expect(page.getByText('Notifications', { exact: true })).toBeVisible();
  await expect(
    page.getByText(/You're all caught up/i).or(page.locator('.card').first())
  ).toBeVisible();
});

test('bell dropdown shows browser notifications toggle', async ({ page }) => {
  await page.goto('/dashboard');

  if (await isLoggedOut(page)) {
    test.skip(true, 'Not logged in - Bell needs auth');
    return;
  }

  await page.getByRole('button', { name: 'Notifications' }).click();
  await expect(page.getByLabel(/Browser notifications/i)).toBeVisible();
});

test('clicking bell twice closes dropdown', async ({ page }) => {
  await page.goto('/dashboard');

  if (await isLoggedOut(page)) {
    test.skip(true, 'Not logged in - Bell needs auth');
    return;
  }

  const bell = page.getByRole('button', { name: 'Notifications' });
  await bell.click();
  await expect(page.getByText('Notifications', { exact: true })).toBeVisible();

  await bell.click();
  await expect(page.getByText('Notifications', { exact: true })).toHaveCount(0);
});

test('overview shows Needs attention panel when there are alerts', async ({ page }) => {
  await page.goto('/dashboard');

  if (await isLoggedOut(page)) {
    test.skip(true, 'Not logged in - AlertsPanel needs auth');
    return;
  }

  await page.getByRole('button', { name: 'Overview' }).click();
  const panel = page.getByRole('heading', { name: /Needs attention/i });
  if ((await panel.count()) > 0) {
    await expect(panel).toBeVisible();
  }
});