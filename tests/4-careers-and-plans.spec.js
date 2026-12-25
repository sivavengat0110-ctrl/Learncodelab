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
  await page.goto('/plans/index.html'); const out = page.locator('.plan-out'); await expect(out).toContainText(/Ready on/); await page.getByLabel('At what time?').fill('06:30'); await page.getByRole('button', { name: 'Put it in my calendar' }).click(); const d = page.locator('.cw'); await expect(d.locator('.cw-o')).toHaveCount(3); expect((await d.boundingBox()).width).toBeGreaterThan(480);
  const [file] = await Promise.all([page.waitForEvent('download'), d.getByRole('button', { name: /Another calendar/ }).click()]); expect(file.suggestedFilename()).toMatch(/\.ics$/); const t = require('fs').readFileSync(await file.path(), 'utf8'); expect(t).toMatch(/DTSTART:\d{8}T063000\r\nDTEND:\d{8}T073000/); expect(t).toContain('TRIGGER:-PT10M');
  const [g] = await Promise.all([page.waitForEvent('popup'), d.getByRole('button', { name: /Google Calendar/ }).click()]); await g.close();
});
const connected = async (page) => { await page.addInitScript(() => { window.CN_CAL_TEST = { g: 'g-id', ms: 'ms-id' }; }); await page.goto('/plans/index.html'); await page.getByRole('button', { name: 'Put it in my calendar' }).click(); return page.locator('.cw'); };
test('Study plan: signing in at Google writes every day, and it can be taken out again', async ({ page }) => {
  const ev = [], gone = []; let busy = 1; await page.route('https://accounts.google.com/gsi/client', (r) => r.fulfill({ contentType: 'text/javascript', body: 'window.google={accounts:{oauth2:{hasGrantedAllScopes:()=>true,initTokenClient:(o)=>({requestAccessToken(){setTimeout(()=>o.callback({access_token:"k"}),50)}})}}}' }));
  await page.route('https://www.googleapis.com/calendar/v3/calendars**', (r) => { const q = r.request(), h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }; if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: h }); if (q.method() === 'DELETE') { gone.push(q.url()); return r.fulfill({ status: 204, headers: h }); } if (/events$/.test(q.url())) { if (busy-- > 0) return r.fulfill({ status: 429, headers: h, body: '{}' }); ev.push(q.postDataJSON()); return r.fulfill({ json: { id: 'e' }, headers: h }); } return r.fulfill({ json: { id: 'cal@1' }, headers: h }); });
  const d = await connected(page), days = parseInt(await d.locator('.cw-p').textContent(), 10); await d.getByRole('button', { name: /Google Calendar/ }).click(); await expect(d.locator('.msg')).toContainText('Done!', { timeout: 30000 }); expect(ev.length).toBe(days); expect(ev[0].start.dateTime).toMatch(/T19:00:00$/); await expect(d.getByRole('link', { name: 'Open my calendar' })).toBeVisible();
  await d.getByRole('button', { name: 'Close' }).click(); await page.getByRole('button', { name: 'Put it in my calendar' }).click(); await page.getByRole('button', { name: /Take my old plan out/ }).click(); await expect(page.locator('.cw .msg')).toContainText('is out'); expect(gone[0]).toContain('cal%401');
});
test('Study plan: signing in at Microsoft writes every day, and a no is explained', async ({ page, context }) => {
  let n = 0, say = 'code=c1', proof = ''; await context.route('https://login.microsoftonline.com/**', async (r) => { const u = new URL(r.request().url()); if (/authorize/.test(u.pathname)) { proof = u.searchParams.get('code_challenge'); return r.fulfill({ status: 302, headers: { location: u.searchParams.get('redirect_uri') + '?' + say + '&state=' + u.searchParams.get('state') } }); } const v = new URLSearchParams(r.request().postData()).get('code_verifier'); expect(require('crypto').createHash('sha256').update(v).digest('base64url')).toBe(proof); return r.fulfill({ json: { access_token: 'k' }, headers: { 'access-control-allow-origin': '*' } }); });
  await page.route('https://graph.microsoft.com/**', (r) => { const h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }; if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: h }); const q = r.request().postDataJSON().requests; return r.fulfill({ json: { responses: q.map((x, i) => (n === 0 && i === 0 ? { id: x.id, status: 429 } : (n++, { id: x.id, status: 201, body: { id: 'e' + n } }))) }, headers: h }); });
  const d = await connected(page), days = parseInt(await d.locator('.cw-p').textContent(), 10); say = 'error=access_denied&error_description=AADSTS90094+admin'; await d.getByRole('button', { name: /Outlook and Teams/ }).click(); await expect(d.locator('.msg')).toContainText('must allow this first', { timeout: 15000 });
  say = 'code=c1'; await d.getByRole('button', { name: /Outlook and Teams/ }).click(); await expect(d.locator('.msg')).toContainText('Done!', { timeout: 40000 }); expect(n).toBeGreaterThanOrEqual(days);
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
