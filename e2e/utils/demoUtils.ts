import {
  expect,
  type Locator,
  type Page,
} from 'playwright/test';

export type Side =
  | 'top'
  | 'right'
  | 'bottom'
  | 'left';

interface Spot {
  readonly x: number;
  readonly y: number;
}

const PHONE = {
  width: 320,
  height: 568,
};

const WINDOW = {
  width: 2560,
  height: 1440,
};

const REACH = 8;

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

// A layer on its way out is still visible, so what is leaving gets the time to go.
export const expectToStay = async (layer: Locator): Promise<void> => {
  await layer
    .evaluate(async (element) => {
      // An animation keeps real time, where a test has stopped the clock.
      const frame = async (): Promise<Animation> => {
        return document.documentElement.animate([], 50).finished;
      };

      const finish = async (animation: Animation): Promise<Animation> => {
        return animation.finished;
      };

      await frame();
      await frame();

      // What leaves may be an ancestor of what is looked for.
      const exits = document
        .getAnimations()
        .filter(({ effect }) => {
          return effect instanceof KeyframeEffect && effect.target?.contains(element) === true;
        })
        .map(finish);

      await Promise.allSettled(exits);
      await frame();
      await frame();
    });

  await expect(layer).toBeVisible();
};

export const expectBeside = async (layer: Locator, trigger: Locator, side: Side): Promise<void> => {
  const beside = expect
    .poll(async () => {
      const box = await layer.boundingBox();
      const anchor = await trigger.boundingBox();

      if (box === null || anchor === null) {
        return [];
      }

      const sides = {
        top: box.y + box.height <= anchor.y,
        right: box.x >= anchor.x + anchor.width,
        bottom: box.y >= anchor.y + anchor.height,
        left: box.x + box.width <= anchor.x,
      };

      return Object
        .entries(sides)
        .filter(([, clear]) => {
          return clear;
        })
        .map(([name]) => {
          return name;
        });
    });

  await beside.toEqual([side]);
};

// How far the nearest edge of the layer is from the pointer.
export const expectAt = async (layer: Locator, { x, y }: Spot): Promise<void> => {
  const gap = expect
    .poll(async () => {
      const box = await layer.boundingBox();

      if (box === null) {
        return Infinity;
      }

      const across = Math.max(box.x - x, 0, x - box.x - box.width);
      const down = Math.max(box.y - y, 0, y - box.y - box.height);

      return Math.hypot(across, down);
    });

  await gap.toBeLessThan(REACH);
};
