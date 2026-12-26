const { test, expect, accounts, signedIn, done, noSideScroll } = require('./helpers');

test('Not signed in: no progress is shown anywhere', async ({ page }) => {
  await accounts(page); await done(page, 'html', 3); await page.goto('/index.html');
  await expect(page.locator('.nav-a[href$="dashboard.html"]')).toBeHidden(); await expect(page.locator('.course-row .progress').first()).toBeHidden(); await expect(page.locator('.course-row[href^="html/"] [data-progress-label]')).toHaveText(/lessons$/);
  await expect(page.locator('.course-strip .mini').first()).toBeHidden(); await expect(page.locator('#resume')).toBeHidden();
  await page.goto('/html/index.html'); await expect(page.locator('.course-side .ring')).toBeHidden(); await expect(page.locator('.course-side .btn')).toBeVisible();
  await page.goto('/dashboard.html'); await expect(page.locator('#dash-summary')).toBeHidden(); await expect(page.locator('.course-list')).toBeHidden(); await expect(page.locator('.only-out')).toBeVisible(); await expect(page.locator('#account-body form')).toBeVisible();
  await page.goto('/guides/job-checklist.html'); await expect(page.locator('.bar-line').first()).toBeHidden(); const t = page.locator('[data-mark]').first(); await t.click(); await expect(page.locator('.si[open]')).toBeVisible(); await expect(t).not.toBeChecked();
});
test('Signed in: the progress is there, and it goes away after signing out', async ({ page }) => {
  await accounts(page); await signedIn(page); await done(page, 'html', 3); await page.goto('/index.html'); await expect(page.locator('.nav-a[href$="dashboard.html"]')).toBeVisible(); await expect(page.locator('.course-row[href^="html/"] [data-progress-label]')).toHaveText(/^3 of/);
  await page.locator('.acct-menu summary').click(); await page.locator('#acct-out').click(); await expect(page.locator('.nav-a[href$="dashboard.html"]')).toBeHidden(); await expect(page.locator('.course-row[href^="html/"] [data-progress-label]')).toHaveText(/^\d+ lessons$/);
});

// Play the three rounds with the best answers
const best = async (page) => page.evaluate(async () => {
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], w = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f) => { for (let i = 0; i < 1500; i++) { const v = f(); if (v) return v; await w(10); } throw new Error('waiting: ' + f); };
  for (const r of window.CNScene.rounds) {
    if (r.k === 'talk') for (const q of r.s) { if (!q.o) continue; await until(() => $('.sc-opt:not(:disabled)')); $$('.sc-opt').find((b) => b.textContent === q.o.find((o) => o[0] === 2)[1]).click(); (await until(() => $('.sc-next'))).click(); }
    if (r.k === 'sort') for (let k = 0; k < r.c.length; k++) { await until(() => $('.sc-left') && $('.sc-left').textContent.startsWith((k + 1) + ' of')); const t = $('.sc-card.front').textContent; $$('.sc-bin')[r.c.find((x) => x[1] === t)[0]].click(); }
    if (r.k === 'order') for (const t of r.c) $$('.sc-step').find((b) => b.textContent === t).click();
    await until(() => $('.sc-score')); $('.sc-row .primary').click(); await w(20);
  }
});
test('Soft skills: a lesson is played, the next level opens', async ({ page }) => {
  test.slow(); await page.goto('/communication/index.html'); await expect(page.getByRole('heading', { level: 1 })).toHaveText('Communication'); await expect(page.locator('.lvl')).toHaveCount(5); await page.locator('.path a').first().click();
  await page.locator('.sc-next').click(); await best(page); await expect(page.locator('.congrats.level')).toContainText('Level 1 finished'); await page.locator('.congrats a.primary').click(); await expect(page).toHaveURL(/clear-and-short/); await expect(page.locator('#scene')).toBeVisible();
});
test('Soft skills: a visitor plays the first round, then the site asks to sign in', async ({ page }) => {
  await accounts(page); await page.goto('/communication/clear-and-short.html'); await expect(page.locator('.guest-note')).toContainText('play the first round'); await page.locator('.sc-next').click();
  for (let i = 0; i < 4; i++) { const t = await page.evaluate((n) => window.CNScene.rounds[0].p[n][1], i); await page.locator('.sc-opt', { hasText: t }).click(); if (i < 3) await page.locator('.sc-next').click(); }
  await page.locator('.sc-row .primary').click(); await expect(page.locator('.si[open]')).toBeVisible();
});
test('Soft skills: the wrong answer makes the person upset, and the text says why', async ({ page }) => {
  await page.goto('/communication/listen-first.html'); await page.locator('.sc-next').click(); await page.locator('.sc-opt', { hasText: 'Okay, I will send it.' }).click(); await expect(page.locator('.sc-note.bad')).toContainText('The same mistake can happen again'); await expect(page.locator('.cast')).toHaveAttribute('data-mood', 'upset');
});
test('Soft skills fit on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 }); for (const u of ['communication/index.html', 'communication/listen-first.html', 'interview/prepare.html']) { await page.goto('/' + u); await noSideScroll(page); if (/listen/.test(u)) { await page.locator('.sc-next').click(); await expect(page.locator('.sc-opt').first()).toBeVisible(); await noSideScroll(page); } }
});
test('My progress: the city, the plan with its days, and the Excel export', async ({ page }) => {
  await accounts(page, { plan: { access: true, own_plan: 'essential', starts: '2026-01-01', until: new Date(Date.now() + 10 * 864e5).toISOString().slice(0, 10), level: 3 } }); await signedIn(page); await done(page, 'html', 3); await page.goto('/dashboard.html'); await expect(page.locator('.mi-hero')).toContainText('of 1,'); await expect(page.locator('.mi-r canvas')).toHaveAttribute('aria-label', /HTML 3 of/); await expect(page.locator('.pl-card')).toContainText('Essential'); await expect(page.locator('.pl-clock')).toContainText('days'); await expect(page.locator('.pl-un')).toContainText(/Essential, (9|10) days left/);
  const [f] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export to Excel' }).click()]); expect(f.suggestedFilename()).toMatch(/^LearnCodeLab progress .*\.xlsx$/); await page.getByRole('button', { name: 'Show all courses' }).click(); await expect(page.locator('.course-list > li').last()).toBeVisible();
});
