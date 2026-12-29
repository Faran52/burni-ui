import {
  Material,
  NavigationMenu,
  type NavigationMenuItem,
} from '@burni-ui/react';
import {
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';
import {
  page,
  userEvent,
} from 'vitest/browser';

import {
  all,
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const VIEWPORT = '.burni-navigation-menu__viewport';
const PANEL = '.burni-navigation-menu__panel:not([hidden])';
const ENTRY = '.burni-navigation-menu__entry';
const LINK = `${PANEL} .burni-navigation-menu__link`;
const CLEAR = 'rgba(0, 0, 0, 0)';

const ITEMS: readonly NavigationMenuItem[] = [
  {
    value: 'product',
    label: 'Product',
    links: [
      {
        label: 'Runs',
        href: '#runs',
        detail: 'Every agent run, with what it changed and what it cost.',
      },
      {
        label: 'Usage',
        href: '#usage',
        detail: 'Tokens and spend by day.',
      },
    ],
  },
  {
    value: 'docs',
    label: 'Docs',
    links: [
      {
        label: 'Guide',
        href: '#guide',
        current: true,
      },
      {
        label: 'Components',
        href: '#components',
      },
    ],
  },
  {
    value: 'pricing',
    label: 'Pricing',
    href: '#pricing',
  },
];

const entry = (name: string): HTMLElement => {
  const found = all(ENTRY)
    .find((element) => {
      return element.textContent === name;
    });

  if (found === undefined) {
    throw new Error(`No entry is called ${name}.`);
  }

  return found;
};

const look = (name: string): CSSStyleDeclaration => {
  const element = entry(name);

  return getComputedStyle(element);
};

const boxOf = (name: string): DOMRect => {
  const element = entry(name);

  return element.getBoundingClientRect();
};

const viewport = (): DOMRect => {
  return one(VIEWPORT).getBoundingClientRect();
};

const panelWidth = (): number => {
  return one(PANEL).getBoundingClientRect().width;
};

const settle = async (): Promise<void> => {
  await expect.poll(() => {
    return styles(VIEWPORT, 'visibility');
  }).toEqual(['visible']);

  await expect.poll(() => {
    return document.getAnimations().length;
  }).toBe(0);
};

const press = async (name: string): Promise<void> => {
  const element = entry(name);

  await userEvent.click(element);
  await settle();
};

const focusOnFirstLink = async (): Promise<void> => {
  await userEvent.tab();

  const first = one(LINK);

  await expect.poll(() => {
    return document.activeElement;
  }).toBe(first);
};

beforeEach(async () => {
  await page.viewport(900, 500);
  // Clear of the edge the panel is kept off.
  stage.host().style.marginInline = '200px';
});

describe('a navigation menu', () => {
  it('draws a link and a trigger at one height, and lights the open one', async () => {
    await stage.draw(<NavigationMenu items={ITEMS} disableHoverTrigger />);

    const product = look('Product');
    const pricing = look('Pricing');

    expect(product.height).toBe('28px');
    expect(pricing.height).toBe('28px');
    expect(product.backgroundColor).toBe(CLEAR);

    await press('Product');
    await userEvent.unhover(document.body);
    await settle();

    expect(product.backgroundColor).not.toBe(CLEAR);
    expect(pricing.backgroundColor).toBe(CLEAR);
  });

  it('opens on hover', async () => {
    await stage.draw(<NavigationMenu items={ITEMS} openDelay={0} />);

    const docs = entry('Docs');

    await userEvent.hover(docs);
    await settle();

    const panel = one(PANEL);

    expect(panel.textContent).toContain('Guide');
  });

  it('stands under its trigger, and moves and resizes for the next one', async () => {
    await stage.draw(<NavigationMenu items={ITEMS} disableHoverTrigger />);
    await press('Product');

    const product = boxOf('Product');
    const first = viewport();
    const firstPanel = panelWidth();

    expect(first.left).toBeCloseTo(product.left, 0);
    expect(first.top - product.bottom).toBeCloseTo(6, 0);
    expect(first.width).toBeCloseTo(firstPanel, 0);

    await press('Docs');

    const docs = boxOf('Docs');
    const second = viewport();
    const secondPanel = panelWidth();

    expect(second.left - docs.left).toBeCloseTo(0, 0);
    expect(second.width).toBeCloseTo(secondPanel, 0);
    expect(second.width).toBeLessThan(first.width);
    expect(second.height).toBeLessThan(first.height);
  });

  it('lines up with the other edge when read from the right', async () => {
    await stage.draw(
      <Material dir="rtl">
        <NavigationMenu items={ITEMS} disableHoverTrigger />
      </Material>,
    );

    await press('Docs');

    const docs = boxOf('Docs');
    const panel = viewport();

    expect(panel.right - docs.right).toBeCloseTo(0, 0);
  });

  it('stays on a narrow screen', async () => {
    await page.viewport(300, 500);
    stage.host().style.marginInline = '0';
    await stage.draw(<NavigationMenu items={ITEMS} disableHoverTrigger />);
    await press('Docs');
    await press('Product');

    const panel = viewport();

    expect(panel.left).toBeGreaterThanOrEqual(0);
    expect(panel.right).toBeLessThanOrEqual(300);
  });

  it('is sized and placed when it is open from the start', async () => {
    await stage.draw(<NavigationMenu items={ITEMS} defaultValue="docs" />);
    await settle();

    const docs = boxOf('Docs');
    const width = panelWidth();

    await expect.poll(() => {
      return Math.abs(viewport().left - docs.left);
    }).toBeLessThan(1);

    await expect.poll(() => {
      return viewport().width;
    }).toBe(width);
  });

  it('is not laid out once it has closed', async () => {
    await stage.draw(<NavigationMenu items={ITEMS} disableHoverTrigger />);
    await press('Product');

    const product = entry('Product');

    await userEvent.click(product);

    await expect.poll(() => {
      return styles(VIEWPORT, 'display');
    }).toEqual(['none']);
  });

  it('marks the current page with a bar, and the trigger that holds it by weight', async () => {
    await stage.draw(<NavigationMenu items={ITEMS} defaultValue="docs" />);

    const bars = all(LINK)
      .map((element) => {
        return getComputedStyle(element, '::before').content;
      });
    const docs = look('Docs');
    const product = look('Product');

    expect(bars).toEqual(['""', 'none']);
    expect(docs.fontWeight).toBe('500');
    expect(product.fontWeight).toBe('400');
  });

  it('rings what the keyboard is on, in the row and in the panel', async () => {
    await stage.draw(<NavigationMenu items={ITEMS} disableHoverTrigger />);
    await userEvent.tab();

    const product = look('Product');

    expect(product.outlineWidth).toBe('2px');

    await userEvent.keyboard('{Enter}');
    await settle();
    await focusOnFirstLink();

    const rings = styles(LINK, 'outline-width');

    expect(rings[0]).toBe('2px');
  });

  it('goes on to the next item after the last link of a panel', async () => {
    await stage.draw(<NavigationMenu items={ITEMS} disableHoverTrigger />);
    await press('Product');
    await focusOnFirstLink();
    await userEvent.tab();
    await userEvent.tab();

    const docs = entry('Docs');

    expect(document.activeElement).toBe(docs);
  });

  it('drops the glass on flat material', async () => {
    const filters = async (tier: 'chrome' | 'flat'): Promise<string[]> => {
      await stage.draw(
        <Material key={tier} tier={tier}>
          <NavigationMenu items={ITEMS} defaultValue="docs" />
        </Material>,
      );

      return styles(VIEWPORT, 'backdrop-filter');
    };

    const glass = await filters('chrome');
    const flat = await filters('flat');

    expect(glass[0]).toContain('blur');
    expect(flat).toEqual(['none']);
  });

  it('hands focus back to its trigger when the pointer leaves', async () => {
    await stage.draw(<NavigationMenu items={ITEMS} closeDelay={50} />);

    const trigger = entry('Product');

    await userEvent.hover(trigger);

    await expect.poll(() => {
      return all(LINK).length;
    }).toBe(2);

    await settle();

    const first = one(LINK);

    await userEvent.hover(first);
    first.focus();

    expect(document.activeElement).toBe(first);

    await userEvent.hover(document.documentElement, {
      position: {
        x: 5,
        y: 480,
      },
    });

    await expect.poll(() => {
      return one(VIEWPORT).hidden;
    }).toBe(true);

    expect(document.activeElement).toBe(trigger);
  });
});
