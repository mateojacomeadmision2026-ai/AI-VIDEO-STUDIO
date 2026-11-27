import type { Page } from '@playwright/test';

/** Abre la app limpia (sin SW previo ni datos) y espera a que React haya pintado. */
export async function open(page: Page, hash = '#/') {
  await page.goto('/' + hash);
  await page.waitForSelector('#main');
}

export async function waitForSW(page: Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise<void>((r) => navigator.serviceWorker.addEventListener('controllerchange', () => r(), { once: true }));
    }
  });
}
