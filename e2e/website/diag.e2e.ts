import {
  expect,
  type Page,
  test,
  type TestInfo,
} from 'playwright/test';

declare global {
  interface Window {
    diagLog: string[];
  }
}

const dump = async (page: Page, testInfo: TestInfo): Promise<void> => {
  const log = await page
    .evaluate(() => {
      return window.diagLog;
    });

  const head = log
    .slice(0, 110)
    .join(' ');
  const tail = log
    .slice(-25)
    .join(' ');

  console.warn(`DIAG ${testInfo.title} n=${String(log.length)} ${head} ... ${tail}`);
};

test('diag dialog', async ({ page }, testInfo) => {
  await page.addInitScript({ path: 'e2e/website/diag-init.txt' });
  await page.goto('/#/components/dialog');

  const trigger = page
    .locator('.demo')
    .first()
    .getByRole('button', { name: 'Rename project' });

  await trigger.focus();
  await page.keyboard.press('Enter');

  const dialog = page.getByRole('dialog', { name: 'Rename project' });

  try {
    await expect(dialog).toBeVisible({ timeout: 60_000 });
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden({ timeout: 60_000 });
    await expect(trigger).toBeFocused({ timeout: 60_000 });
  }
  finally {
    await dump(page, testInfo);
  }
});

test('diag menu', async ({ page }, testInfo) => {
  await page.addInitScript({ path: 'e2e/website/diag-init.txt' });
  await page.goto('/#/components/menu');

  await page
    .locator('.demo')
    .first()
    .getByRole('button', { name: 'Actions' })
    .focus();

  await page.keyboard.press('Enter');
  const menu = page.getByRole('menu');

  try {
    await expect(menu).toBeVisible({ timeout: 60_000 });
    await expect(menu).toBeFocused({ timeout: 60_000 });
  }
  finally {
    await dump(page, testInfo);
  }
});
