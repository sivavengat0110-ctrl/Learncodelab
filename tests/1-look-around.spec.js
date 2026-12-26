const { test, expect } = require('./helpers');

test('Home page opens and shows the main parts', async ({ page }) => {
  await page.goto('/index.html'); await expect(page).toHaveTitle(/LearnCodeLab/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Learn to code by running it');
  for (const h of ['Three ways to start', 'Pick a course', 'What do you want to become?', 'Online compilers', 'What is in your head right now?']) await expect(page.locator('main').getByRole('heading', { name: h })).toBeAttached();
});
test('Courses menu shows one topic at a time and opens a course', async ({ page }) => {
  await page.goto('/index.html'); await page.locator('.mega summary').click();
  await page.locator('.mm-cat', { hasText: 'Languages' }).click(); await expect(page.locator('.mm-list:visible')).toHaveCount(1); await expect(page.locator('.mm-list:visible h2')).toHaveText('Languages');
  await page.locator('.mm-list:visible a', { hasText: /^Python$/ }).click(); await expect(page).toHaveURL(/python\/(index\.html)?$/);
});
test('Topic buttons change the course list', async ({ page }) => {
  await page.goto('/index.html'); const shown = page.locator('.course-list > li:visible'); await expect(shown).toHaveCount(12);
  await page.locator('[data-filter="AI"]').click(); await expect(shown).toHaveCount(18); await expect(page.locator('[data-filter="AI"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-filter="all"]').click(); await expect(shown).toHaveCount(125);
});
test('Bottom of the page opens one topic at a time', async ({ page }) => {
  await page.goto('/index.html'); for (const t of ['Data', 'Cloud and DevOps', 'Online compilers']) { await page.locator('.ft-cat', { hasText: new RegExp('^' + t + '$') }).click(); await expect(page.locator('.ft-list:visible')).toHaveCount(1); expect(await page.locator('.ft-list:visible a').count()).toBeGreaterThan(5); }
});
test('Course bar moves with the arrow and steps aside when reading down', async ({ page }) => {
  await page.goto('/index.html'); const at = () => page.evaluate(() => document.querySelector('.strip-scroll').scrollLeft); expect(await at()).toBe(0);
  await page.locator('.strip-next').click(); await expect.poll(at).toBeGreaterThan(100);
  await page.mouse.wheel(0, 900); await expect(page.locator('.course-strip')).toHaveClass(/away/); await page.mouse.wheel(0, -300); await expect(page.locator('.course-strip')).not.toHaveClass(/away/);
});
for (const [typed, first] of [['pyhton', 'Python'], ['js', 'JavaScript'], ['k8s', 'Kubernetes'], ['how to become an ai engineer', 'AI Engineer'], ['data structures', 'Data Structures & Algorithms'], ['center a div', 'Flexbox layout']])
  test(`Search "${typed}" finds ${first} first`, async ({ page }) => {
    await page.goto('/index.html'); await page.keyboard.press('Control+k'); await page.locator('.search input').fill(typed); await expect(page.locator('.search li[role=option] b').first()).toHaveText(first);
  });
test('Search opens a result with the keyboard, and Escape closes it', async ({ page }) => {
  await page.goto('/index.html'); await page.locator('#hero-search').click(); await page.locator('.search input').fill('flexbox'); await expect(page.locator('.search li[role=option]').first()).toBeVisible(); await page.keyboard.press('Enter'); await expect(page).toHaveURL(/css\/flexbox/); await page.waitForLoadState('load');
  await page.keyboard.press('Control+k'); await page.locator('.search input').fill('zzzqqq'); await expect(page.locator('.search .none')).toContainText('Nothing found'); await page.keyboard.press('Escape'); await expect(page.locator('.search')).toHaveCount(0);
});
test('Search understands questions, other words and typing mistakes', async ({ page }) => {
  await page.goto('/index.html'); await page.locator('#hero-search').click(); const q = page.locator('.search input'), one = page.locator('.search li[role=option] a').first();
  for (const [typed, first] of [['how to undo a commit in git', /git\//], ['what is a closure', /closure/], ['jva', /java\/index/], ['gti', /git\/index/], ['remove duplicates sql', /sql\//], ['phishing', /cybersec\/phishing/]]) { await q.fill(typed); await expect(one).toHaveAttribute('href', first); }
  await q.fill('java'); await expect(page.locator('.sr-rel')).toContainText('Online Java Compiler'); await expect(page.locator('.sr-rel')).toContainText('Java Developer');
});
test('Search puts the course you are learning first', async ({ page }) => {
  await page.goto('/index.html'); await page.evaluate(() => localStorage.setItem('cn:last', JSON.stringify({ href: location.origin + '/java/loops.html', title: 'x' }))); await page.locator('#hero-search').click(); await page.locator('.search input').fill('loops'); await expect(page.locator('.search li[role=option] small').first()).toContainText('Java');
});
test('Banner: four pictures, tabs, pause', async ({ page }) => {
  await page.goto('/index.html'); const on = page.locator('.bn-slide.on'), tab = (n) => page.getByRole('tab', { name: n }); await expect(on).toHaveCount(1); await expect(on.locator('h1')).toBeVisible();
  await tab('Earn a badge').click(); await expect(on.locator('h2')).toContainText('Earn your badge'); await page.locator('.bn-pause').click(); await expect(page.locator('.bn-pause')).toHaveAttribute('aria-pressed', 'true'); await tab('Go level by level').click(); await expect(on.locator('h2')).toContainText('Level by level'); await expect(page.locator('#bn-0')).toHaveAttribute('inert', '');
});
test('Banner moves on by itself', async ({ page }) => { test.slow(); await page.goto('/index.html'); await page.mouse.move(400, 400); await page.evaluate(() => window.scrollTo(0, 2000)); await expect(page.locator('#bn-1')).toHaveClass(/on/, { timeout: 40000 }); });
test('Demos and questions are new on every visit', async ({ page }) => {
  const chips = () => page.locator('.live-chips .chip').allTextContents(), q = page.locator('#home-quiz .q'), seen = [], asked = [];
  for (let i = 0; i < 6; i++) { await page.goto('/index.html'); await expect(page.locator('.live-chips .chip')).toHaveCount(3); seen.push(...await chips()); asked.push(await q.textContent()); }
  expect(new Set(seen).size, '18 demos, none twice').toBe(18); expect(new Set(asked).size, 'six different questions').toBe(6);
  const before = await chips(); await page.locator('[data-more-demos]').click(); expect(await chips()).not.toEqual(before);
  const old = await q.textContent(); await page.locator('#home-quiz [data-next]').click(); await expect(q).not.toHaveText(old);
});
test('A home question says right and wrong', async ({ page }) => {
  await page.goto('/index.html'); const box = page.locator('#home-quiz'), b = box.locator('.opts button'); for (let i = 0; i < 4; i++) if (await b.nth(i).isEnabled()) await b.nth(i).click(); await expect(box.locator('.right')).toHaveCount(1); await expect(box.locator('.why')).toContainText('Correct');
});
test('All demos on the home page work', async ({ page }) => {
  test.slow(); await page.goto('/index.html'); const names = new Set(); for (let i = 0; i < 6; i++) { for (const c of await page.locator('.live-chips .chip').all()) { names.add(await c.textContent()); await c.click(); await page.waitForTimeout(120); expect((await page.locator('#pg-code').inputValue()).length).toBeGreaterThan(60); } await page.locator('[data-more-demos]').click(); } expect(names.size).toBe(18);
});
test('Live editor on the home page shows what you type', async ({ page }) => {
  await page.goto('/index.html'); await page.locator('#pg-code').click(); await page.locator('#pg-code').fill('<p id="mine">Hello from the test</p>'); await expect(page.frameLocator('#pg-frame').locator('#mine')).toHaveText('Hello from the test');
});
test('Sliders change the shape and the code, and open it in the editor', async ({ page }) => {
  await page.goto('/index.html'); await page.locator('input[name=size]').fill('120'); await expect(page.locator('.play-code')).toContainText('width: 120px'); expect((await page.locator('.play-obj').boundingBox()).width).toBeGreaterThan(100);
  await page.locator('[data-hue=deep]').click(); await expect(page.locator('.play-code')).toContainText('#0f172e'); await page.locator('[data-open]').click(); await expect(page).toHaveURL(/online-html-editor/); await expect(page.locator('#editor, .editor').first()).toContainText('120px', { timeout: 30000 });
});
test('Job tabs show what to study', async ({ page }) => {
  await page.goto('/index.html'); await page.locator('.role-tabs button', { hasText: 'Data Analyst' }).click(); await expect(page.locator('.role-panel:visible')).toHaveCount(1); await expect(page.locator('.role-panel:visible')).toContainText('SQL');
});

test('The online compiler is in the top bar, Compare is not', async ({ page }) => {
  await page.goto('/index.html'); await expect(page.locator('header, .course-strip').getByRole('link', { name: 'Compare', exact: true })).toHaveCount(0);
  await page.locator('.site-header').getByRole('link', { name: 'Online compiler', exact: true }).first().click(); await expect(page).toHaveURL(/online-compilers/); await expect(page.locator('.nav-a.here')).toHaveText('Online compiler');
});
