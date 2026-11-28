import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 45_000,
  fullyParallel: false,
  workers: 2,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4173/', trace: 'off', locale: 'es-ES', serviceWorkers: 'allow' },
  webServer: { command: 'npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173/', reuseExistingServer: true, timeout: 60_000 },
  projects: [
    { name: 'escritorio', use: { browserName: 'chromium', viewport: { width: 1366, height: 860 } } },
    { name: 'iphone', testMatch: /responsive|a11y/, use: { ...devices['iPhone 13'], browserName: 'chromium' } },
    { name: 'ipad', testMatch: /responsive|a11y/, use: { ...devices['iPad (gen 7)'], browserName: 'chromium' } },
  ],
});
