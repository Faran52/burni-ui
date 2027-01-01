import { readdirSync } from 'node:fs';
import { basename } from 'node:path';

import {
  expect,
  type Page,
  test,
} from 'playwright/test';

const DEMOS = new URL('../../apps/website/src/demos/', import.meta.url);

const slugs = readdirSync(DEMOS)
  .map((file) => {
    return basename(file, '.tsx');
  });

const opens = async (page: Page, slug: string): Promise<void> => {
  const errors: string[] = [];

  page
    .on('pageerror', (error) => {
      errors.push(error.message);
    });

  page
    .on('console', (message) => {
      if (message.type() === 'error') {
        errors.push(message.text());
      }
    });

  await page.goto(`/#/components/${slug}`);

  const title = page.getByRole('heading', { level: 1 });
  const demo = page
    .locator('.demo')
    .first();
  const api = page
    .locator('.api')
    .first();

  await expect(title).toBeVisible();
  await expect(demo).toBeVisible();
  await expect(api).toBeAttached();

  expect(errors).toEqual([]);
};

for (const slug of slugs) {
  test(`the built page of ${slug} opens with no error`, async ({ page }) => {
    await opens(page, slug);
  });
}
