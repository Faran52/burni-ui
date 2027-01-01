import { expect, type Page } from 'playwright/test';

const CONTROLS = [
  'a[href]',
  'button',
  'input',
  'select',
  'textarea',
  '[role="button"]',
  '[role="checkbox"]',
  '[role="combobox"]',
  '[role="menuitem"]',
  '[role="option"]',
  '[role="radio"]',
  '[role="slider"]',
  '[role="switch"]',
  '[role="tab"]',
].join(', ');

// Runs in the page, so it can only use what is passed to it.
const findFaults = async (selector: string): Promise<readonly string[]> => {
  const TOLERANCE = 1;
  const faults = new Set<string>();
  const root = document.documentElement;

  const frame = async (): Promise<number> => {
    return new Promise((resolve) => {
      requestAnimationFrame(resolve);
    });
  };

  const describe = (element: Element): string => {
    const words = element.getAttribute('aria-label') ?? element.textContent.trim();
    const part = element.getAttribute('data-part') ?? element.getAttribute('class') ?? '';

    return `${element.tagName.toLowerCase()} "${words.slice(0, 40)}" (${part.slice(0, 40)})`;
  };

  const isShown = (element: Element): boolean => {
    const { width, height } = element.getBoundingClientRect();
    const drawn = element.checkVisibility({
      opacityProperty: true,
      visibilityProperty: true,
    });

    return drawn && width > TOLERANCE && height > TOLERANCE;
  };

  const scrollerOf = (element: Element): Element | null => {
    let parent = element.parentElement;

    while (parent !== null && parent !== root && parent !== document.body) {
      const { overflowX, overflowY } = getComputedStyle(parent);
      const across = /auto|scroll/u.test(overflowX) && parent.scrollWidth > parent.clientWidth;
      const down = /auto|scroll/u.test(overflowY) && parent.scrollHeight > parent.clientHeight;

      if (across || down) {
        return parent;
      }

      parent = parent.parentElement;
    }

    return null;
  };

  const isCutOff = (element: Element): boolean => {
    let parent = element.parentElement;

    while (parent !== null && parent !== document.body) {
      if (getComputedStyle(parent).overflowX !== 'visible') {
        return true;
      }

      parent = parent.parentElement;
    }

    return false;
  };

  // A word wider than its box leaves the box as it was, and only the scroll width tells.
  const reachesOut = (element: Element): boolean => {
    const { overflowX, position } = getComputedStyle(element);
    const { left, width } = element.getBoundingClientRect();
    const reach = overflowX === 'visible' ? Math.max(width, element.scrollWidth) : width;
    const out = left + reach > root.clientWidth + TOLERANCE;

    return out && position !== 'fixed' && isShown(element) && !isCutOff(element);
  };

  const middleOf = (element: Element): DOMRect | undefined => {
    return element.getClientRects()[0];
  };

  const check = (element: Element, stage: Element): void => {
    const scroller = scrollerOf(element);
    const start = middleOf(element);

    if (start === undefined) {
      return;
    }

    window.scrollBy({
      top: start.top + start.height / 2 - innerHeight / 2,
      behavior: 'instant',
    });

    if (scroller !== null) {
      element.scrollIntoView({
        block: 'center',
        inline: 'center',
        behavior: 'instant',
      });
    }

    const box = middleOf(element);

    if (box === undefined) {
      return;
    }

    const bounds = (scroller ?? stage).getBoundingClientRect();
    const left = Math.max(0, bounds.left);
    const right = Math.min(root.clientWidth, bounds.right);

    const fits = box.left >= left - TOLERANCE && box.right <= right + TOLERANCE;

    if (!fits && box.width <= right - left) {
      const name = describe(element);
      const span = [box.left, box.right]
        .map(Math.round)
        .join(' to ');
      const room = [left, right]
        .map(Math.round)
        .join(' to ');

      faults.add(`${name} spans ${span}, outside ${room}`);

      return;
    }

    if (getComputedStyle(element).pointerEvents === 'none') {
      return;
    }

    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const top = document.elementFromPoint(x, y);

    if (top === null || !element.contains(top)) {
      faults.add(`${describe(element)} is covered by ${top === null ? 'nothing' : describe(top)}`);
    }
  };

  await frame();
  await frame();

  if (root.scrollWidth > root.clientWidth) {
    const wide = [...document.body.querySelectorAll('*')].filter(reachesOut);
    const causes = wide
      .filter((element) => {
        return !wide
          .some((other) => {
            return other !== element && element.contains(other);
          });
      })
      .map(describe);

    const size = `${String(root.scrollWidth)} wide in a window of ${String(root.clientWidth)}`;

    faults.add(`the page is ${size}: ${causes.join(', ')}`);
  }

  const stages = document.querySelectorAll('.demo-stage');

  for (const stage of stages) {
    if (!isShown(stage)) {
      faults.add('a demo is not visible');
    }

    const controls = stage.querySelectorAll(selector);

    for (const control of controls) {
      const target = isShown(control) ? control : control.closest('label');
      // What a marquee carries is always on its way out of the frame.
      const passing = '[data-scope="marquee"]';
      const hidden = control.closest(`[aria-hidden="true"], [inert], [hidden], ${passing}`) !== null;

      if (target !== null && !hidden && isShown(target)) {
        check(target, stage);
      }
    }
  }

  const found = [...faults];

  return found;
};

// Every width gets its say, so one run names all that is wrong.
const softly = expect.configure({ soft: true });

export const expectSoundLayout = async (page: Page, name: string): Promise<void> => {
  const faults = softly
    .poll(async () => {
      return page.evaluate(findFaults, CONTROLS);
    }, name);

  await faults.toEqual([]);
};
