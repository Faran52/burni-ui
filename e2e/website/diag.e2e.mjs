import { test } from 'playwright/test';

import {
  expectInView,
  fitToEdge,
  openDemo,
} from '../utils/demoUtils.ts';

const probe = () => {
  const lines = [];
  const clicks = new Map();
  const add = EventTarget.prototype.addEventListener;
  const passive = { capture: true, passive: true };

  const nameOf = (node) => {
    if (node === window) {
      return 'window';
    }

    if (!(node instanceof Element)) {
      return '#document';
    }

    const label = node.tagName === 'BUTTON' ? node.textContent.slice(0, 20) : '';

    return `${node.tagName}#${node.id}.${node.classList[0]}"${label}"`;
  };

  const log = (line) => {
    window.quietSince = performance.now();
    const now = Math.round(performance.now());

    lines.push(`${now} ${line}`);
  };

  EventTarget.prototype.addEventListener = function patched(type, ...rest) {
    if (/click|^mouse(?:down|up|move)/u.test(type)) {
      const node = this ?? window;
      const known = clicks.get(node) ?? new Set();

      known.add(type);
      clicks.set(node, known);
    }

    return add.call(this, type, ...rest);
  };

  const types = [
    'touchstart',
    'touchend',
    'touchcancel',
    'pointerdown',
    'pointerup',
    'pointercancel',
    'mousemove',
    'mousedown',
    'mouseup',
    'click',
    'pointerdown.outside',
    'focus.outside',
    'focusin',
    'focusout',
    'keydown',
    'scroll',
    'scrollend',
  ];

  for (const type of types) {
    const note = (event) => {
      const at = `${event.pointerType ?? ''} ${event.clientX ?? ''},${event.clientY ?? ''}`;

      log(`${type} ${nameOf(event.target)} ${at} y=${Math.round(scrollY)}`);

      setTimeout(() => {
        if (event.defaultPrevented) {
          log(`  ${type} was prevented`);
        }
      }, 0);
    };

    add.call(window, type, note, passive);
  }

  const watch = new MutationObserver((records) => {
    for (const { target, attributeName } of records) {
      if (/tooltip|dialog/u.test(target.getAttribute('role') ?? '')) {
        log(`attr ${attributeName}=${target.getAttribute(attributeName)} "${target.textContent.slice(0, 22)}"`);
      }
    }
  });

  watch.observe(document, {
    subtree: true,
    attributes: true,
    attributeFilter: ['data-state', 'hidden'],
  });

  window.diag = {
    log,
    take: () => {
      return lines.splice(0);
    },
    quiet: (span) => {
      return performance.now() - window.quietSince > span;
    },
    path: ([x, y]) => {
      const out = [];
      let node = document.elementFromPoint(x, y);

      while (node !== null) {
        const known = [...clicks.get(node) ?? []].join(',');
        const own = node.onclick ? ' onclick' : '';

        out.push(`${nameOf(node)}[${known}${own}]`);
        node = node.parentNode;
      }

      const box = JSON.stringify(document.body.getBoundingClientRect());

      return `${out.join(' < ')} body=${box} ${document.body.getAttribute('style')} ${innerWidth}x${innerHeight}`;
    },
    mark: (tag) => {
      const button = [...document.querySelectorAll('button')]
        .find((each) => {
          return each.textContent === 'Delete run';
        });
      const { top, bottom } = button.getBoundingClientRect();

      log(`MARK ${tag} trigger ${top}-${bottom} ${button.dataset.state} h=${document.body.scrollHeight}`);
    },
  };
};

const settle = async (page, span = 1200) => {
  await page
    .waitForFunction((least) => {
      return window.diag.quiet(least);
    }, span);
};

const dump = async (page, tag) => {
  await settle(page);

  const lines = await page
    .evaluate(() => {
      return window.diag.take();
    });

  for (const line of lines) {
    console.warn(`DIAG ${tag} | ${line}`);
  }
};

const mark = async (page, tag) => {
  await page
    .evaluate((text) => {
      window.diag.mark(text);
    }, tag);
};

test.beforeEach(async ({ page, hasTouch }) => {
  await page.addInitScript(probe);
  await fitToEdge(page, hasTouch);
});

const TAPS = [
  [
    'alert-dialog',
    'With list',
    'Clear old runs',
    [4, 4],
  ],
  [
    'drawer',
    'Bottom',
    'Share',
    [160, 20],
  ],
  [
    'dialog',
    'With select',
    'Move project',
    [4, 4],
  ],
  [
    'dialog',
    'With select',
    'Move project',
    [40, 60],
  ],
];

for (const [
  slug,
  title,
  name,
  point,
] of TAPS) {
  test(`tap outside ${slug} ${point[1]}`, async ({ page, hasTouch }) => {
    if (!hasTouch) {
      return;
    }

    const tag = `${slug}${point[1]}`;
    const demo = await openDemo(page, slug, title);
    const opener = demo.getByRole('button', { name });

    await opener.tap();
    await expectInView(page.locator('[role=dialog],[role=alertdialog]'));
    await dump(page, `${tag} open`);

    const path = await page
      .evaluate((at) => {
        return window.diag.path(at);
      }, point);

    console.warn(`DIAG ${tag} path | ${path}`);
    await page.touchscreen.tap(...point);
    await dump(page, `${tag} tap1`);

    await page
      .evaluate(() => {
        window.diag.log('second');
      });

    await page.touchscreen.tap(...point);
    await dump(page, `${tag} tap2`);
  });
}

const MODES = [
  'asis',
  'again',
  'wait',
  'fast',
  'slow',
];

for (const mode of MODES) {
  test(`tooltip ${mode}`, async ({ page, hasTouch }) => {
    if (hasTouch) {
      return;
    }

    test.setTimeout(120_000);

    const demo = await openDemo(page, 'tooltip', 'Basic');
    const trigger = demo.getByRole('button', { name: 'Delete run' });
    const tabs = mode === 'fast' || mode === 'slow' ? 80 : 1;

    await trigger.waitFor();
    await mark(page, 'start');

    for (let step = 0; step < tabs; step += 1) {
      await page.keyboard.press('Tab');

      if (mode === 'slow' || mode === 'wait') {
        await settle(page, mode === 'slow' ? 400 : 1200);
      }

      const reached = await trigger
        .evaluate((element) => {
          return element === document.activeElement;
        });

      if (reached || tabs === 1) {
        break;
      }
    }

    await mark(page, 'tabbed');
    await trigger.focus();
    await settle(page);
    await mark(page, 'end');
    await dump(page, `tip-${mode}`);
  });
}
