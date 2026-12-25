const { test, expect } = require('./helpers');
// On the real site the address bar shows clean addresses. "site.localhost" stands in for the real domain here.
const real = 'http://site.localhost:5599';

test('Addresses are clean on the real site: no index.html and no .html', async ({ page }) => {
  for (const [from, to] of [['/index.html', '/'], ['/python/index.html', '/python/'], ['/python/lists.html', '/python/lists'], ['/careers/ai-engineer.html?a=1#x', '/careers/ai-engineer?a=1#x'], ['/online-python-compiler.html', '/online-python-compiler']]) {
    await page.goto(real + from); await expect(page).toHaveURL(real + to);
  }
  await page.goto(real + '/python/lists'); await page.reload(); await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lists');
});
test('Moving around and going back keeps clean addresses', async ({ page }) => {
  await page.goto(real + '/'); await page.locator('.course-row[href*="python"]').first().click(); await expect(page).toHaveURL(real + '/python/');
  await page.locator('[data-start]:visible').first().click(); await expect(page).toHaveURL(/\/python\/[a-z-]+$/);
  await page.goBack(); await expect(page).toHaveURL(real + '/python/'); await page.goBack(); await expect(page).toHaveURL(real + '/');
});
test('On your own computer the full names stay', async ({ page }) => { await page.goto('/python/lists.html'); await expect(page).toHaveURL(/lists\.html$/); });
