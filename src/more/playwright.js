module.exports = {
 "id": "playwright",
 "course": {
  "name": "Playwright Testing",
  "badge": "Pw",
  "color": "#E0E7FF",
  "ink": "#312E81",
  "mode": "remote",
  "runtime": "none",
  "file": "example.spec.js",
  "lang": "javascript",
  "tagline": "Test websites like a real user",
  "desc": "Learn Playwright, the modern tool for automatic browser testing: your first test, locators and assertions. Practice-and-check lessons."
 },
 "order": [
  "first-test",
  "locators",
  "assertions"
 ],
 "lessons": [
  {
   "slug": "first-test",
   "title": "Your first test",
   "desc": "Open a page and check its title with Playwright.",
   "body": "**Playwright** controls a real browser and checks that your website works. A test is a function with a [[page]] object.\n\n~~~\nimport { test, expect } from '@playwright/test';\n\ntest('has title', async ({ page }) => {\n  await page.goto('https://example.com');\n  await expect(page).toHaveTitle(/Example/);\n});\n~~~\n\nEvery browser step is **async**, so use [[await]].",
   "starter": "import { test, expect } from '@playwright/test';\n\ntest('has title', async ({ page }) => {\n  await page.goto('https://example.com');\n});\n",
   "task": "Add the check <code>await expect(page).toHaveTitle(/Example/);</code> after <code>goto</code>.",
   "solution": "import { test, expect } from '@playwright/test';\n\ntest('has title', async ({ page }) => {\n  await page.goto('https://example.com');\n  await expect(page).toHaveTitle(/Example/);\n});\n",
   "expect": { in: "code", re: /await\s+expect\(\s*page\s*\)\.toHaveTitle\(/ }
  },
  {
   "slug": "locators",
   "title": "Locators",
   "desc": "Find buttons and text by role, the way a user sees them.",
   "body": "A **locator** finds an element. The best locators match what a user sees: by role and name.\n\n~~~\nawait page.getByRole('button', { name: 'Sign in' }).click();\nawait page.getByLabel('Email').fill('asha@example.com');\n~~~\n\nAvoid fragile CSS paths. Role and label locators survive design changes.",
   "starter": "import { test } from '@playwright/test';\n\ntest('sign in', async ({ page }) => {\n  await page.goto('/login');\n  await page.getByLabel('Email').fill('asha@example.com');\n});\n",
   "task": "Click the button: <code>await page.getByRole('button', { name: 'Sign in' }).click();</code>",
   "solution": "import { test } from '@playwright/test';\n\ntest('sign in', async ({ page }) => {\n  await page.goto('/login');\n  await page.getByLabel('Email').fill('asha@example.com');\n  await page.getByRole('button', { name: 'Sign in' }).click();\n});\n",
   "expect": { in: "code", re: /getByRole\(\s*'button'\s*,\s*\{\s*name:\s*'Sign in'\s*\}\s*\)\.click\(\s*\)/ }
  },
  {
   "slug": "assertions",
   "title": "Assertions",
   "desc": "Check text and visibility with expect.",
   "body": "An **assertion** says what must be true. Playwright waits and retries until it is true or time runs out.\n\n~~~\nawait expect(page.getByText('Welcome')).toBeVisible();\nawait expect(page.locator('h1')).toHaveText('Dashboard');\n~~~",
   "starter": "import { test, expect } from '@playwright/test';\n\ntest('dashboard', async ({ page }) => {\n  await page.goto('/dashboard');\n});\n",
   "task": "Check the heading text: <code>await expect(page.locator('h1')).toHaveText('Dashboard');</code>",
   "solution": "import { test, expect } from '@playwright/test';\n\ntest('dashboard', async ({ page }) => {\n  await page.goto('/dashboard');\n  await expect(page.locator('h1')).toHaveText('Dashboard');\n});\n",
   "expect": { in: "code", re: /expect\(\s*page\.locator\(\s*'h1'\s*\)\s*\)\.toHaveText\(\s*'Dashboard'\s*\)/ }
  }
 ]
};
