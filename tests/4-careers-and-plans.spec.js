const { test, expect, done } = require('./helpers');

test('Find a career by name, with a spelling mistake', async ({ page }) => {
  await page.goto('/careers/index.html'); await expect(page.locator('.role-cards li:visible')).toHaveCount(92); await page.locator('.role-find input').fill('devops'); await expect(page.locator('.role-cards li:visible').first()).toBeVisible(); expect(await page.locator('.role-cards li:visible').count()).toBeLessThan(40);
});
test('Find my job: six questions give four jobs', async ({ page }) => {
  await page.goto('/careers/index.html'); await page.getByRole('button', { name: /Find my job/ }).click(); for (let i = 0; i < 6; i++) { await page.locator('.qz .opts button').first().click(); await page.waitForTimeout(350); }
  await expect(page.locator('.finder a[href$=".html"]')).toHaveCount(4);
});
test('Ticking a skill is remembered, also on another job', async ({ page }) => {
  await page.goto('/careers/ai-engineer.html'); await page.locator('[data-mark="@skill/python"]').check({ force: true }); await page.reload(); await expect(page.locator('[data-mark="@skill/python"]')).toBeChecked(); await page.goto('/careers/python-developer.html'); await expect(page.locator('[data-mark="@skill/python"]').first()).toBeChecked();
});
test('A goal appears on My progress', async ({ page }) => {
  await page.goto('/careers/data-analyst.html'); await page.locator('[data-goal]').click(); await page.goto('/dashboard.html'); await expect(page.locator('#goal')).toContainText('Data Analyst');
});
test('Study plan gives dates and a calendar file', async ({ page }) => {
  await page.goto('/plans/index.html'); const out = page.locator('.plan-out'); await expect(out).toContainText(/Ready on/); const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /calendar/i }).or(page.getByRole('link', { name: /calendar/i })).first().click()]); expect(file.suggestedFilename()).toMatch(/\.ics$/);
});
test('Comparisons and guides open', async ({ page }) => {
  await page.goto('/compare/index.html'); await page.locator('main a[href$="frontend.html"]').first().click(); await expect(page.getByRole('heading', { level: 1 })).toContainText('React'); await page.goto('/guides/ai-map.html'); await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
test('Software engineer: every choice changes the path, and it is remembered', async ({ page }) => {
  await page.goto('/careers/software-engineer.html'); const road = page.locator('#se-road'), now = page.locator('#se-now'); await expect(now).toHaveText('Python \u00b7 FastAPI \u00b7 React \u00b7 PostgreSQL'); for (const id of ['html', 'css', 'javascript', 'git', 'dsa', 'sql']) await expect(road.locator(`[data-id="${id}"]`)).toHaveCount(1);
  for (const [value, there, gone] of [['java', 'springboot', 'fastapi'], ['node', 'express', 'springboot'], ['csharp', 'dotnet', 'express'], ['cpp', 'cpp', 'dotnet'], ['go', 'go', 'cpp'], ['php', 'php', 'go'], ['python', 'fastapi', 'php']]) { await page.locator(`[name="se-lang"][value="${value}"]`).check({ force: true }); await expect(road.locator(`[data-id="${there}"]`)).toHaveCount(1); await expect(road.locator(`[data-id="${gone}"]`)).toHaveCount(0); }
  await page.locator('[name="se-fw"][value="django"]').check({ force: true }); await page.locator('[name="se-front"][value="angular"]').check({ force: true }); await page.locator('[name="se-db"][value="mongodb"]').check({ force: true }); await page.reload(); await expect(now).toHaveText('Python \u00b7 Django \u00b7 Angular \u00b7 MongoDB'); await expect(road).toContainText('Data with MongoDB');
});
test('Software engineer: "I know this" makes the way shorter, finished courses count too', async ({ page }) => {
  await done(page, 'git'); await page.goto('/careers/software-engineer.html'); const left = async () => +(await page.locator('#se-sum div').nth(1).textContent()).match(/\d+/)[0], a = await left(); await expect(page.locator('[data-id=git]')).toHaveClass(/full/); await page.locator('[data-know=html]').check(); await expect(page.locator('#se-go')).toContainText('Start with CSS'); expect(await left()).toBe(a - 24); await page.reload(); await expect(page.locator('[data-know=html]')).toBeChecked();
  await page.locator('#se-goal').click(); await page.goto('/dashboard.html'); await expect(page.locator('#goal')).toContainText('Software Engineer');
});
