const { test, expect, accounts, noSideScroll } = require('./helpers');

for (const u of ['index.html', 'python/index.html', 'python/lists.html', 'careers/index.html', 'careers/ai-engineer.html', 'plans/index.html', 'online-html-editor.html', 'dashboard.html', 'css/flexbox.html', 'careers/software-engineer.html', 'badges/python.html'])
  test('Fits on a phone: ' + u, async ({ page }) => { await accounts(page); await page.goto('/' + u); await expect(page.getByRole('heading', { level: 1 })).toBeVisible(); await noSideScroll(page); });
test('Phone menu opens one topic and its courses', async ({ page }) => {
  await page.goto('/index.html'); await page.locator('.mega summary').click(); await page.locator('.mm-cat', { hasText: 'Web' }).click(); await expect(page.locator('.mm-list:visible')).toHaveCount(1); await page.locator('.mm-list:visible a', { hasText: /^CSS$/ }).click(); await expect(page).toHaveURL(/css\/index/);
});
test('Phone: sign-in window comes from the bottom and Google opens the course', async ({ page }) => {
  await accounts(page); await page.goto('/index.html'); await page.locator('.course-row[href^="html/"]').click(); const d = page.locator('.si[open]'); await expect(d).toBeVisible(); await noSideScroll(page); await d.getByRole('button', { name: 'Continue with Google' }).click(); await expect(page).toHaveURL(/html\/index/);
});
test('Phone: the card in the middle of the page does not cover the whole screen', async ({ page }) => {
  await accounts(page); await page.goto('/index.html'); await page.evaluate(() => scrollTo(0, document.body.scrollHeight * 0.55)); const c = page.locator('.si-card'); await expect(c).toBeVisible(); await page.waitForTimeout(500); const b = await c.boundingBox(); expect(b.height).toBeLessThan(page.viewportSize().height * 0.45);
});
test('The coach fits on a phone', async ({ page }) => {
  test.slow(); await page.goto('/online-html-editor.html'); await expect(page.locator('#status')).toHaveText(/Ready|Done/, { timeout: 45000 }); await page.evaluate(() => { const m = window.monaco && monaco.editor.getEditors()[0]; if (m) m.setValue('<h1>Hi</h2>'); else document.querySelector('.fallback-editor').value = '<h1>Hi</h2>'; });
  await page.locator('#run').click(); await expect(page.locator('#coach')).toContainText('but closed with'); await noSideScroll(page);
});
