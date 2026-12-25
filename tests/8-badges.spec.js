const { test, expect, accounts, signedIn, done, order } = require('./helpers');

test('Before the end the badge page shows what is missing', async ({ page }) => {
  await done(page, 'docker', 3); await page.goto('/badges/docker.html'); await expect(page.locator('#badge-side')).toContainText('3 of ' + order('docker').length + ' lessons'); await expect(page.locator('.bd-share')).toHaveCount(0); await page.getByRole('link', { name: 'Continue the course' }).click(); await expect(page).toHaveURL(new RegExp(order('docker')[3].href.replace(".html", "")));
});
test('Badge with name, LinkedIn links, copy, download, and a page that others can check', async ({ page, context }) => {
  const db = await accounts(page); await signedIn(page); await done(page, 'docker'); order('docker').forEach((l) => db.rows.push({ lesson_id: l.id, done_at: '2026-12-24T12:00:00Z', user_id: 'u1' }));
  await page.goto('/badges/docker.html'); await expect(page.locator('#badge-side h1')).toHaveText('Congratulations, Asha!'); const share = page.getByRole('link', { name: 'Share on LinkedIn' }); await expect(share).toBeVisible();
  const url = 'https://learncodelab.in/badges/docker?id=8f3a21c4-1111-4222-8333-444455556666'; expect(new URL(await share.getAttribute('href')).searchParams.get('url')).toBe(url);
  const add = new URL(await page.getByRole('link', { name: 'Add to my LinkedIn profile' }).getAttribute('href')).searchParams; expect(add.get('organizationName')).toBe('LearnCodeLab'); expect(add.get('certUrl')).toBe(url); expect(add.get('issueYear')).toBe('2026');
  await page.getByLabel('Name on the badge').fill('Asha <b>Kumar'); await page.getByRole('button', { name: 'Save' }).click(); await expect.poll(() => Object.values(db.badges)[0].name).toBe('Asha bKumar'); await expect(page.locator('#badge canvas')).toHaveAttribute('aria-label', /Asha bKumar/);
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download picture' }).click()]); expect(file.suggestedFilename()).toBe('learncodelab-docker-badge.png');
  const other = await context.newPage(); await other.goto('/badges/docker?id=8f3a21c4-1111-4222-8333-444455556666'); await expect(other.locator('.bd-ok')).toHaveText('This badge is in our records'); await expect(other.locator('#badge-side h1')).toHaveText('Asha bKumar finished Docker'); await other.goto('/badges/python.html?id=8f3a21c4-1111-4222-8333-444455556666'); await expect(other.locator('h1')).toHaveText('Badge not found');
});
test('A badge number that does not exist', async ({ page }) => {
  await accounts(page); await page.goto('/badges/docker?id=00000000-0000-4000-8000-000000000000'); await expect(page.locator('h1')).toHaveText('Badge not found');
});
test('Without accounts the badge can still be downloaded', async ({ page }) => {
  await done(page, 'docker'); await page.goto('/badges/docker.html'); await page.getByLabel('Name on the badge').fill('Ravi'); await page.getByRole('button', { name: 'Save' }).click(); await expect(page.getByRole('button', { name: 'Download picture' })).toBeVisible(); await expect(page.getByRole('link', { name: 'Share on LinkedIn' })).toBeVisible();
});
test('My progress shows earned badges and the level of each course', async ({ page }) => {
  await done(page, 'docker'); await done(page, 'python', 5); await page.goto('/dashboard.html'); await expect(page.locator('.my-badges li')).toHaveCount(1); await expect(page.locator('.my-badges')).toContainText('Docker'); await expect(page.locator('.my-badges')).toContainText('24 December 2026'); await expect(page.locator('[data-course=python]')).toContainText('Level 2 of');
});
test('Every badge page has a picture for LinkedIn', async ({ request }) => {
  for (const c of ['html', 'python', 'unreal', 'ai-safety', 'cpp']) { const h = await (await request.get(`/badges/${c}.html`)).text(); expect(h).toContain(`<meta property="og:image" content="https://learncodelab.in/assets/badges/${c}.jpg">`); expect(h).not.toContain('og:url'); expect((await request.get(`/assets/badges/${c}.jpg`)).status()).toBe(200); }
});
