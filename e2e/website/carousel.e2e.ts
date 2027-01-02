import {
  expect,
  type Locator,
  test,
} from 'playwright/test';

import { openDemo } from '../utils/demoUtils.ts';

const PHONES = [
  [320, 568],
  [375, 667],
  [640, 360],
] as const;

const expectShown = async (demo: Locator, name: string, place: number): Promise<void> => {
  const slide = demo.getByRole('group', {
    name: `${String(place)} of 5`,
    exact: true,
  });
  const now = demo.getByText(`Now: ${name}`);

  // A phone on its side has no room for the whole box.
  await expect(slide).toBeInViewport({ ratio: 0.5 });
  await expect(now).toBeVisible();
};

const MOTIONS = ['no-preference', 'reduce'] as const;

for (const [width, height] of PHONES) {
  for (const reducedMotion of MOTIONS) {
    test(`slides turn from the middle one at ${String(width)}, motion ${reducedMotion}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion });
      await page.setViewportSize({ width, height });

      const demo = await openDemo(page, 'carousel', 'Edge to edge');
      const viewport = demo.getByRole('group', {
        name: 'Scenes',
        exact: true,
      });

      await viewport.scrollIntoViewIfNeeded();
      await expectShown(demo, 'Dusk', 3);

      await demo
        .getByRole('button', { name: 'Next page' })
        .click();

      await expectShown(demo, 'Night', 4);

      await demo
        .getByRole('button', { name: 'Go to page 2' })
        .click();

      await expectShown(demo, 'Noon', 2);

      // WebKit on a phone has no wheel, and only Chromium a moving finger, so the swipe is made by hand.
      await viewport
        .evaluate((element) => {
          const wheel = new WheelEvent('wheel', {
            bubbles: true,
            deltaX: 60,
          });

          element.dispatchEvent(wheel);
          element.scrollBy({ left: element.clientWidth });
        });

      await expectShown(demo, 'Dusk', 3);
    });
  }
}
