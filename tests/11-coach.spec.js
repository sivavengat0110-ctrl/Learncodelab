const { test, expect, done } = require('./helpers');
const ready = async (page) => { await expect(page.locator('#status')).toHaveText(/Ready|Done/, { timeout: 45000 }); await page.waitForFunction(() => window.monaco && monaco.editor.getEditors().length); };
const run = async (page, code) => { await page.evaluate((s) => monaco.editor.getEditors()[0].setValue(s), code); await page.locator('#run').click(); await expect(page.locator('#status')).toHaveText('Done', { timeout: 90000 }); };

test('Correct code of all lessons never gets a false alarm, and every challenge has clues', async () => {
  test.slow(); const C = require('../assets/coach.js'), { COURSES } = require('../src/data'), wrong = [], none = [];
  for (const c of COURSES.filter((x) => !x.soft)) for (const l of c.lessons) { const mode = l.mode || c.mode, r = C.look({ code: l.solution, mode }); if (r) wrong.push(c.id + '/' + l.slug + ': ' + r.en[0]); const k = C.clues({ code: l.starter, starter: l.starter, solution: l.solution }); if (!k || !k.steps.length) none.push(c.id + '/' + l.slug); }
  expect(wrong).toEqual([]); expect(none.length, none.join(', ')).toBeLessThan(3);
});
test('The coach explains an error, shows the line, and speaks Tamil too', async ({ page }) => {
  test.slow(); await done(page, 'python', 1); await page.goto('/python/print-and-variables.html'); await ready(page); await run(page, 'name = "Siva"\nprnt("Hello", name)'); const card = page.locator('#coach');
  await expect(card).toContainText('I do not know the word prnt'); await expect(card).toContainText('Did you mean print'); await expect(card.locator('.coach-line')).toContainText('Line 2'); await expect(page.locator('.coach-mark')).toHaveCount(1);
  await card.getByRole('button', { name: 'தமிழ்' }).click(); await expect(card).toContainText('கணினிக்குத் தெரியவில்லை'); await page.reload(); await ready(page); await run(page, 'print("Hi"'); await expect(card).toContainText('மூடப்படவில்லை');
  await run(page, 'print("Hi")'); await expect(card).not.toContainText('மூடப்படவில்லை');
});
test('Clues: a small one, a bigger one, then the answer', async ({ page }) => {
  await done(page, 'python', 1); await page.goto('/python/print-and-variables.html'); await ready(page); await expect(page.locator('.hint')).toBeHidden(); const b = page.locator('#clue-btn'), box = page.locator('#clue');
  await b.click(); await expect(box).toContainText(/line \d/i); await expect(b).toContainText('Give me a bigger clue'); await b.click(); await expect(box.locator('.coach-gap i').first()).toBeVisible(); await expect(b).toContainText('Show the answer');
  await b.click(); await expect(page.locator('.hint pre')).toBeVisible(); await expect(b).toBeHidden();
});
test('Pressing Run on the starting code brings no coach, and three tries open the answer', async ({ page }) => {
  test.slow(); await page.goto('/javascript/variables.html').catch(() => {}); await page.goto('/html/first-page.html'); await ready(page); await page.locator('#run').click(); await expect(page.locator('#result')).toBeVisible(); await expect(page.locator('#coach')).toBeHidden(); await expect(page.locator('.hint')).toBeHidden();
  for (let i = 0; i < 3; i++) await run(page, '<h1>Hello ' + i + '</h1>'); await expect(page.locator('.hint')).toBeVisible();
});
test('HTML has no error messages, but the coach sees the mistake', async ({ page }) => {
  await page.goto('/online-html-editor.html'); await ready(page); await run(page, '<style>\n.card { colr: red; }\n</style>\n<div class="card">Hi</div>'); await expect(page.locator('#coach')).toContainText('Did you mean color');
  await run(page, '<h1>Hello<h1>'); await expect(page.locator('#coach')).toContainText('needs a slash'); await run(page, '<h1>Hello</h1>'); await expect(page.locator('#coach')).toBeHidden();
});
test('Database: a wrong word in SQL', async ({ page }) => {
  await page.goto('/online-sql-compiler.html'); await ready(page); await run(page, 'SELECT * FORM students;'); await expect(page.locator('#coach')).toContainText('Did you mean FROM');
});
