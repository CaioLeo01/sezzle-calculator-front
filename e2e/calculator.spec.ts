import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('calculates through the API and the saved result appears in history', async ({ page }) => {
  const records: Array<{ id: number; operation: string; operands: number[]; result: number; createdAt: string }> = [];

  await page.route('**/health/ready', async (route) => route.fulfill({ status: 200, json: { status: 'ok' } }));
  await page.route('**/api/v1/calculations**', async (route) => {
    const request = route.request();
    if (request.method() === 'POST') {
      const body = request.postDataJSON() as { operation: string; operands: number[] };
      const result = body.operation === 'add' ? body.operands[0]! + body.operands[1]! : 30;
      const calculation = { id: records.length + 1, ...body, result, createdAt: '2026-12-31T12:00:00Z' };
      records.unshift(calculation);
      await route.fulfill({ status: 201, json: calculation });
      return;
    }
    await route.fulfill({
      status: 200,
      json: { items: records, pagination: { limit: 20, offset: 0, total: records.length } },
    });
  });

  await page.goto('/');
  await page.getByRole('button', { name: '2', exact: true }).click();
  await page.getByRole('button', { name: 'Adição' }).click();
  await page.getByRole('button', { name: '3', exact: true }).click();
  await page.getByRole('button', { name: 'Calcular' }).click();
  await expect(page.getByLabel('Visor da calculadora')).toHaveText('5');

  await page.getByRole('link', { name: /Histórico/ }).click();
  await expect(page.getByRole('link', { name: /Abrir cálculo 1/ })).toContainText('2 + 3');
  await expect(page.getByRole('link', { name: /Abrir cálculo 1/ })).toContainText('= 5');
});

test('calculator view has no critical or serious accessibility violations', async ({ page }) => {
  await page.route('**/health/ready', async (route) => route.fulfill({ status: 200, json: { status: 'ok' } }));
  await page.route('**/api/v1/calculations**', async (route) => route.fulfill({
    status: 200,
    json: { items: [], pagination: { limit: 20, offset: 0, total: 0 } },
  }));

  await page.goto('/');
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(results.violations.filter((violation) => ['critical', 'serious'].includes(violation.impact ?? ''))).toEqual([]);
});

test('calculator reflows to a narrow viewport without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/health/ready', async (route) => route.fulfill({ status: 200, json: { status: 'ok' } }));
  await page.route('**/api/v1/calculations**', async (route) => route.fulfill({
    status: 200,
    json: { items: [], pagination: { limit: 20, offset: 0, total: 0 } },
  }));

  await page.goto('/');
  const dimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
  await expect(page.getByRole('heading', { name: 'Uma conta de cada vez.' })).toBeVisible();
});
