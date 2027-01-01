import { expect, test } from 'playwright/test';

import {
  expectInView,
  expectToStay,
  fitToEdge,
  openDemo,
  tapOutside,
} from '../utils/demoUtils.ts';

test.beforeEach(async ({ page, hasTouch }) => {
  await fitToEdge(page, hasTouch);
});

test('a list in a dialog is opened, left and answered by touch', async ({ page }) => {
  const demo = await openDemo(page, 'dialog', 'With select');
  const dialog = page.getByRole('dialog', { name: 'Move project' });
  const region = dialog.getByRole('combobox', { name: 'Region' });
  const list = page.getByRole('listbox', { name: 'Region' });

  await demo
    .getByRole('button', { name: 'Move project' })
    .tap();

  await expectInView(dialog);
  await region.tap();
  await expectInView(list);

  await dialog
    .getByRole('heading', { name: 'Move project' })
    .tap();

  await expect(list).toBeHidden();
  await expectToStay(dialog);
  await region.tap();

  await list
    .getByRole('option', { name: 'London' })
    .tap();

  await expect(list).toBeHidden();
  await expect(region).toContainText('London');
  await expectToStay(dialog);
  await tapOutside(page, 4, 4);
  await expect(dialog).toBeHidden();
});

test('a dialog opens from a menu by touch', async ({ page }) => {
  const demo = await openDemo(page, 'menu', 'Opens dialog');
  const dialog = page.getByRole('dialog', { name: 'File details' });

  await demo
    .getByRole('button', { name: 'File' })
    .tap();

  await page
    .getByRole('menuitem', { name: 'Details' })
    .tap();

  await expectInView(dialog);

  await dialog
    .getByRole('button', { name: 'Done' })
    .tap();

  await expect(dialog).toBeHidden();
});
