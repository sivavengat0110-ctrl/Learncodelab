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
test('Styles and scripts carry the number of the update, so an old file is never mixed with a new page', async ({ page }) => {
  await page.goto('/practice/index.html'); const v = await page.evaluate(() => window.CN_V); expect(v).toMatch(/^[0-9a-f]{8}$/);
  const all = await page.evaluate(() => [...document.querySelectorAll('link[rel=stylesheet][href*="assets/"], script[src*="assets/"]')].map((e) => e.getAttribute('href') || e.getAttribute('src'))); expect(all.filter((x) => !/(config|google-id)\.js$/.test(x) && !x.endsWith('?v=' + v))).toEqual([]);
});
test('Visits are counted on the real site only, and not on private pages', async ({ page }) => {
  const seen = [], errors = []; page.on('console', (m) => { if (/Content Security Policy/.test(m.text())) errors.push(m.text()); });
  await page.route('https://www.googletagmanager.com/**', (r) => { seen.push(r.request().url()); return r.fulfill({ contentType: 'text/javascript', body: '' }); });
  await page.route('https://learncodelab.in/**', async (r) => { const u = new URL(r.request().url()); return r.fulfill({ response: await page.request.get('http://localhost:5599' + u.pathname + u.search) }); });
  await page.goto('/python/lists.html'); await page.waitForTimeout(300); expect(seen).toHaveLength(0);
  await page.goto('https://learncodelab.in/python/lists.html'); await expect.poll(() => seen.length).toBe(1); expect(seen[0]).toMatch(/gtm\.js\?id=GTM-/); expect(errors).toEqual([]);
  await page.goto('https://learncodelab.in/dashboard.html'); await page.waitForTimeout(300); expect(seen).toHaveLength(1);
});
