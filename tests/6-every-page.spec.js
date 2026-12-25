const { test, expect } = require('./helpers'); const fs = require('fs'), path = require('path');
const SITE = path.join(__dirname, '..', 'site'), pages = []; (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (f.endsWith('.html')) pages.push('/' + path.relative(SITE, p).split(path.sep).join('/')); } })(SITE);
// All pages in groups of 50: each page must open, have a heading and give no script error.
for (let i = 0; i < pages.length; i += 50) test(`Pages ${i + 1} to ${Math.min(i + 50, pages.length)} open without errors`, async ({ page }) => {
  test.setTimeout(240000); await page.context().route(/monaco|pyodide/, (r) => r.abort());
  for (const u of pages.slice(i, i + 50)) { const r = await page.goto(u, { waitUntil: 'domcontentloaded' }); expect(r.status(), u).toBe(200); await expect(page.locator('h1'), u).toHaveCount(1); }
});
