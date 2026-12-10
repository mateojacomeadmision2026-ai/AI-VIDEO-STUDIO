import { expect, test } from '@playwright/test';

/**
 * Flujo completo: abrir → iniciar caso → leer historia → pedir prueba → obtener resultado →
 * proponer diagnóstico → terminar → revisar evaluación → guardar progreso → recargar y recuperar.
 */
test('flujo completo del caso de enseñanza con persistencia', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Cada síntoma es una pista.' })).toBeVisible();
  await page.getByRole('link', { name: 'Caso de enseñanza' }).click();

  await expect(page.getByRole('heading', { name: 'Motivo de consulta' })).toBeVisible();
  await page.getByRole('button', { name: 'Comenzar la atención' }).click();

  // Anamnesis
  await page.getByRole('button', { name: /¿Cómo es la tos\?/ }).click();
  await expect(page.getByText(/flema espesa, de color como óxido/)).toBeVisible();

  // Persistencia a mitad de caso: recargar y recuperar.
  await page.waitForTimeout(600);
  await page.reload();
  await expect(page.getByText(/flema espesa, de color como óxido/)).toBeVisible();

  await page.getByRole('button', { name: /¿Cómo empezó\?/ }).click();
  await page.getByRole('button', { name: /cirugías, viajes largos/ }).click();

  // Exploración
  await page.getByRole('tab', { name: /Exploración/ }).click();
  await page.getByRole('button', { name: /Auscultación pulmonar/ }).click();
  await expect(page.getByText(/Crepitantes inspiratorios/)).toBeVisible();

  // Pruebas: solicitar radiografía y esperar el resultado.
  await page.getByRole('tab', { name: /Pruebas/ }).click();
  await page.getByRole('button', { name: 'Solicitar Radiografía de tórax' }).click();
  await expect(page.getByText(/Disponible en/)).toBeVisible();
  await page.getByRole('button', { name: 'Próximo resultado' }).click();
  await page.getByRole('button', { name: 'Ver resultado' }).click();
  await expect(page.getByText(/Consolidación alveolar con broncograma/)).toBeVisible();
  await expect(page.getByRole('img', { name: /Radiografía de tórax esquemática/ })).toBeVisible();

  // Pizarra
  await page.getByRole('tab', { name: 'Pizarra' }).click();
  await page.getByRole('combobox').selectOption({ label: 'Neumonía adquirida en la comunidad (lóbulo inferior derecho)' });
  await page.getByRole('button', { name: 'Añadir' }).click();
  await page.getByRole('button', { name: /Consolidación/ }).first().click();
  await page.getByRole('button', { name: 'Apoya' }).click();
  await expect(page.getByText(/＋/)).toBeVisible();

  // Diagnóstico
  await page.getByRole('button', { name: 'Formular diagnóstico' }).click();
  await page.getByRole('radio', { name: 'Neumonía adquirida en la comunidad (lóbulo inferior derecho)' }).check();
  await page.getByRole('checkbox', { name: 'Tromboembolismo pulmonar' }).check();
  await page.getByRole('button', { name: 'Confirmar diagnóstico' }).click();

  // Manejo
  await expect(page.getByText('Fase de manejo')).toBeVisible();
  for (const name of [/Oxígeno suplementario/, /Antibiótico empírico/, /Ingreso en sala/]) {
    await page.getByRole('listitem').filter({ hasText: name }).getByRole('button', { name: 'Realizar' }).click();
  }
  await page.getByRole('button', { name: 'Terminar caso' }).click();
  await page.getByRole('button', { name: 'Sí, terminar' }).click();

  // Evaluación
  const report = page.getByTestId('informe');
  await expect(report).toBeVisible();
  await expect(report.getByText('Diagnóstico correcto: Neumonía adquirida en la comunidad (lóbulo inferior derecho)')).toBeVisible();
  await expect(report.getByRole('heading', { name: 'Revisión de pistas' })).toBeVisible();

  // Progreso guardado y recuperado tras recargar.
  await page.goto('/#/carrera');
  await expect(page.getByText('Casos jugados').locator('..')).toContainText('1');
  await page.reload();
  await expect(page.getByText('Casos jugados').locator('..')).toContainText('1');
  await expect(page.getByRole('heading', { name: /Logros/ })).toBeVisible();

  expect(errors).toEqual([]);
});

test('una urgencia sin tratamiento se deteriora y lo explica', async ({ page }) => {
  await page.goto('/#/caso/crisis-asmatica');
  await page.getByRole('button', { name: 'Comenzar la atención' }).click();
  const wait = page.getByRole('button', { name: 'Esperar 10 min' });
  for (let i = 0; i < 6 && (await wait.isEnabled()); i++) await wait.click();
  await expect(page.getByText('El paciente se ha deteriorado (simulación)')).toBeVisible();
  await expect(wait).toBeDisabled();
  // Aun así puede diagnosticar para recibir el informe formativo.
  await page.getByRole('button', { name: 'Formular diagnóstico' }).click();
  await page.getByRole('radio', { name: 'Crisis asmática grave' }).check();
  await page.getByRole('button', { name: 'Confirmar diagnóstico' }).click();
  await page.getByRole('button', { name: 'Terminar caso' }).click();
  await page.getByRole('button', { name: 'Sí, terminar' }).click();
  await expect(page.getByText('Evolución desfavorable en la simulación')).toBeVisible();
});
