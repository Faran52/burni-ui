import {
  expect,
  type Locator,
  type Page,
  test,
} from 'playwright/test';

const openFirstDemo = async (page: Page, slug: string): Promise<Locator> => {
  await page.goto(`/#/components/${slug}`);

  return page
    .locator('.demo')
    .first();
};

test('Escape closes a dialog and gives the focus back', async ({ page }) => {
  const demo = await openFirstDemo(page, 'dialog');
  const trigger = demo.getByRole('button', { name: 'Rename project' });

  await trigger.focus();
  await page.keyboard.press('Enter');

  const dialog = page.getByRole('dialog', { name: 'Rename project' });

  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('a menu runs the item the arrow keys reach', async ({ page }) => {
  const demo = await openFirstDemo(page, 'menu');

  await demo
    .getByRole('button', { name: 'Actions' })
    .focus();

  await page.keyboard.press('Enter');
  const rename = page.getByRole('menuitem', { name: /Rename/u });

  await expect(rename).toBeVisible();

  const menu = page.getByRole('menu');

  await expect(menu).toBeFocused();
  await page.keyboard.press('End');

  const remove = page.getByRole('menuitem', { name: /Delete/u });

  await expect(remove).toHaveAttribute('data-highlighted');
  await page.keyboard.press('Enter');

  const answer = demo.getByText('You chose delete.');

  await expect(answer).toBeVisible();
});

test('a select takes the option that is typed', async ({ page }) => {
  const demo = await openFirstDemo(page, 'select');
  const region = demo.getByRole('combobox', { name: 'Region' });

  await region.focus();
  await page.keyboard.press('Enter');
  const virginia = page.getByRole('option', { name: 'Virginia' });

  await expect(virginia).toBeVisible();
  await page.keyboard.type('Vir');
  await page.keyboard.press('Enter');

  await expect(region).toContainText('Virginia');
});

test('the arrow keys move between tabs', async ({ page }) => {
  const demo = await openFirstDemo(page, 'tabs');

  await demo
    .getByRole('tab', { name: 'Overview' })
    .focus();

  await page.keyboard.press('ArrowRight');

  const runs = demo.getByRole('tab', { name: 'Runs' });
  const panel = demo.getByText('What it has done.');

  await expect(runs).toBeFocused();
  await expect(panel).toBeVisible();
});

test('a disclosure opens from the keyboard', async ({ page }) => {
  const demo = await openFirstDemo(page, 'disclosure');
  const summary = demo.getByRole('button', { name: 'Show the details' });

  await summary.focus();
  await page.keyboard.press('Enter');

  await expect(summary).toHaveAttribute('aria-expanded', 'true');
  const details = demo.getByText('It took 4 minutes on 2 machines.');

  await expect(details).toBeVisible();
});
