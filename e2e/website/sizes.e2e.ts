import { readdirSync } from 'node:fs';
import { basename } from 'node:path';

import { expect, test } from 'playwright/test';

import { watchErrors } from '../utils/errorUtils.ts';
import { expectSoundLayout } from '../utils/layoutUtils.ts';

const DEMOS = new URL('../../apps/website/src/demos/', import.meta.url);

const slugs = readdirSync(DEMOS)
  .map((file) => {
    return basename(file, '.tsx');
  });

// One width on each side of the breakpoints: 560px in the kit, 48rem, 60rem and 76rem in the site.
const PHONES = [
  [320, 568],
  [375, 667],
  [640, 360],
] as const;

const WINDOWS = [
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
  [2560, 1440],
] as const;

for (const slug of slugs) {
  test(`the page of ${slug} holds together at every width`, async ({ page, hasTouch }) => {
    const errors = watchErrors(page);
    const sizes = hasTouch ? PHONES : WINDOWS;
    const [first] = sizes;

    await page.setViewportSize({
      width: first[0],
      height: first[1],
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

    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await expectSoundLayout(page, `${slug} at ${String(width)}`);
    }

    expect(errors).toEqual([]);
  });
}
