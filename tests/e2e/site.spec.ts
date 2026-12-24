import { expect, test } from 'playwright/test';
import { AxeBuilder } from '@axe-core/playwright';

test('finds a problem from signs and plant', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: /Target rings/ }).click();
  await expect(page.locator('#count')).toHaveText('1 possible problem');
  await page.getByRole('button', { name: /Yellow leaf/ }).click();
  await page.getByLabel('Plant').selectOption('Tomato');
  await expect(page.locator('.card:visible h3').first()).toHaveText('Early blight');
  await page.reload();
  await expect(page.locator('.card:visible h3').first()).toHaveText('Early blight');
  await page.getByRole('button', { name: 'Clear all' }).click();
  await expect(page.locator('#count')).toHaveText(/^All \d+ problems$/);
});
test('search says when nothing matches', async ({ page }) => {
  await page.goto('./');
  await page.getByLabel('Search by name').fill('zzzz');
  await expect(page.locator('#count')).toContainText('Nothing matches');
});
test('works without JavaScript', async ({ browser, baseURL }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto(baseURL!);
  await page.locator('a.sign', { hasText: 'Winding trails' }).click();
  await expect(page.locator('.card')).toHaveCount(3);
});
for (const path of [
  '',
  'signs/spots/',
  'problems/coffee-leaf-rust/',
  'problems/citrus-greening/',
  'problems/iron-shortage/',
  'places/',
  'places/bd/',
  'about/',
])
  test(`/${path} is accessible and fits the screen`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
    });
    await page.goto(`./${path}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page: page as never }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
    expect(errors).toEqual([]);
  });
