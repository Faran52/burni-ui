import { expect, test } from 'playwright/test';

import {
  expectFocusWithin,
  expectInView,
  expectToStay,
  fitToEdge,
  openByKey,
  openDemo,
} from '../utils/demoUtils.ts';

const MODALS = [
  {
    slug: 'alert-dialog',
    demo: 'Basic',
    trigger: 'Delete project',
    role: 'alertdialog',
    name: 'Delete this project?',
  },
  {
    slug: 'drawer',
    demo: 'Basic',
    trigger: 'Run details',
    role: 'dialog',
    name: 'Run details',
  },
  {
    slug: 'drawer',
    demo: 'With form',
    trigger: 'New project',
    role: 'dialog',
    name: 'New project',
  },
  {
    slug: 'popover',
    demo: 'Modal',
    trigger: 'Permissions',
    role: 'dialog',
    name: 'Permissions',
  },
] as const;

const TABS = 6;

test.beforeEach(async ({ page, hasTouch }) => {
  await fitToEdge(page, hasTouch);
});

for (const modal of MODALS) {
  test(`${modal.slug}, ${modal.demo}: the keyboard stays inside until Escape`, async ({ page }) => {
    const demo = await openDemo(page, modal.slug, modal.demo);
    const trigger = demo.getByRole('button', { name: modal.trigger });
    const layer = page.getByRole(modal.role, { name: modal.name });

    await openByKey(trigger);
    await expect(layer).toBeVisible();
    await expectInView(layer);
    await expectFocusWithin(layer);

    for (let tab = 0; tab < TABS; tab += 1) {
      await page.keyboard.press('Tab');
      await expectFocusWithin(layer);
    }

    await page.keyboard.press('Escape');
    await expect(layer).toBeHidden();
    await expect(trigger).toBeFocused();
  });
}

test('an alert dialog starts on Cancel, so Enter deletes nothing', async ({ page }) => {
  const demo = await openDemo(page, 'alert-dialog', 'Basic');
  const layer = page.getByRole('alertdialog', { name: 'Delete this project?' });
  const cancel = layer.getByRole('button', { name: 'Cancel' });

  await demo
    .getByRole('button', { name: 'Delete project' })
    .press('Enter');

  await expect(cancel).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(layer).toBeHidden();
});

test('a busy alert dialog outlasts Escape and closes when the work is done', async ({ page }) => {
  const demo = await openDemo(page, 'alert-dialog', 'Busy');
  const trigger = demo.getByRole('button', { name: 'Publish' });
  const layer = page.getByRole('alertdialog', { name: 'Publish this version?' });
  const working = layer.getByRole('button', { name: 'Publishing' });

  await trigger.press('Enter');
  await expectInView(layer);
  await expectFocusWithin(layer);

  // The work takes a second and a half, which a slow browser can spend before the key arrives.
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);

  await layer
    .getByRole('button', { name: 'Publish' })
    .press('Enter');

  await expect(working).toBeVisible();
  await page.keyboard.press('Escape');
  await page.clock.runFor(500);
  await expectToStay(layer);
  await expect(working).toBeVisible();
  await page.clock.resume();
  await expect(layer).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('a drawer that must be answered ignores Escape', async ({ page }) => {
  const demo = await openDemo(page, 'drawer', 'Not dismissable');
  const trigger = demo.getByRole('button', { name: 'Import data' });
  const layer = page.getByRole('dialog', { name: 'Importing' });
  const stop = layer.getByRole('button', { name: 'Stop import' });

  await trigger.press('Enter');
  await expect(stop).toBeFocused();
  await page.keyboard.press('Escape');
  await expectToStay(layer);
  await expect(stop).toBeFocused();
  await expectInView(layer);
  await page.keyboard.press('Enter');
  await expect(layer).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('a popover is operated and left by the keyboard', async ({ page }) => {
  const demo = await openDemo(page, 'popover', 'Basic');
  const trigger = demo.getByRole('button', { name: 'Filters' });
  const layer = page.getByRole('dialog', { name: 'Filters' });
  const failed = layer.getByRole('switch', { name: 'Failed only' });

  await openByKey(trigger);
  await expectInView(layer);
  await expectFocusWithin(layer);
  await failed.press('Space');
  await expect(failed).toBeChecked();
  await page.keyboard.press('Escape');
  await expect(layer).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('a tooltip answers the focus and describes its button', async ({ page }) => {
  const demo = await openDemo(page, 'tooltip', 'Basic');
  const trigger = demo.getByRole('button', { name: 'Delete run' });
  const tips = page.getByRole('tooltip');
  const tip = tips.filter({ hasText: 'This cannot be undone.' });

  await page.keyboard.press('Tab');
  await trigger.focus();
  await expectInView(tip);
  // The one the focus left takes a moment to fade.
  await expect(tips).toHaveCount(1);
  await expect(tip).toHaveText('This cannot be undone.');
  await expect(trigger).toHaveAccessibleDescription('This cannot be undone.');
  await page.keyboard.press('Escape');
  await expect(tips).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('a hover card opens for the focus and goes with it', async ({ page }) => {
  const demo = await openDemo(page, 'hover-card', 'Person');
  const link = demo.getByRole('link', { name: 'Ada Lovelace' });
  const card = page.getByText('Twelve runs this week');

  await link.focus();
  await expect(card).toBeVisible();
  await expectInView(card);
  await page.keyboard.press('Shift+Tab');
  await expect(card).toBeHidden();
});

test('a floating panel moves by the arrow keys and leaves the page in use', async ({ page }) => {
  const demo = await openDemo(page, 'floating-panel', 'Basic');
  const trigger = demo.getByRole('button', { name: 'Build log' });
  const panel = page.getByRole('dialog', { name: 'Build log' });

  await trigger.press('Enter');
  await expectInView(panel);
  await expectFocusWithin(panel);

  const before = await panel.boundingBox();

  await panel.focus();
  await page.keyboard.press('ArrowUp');

  const moved = expect
    .poll(async () => {
      const box = await panel.boundingBox();

      return box?.y;
    });

  await moved.toBeLessThan(before?.y ?? 0);

  await panel
    .getByRole('button', { name: 'Close' })
    .press('Enter');

  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('a floating panel asked to closes on Escape', async ({ page }) => {
  const demo = await openDemo(page, 'floating-panel', 'Fixed size');
  const trigger = demo.getByRole('button', { name: 'Shortcuts' });
  const panel = page.getByRole('dialog', { name: 'Shortcuts' });

  await trigger.press('Enter');
  await expectInView(panel);
  await expectFocusWithin(panel);
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('a tour is walked by the arrow keys and left by Escape', async ({ page }) => {
  const demo = await openDemo(page, 'tour', 'Basic');
  const trigger = demo.getByRole('button', { name: 'Show me round' });
  const welcome = page.getByRole('dialog', { name: 'Welcome' });
  const second = page.getByRole('dialog', { name: 'Start a run' });
  const third = page.getByRole('dialog', { name: 'Watch it work' });

  await trigger.press('Enter');
  await expectInView(welcome);
  await expectFocusWithin(welcome);
  await page.keyboard.press('ArrowRight');
  await expectInView(second);
  await page.keyboard.press('ArrowRight');
  await expectInView(third);
  await page.keyboard.press('ArrowLeft');
  await expectInView(second);
  await expectFocusWithin(second);
  await page.keyboard.press('Escape');
  await expect(second).toBeHidden();
  await expect(trigger).toBeFocused();
});
