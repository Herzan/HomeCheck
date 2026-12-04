# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: seasonal.spec.js >> seasonal checklist needs seed data to fully pass
- Location: tests/seasonal.spec.js:53:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Seasonal' })

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - alert [ref=e2]
  - generic [ref=e4]:
    - generic [ref=e5]: 🏠
    - heading "Renter Login" [level=2] [ref=e6]
    - paragraph [ref=e7]: Welcome back to HomeCheck — Manage. Maintain. Relax.
    - generic [ref=e8]:
      - button "🔑 RENTER" [ref=e9] [cursor=pointer]
      - button "🏠 HOMEOWNER" [ref=e10] [cursor=pointer]
    - generic [ref=e11]:
      - generic [ref=e12]:
        - text: Email Address
        - textbox "Email Address" [ref=e13]:
          - /placeholder: user@email.com
      - generic [ref=e14]:
        - text: Password
        - textbox "Password" [ref=e15]:
          - /placeholder: ••••••••
      - button "Login" [ref=e16] [cursor=pointer]
    - paragraph [ref=e17]:
      - text: First time using HomeCheck?
      - link "Register as Renter" [ref=e18] [cursor=pointer]:
        - /url: "#"
```

# Test source

```ts
  1  | // tests/seasonal.spec.js
  2  | import { test, expect } from '@playwright/test';
  3  | 
  4  | async function isLoggedOut(page) {
  5  |   await page.waitForURL(/\/login|\/dashboard/, { timeout: 10000 });
  6  |   return page.url().includes('/login');
  7  | }
  8  | 
  9  | test('dashboard has Seasonal tab', async ({ page }) => {
  10 |   await page.goto('/dashboard');
  11 | 
  12 |   if (await isLoggedOut(page)) {
  13 |     await expect(page.getByRole('heading', { name: /Login/i })).toBeVisible();
  14 |     return;
  15 |   }
  16 | 
  17 |   await expect(page.getByRole('button', { name: 'Seasonal' })).toBeVisible();
  18 | });
  19 | 
  20 | test('seasonal checklist UI shows when tab is open', async ({ page }) => {
  21 |   await page.goto('/dashboard');
  22 | 
  23 |   if (await isLoggedOut(page)) {
  24 |     test.skip(true, 'Not logged in - Seasonal tab needs auth');
  25 |     return;
  26 |   }
  27 | 
  28 |   await page.getByRole('button', { name: 'Seasonal' }).click();
  29 |   await expect(page.getByRole('heading', { name: /Seasonal checklists/i })).toBeVisible();
  30 |   await expect(page.locator('select').first()).toBeVisible();
  31 |   await expect(page.getByRole('button', { name: /Add unfinished items to my tasks/i })).toBeVisible();
  32 | });
  33 | 
  34 | test('seasonal mode can switch to Tropical', async ({ page }) => {
  35 |   await page.goto('/dashboard');
  36 | 
  37 |   if (await isLoggedOut(page)) {
  38 |     test.skip(true, 'Not logged in - Seasonal tab needs auth');
  39 |     return;
  40 |   }
  41 | 
  42 |   await page.getByRole('button', { name: 'Seasonal' }).click();
  43 |   const modeSelect = page.locator('select').first();
  44 |   await expect(modeSelect).toBeVisible();
  45 | 
  46 |   await modeSelect.selectOption('tropical');
  47 |   await expect(modeSelect).toHaveValue('tropical');
  48 | 
  49 |   await modeSelect.selectOption('temperate');
  50 |   await expect(modeSelect).toHaveValue('temperate');
  51 | });
  52 | 
  53 | test('seasonal checklist needs seed data to fully pass', async ({ page }) => {
  54 |   await page.goto('/dashboard');
  55 | 
  56 |   if (await isLoggedOut(page)) {
  57 |     test.skip(true, 'Not logged in - Seasonal tab needs auth');
  58 |     return;
  59 |   }
  60 | 
> 61 |   await page.getByRole('button', { name: 'Seasonal' }).click();
     |                                                        ^ Error: locator.click: Test timeout of 30000ms exceeded.
  62 | 
  63 |   // If no data seeded, say it clearly and skip - don't fail mysteriously
  64 |   const noData = page.getByText(/No checklist found/i);
  65 |   if ((await noData.count()) > 0) {
  66 |     test.skip(true, 'NEED DATA TO PASS: Run supabase/seasonal.sql in Supabase SQL Editor to seed seasonal_templates');
  67 |     return;
  68 |   }
  69 | 
  70 |   // If data exists, check real progress
  71 |   await expect(page.getByText(/of .* done/)).toBeVisible();
  72 | });
```