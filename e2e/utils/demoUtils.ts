import {
  expect,
  type Locator,
  type Page,
} from 'playwright/test';

const PHONE = {
  width: 320,
  height: 568,
};

const WINDOW = {
  width: 2560,
  height: 1440,
};

// The ends of the range: the smallest phone by touch, the largest window by mouse.
export const fitToEdge = async (page: Page, hasTouch: boolean): Promise<void> => {
  await page.setViewportSize(hasTouch ? PHONE : WINDOW);
};

export const openDemo = async (page: Page, slug: string, title: string): Promise<Locator> => {
  await page.goto(`/#/components/${slug}`);

  return page.getByRole('region', {
    name: title,
    exact: true,
  });
};

// A rounded edge can leave a hair of a layer outside, so not quite all of it has to be in.
export const expectInView = async (layer: Locator): Promise<void> => {
  await expect(layer).toBeInViewport({ ratio: 0.99 });
};

export const expectFocusWithin = async (layer: Locator): Promise<void> => {
  const held = expect
    .poll(async () => {
      return layer
        .evaluate((element) => {
          return element.contains(document.activeElement);
        });
    });

  await held.toBe(true);
};

// A layer grows as it arrives, so its size is only its own once nothing on it moves.
export const expectSettled = async (layer: Locator): Promise<void> => {
  const moving = expect
    .poll(async () => {
      return layer
        .evaluate((element) => {
          return element.getAnimations().length;
        });
    });

  await moving.toBe(0);
};
