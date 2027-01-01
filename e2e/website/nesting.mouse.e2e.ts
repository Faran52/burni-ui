import { expect, test } from 'playwright/test';

import {
  expectInView,
  expectToStay,
  fitToEdge,
  openDemo,
} from '../utils/demoUtils.ts';

const BEHIND = 500;
const AFTER = 100;

test.beforeEach(async ({ page, hasTouch }) => {
  await fitToEdge(page, hasTouch);
});

test('a press beside the list in a dialog closes the list alone', async ({ page }) => {
  const demo = await openDemo(page, 'dialog', 'With select');
  const trigger = demo.getByRole('button', { name: 'Move project' });
  const dialog = page.getByRole('dialog', { name: 'Move project' });
  const region = dialog.getByRole('combobox', { name: 'Region' });
  const list = page.getByRole('listbox', { name: 'Region' });

  await trigger.click();
  await expectInView(dialog);
  await region.click();
  await expectInView(list);

  await dialog
    .getByRole('heading', { name: 'Move project' })
    .click();

  await expect(list).toBeHidden();
  await expectToStay(dialog);

  await region.click();

  await list
    .getByRole('option', { name: 'London' })
    .click();

  await expect(list).toBeHidden();
  await expect(region).toContainText('London');
  await expectToStay(dialog);
  await page.mouse.click(4, 4);
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('a dialog opened from a menu by the mouse hands the focus to the menu button', async ({ page }) => {
  const demo = await openDemo(page, 'menu', 'Opens dialog');
  const trigger = demo.getByRole('button', { name: 'File' });
  const dialog = page.getByRole('dialog', { name: 'File details' });

  await trigger.click();

  await page
    .getByRole('menuitem', { name: 'Details' })
    .click();

  await expectInView(dialog);

  await dialog
    .getByRole('button', { name: 'Done' })
    .click();

  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('the wheel leaves the page behind a dialog where it is', async ({ page }) => {
  const demo = await openDemo(page, 'dialog', 'With select');
  const dialog = page.getByRole('dialog', { name: 'Move project' });
  const region = dialog.getByRole('combobox', { name: 'Region' });
  const list = page.getByRole('listbox', { name: 'Region' });

  const scrolled = async () => {
    return page
      .evaluate(() => {
        return window.scrollY;
      });
  };

  await demo
    .getByRole('button', { name: 'Move project' })
    .click();

  await expectInView(dialog);

  const start = await scrolled();

  await region.click();
  await expectInView(list);
  await page.keyboard.press('Escape');
  await expect(list).toBeHidden();
  await page.mouse.move(4, 720);
  await page.mouse.wheel(0, BEHIND);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.mouse.wheel(0, AFTER);

  // Only the second turn counts: had the first one moved the page, it would end further down.
  await expect.poll(scrolled).toBe(start + AFTER);
});
