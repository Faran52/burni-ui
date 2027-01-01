import { expect, test } from 'playwright/test';

import {
  expectAt,
  expectInView,
  fitToEdge,
  openDemo,
  tapOutside,
} from '../utils/demoUtils.ts';

const SIDES = [
  'top',
  'right',
  'bottom',
  'left',
] as const;

test.beforeEach(async ({ page, hasTouch }) => {
  await fitToEdge(page, hasTouch);
});

test('an alert dialog is answered by touch', async ({ page }) => {
  const demo = await openDemo(page, 'alert-dialog', 'With list');
  const layer = page.getByRole('alertdialog', { name: 'Delete three runs?' });

  const open = async () => {
    await demo
      .getByRole('button', { name: 'Clear old runs' })
      .tap();

    await expectInView(layer);
  };

  await open();
  await tapOutside(page, 4, 4);
  await expect(layer).toBeHidden();
  await open();

  await layer
    .getByRole('button', { name: 'Keep them' })
    .tap();

  await expect(layer).toBeHidden();
});

test('a drawer fits a phone and closes by touch', async ({ page }) => {
  const demo = await openDemo(page, 'drawer', 'Bottom');
  const layer = page.getByRole('dialog', { name: 'Share this run' });

  const open = async () => {
    await demo
      .getByRole('button', { name: 'Share' })
      .tap();

    await expectInView(layer);
  };

  await open();

  await layer
    .getByRole('button', { name: 'Close' })
    .tap();

  await expect(layer).toBeHidden();
  await open();
  await tapOutside(page, 160, 20);
  await expect(layer).toBeHidden();
});

for (const side of SIDES) {
  test(`a popover meant for the ${side} finds room on a phone`, async ({ page }) => {
    const demo = await openDemo(page, 'popover', 'Placement');
    const trigger = demo.getByRole('button', { name: side });
    const layer = page.getByRole('dialog', { name: `On the ${side}` });

    // At the edge of the screen the popover opens towards, where it has to turn round.
    await trigger
      .evaluate((element, atTop) => {
        element.scrollIntoView({
          block: atTop ? 'start' : 'end',
          behavior: 'instant',
        });
      }, side === 'top');

    await trigger.tap();
    await expectInView(layer);

    await layer
      .getByRole('button', { name: 'Close' })
      .tap();

    await expect(layer).toBeHidden();
  });
}

test('a tap presses a button and leaves no tooltip behind', async ({ page }) => {
  await page.clock.install();

  const demo = await openDemo(page, 'tooltip', 'Basic');
  const tip = page.getByRole('tooltip');

  await demo
    .getByRole('button', { name: 'Delete run' })
    .tap();

  await page.clock.runFor(1000);
  await expect(tip).toBeHidden();
});

test('a tap follows the link of a hover card', async ({ page }) => {
  const demo = await openDemo(page, 'hover-card', 'Person');

  await demo
    .getByRole('link', { name: 'Ada Lovelace' })
    .tap();

  await expect(page).toHaveURL(/components\/avatar$/u);
});

test('a floating panel fits a phone and closes by touch', async ({ page }) => {
  const demo = await openDemo(page, 'floating-panel', 'Basic');
  const panel = page.getByRole('dialog', { name: 'Build log' });

  await demo
    .getByRole('button', { name: 'Build log' })
    .tap();

  await expectInView(panel);

  await panel
    .getByRole('button', { name: 'Close' })
    .tap();

  await expect(panel).toBeHidden();
});

test('a tour is walked by touch', async ({ page }) => {
  const demo = await openDemo(page, 'tour', 'Basic');
  const second = page.getByRole('dialog', { name: 'Start a run' });
  const welcome = page.getByRole('dialog', { name: 'Welcome' });

  await demo
    .getByRole('button', { name: 'Show me round' })
    .tap();

  await expectInView(welcome);

  await welcome
    .getByRole('button', { name: 'Next' })
    .tap();

  await expectInView(second);

  await second
    .getByRole('button', { name: 'Skip' })
    .tap();

  await expect(second).toBeHidden();
});

test('a long press opens the context menu', async ({ page }) => {
  const demo = await openDemo(page, 'context-menu', 'Basic');
  const card = demo.getByText('Right click this card.');
  const menu = page.getByRole('menu', { name: 'Run actions' });
  const answer = demo.getByText('You chose copy.');

  await card.scrollIntoViewIfNeeded();

  const box = await card.boundingBox();
  const finger = {
    x: (box?.x ?? 0) + 40,
    y: (box?.y ?? 0) + 10,
  };

  // Playwright's touchscreen only taps, so the finger that stays down is an event.
  await card.dispatchEvent('pointerdown', {
    pointerType: 'touch',
    isPrimary: true,
    clientX: finger.x,
    clientY: finger.y,
  });

  await expectInView(menu);
  await expectAt(menu, finger);

  await card.dispatchEvent('pointerup', { pointerType: 'touch' });

  await menu
    .getByRole('menuitem', { name: 'Copy path' })
    .tap();

  await expect(answer).toBeVisible();
});
