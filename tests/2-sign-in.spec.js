const { test, expect, accounts, signedIn, solve, order } = require('./helpers');
const box = '.si[open]';

test('Nothing asks to sign in when the page opens', async ({ page }) => {
  await accounts(page); await page.goto('/index.html'); await page.waitForTimeout(1500); await expect(page.locator('.si, .si-card')).toHaveCount(0); await expect(page.locator('.acct-in')).toHaveText('Sign in');
});
test('A small sign-in card comes in the middle of the page, and stays away after closing it', async ({ page }) => {
  await accounts(page); await page.goto('/index.html'); await page.mouse.wheel(0, 700); await page.waitForTimeout(400); await expect(page.locator('.si-card')).toHaveCount(0);
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight * 0.55)); await expect(page.locator('.si-card')).toBeVisible(); await expect(page.locator('.si-card')).toContainText('Continue with Google');
  await page.locator('.si-card .si-x').click(); await expect(page.locator('.si-card')).toHaveCount(0); await page.reload(); await page.evaluate(() => scrollTo(0, document.body.scrollHeight * 0.6)); await page.waitForTimeout(700); await expect(page.locator('.si-card')).toHaveCount(0);
});
test('Touching a course asks to sign in first, then Google opens that course', async ({ page }) => {
  const db = await accounts(page); await page.goto('/index.html'); await page.locator('.course-row[href^="python/"]').click();
  await expect(page.locator(box + ' h2')).toHaveText('Sign in to open Python'); await expect(page).toHaveURL(/\/(index\.html)?$/);
  await page.locator(box).getByRole('button', { name: 'Continue with Google' }).click(); await expect(page).toHaveURL(/python\/(index\.html)?$/); await expect(page.locator('.acct-name')).toHaveText('Ravi Kumar');
  expect(db.calls.some((c) => c.includes('grant_type=id_token'))).toBe(true); await page.locator('.path a, .lesson-list a, main a[href$=".html"]').filter({ hasText: 'Print and variables' }).first().click(); await expect(page).toHaveURL(/print-and-variables/); await expect(page.locator('.si')).toHaveCount(0);
});
test('Email and password: wrong password, then the right one opens the course', async ({ page }) => {
  await accounts(page, { google: false }); await page.goto('/index.html'); await page.locator('.strip-scroll a', { hasText: /^HTML$/ }).click(); const d = page.locator(box);
  await expect(d.getByText('Continue with Google')).toHaveCount(0); await d.getByLabel('Email').fill('asha@example.com'); await d.getByLabel('Password').fill('wrong-one'); await d.locator('[type=submit]').click(); await expect(d.locator('.msg')).toContainText('not right');
  await d.getByLabel('Password').fill('secret12'); await d.locator('[type=submit]').click(); await expect(page).toHaveURL(/html\/(index\.html)?$/); await expect(page.locator('.acct-name')).toHaveText('Asha');
});
test('New account with name, email and password', async ({ page }) => {
  await accounts(page); await page.goto('/index.html'); await page.locator('.acct-in').click(); const d = page.locator(box); await d.getByRole('button', { name: 'Create an account' }).click();
  await d.getByLabel('Your name').fill('Meena R'); await d.getByLabel('Email').fill('meena@example.com'); await d.getByLabel('Password').fill('123'); await d.locator('[type=submit]').click(); await expect(d.locator('.msg')).toContainText('at least 8'); await d.getByLabel('Password').fill('password123'); await d.locator('[type=submit]').click(); await expect(d.locator('.msg')).toContainText('too easy');
  await d.getByLabel('Password').fill('green river 7'); await d.locator('[type=submit]').click(); await expect(page.locator('.acct-name')).toHaveText('Meena R'); await expect(page.locator('.toast')).toContainText('Welcome, Meena');
});
test('New account when Supabase wants an email check first', async ({ page }) => {
  await accounts(page, { confirm: true }); await page.goto('/index.html'); await page.locator('.course-row[href^="css/"]').click(); const d = page.locator(box); await d.getByRole('button', { name: 'Create an account' }).click(); await d.getByLabel('Email').fill('new@example.com'); await d.getByLabel('Password').fill('green river 7'); await d.locator('[type=submit]').click(); await expect(d.locator('.msg')).toContainText('Open the link');
  await page.goto('/privacy.html'); await page.goto('/index.html#access_token=token-u2&refresh_token=refresh-u2&expires_in=3600&type=signup'); await expect(page).toHaveURL(/css\/(index\.html)?$/); await expect(page.locator('.acct-name')).toHaveText('new');
});
test('Forgot password: ask for a link, then choose a new password', async ({ page }) => {
  const db = await accounts(page); await page.goto('/index.html'); await page.locator('.acct-in').click(); const d = page.locator(box); await d.getByRole('button', { name: 'Forgot password?' }).click(); await d.getByLabel('Email').fill('asha@example.com'); await d.locator('[type=submit]').click(); await expect(d.locator('.msg')).toContainText('Check your email'); expect(db.calls.some((c) => c.includes('/recover'))).toBe(true);
  await page.goto('/privacy.html'); await page.goto('/index.html#access_token=token-u1&refresh_token=refresh-u1&expires_in=3600&type=recovery'); await expect(page.locator(box + ' h2')).toHaveText('Choose a new password'); expect(page.url()).not.toContain('access_token');
  await page.locator(box).getByLabel('New password').fill('brand-new-1'); await page.locator(box + ' [type=submit]').click(); await expect(page.locator('.si')).toHaveCount(0); expect(db.users['asha@example.com'].password).toBe('brand-new-1');
});
test('The learner card builds itself while typing', async ({ page }) => {
  await accounts(page); await page.goto('/index.html'); await page.locator('.course-row[href^="python/"]').click(); const d = page.locator(box), code = d.locator('.sa-code'); await expect(code).toContainText('open("Python"');
  await d.getByLabel('Email').fill('asha@example.com'); await expect(code).toContainText('"asha@example.com"'); await expect(d.locator('.sa-who strong')).toHaveText('Asha'); await expect(d.locator('.si-art')).not.toHaveClass(/locked/);
  await d.getByLabel('Password').fill('secret12'); await expect(code).not.toContainText('secret12'); await expect(d.locator('.si-art')).toHaveClass(/locked/); await d.locator('[type=submit]').click(); await expect(d.locator('.si-art')).toHaveClass(/done/); await expect(page).toHaveURL(/python\/(index\.html)?$/);
});
test('Closing the window stays on the page, Escape works too', async ({ page }) => {
  await accounts(page); await page.goto('/index.html'); await page.locator('.course-row[href^="java/"]').click(); await page.locator(box + ' .si-x').click(); await expect(page.locator('.si')).toHaveCount(0); await expect(page).toHaveURL(/\/(index\.html)?$/);
  await page.locator('.course-row[href^="java/"]').click(); await expect(page.locator(box)).toBeVisible(); await page.keyboard.press('Escape'); await expect(page.locator('.si')).toHaveCount(0);
});
test('A course found with search also asks to sign in', async ({ page }) => {
  await accounts(page); await page.goto('/index.html'); await page.keyboard.press('Control+k'); await page.locator('.search input').fill('docker'); await expect(page.locator('.search li[role=option] b').first()).toHaveText('Docker'); await page.keyboard.press('Enter'); await expect(page.locator(box + ' h2')).toContainText('Docker');
});
test('Careers, guides, plans and compilers stay open for everyone', async ({ page }) => {
  await accounts(page); for (const u of ['careers/ai-engineer.html', 'guides/index.html', 'plans/index.html', 'compare/index.html', 'online-python-compiler.html']) { await page.goto('/' + u); await expect(page.getByRole('heading', { level: 1 })).toBeVisible(); await expect(page.locator('.si')).toHaveCount(0); }
});
test('A lesson opened from Google search can be read; running it or going on asks to sign in', async ({ page }) => {
  await accounts(page); await page.goto('/python/lists.html'); await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lists'); await expect(page.locator('.si')).toHaveCount(0); await expect(page.locator('.guest-note')).toContainText('You can read this lesson');
  await page.locator('.pager [data-go]').click({ force: true }); await expect(page.locator(box + ' h2')).toHaveText('Sign in to start Python'); await page.keyboard.press('Escape'); await expect(page.locator('.si')).toHaveCount(0); await page.locator('#run').click(); await expect(page.locator(box)).toBeVisible();
  await page.locator(box).getByRole('button', { name: 'Continue with Google' }).click(); await expect(page).toHaveURL(/python\/print-and-variables/); await expect(page.locator('.lock-page')).toHaveCount(0);
});
test('Signed in: courses open at once, lessons are saved online, and sign out works', async ({ page }) => {
  test.slow();
  const db = await accounts(page); await signedIn(page); await page.goto('/index.html'); await page.locator('.course-row[href^="git/"]').click(); await expect(page).toHaveURL(/git\/(index\.html)?$/);
  const first = order('git')[0]; await page.goto(first.href); await solve(page); await expect.poll(() => db.rows.map((r) => r.lesson_id)).toContain(first.id); expect(db.rows[0].user_id).toBe('u1');
  await page.evaluate(() => localStorage.removeItem('cn:done')); await page.goto('/dashboard.html'); await expect(page.locator('[data-sum=lessons]')).toContainText('1 /'); await expect(page.locator('#account-body')).toContainText('asha@example.com');
  await page.locator('.acct-menu summary').click(); await page.locator('#acct-out').click(); await expect(page.locator('.acct-in')).toBeVisible(); await expect(page.locator('#account-body form')).toBeVisible();
  expect(await page.evaluate(() => [localStorage.getItem('cn:session'), localStorage.getItem('cn:done')]), 'nothing personal stays in the browser').toEqual([null, null]); expect(db.calls.some((c) => c.includes('/logout?scope=local'))).toBe(true);
});
test('A second account with the same email is not promised an email that never comes', async ({ page }) => {
  const db = await accounts(page, { confirm: true }); db.users['asha@example.com'] = { id: 'u1', email: 'asha@example.com', password: 'x', user_metadata: {} }; await page.goto('/index.html'); await page.locator('.acct-in').click(); const b = page.locator('.si'); await b.getByRole('button', { name: 'Create an account' }).click();
  await b.locator('[name=name]').fill('Asha'); await b.locator('[name=email]').fill('asha@example.com'); await b.locator('[name=pass]').fill('Blue-Kite-77'); await b.locator('button[type=submit]').click(); await expect(b).toContainText('You already have an account with this email');
});
