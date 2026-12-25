// Playwright tests of the finished website in the "site" folder.
// First time:  npm install   and then   npx playwright install chromium
// Run all:     npm test      (or press the play button in the Testing panel of VS Code)
const { defineConfig, devices } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './tests', timeout: 60000, fullyParallel: true, retries: 1, reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://localhost:5599', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'computer', use: { ...devices['Desktop Chrome'] }, testIgnore: /phone/ },
    { name: 'phone', use: { ...devices['Pixel 7'] }, testMatch: /phone/ }
  ],
  webServer: { command: 'node tests/server.js', url: 'http://localhost:5599', reuseExistingServer: true }
});
