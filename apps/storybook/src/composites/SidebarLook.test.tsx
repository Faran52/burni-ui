import {
  Material,
  Sidebar,
  type SidebarGroup,
} from '@burni-ui/react';
import {
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import {
  all,
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const ROOT = '.burni-sidebar';
const BODY = '.burni-sidebar__body';
const LINK = '.burni-sidebar__link';
const ICON = '.burni-sidebar__icon';
const LABEL = '.burni-sidebar__label';
const HEADING = '.burni-sidebar__heading';
const TOOLTIP = '.burni-tooltip:not([hidden])';
const CLEAR = 'rgba(0, 0, 0, 0)';

const GROUPS: readonly SidebarGroup[] = [
  {
    value: 'work',
    heading: 'Work',
    links: [
      {
        label: 'Runs',
        href: '#runs',
        icon: 'R',
        current: true,
      },
      {
        label: 'Every document anybody has ever shared',
        href: '#documents',
        icon: 'D',
      },
    ],
  },
];

const box = (selector: string): DOMRect => {
  return one(selector).getBoundingClientRect();
};

const settle = async (): Promise<void> => {
  await expect.poll(() => {
    return document.getAnimations().length;
  }).toBe(0);
};

const rings = (): string[] => {
  return styles(LINK, 'outline-width');
};

beforeEach(async () => {
  await page.viewport(900, 500);
  stage.host().style.marginInline = '150px';
});

describe('a sidebar', () => {
  it('has rows of one height, and cuts a label that is too long', async () => {
    await stage.draw(<Sidebar groups={GROUPS} />);

    const root = box(ROOT);
    const heights = styles(LINK, 'height');
    const [short, long] = all(LABEL);

    expect(root.width).toBe(220);
    expect(heights).toEqual(['28px', '28px']);
    expect(short?.scrollWidth).toBe(short?.clientWidth);
    expect(long?.scrollWidth).toBeGreaterThan(long?.clientWidth ?? 0);
  });

  it('fills the current page and no other', async () => {
    await stage.draw(<Sidebar groups={GROUPS} />);

    const fills = styles(LINK, 'background-color');

    expect(fills[0]).not.toBe(CLEAR);
    expect(fills[1]).toBe(CLEAR);
  });

  it('collapses to its icons without moving them', async () => {
    await stage.draw(<Sidebar groups={GROUPS} />);

    const before = box(ICON);

    await stage.draw(<Sidebar groups={GROUPS} collapsed />);
    await settle();

    const after = box(ICON);
    const root = box(ROOT);
    const labels = styles(LABEL, 'opacity');
    const headings = styles(HEADING, 'opacity');

    expect(root.width).toBe(53);
    expect(after.left).toBe(before.left);
    expect(after.top).toBe(before.top);
    // The border is on the far side, so the icon is centred in what it leaves.
    expect(after.left - root.left).toBeCloseTo(root.right - 1 - after.right, 0);
    expect(labels).toEqual(['0', '0']);
    expect(headings).toEqual(['0']);
  });

  it('names a collapsed link beside it, on the side of the page', async () => {
    await stage.draw(<Sidebar groups={GROUPS} collapsed />);
    await userEvent.tab();

    await expect.poll(() => {
      return all(TOOLTIP).length;
    }).toBe(1);

    await settle();

    const tooltip = box(TOOLTIP);
    const link = box(LINK);

    expect(tooltip.left).toBeGreaterThan(link.right);
  });

  it('names it on the other side when read from the right', async () => {
    await stage.draw(
      <Material dir="rtl">
        <Sidebar groups={GROUPS} collapsed />
      </Material>,
    );

    await userEvent.tab();

    await expect.poll(() => {
      return all(TOOLTIP).length;
    }).toBe(1);

    await settle();

    const tooltip = box(TOOLTIP);
    const link = box(LINK);

    expect(tooltip.right).toBeLessThan(link.left);
  });

  it('rings the link the keyboard is on', async () => {
    await stage.draw(<Sidebar groups={GROUPS} />);
    await userEvent.tab();
    await expect.poll(rings).toEqual(['2px', '0px']);
  });

  it('scrolls its links between a head and a foot that stay', async () => {
    stage.host().style.height = '120px';

    await stage.draw(
      <Sidebar
        groups={GROUPS}
        header="Acme"
        footer="Ada"
      />,
    );

    const root = box(ROOT);
    const foot = box('.burni-sidebar__footer');
    const body = one(BODY);

    expect(root.height).toBe(120);
    expect(foot.bottom).toBeCloseTo(root.bottom, 0);
    expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
  });
});

describe('a link without an icon', () => {
  const BARE = {
    label: 'Drafts',
    href: '#drafts',
  };

  const MARKED = {
    label: 'Runs',
    href: '#runs',
    icon: 'R',
  };

  const ALONE = {
    value: 'bare',
    links: [BARE],
  };

  const BESIDE = {
    value: 'marked',
    links: [MARKED],
  };

  const BOTH = [BESIDE, ALONE];
  const ONLY = [ALONE];

  it('starts its label on the line of its neighbours, or at the edge when none has an icon', async () => {
    await stage.draw(<Sidebar groups={BOTH} />);

    const [marked, bare] = all(LABEL)
      .map((label) => {
        return label.getBoundingClientRect().left;
      });
    const [, letter] = styles(ICON, 'opacity');

    await stage.draw(<Sidebar groups={ONLY} />);

    const inset = box(LABEL).left - box(LINK).left;

    expect(bare).toBe(marked);
    expect(letter).toBe('0');
    expect(inset).toBe(12);
  });

  it('shows its first letter once collapsed', async () => {
    await stage.draw(<Sidebar collapsed groups={ONLY} />);

    const [letter] = styles(ICON, 'opacity');

    expect(letter).toBe('1');
    expect(box(ICON).right).toBeLessThan(box(ROOT).right);
  });
});
