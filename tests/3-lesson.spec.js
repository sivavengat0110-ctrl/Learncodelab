const { test, expect, order, done, solve } = require('./helpers');
const ready = (page) => expect(page.locator('#status')).toHaveText(/Ready|Done/, { timeout: 45000 });

test('A lesson: example, quiz, run, and finish turns green', async ({ page }) => {
  test.slow(); const n = order('dsa').findIndex((l) => l.id === 'dsa/stacks'); await done(page, 'dsa', n); await page.goto('/dsa/stacks.html'); await ready(page);
  const quiz = page.locator('.quiz'); await quiz.getByRole('button', { name: 'A', exact: true }).click(); await expect(quiz).toContainText('Not this one'); await quiz.getByRole('button', { name: 'C', exact: true }).click(); await expect(quiz).toContainText('Correct');
  await page.locator('.ex-run').first().click(); await expect(page.locator('#output, .console').first()).not.toBeEmpty({ timeout: 90000 }); await solve(page); await expect(page.locator('.steps a[aria-current]')).toHaveClass(/done/); await page.goto('/dashboard.html'); await expect(page.locator('[data-sum=lessons]')).toContainText(n + 1 + ' /');
});
test('An example is not marked, but the answer counts even when it is written into the example', async ({ page }) => {
  test.slow(); const n = order('dsa').findIndex((l) => l.id === 'dsa/stacks'); await done(page, 'dsa', n); await page.goto('/dsa/stacks.html'); await ready(page);
  await page.locator('.ex-run').first().click(); await expect(page.locator('.wb-out')).toContainText(/\bb\b/, { timeout: 90000 }); await expect(page.locator('#result')).toBeHidden();
  await page.evaluate(() => { const e = monaco.editor.getEditors()[0]; e.setValue(e.getValue() + '\nprint("changed")'); }); await page.locator('#run').click(); await expect(page.locator('.ex-note')).toContainText('This is still the example');
  await solve(page); await expect(page.locator('.ex-note')).toBeHidden();
});
test('Python runs in the browser', async ({ page }) => {
  test.slow(); await done(page, 'python', 1); await page.goto('/python/print-and-variables.html'); await ready(page); await page.locator('#run').click(); await expect(page.locator('#output, .console').first()).toContainText('Asha', { timeout: 90000 });
});
test('SQL compiler gives an answer', async ({ page }) => {
  await page.goto('/online-sql-compiler.html'); await ready(page); await page.locator('#run').click(); await expect(page.locator('.wb-out')).toContainText(/\w/, { timeout: 45000 });
});
test('An endless loop in JavaScript is stopped and the page still works', async ({ page }) => {
  test.slow(); await page.goto('/online-javascript-compiler.html'); await ready(page); await page.evaluate(() => monaco.editor.getEditors()[0].setValue('while (true) {}')); await page.locator('#run').click(); await expect(page.locator('.wb-out')).toContainText('it was stopped', { timeout: 40000 });
  await page.evaluate(() => monaco.editor.getEditors()[0].setValue('for (let i = 1; i < 4; i++) console.log("line " + i)')); await page.locator('#run').click(); await expect(page.locator('.wb-out')).toContainText('line 3');
});
test('An endless loop in Python is stopped', async ({ page }) => {
  test.slow(); await done(page, 'python'); await page.goto('/python/while-loops.html'); await ready(page); await page.evaluate(() => monaco.editor.getEditors()[0].setValue('while True:\n    pass')); await page.locator('#run').click(); await expect(page.locator('.wb-out')).toContainText('it was stopped', { timeout: 120000 });
});
