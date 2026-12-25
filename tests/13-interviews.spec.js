const { test, expect, accounts, signedIn, noSideScroll } = require('./helpers');
const ready = (page) => expect(page.locator('#sv-status')).toHaveText('Ready', { timeout: 45000 }), write = (page, code) => page.evaluate((c) => { const t = document.querySelector('.fallback-editor'); if (t) t.value = c; else monaco.editor.getEditors()[0].setValue(c); }, code);

test('Interviews: a visitor sees the page and the plan, but no question', async ({ page }) => {
  await accounts(page); await page.goto('/practice/index.html'); await expect(page.getByRole('heading', { level: 1 })).toHaveText('Crack your coding interview'); await expect(page.locator('#iv-in')).toBeHidden(); await expect(page.locator('#plan-form')).toBeVisible(); await expect(page.locator('body')).not.toContainText(/\u20b9|rupees per|Rs\.? ?\d/);
  await page.goto('/practice/solve.html?question=double'); await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sign in to open this question');
});
test('Interviews: the free question runs in JavaScript, wrong and right', async ({ page }) => {
  test.slow(); await page.goto('/practice/solve.html?question=sample'); await ready(page); await page.locator('#sv-langs').selectOption('js');
  await write(page, 'function solve(prices, target) { return [0, 1]; }'); await page.locator('#sv-send').click(); await expect(page.locator('.sv-case')).toContainText('Your answer'); await expect(page.locator('.sv-tiles .no').first()).toBeVisible();
  await write(page, 'function solve(prices, target) { for (let i = 0; i < prices.length; i++) for (let j = i + 1; j < prices.length; j++) if (prices[i] + prices[j] === target) return [i, j]; }'); await page.locator('#sv-send').click(); await expect(page.locator('.sv-win')).toContainText('All 6 tests are green');
  await page.getByRole('tab', { name: 'Watch the idea' }).click(); await page.getByRole('button', { name: 'One step forward' }).click(); await expect(page.locator('.id-num')).toContainText('2 /'); await expect(page.locator('.id-cell.hot')).toHaveCount(1);
});
test('Interviews: the college code opens the questions, a wrong one does not', async ({ page }) => {
  test.slow(); const db = await accounts(page); await signedIn(page); await page.goto('/practice/index.html'); await page.locator('#iv-has').click(); await page.locator('#c-code').fill('abcd 2345'); await page.locator('#code-form button').click(); await expect(page.locator('#code-form .msg')).toContainText('not right');
  await page.locator('#c-code').fill('kct-test2'); await page.locator('#code-form button').click(); await expect(page.locator('.iv-list li')).toHaveCount(1); await page.locator('.iv-list a').click(); await ready(page); await expect(page.locator('#sv-t')).toHaveText('Twice as much');
  await page.locator('#sv-langs').selectOption('js'); await write(page, 'const solve = (n) => n * 2;'); await page.locator('#sv-send').click(); await expect(page.locator('.sv-win')).toBeVisible(); await expect.poll(() => db.rows.some((x) => x.lesson_id === '@iv/double')).toBe(true);
});
test('Interviews: without an account the code waits until after signing in', async ({ page }) => {
  await accounts(page); await page.goto('/practice/index.html'); await page.locator('#iv-has').click(); await page.locator('#c-code').fill('KCTTEST2'); await page.locator('#code-form button').click(); const d = page.locator('.si[open]'); await d.locator('[name=email]').fill('asha@example.com'); await d.locator('[name=pass]').fill('secret12'); await d.getByRole('button', { name: 'Sign in', exact: true }).click(); await expect(page.locator('.iv-list li')).toHaveCount(1, { timeout: 15000 });
});
test('Ask for a plan: checks the fields and sends the message', async ({ page }) => {
  const db = await accounts(page); await page.goto('/index.html'); const f = page.locator('#plan-form'); await f.getByRole('button', { name: 'Send' }).click(); await expect(f.locator('.msg')).toContainText('your name'); await f.locator('[name=name]').fill('Dean Rao'); await f.locator('[name=college]').fill('PSG'); await f.locator('[name=email]').fill('dean@psg.in'); await f.getByRole('button', { name: 'Send' }).click(); await expect(f.locator('.msg')).toContainText('Thank you, Dean'); expect(db.mail[0].college).toBe('PSG');
});
test('Owner page: only for the owner, and every lesson is open for the owner', async ({ page }) => {
  const db = await accounts(page); await signedIn(page); await page.goto('/owner.html'); await expect(page.locator('#ow-say')).toContainText('only for the owner'); await expect(page.locator('#ow')).toBeHidden();
  db.plan = { owner: true, access: true }; await page.goto('/owner.html'); await expect(page.locator('#o-list')).toContainText('KCT'); await page.locator('.ow-tabs').getByRole('button', { name: 'Colleges' }).click(); await page.getByRole('button', { name: 'Manage KCT' }).click(); await expect(page.locator('.ow-det')).toContainText('KCTT EST2'); await page.locator('.acct-menu summary').click(); await expect(page.locator('.acct-pop')).toContainText('Owner page'); await page.goto('/docker/index.html'); await expect(page.locator('.path a.locked')).toHaveCount(0);
});
test('Doubts below a lesson: ask, and a phone number is refused', async ({ page }) => {
  await accounts(page); await signedIn(page); await page.goto('/communication/listen-first.html'); const d = page.locator('.doubts'); await d.scrollIntoViewIfNeeded(); await d.locator('textarea').fill('call me 9876543210'); await d.getByRole('button', { name: 'Ask', exact: true }).click(); await expect(d.locator('.msg')).toContainText('phone numbers'); await d.locator('textarea').fill('Why must I say it back?'); await d.getByRole('button', { name: 'Ask', exact: true }).click(); await expect(d.locator('.db-post')).toContainText('Why must I say it back?');
});
test('Plans: three cards without a price, and the button fills in the form', async ({ page }) => {
  const db = await accounts(page); await page.goto('/practice/index.html'); await expect(page.locator('.tier')).toHaveCount(3); await expect(page.locator('.tiers')).not.toContainText(/\u20b9|\$|price/i); await page.getByRole('button', { name: 'Ask for Enterprise' }).click(); const f = page.locator('#plan-form'); await expect(f.locator('[name=plan]')).toHaveValue('enterprise'); await f.locator('[name=name]').fill('Dean'); await f.locator('[name=college]').fill('PSG'); await f.locator('[name=email]').fill('d@psg.in'); await f.getByRole('button', { name: 'Send' }).click(); await expect(f.locator('.msg')).toContainText('Thank you'); expect(db.mail[0].plan).toBe('enterprise');
});
test('Dashboard: a trainer sees the class, the head can also add classes', async ({ page }) => {
  const db = await accounts(page, { plan: { access: true, teacher: true, head: false, college: 'KCT', college_on: true, plan: 'essential', ends_on: '2030-01-01', level: 3 } }); await signedIn(page); await page.goto('/college.html'); await expect(page.locator('#ow-say')).toContainText('your own classes'); await expect(page.locator('.da-class')).toContainText('CSE A'); await expect(page.getByRole('button', { name: 'Add a class' })).toHaveCount(0); await expect(page.locator('.ow-table')).toContainText('asha@example.com');
  db.plan.head = true; await page.goto('/college.html'); await expect(page.locator('#ow-say')).toContainText('whole college'); await page.getByRole('button', { name: 'Add a class' }).click(); await page.locator('.da-sec [name=name]').fill('CSE B'); await page.getByRole('button', { name: 'Add', exact: true }).click(); await expect.poll(() => db.mail.length).toBe(1); expect(db.mail[0].p_text).toBe('CSE B');
});
test('Interviews fit on a phone', async ({ page }) => {
  await accounts(page); await page.setViewportSize({ width: 360, height: 740 }); for (const u of ['practice/index.html', 'practice/solve.html?question=sample', 'college.html', 'owner.html']) { await page.goto('/' + u); await page.waitForTimeout(300); await noSideScroll(page); }
});
test('Interviews: the free aptitude question, wrong and then right', async ({ page }) => {
  await page.goto('/practice/solve.html?question=sample-aptitude'); await expect(page.locator('.pk-o')).toHaveCount(4); await expect(page.locator('.sv-right')).toBeHidden(); await page.locator('.pk-o').nth(0).click(); await expect(page.locator('.pk-why')).toContainText('one more try'); await page.locator('.pk-o').nth(2).click(); await expect(page.locator('.pk-why')).toContainText('Right now'); await expect(page.locator('.pk-o.yes')).toHaveText(/10 seconds/);
  await page.locator('.pk-after').getByRole('button', { name: 'Watch the idea' }).click(); await expect(page.locator('.id-num')).toContainText('/'); await noSideScroll(page);
});
test('Interviews: every topic with a film has pictures, and no question numbers of the database are in the pages', async ({ page }) => {
  await page.goto('/practice/solve.html?question=sample'); const n = await page.evaluate(() => window.CNIdeas.all.map((k) => window.CNIdeas.frames(k).length)); expect(Math.min(...n)).toBeGreaterThan(2); const html = await (await page.request.get('/practice/index.html')).text(); expect(html).toContain('200+'); expect(html).toContain('500+'); expect(html).toContain('1000+'); expect(html).not.toContain('K7PM');
});
test('The film: it plays by itself, goes on, stops, and has two voices only after a tap', async ({ page }) => {
  test.slow(); const sounds = []; page.on('request', (q) => { if (/\.mp3/.test(q.url())) sounds.push(q.url().match(/(\w+-\w+)\.mp3/)[1]); });
  await page.goto('/practice/index.html'); const f = page.locator('.mf'); await expect(page.locator('main')).not.toContainText('Are these the real questions'); await expect(page.locator('.iv-note')).toContainText('not connected with these companies'); await expect(page.locator('.mf-tabs')).toHaveCount(0);
  await page.evaluate(() => document.querySelector('.mf-stage').scrollIntoView({ block: 'center' })); await expect(f).toHaveClass(/worry/); await expect(f.locator('.mf-think')).toContainText('goes blank'); await expect(f).toHaveClass(/good/, { timeout: 6000 }); await expect(f.locator('.mf-think')).toContainText('never written', { timeout: 14000 }); expect(sounds).toHaveLength(0);
  await f.getByRole('button', { name: 'Play with sound' }).click(); await expect.poll(() => sounds.length, { timeout: 15000 }).toBeGreaterThan(1); expect(sounds.slice(0, 2)).toEqual(['p2-ask', 'p2-say']);
  await f.getByRole('button', { name: 'Stop the film' }).click(); const t = await f.locator('.mf-think').textContent(); await page.waitForTimeout(8000); expect(await f.locator('.mf-think').textContent()).toBe(t);
});
test('Every picture and sound of the film exists', async ({ page }) => {
  for (const [u, up] of [['/index.html', '/'], ['/practice/index.html', '/']]) { await page.goto(u); const all = await page.evaluate(() => { const b = document.querySelector('.mf'); return JSON.parse(b.dataset.stories).flatMap((s) => [s[0] + '-ask.mp3', s[0] + '-say.mp3', s[1] + '.webp', s[2] + '.webp']).concat([...document.querySelectorAll('.mf [data-href]')].map((e) => e.getAttribute('data-href'))); }); for (const x of new Set(all)) expect((await page.request.get(up + 'assets/mind/' + x)).status(), x).toBe(200); }
});
test('Preview: the owner looks at all questions with the private file, without a database', async ({ page }) => {
  const q = (slug, tier, topic) => ({ slug, title: 'T ' + slug, level: 1, topic, kind: 'pick', tier, pos: 0, body: { ask: 'Two and two?', options: ['3', '4', '5', '6'], answer: 1, how: 'Count.' } });
  await page.goto('/practice/index.html'); await expect(page.locator('.pv')).toHaveCount(0); await page.goto('/practice/index.html?preview=1'); await page.locator('.pv input').setInputFiles({ name: 'q.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify([q('one', 1, 'Aptitude: numbers'), q('two', 2, 'Reasoning: series'), q('three', 3, 'English: words')])) });
  await expect(page.locator('.iv-list li')).toHaveCount(3); await page.getByRole('button', { name: 'Basic (1)' }).click(); await expect(page.locator('.iv-list li')).toHaveCount(1); await page.locator('.iv-list a').click(); await page.locator('.pk-o').nth(1).click(); await expect(page.locator('.pk-why')).toContainText('Right!');
  await page.getByRole('button', { name: 'End the preview' }).click(); await expect(page.locator('.pv')).toHaveCount(0); await expect(page.locator('#iv-in')).toBeHidden();
});
test('Owner: a new college cannot have more students than its plan, and the email list goes with it', async ({ page }) => {
  const db = await accounts(page, { plan: { owner: true, access: true } }); await signedIn(page); await page.goto('/owner.html#colleges'); await page.getByRole('button', { name: '+ Add a college' }).click(); const f = page.locator('.ow-sheet'), save = f.getByRole('button', { name: 'Create the college' });
  await f.locator('[name=name]').fill('PSG'); await f.locator('[value=basic]').check({ force: true }); await f.locator('[name=seats]').fill('101'); await f.locator('[value=list]').check({ force: true }); await f.locator('[name=emails]').fill('21CS1\tAsha@x.in\tCSE A\n21CS2\tdevi@x.in\tCSE A\ttrainer'); await save.click(); await expect(f.locator('.msg')).toContainText('up to 100');
  await f.locator('[name=seats]').fill('60'); await expect(f.locator('.cf-sum')).toContainText('Not more than 60 students'); await save.click(); await expect.poll(() => db.saved && db.saved.emails).toEqual([{ email: 'asha@x.in', role: 'student', id: '21CS1', class: 'CSE A' }, { email: 'devi@x.in', role: 'trainer', id: '21CS2', class: 'CSE A' }]); expect(db.saved.who).toBe('list');
});
test('The owner bar is only for the owner', async ({ page }) => {
  const db = await accounts(page); await signedIn(page); await page.goto('/index.html'); await page.waitForTimeout(600); await expect(page.locator('.own-bar')).toHaveCount(0); db.plan = { owner: true, access: true }; await page.goto('/practice/index.html'); await expect(page.locator('.own-bar')).toContainText('Dashboard'); await expect(page.locator('#plan')).toBeHidden();
});
test('How it works for a college: four steps, a tap stops at one', async ({ page }) => {
  await page.goto('/practice/index.html'); const f = page.locator('.sf'); await f.scrollIntoViewIfNeeded(); await expect(f).toHaveAttribute('data-step', '0'); await expect(f).toHaveAttribute('data-step', '1', { timeout: 8000 }); await f.getByRole('button', { name: /Your students sign in/ }).click(); await page.waitForTimeout(5000); await expect(f).toHaveAttribute('data-step', '2'); await expect(page.locator('main')).not.toContainText('type the code');
});
test('One language menu: Python first, and Java, C++ and C have their own first lines', async ({ page }) => {
  await page.goto('/practice/solve.html?question=sample'); await ready(page); const m = page.locator('#sv-langs'); await expect(m.locator('option')).toHaveText(['Python', 'JavaScript', 'Java', 'C++', 'C']); await expect(m).toHaveValue('python');
  for (const [l, t] of [['java', 'static int[] solve(int[] prices, int target)'], ['cpp', 'vector<int> solve(vector<int>& prices, int target)'], ['c', 'int* solve(int* prices, int pricesSize, int target, int* returnSize)']]) { await m.selectOption(l); await expect.poll(() => page.evaluate(() => window.monaco ? monaco.editor.getEditors()[0].getValue() : document.querySelector('.fallback-editor').value)).toContain(t); }
  await page.reload(); await ready(page); await expect(m).toHaveValue('c'); await page.goto('/practice/solve.html?question=sample-aptitude'); await expect(page.locator('#sv-langs')).toBeHidden();
});
test('Java really runs: a right and a wrong answer', async ({ page }) => {
  test.slow(); await page.goto('/practice/solve.html?question=sample'); await ready(page); await page.locator('#sv-langs').selectOption('java'); const code = (x) => 'class Solution { static int[] solve(int[] a, int t) { for (int i = 0; i < a.length; i++) for (int j = i + 1; j < a.length; j++) if (a[i] + a[j] == t' + x + ') return new int[]{i, j}; return new int[0]; } }';
  await write(page, code('')); await page.locator('#sv-send').click(); await expect(page.locator('.sv-win')).toBeVisible({ timeout: 90000 }); await write(page, code(' + 1')); await page.locator('#sv-send').click(); await expect(page.locator('.sv-case')).toContainText('not right yet', { timeout: 60000 }); await write(page, code('').replace('int[0];', 'int[0]')); await page.locator('#sv-send').click(); await expect(page.locator('.sv-err')).toContainText('Line 1:', { timeout: 60000 });
});
test('C++ really runs, also on the compiler page with input', async ({ page }) => {
  test.slow(); await page.goto('/online-cpp-compiler.html'); await expect(page.locator('#status')).toHaveText('Ready', { timeout: 60000 }); await write(page, '#include <iostream>\nint main() { int a, b; std::cin >> a >> b; std::cout << "Sum " << a + b; }'); await page.locator('#run').click(); await page.locator('.wb-in textarea').fill('4 5'); await page.locator('#run').click(); await expect(page.locator('#console')).toContainText('Sum 9', { timeout: 120000 });
});
test('Company styles are all different', async ({ page }) => {
  await page.goto('/practice/index.html'); const sets = await page.evaluate(() => JSON.parse(document.getElementById('iv-data').textContent).sets.map((s) => JSON.stringify([s.levels, s.topics, s.pick]))); expect(new Set(sets).size).toBe(sets.length); expect(sets.length).toBeGreaterThan(8);
});
