const { test, expect, accounts, signedIn, done } = require('./helpers');
const { execFileSync } = require('child_process'), path = require('path'), fs = require('fs'), ROOT = path.join(__dirname, '..');

test('Delete my account: needs the word, then everything is gone', async ({ page }) => {
  const db = await accounts(page); await signedIn(page); await page.goto('/dashboard.html'); await page.getByText('Delete my account', { exact: true }).click(); const b = page.getByRole('button', { name: 'Delete my account for ever' }); await expect(b).toBeDisabled(); await page.getByLabel(/Type delete/).fill('delete'); await b.click();
  await expect(page.locator('.acct-in')).toBeVisible(); expect(db.users['asha@example.com']).toBeUndefined(); expect(await page.evaluate(() => localStorage.getItem('cn:session'))).toBe(null);
});
test('Sign out on all devices', async ({ page }) => {
  const db = await accounts(page); await signedIn(page); await page.goto('/dashboard.html'); await page.getByRole('button', { name: 'Sign out on all devices' }).click(); await expect(page.locator('.acct-in')).toBeVisible(); await expect.poll(() => db.calls.some((c) => c.includes('/logout?scope=global'))).toBe(true);
});
test('The progress of one person never goes into the account of another', async ({ page }) => {
  const db = await accounts(page); await page.addInitScript(() => { if (window.top === window && !sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.setItem('cn:owner', 'somebody-else'); localStorage.setItem('cn:done', JSON.stringify({ 'html/first-page': 1700000000000 })); } });
  await page.goto('/index.html'); await page.locator('.acct-in').click(); const d = page.locator('.si[open]'); await d.getByLabel('Email').fill('asha@example.com'); await d.getByLabel('Password').fill('secret12'); await d.locator('[type=submit]').click(); await expect(page.locator('.acct-name')).toHaveText('Asha'); await page.waitForTimeout(500); expect(db.rows).toEqual([]);
});
test('A secret key in config.js switches accounts off and says why', async ({ page }) => {
  await page.context().route('**/assets/config.js', (r) => r.fulfill({ contentType: 'text/javascript', body: "window.CN_CONFIG={SUPABASE_URL:'https://test.supabase.co',SUPABASE_KEY:'sb_secret_abc'}" })); await page.goto('/index.html'); await expect(page.getByRole('alert')).toContainText('SECRET key'); await expect(page.locator('.acct-in')).toHaveCount(0);
});
test('Scripts that do not belong to the site do not run on pages without an editor', async ({ page }) => {
  const seen = []; page.on('console', (m) => seen.push(m.text())); await page.goto('/dashboard.html'); await page.evaluate(() => { const s = document.createElement('script'); s.textContent = 'window.hacked = 1'; document.body.appendChild(s); document.body.insertAdjacentHTML('beforeend', '<img src="/no.png" onerror="window.hacked = 2">'); }); await page.waitForTimeout(400); expect(await page.evaluate(() => window.hacked)).toBeUndefined(); expect(seen.join(' ')).toMatch(/Content Security Policy/);
});
test('The site hides itself inside a foreign page', async ({ page }) => {
  await page.goto('/404.html'); await page.evaluate(() => { const f = document.createElement('iframe'); f.src = '/dashboard.html'; f.id = 'f'; document.body.appendChild(f); }); await expect(page.frameLocator('#f').locator('html')).toHaveCSS('display', 'none');
});
test('Keys are left out of Git, and no key is in the example files', async () => {
  const git = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8'); for (const f of ['assets/config.js', 'assets/google-id.js', 'site/']) expect(git.split('\n')).toContain(f);
  for (const f of ['config.example.js', 'google-id.example.js']) expect(fs.readFileSync(path.join(ROOT, 'assets', f), 'utf8')).toMatch(/(SUPABASE_KEY: ''|CLIENT_ID = '')/);
});
