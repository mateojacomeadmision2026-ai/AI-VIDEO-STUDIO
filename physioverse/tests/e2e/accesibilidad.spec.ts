import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGES = ['/', '/atlas/biceps_braquial', '/especialidades/deportiva', '/ejercicios', '/evaluacion', '/academia', '/casos/caso-tobillo', '/evidencia', '/ajustes'];

for (const path of PAGES) {
  test(`sin infracciones graves de accesibilidad (WCAG 2.x A/AA): ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForTimeout(800);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).exclude('canvas').analyze();
    const serious = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${v.id}: ${v.nodes.length} nodos — ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
  });
}
