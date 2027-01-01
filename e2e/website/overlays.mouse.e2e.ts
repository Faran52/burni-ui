import { expect, test } from 'playwright/test';

import {
  expectAt,
  expectBeside,
  expectInView,
  expectSettled,
  fitToEdge,
  openDemo,
} from '../utils/demoUtils.ts';

const DRAWERS = [
  [
    'Start',
    'Browse projects',
    'Projects',
  ],
  [
    'Bottom',
    'Share',
    'Share this run',
  ],
  [
    'Top',
    'What is new',
    'What is new',
  ],
  [
    'Basic',
    'Run details',
    'Run details',
  ],
] as const;

const SIDES = [
  'top',
  'right',
  'bottom',
  'left',
] as const;

test.beforeEach(async ({ page, hasTouch }) => {
  await fitToEdge(page, hasTouch);
});

test('a button pressed by the mouse takes the focus and shows no ring', async ({ page }) => {
  const demo = await openDemo(page, 'button', 'Variants');
  const button = demo.getByRole('button', { name: 'Preview' });

  await button.click();
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS('outline-style', 'none');
});

test('an alert dialog closes on a press outside and on its answer', async ({ page }) => {
  const demo = await openDemo(page, 'alert-dialog', 'Basic');
  const trigger = demo.getByRole('button', { name: 'Delete project' });
  const layer = page.getByRole('alertdialog', { name: 'Delete this project?' });

  await trigger.click();
  await expectInView(layer);
  await page.mouse.click(4, 4);
  await expect(layer).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();

  await layer
    .getByRole('button', { name: 'Delete' })
    .click();

  await expect(layer).toBeHidden();
  await expect(trigger).toBeFocused();
});

for (const [
  title,
  opener,
  name,
] of DRAWERS) {
  test(`the drawer of ${title} comes into view and leaves by its button and a press outside`, async ({ page }) => {
    const demo = await openDemo(page, 'drawer', title);
    const trigger = demo.getByRole('button', { name: opener });
    const layer = page.getByRole('dialog', { name });
    const middle = {
      x: 1280,
      y: 720,
    };

    await trigger.click();
    await expectInView(layer);

    await layer
      .getByRole('button', { name: 'Close' })
      .click();

    await expect(layer).toBeHidden();
    await expect(trigger).toBeFocused();

    await trigger.click();
    await expectInView(layer);
    await page.mouse.click(middle.x, middle.y);
    await expect(layer).toBeHidden();
    await expect(trigger).toBeFocused();
  });
}

test('a drawer is thrown away by its head', async ({ page }) => {
  const demo = await openDemo(page, 'drawer', 'Bottom');
  const layer = page.getByRole('dialog', { name: 'Share this run' });
  const heading = layer.getByRole('heading', { name: 'Share this run' });

  await demo
    .getByRole('button', { name: 'Share' })
    .click();

  await expectInView(layer);
  await heading.hover();
  await page.mouse.down();

  const box = await heading.boundingBox();

  // Firefox drops a move that ends outside the window.
  await page.mouse.move(box?.x ?? 0, 1430, { steps: 8 });
  await page.mouse.up();
  await expect(layer).toBeHidden();
});

