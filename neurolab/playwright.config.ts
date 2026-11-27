import { defineConfig, devices } from '@playwright/test';

// Todos los proyectos usan el Chromium local. Los perfiles de iPhone/iPad EMULAN viewport y táctil;
// no sustituyen a Safari/WebKit real (ver docs/INFORME.md).
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4173', trace: 'off', serviceWorkers: 'allow' },
  webServer: { command: 'node scripts/serve.mjs', url: 'http://localhost:4173', reuseExistingServer: true, timeout: 30_000 },
  projects: [
    { name: 'escritorio', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 900 } }, testIgnore: /dispositivos/ },
    { name: 'dispositivos', testMatch: /dispositivos/, use: { browserName: 'chromium' } },
  ],
});
