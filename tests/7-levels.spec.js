const { test, expect, accounts, signedIn, order, done, solve } = require('./helpers');

test('A new learner sees level 1 open and all other levels locked', async ({ page }) => {
  await page.goto('/docker/index.html'); const lv = page.locator('.lvl'); expect(await lv.count()).toBeGreaterThan(2); await expect(lv.first()).toHaveClass(/now/); await expect(lv.nth(1)).toHaveClass(/locked/); await expect(lv.nth(1)).toContainText('Finish level 1 first');
  await expect(page.locator('.path a.locked')).toHaveCount(order('docker').length - 1);
});
test('A locked lesson does not open from the course page, and says what to do', async ({ page }) => {
  await page.goto('/docker/index.html'); await page.locator('.path a.locked').first().click({ force: true }); await expect(page.locator('.toast')).toContainText('First finish'); await expect(page).toHaveURL(/docker\/(index\.html)?$/);
});
test('Typing the address of a locked lesson does not help', async ({ page }) => {
  await done(page, 'docker', 1); const l = order('docker'); await page.goto(l[5].href); await expect(page.locator('.lock-page')).toBeVisible(); await expect(page.locator('.lesson-shell')).toBeHidden(); await expect(page.locator('.stones li.locked').first()).toBeAttached();
  await page.locator('.lock-page a.primary').click(); await expect(page).toHaveURL(new RegExp(l[1].href.replace(".html", ""))); await expect(page.locator('.lesson-shell')).toBeVisible();
});
test('The button to the next lesson opens only after the challenge', async ({ page }) => {
  test.slow(); const l = order('docker'); await page.goto(l[0].href); const go = page.locator('.pager [data-go]'); await go.click({ force: true }); await expect(page.locator('.toast')).toContainText('First finish the challenge'); await expect(page).toHaveURL(new RegExp(l[0].href.replace(".html", "")));
  await page.locator('#run').click(); await expect(page.locator('#result')).toContainText('Not quite yet', { timeout: 30000 }); await solve(page); await expect(go).toHaveAttribute('aria-disabled', 'false'); await go.click(); await expect(page).toHaveURL(new RegExp(l[1].href.replace(".html", ""))); await expect(page.locator('.lock-page')).toHaveCount(0);
});
test('Finishing a level opens the next one', async ({ page }) => {
  test.slow(); const l = order('docker'), last = l.filter((x) => x.level === 1).length; await done(page, 'docker', last - 1); await page.goto(l[last - 1].href); await solve(page);
  const w = page.locator('.congrats.level'); await expect(w).toContainText('Level 1 finished'); await expect(w).toContainText(l[last].title); await w.getByRole('link', { name: 'Start level 2' }).click(); await expect(page).toHaveURL(new RegExp(l[last].href.replace(".html", "")));
  await page.goto('/docker/index.html'); await expect(page.locator('.lvl').first()).toHaveClass(/done/); await expect(page.locator('.lvl').nth(1)).toHaveClass(/now/);
});
test('A whole course, lesson by lesson, ends with Course complete and the badge', async ({ page }) => {
  test.setTimeout(240000); const l = order('docker'); await page.goto(l[0].href);
  for (let i = 0; i < l.length; i++) { await expect(page).toHaveURL(new RegExp(l[i].href.replace(".html", ""))); await solve(page); if (i === l.length - 1) break; const w = page.locator('.congrats'); if (l[i + 1].level > l[i].level) await w.locator('a.primary').click(); else await page.locator('.pager [data-go]').click({ force: true }); }
  const w = page.locator('.congrats'); await expect(w).toContainText('Course complete'); await w.getByRole('link', { name: 'See and share my badge' }).click(); await expect(page).toHaveURL(/badges\/docker/); await expect(page.locator('#badge-side h1')).toContainText('Congratulations');
  await page.goto('/docker/index.html'); await expect(page.locator('.course-banner')).toContainText('Course complete');
});
test('Signed in on a new computer: the lesson waits for the saved progress and then opens', async ({ page }) => {
  const db = await accounts(page); await signedIn(page); const l = order('docker'); l.slice(0, 4).forEach((x) => db.rows.push({ lesson_id: x.id, done_at: '2026-12-20T10:00:00Z', user_id: 'u1' })); await page.goto(l[4].href); await expect(page.locator('.lesson-shell')).toBeVisible(); await expect(page.locator('.lock-page')).toHaveCount(0); await page.goto(l[6].href); await expect(page.locator('.lock-page h1')).toHaveText('This lesson is locked');
});
test('The map shows one level at a time, and every level can be looked at', async ({ page }) => {
  await done(page, 'python', 12); await page.goto('/python/index.html'); const map = page.locator('#level-map'), shown = page.locator('.lvl:visible'), all = await page.locator('.lvl').count(); await expect(map.locator('li.done').first()).toBeVisible(); await expect(shown).toHaveCount(all); await expect(page.locator('.lvl.here')).toHaveClass(/now/); await expect(page.getByRole('heading', { name: 'What you will learn in Python' })).toBeVisible(); await expect(page.locator('.path a').last()).toBeVisible(); await map.getByRole('button', { name: /^Level 1:/ }).click(); await expect(page.locator('#lvl-1 .path')).toBeInViewport(); await expect(map.getByRole('button', { name: /^Level 1:/ })).toHaveAttribute('aria-pressed', 'true');
});
