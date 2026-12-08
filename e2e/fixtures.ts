import { test as base, expect } from '@playwright/test';

/** Falla la prueba si la página lanza un error no capturado. */
export const test = base.extend<{ pageErrors: string[] }>({
  pageErrors: [async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await use(errors);
    expect(errors, `Errores de página: ${errors.join(' | ')}`).toEqual([]);
  }, { auto: true }],
});
export { expect };
