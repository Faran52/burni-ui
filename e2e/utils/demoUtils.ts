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

// WebKit scrolls to a focused control a moment later, and not at all once a layer has the focus.
export const openByKey = async (trigger: Locator): Promise<void> => {
  await trigger.focus();
  await expectInView(trigger);
  await trigger.press('Enter');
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

// Playwright's WebKit taps without the click when only the document listens for one; an iPhone sends it.
export const tapOutside = async (page: Page, x: number, y: number): Promise<void> => {
  const engine = page
    .context()
    .browser()
    ?.browserType()
    .name();

  await page.touchscreen.tap(x, y);

  if (engine === 'webkit') {
    await page
      .evaluate((point) => {
        const click = new MouseEvent('click', {
          bubbles: true,
          clientX: point.x,
          clientY: point.y,
        });

        document
          .elementFromPoint(point.x, point.y)
          ?.dispatchEvent(click);
      }, { x, y });
  }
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