for (const side of SIDES) {
  test(`a popover on the ${side} opens in view and a press outside closes it`, async ({ page }) => {
    const demo = await openDemo(page, 'popover', 'Placement');
    const trigger = demo.getByRole('button', { name: side });
    const layer = page.getByRole('dialog', { name: `On the ${side}` });

    await trigger.click();
    await expectInView(layer);
    await expectBeside(layer, trigger, side);

    await page
      .getByRole('heading', { level: 1 })
      .click();

    await expect(layer).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test(`a tooltip on the ${side} follows the pointer`, async ({ page }) => {
    const demo = await openDemo(page, 'tooltip', 'Placement');
    const trigger = demo.getByRole('button', { name: side });
    const tip = page.getByRole('tooltip', { name: `On the ${side}` });

    await trigger.hover();
    await expectInView(tip);
    await expectBeside(tip, trigger, side);
    await page.mouse.move(4, 4);
    await expect(tip).toBeHidden();
  });
}

test('the pointer reaches the link inside an interactive tooltip', async ({ page }) => {
  const demo = await openDemo(page, 'tooltip', 'Interactive');
  const limits = page.getByRole('link', { name: 'See the limits' });

  await demo
    .getByRole('button', { name: 'Quota' })
    .hover();

  await expectInView(limits);
  await page.clock.install();
  await limits.hover();
  await page.clock.runFor(1000);
  await expect(limits).toBeVisible();
  await page.mouse.move(4, 4);
  await expect(limits).toBeHidden();
});

test('a hover card stays while the pointer is on it', async ({ page }) => {
  const demo = await openDemo(page, 'hover-card', 'Person');
  const card = page.getByText('Twelve runs this week');

  await demo
    .getByRole('link', { name: 'Ada Lovelace' })
    .hover();

  await expectInView(card);
  await page.clock.install();
  await card.hover();
  await page.clock.runFor(1000);
  await expect(card).toBeVisible();
  await page.mouse.move(4, 4);
  await expect(card).toBeHidden();
});

test('a floating panel is dragged, folded, filled and closed by the mouse', async ({ page }) => {
  const demo = await openDemo(page, 'floating-panel', 'Basic');
  const trigger = demo.getByRole('button', { name: 'Build log' });
  const panel = page.getByRole('dialog', { name: 'Build log' });
  const words = panel.getByText('Twelve of forty files are done.');

  const press = async (name: string) => {
    await panel
      .getByRole('button', { name })
      .click();
  };

  const width = async () => {
    const box = await panel.boundingBox();

    return box?.width;
  };

  await trigger.click();
  await expectInView(panel);
  await expectSettled(panel);

  const before = await panel.boundingBox();

  await panel
    .getByRole('heading', { name: 'Build log' })
    .hover();

  await page.mouse.down();
  await page.mouse.move(300, 300, { steps: 8 });
  await page.mouse.up();

  const moved = expect
    .poll(async () => {
      const box = await panel.boundingBox();

      return box?.x;
    });

  await moved.toBeLessThan(before?.x ?? 0);

  await press('Minimise');
  await expect(words).not.toBeInViewport();
  await press('Restore');
  await expect(words).toBeInViewport();
  await press('Maximise');

  const filled = expect.poll(width);

  await filled.toBeGreaterThan(2500);
  await press('Restore');

  const restored = expect.poll(width);

  await restored.toBe(before?.width);
  await press('Close');
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('a tour is walked by its buttons and a press outside does not end it', async ({ page }) => {
  const demo = await openDemo(page, 'tour', 'Basic');
  const trigger = demo.getByRole('button', { name: 'Show me round' });
  const welcome = page.getByRole('dialog', { name: 'Welcome' });
  const second = page.getByRole('dialog', { name: 'Start a run' });
  const third = page.getByRole('dialog', { name: 'Watch it work' });

  await trigger.click();
  await expectInView(welcome);
  await page.mouse.click(4, 4);

  await welcome
    .getByRole('button', { name: 'Next' })
    .click();

  await expectInView(second);

  await second
    .getByRole('button', { name: 'Next' })
    .click();

  await expectInView(third);

  await third
    .getByRole('button', { name: 'Done' })
    .click();

  await expect(third).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('a right click opens the context menu where the pointer is', async ({ page }) => {
  const demo = await openDemo(page, 'context-menu', 'Basic');
  const card = demo.getByText('Right click this card.');
  const menu = page.getByRole('menu', { name: 'Run actions' });
  const answer = demo.getByText('You chose rename.');

  await card.scrollIntoViewIfNeeded();

  const box = await card.boundingBox();
  const pointer = {
    x: (box?.x ?? 0) + 40,
    y: (box?.y ?? 0) + 10,
  };

  await page.mouse.click(pointer.x, pointer.y, { button: 'right' });
  await expectInView(menu);
  await expectAt(menu, pointer);
  await page.mouse.click(4, 4);
  await expect(menu).toBeHidden();

  await card.click({ button: 'right' });
  await expectInView(menu);
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();

  await card.click({ button: 'right' });

  await menu
    .getByRole('menuitem', { name: 'Rename' })
    .click();

  await expect(answer).toBeVisible();
  await expect(menu).toBeHidden();
});
