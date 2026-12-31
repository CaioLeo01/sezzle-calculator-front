import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('header keeps the full navigation inside responsive viewports with right padding', async ({ page }) => {
  const monitoringRequests: string[] = [];
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith('/health/')) monitoringRequests.push(path);
  });

  await page.route('**/api/v1/calculations**', async (route) => route.fulfill({
    status: 200,
    json: { items: [], pagination: { limit: 20, offset: 0, total: 0 } },
  }));

  await page.goto('/');
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/favicon.svg');
  expect((await page.request.get('/favicon.svg')).status()).toBe(200);
  for (const width of [320, 335, 360, 390]) {
    await page.setViewportSize({ width, height: 740 });
    const layout = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      brandRight: document.querySelector('header > a')?.getBoundingClientRect().right ?? Infinity,
      navigationLeft: document.querySelector('nav')?.getBoundingClientRect().left ?? -Infinity,
      navigationRight: document.querySelector('nav')?.getBoundingClientRect().right ?? Infinity,
      historyLinkRight: Array.from(document.querySelectorAll('nav a'))[1]?.getBoundingClientRect().right ?? Infinity,
    }));
    expect(layout.scrollWidth, `page should not overflow at ${width}px`).toBeLessThanOrEqual(layout.clientWidth);
    expect(layout.navigationLeft, `brand and navigation should not overlap at ${width}px`).toBeGreaterThanOrEqual(layout.brandRight);
    expect(layout.navigationRight, `navigation should fit at ${width}px`).toBeLessThanOrEqual(layout.clientWidth);
    expect(layout.historyLinkRight, `history link should fit at ${width}px`).toBeLessThanOrEqual(layout.clientWidth);
    expect(layout.clientWidth - layout.navigationRight, `navigation should keep 20px of right padding at ${width}px`).toBeGreaterThanOrEqual(20);
  }

  await expect(page.getByRole('heading', { name: 'Uma conta de cada vez.' })).toBeVisible();
  await page.getByRole('link', { name: 'Histórico' }).click();
  await expect(page.getByRole('heading', { name: 'Histórico' })).toBeVisible();
  expect(monitoringRequests).toEqual([]);
});

test('calculates through the API and the saved result appears in history', async ({ page }) => {
  const records: Array<{ id: number; operation: string; operands: number[]; result: number; createdAt: string }> = [];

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
  await expect(page.getByRole('button', { name: 'Limpar tudo' })).toHaveCount(0);
  await expect(page.getByText('Expressão atual', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Calcular' }).click();
  await expect(page.getByLabel('Visor da calculadora')).toHaveText('5');
  await expect(page.getByRole('status')).toContainText('Cálculo salvo');
  const toastTop = await page.getByRole('status').evaluate((toast) => toast.getBoundingClientRect().top);
  const headerBottom = await page.getByRole('banner').evaluate((header) => header.getBoundingClientRect().bottom);
  expect(toastTop, 'toast should appear below the shared header').toBeGreaterThanOrEqual(headerBottom);

  await page.getByRole('link', { name: /Histórico/ }).click();
  await expect(page.getByRole('link', { name: /Abrir cálculo 1/ })).toContainText('2 + 3');
  await expect(page.getByRole('link', { name: /Abrir cálculo 1/ })).toContainText('= 5');
});

test('calculator view has no WCAG 2.2 AA accessibility violations in light and dark themes', async ({ page }) => {
  await page.route('**/api/v1/calculations**', async (route) => route.fulfill({
    status: 200,
    json: { items: [], pagination: { limit: 20, offset: 0, total: 0 } },
  }));

  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Uma conta de cada vez.' })).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations.map(({ id, impact, nodes }) => ({
      id,
      impact,
      nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
    })), `calculator violations in ${colorScheme} theme`).toEqual([]);
  }
});

test('history view has no WCAG 2.2 AA accessibility violations in light and dark themes', async ({ page }) => {
  await page.route('**/api/v1/calculations**', async (route) => route.fulfill({
    status: 200,
    json: { items: [], pagination: { limit: 10, offset: 0, total: 0 } },
  }));

  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto('/history');
    await expect(page.getByRole('heading', { name: 'Histórico' })).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations.map(({ id, impact, nodes }) => ({
      id,
      impact,
      nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
    })), `history violations in ${colorScheme} theme`).toEqual([]);
  }
});

test('segmented navigation slides smoothly and respects reduced motion', async ({ page }) => {
  await page.route('**/api/v1/calculations**', async (route) => route.fulfill({
    status: 200,
    json: { items: [], pagination: { limit: 20, offset: 0, total: 0 } },
  }));

  await page.goto('/');
  const indicator = page.getByTestId('navigation-indicator');
  const transitionDuration = async () => indicator.evaluate((element) => {
    const value = getComputedStyle(element).transitionDuration.split(',')[0] ?? '0s';
    const duration = Number.parseFloat(value);
    return value.trim().endsWith('ms') ? duration / 1000 : duration;
  });

  expect(await transitionDuration()).toBeGreaterThanOrEqual(0.25);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await transitionDuration()).toBeLessThan(0.05);
});

test('calculator fits a narrow viewport without horizontal or vertical scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/api/v1/calculations**', async (route) => route.fulfill({
    status: 200,
    json: { items: [], pagination: { limit: 20, offset: 0, total: 0 } },
  }));

  await page.goto('/');
  const dimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
    clientHeight: document.documentElement.clientHeight,
    scrollHeight: document.documentElement.scrollHeight,
    keypadBottom: document.querySelector('[aria-label="Teclado da calculadora"]')?.getBoundingClientRect().bottom ?? Infinity,
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
  expect(dimensions.scrollHeight).toBeLessThanOrEqual(dimensions.clientHeight);
  expect(dimensions.keypadBottom).toBeLessThanOrEqual(dimensions.clientHeight);
  await expect(page.getByRole('heading', { name: 'Uma conta de cada vez.' })).toBeVisible();
});

test('brand is Sezzle and the full calculator fits standard desktop and mobile heights', async ({ page }) => {
  const historyItems = Array.from({ length: 12 }, (_, index) => ({
    id: index + 1,
    operation: 'add',
    operands: [index, 2],
    result: index + 2,
    createdAt: '2026-12-31T12:00:00Z',
  }));

  await page.route('**/api/v1/calculations**', async (route) => {
    if (route.request().method() === 'POST') {
      await route.fulfill({
        status: 201,
        json: { id: 1, operation: 'add', operands: [2, 3], result: 5, createdAt: '2026-12-31T12:00:00Z' },
      });
      return;
    }
    await route.fulfill({
      status: 200,
      json: { items: historyItems, pagination: { limit: 20, offset: 0, total: historyItems.length } },
    });
  });

  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Sezzle, ir para calculadora' })).toBeVisible();
  const calculatorBrandX = await page.getByRole('link', { name: 'Sezzle, ir para calculadora' }).evaluate((brand) => brand.getBoundingClientRect().left);

  const headerLayout = await page.getByRole('banner').evaluate((header) => {
    const brand = header.querySelector('a');
    const navigation = header.querySelector('nav');
    const headerBounds = header.getBoundingClientRect();
    const brandBounds = brand?.getBoundingClientRect();
    const navigationBounds = navigation?.getBoundingClientRect();
    return {
      brandInset: brandBounds ? brandBounds.left - headerBounds.left : Infinity,
      navigationInset: navigationBounds ? headerBounds.right - navigationBounds.right : Infinity,
    };
  });
  expect(headerLayout.brandInset).toBeLessThan(60);
  expect(headerLayout.navigationInset).toBeLessThan(60);

  const indicator = page.getByTestId('navigation-indicator');
  const calculatorIndicatorX = await indicator.evaluate((element) => element.getBoundingClientRect().x);
  await page.getByRole('link', { name: 'Histórico' }).click();
  await expect(page.getByRole('link', { name: 'Histórico' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', { name: 'Histórico' })).toBeVisible();
  const historyLayout = await page.evaluate(() => ({
    hasVerticalOverflow: document.documentElement.scrollHeight > document.documentElement.clientHeight,
    brandX: document.querySelector('header a')?.getBoundingClientRect().left ?? Infinity,
    scrollbarGutter: getComputedStyle(document.documentElement).scrollbarGutter,
  }));
  expect(historyLayout.hasVerticalOverflow, 'history content should produce a vertical scrollbar').toBe(true);
  expect(historyLayout.scrollbarGutter, 'layout should reserve scrollbar space on every route').toBe('stable');
  expect(Math.abs(historyLayout.brandX - calculatorBrandX), 'brand should stay aligned when the route changes').toBeLessThan(1);
  await expect.poll(() => indicator.evaluate((element) => element.getBoundingClientRect().x)).toBeGreaterThan(calculatorIndicatorX + 50);
  await page.getByRole('link', { name: 'Calculadora', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Calculadora', exact: true })).toHaveAttribute('aria-current', 'page');

  await page.getByRole('switch', { name: 'Mostrar operações avançadas' }).click();
  await page.getByRole('button', { name: '2', exact: true }).click();
  await page.getByRole('button', { name: 'Adição' }).click();
  await page.getByRole('button', { name: '3', exact: true }).click();
  await page.getByRole('button', { name: 'Calcular' }).click();
  await expect(page.getByRole('status')).toContainText('Cálculo salvo');

  for (const viewport of [{ width: 1366, height: 600 }, { width: 1280, height: 720 }, { width: 390, height: 844 }, { width: 390, height: 667 }]) {
    await page.setViewportSize(viewport);
    const dimensions = await page.evaluate(() => ({
      clientHeight: document.documentElement.clientHeight,
      scrollHeight: document.documentElement.scrollHeight,
      keypadBottom: document.querySelector('[aria-label="Teclado da calculadora"]')?.getBoundingClientRect().bottom ?? Infinity,
      displayBottom: document.querySelector('[aria-label="Visor da calculadora"]')?.parentElement?.getBoundingClientRect().bottom ?? Infinity,
      keypadTop: document.querySelector('[aria-label="Teclado da calculadora"]')?.getBoundingClientRect().top ?? -Infinity,
      calculatorWidth: document.querySelector('[class*="calculatorCard"]')?.getBoundingClientRect().width ?? Infinity,
      calculatorHeight: document.querySelector('[class*="calculatorCard"]')?.getBoundingClientRect().height ?? -Infinity,
    }));
    expect(dimensions.scrollHeight, `page should fit at ${viewport.width}x${viewport.height}`).toBeLessThanOrEqual(dimensions.clientHeight);
    expect(dimensions.keypadBottom, `calculator should fit at ${viewport.width}x${viewport.height}`).toBeLessThanOrEqual(dimensions.clientHeight);
    expect(dimensions.displayBottom, 'expression display should stay above the keypad').toBeLessThan(dimensions.keypadTop);
    expect(dimensions.calculatorHeight, 'calculator should use a portrait proportion').toBeGreaterThan(dimensions.calculatorWidth);
  }
});
