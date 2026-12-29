import { BottomNavigation, Material } from '@burni-ui/react';
import {
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';
import {
  cdp,
  page,
  userEvent,
} from 'vitest/browser';

import {
  all,
  createStage,
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';

import type {} from '@vitest/browser-playwright';

const stage = createStage();

const ROOT = '.burni-bottom-navigation';
const LINK = `${ROOT}__link`;

const TALL = { height: '1200px' };

const ITEMS = [
  {
    label: 'Runs',
    href: '#runs',
    icon: 'R',
  },
  {
    label: 'Files',
    href: '#files',
    icon: 'F',
  },
  {
    label: 'Notifications and everything else',
    href: '#notifications',
    icon: 'N',
  },
] as const;

const setInset = async (bottom: number): Promise<void> => {
  await cdp().send('Emulation.setSafeAreaInsetsOverride', { insets: { bottom } });
};

const box = (selector: string): DOMRect => {
  return one(selector).getBoundingClientRect();
};

beforeEach(async () => {
  await page.viewport(360, 500);
  stage.host().style.width = '100%';
});

describe('a bottom navigation', () => {
  it('shares its width out evenly, however long a label is', async () => {
    await stage.draw(<BottomNavigation items={ITEMS} />);

    const widths = all(LINK)
      .map((link) => {
        return Math.round(link.getBoundingClientRect().width);
      });
    const [first = 0] = widths;
    const heights = styles(LINK, 'height');

    expect(first).toBeGreaterThan(100);

    expect(widths).toEqual([
      first,
      first,
      first,
    ]);

    expect(heights).toEqual([
      '48px',
      '48px',
      '48px',
    ]);
  });

  it('draws the page you are on in the accent', async () => {
    await stage.draw(<BottomNavigation items={ITEMS} current="#files" />);

    const [
      runs,
      files,
      notifications,
    ] = styles(LINK, 'color');

    expect(files).not.toBe(runs);
    expect(notifications).toBe(runs);
  });

  it('carries its mark to the page you go to', async () => {
    await stage.draw(<BottomNavigation items={ITEMS} current="#runs" />);

    const home = box(`${ROOT}__mark`);

    await stage.draw(<BottomNavigation items={ITEMS} current="#files" />);

    const setting = box(`${ROOT}__mark`);

    await still(`${ROOT}__mark`);

    const there = box(`${ROOT}__mark`);
    const link = box(`${LINK}[aria-current]`);

    expect(setting.x).toBeGreaterThanOrEqual(home.x);
    expect(setting.x).toBeLessThan(there.x);
    expect(there.x).toBe(link.x);
  });

  it('stays at the bottom of the view, and covers nothing at the end of the page', async () => {
    await stage.draw(
      <>
        <div className="page" style={TALL} />
        <BottomNavigation items={ITEMS} />
      </>,
    );

    const top = box(ROOT);
    const { scrollHeight } = document.documentElement;

    window.scrollTo(0, scrollHeight);

    await expect.poll(() => {
      return box('.page').bottom - box(ROOT).top;
    }).toBeLessThanOrEqual(0);

    window.scrollTo(0, 0);

    const bottom = Math.round(top.bottom);

    expect(bottom).toBe(window.innerHeight);
  });

  it('keeps its links clear of the bar a phone draws at the bottom', async () => {
    await stage.draw(<BottomNavigation items={ITEMS} />);

    const { height } = box(ROOT);

    await setInset(34);

    await expect.poll(() => {
      return box(ROOT).height - height;
    }).toBe(34);

    await setInset(0);
  });

  it('rings the link the keyboard is on', async () => {
    await stage.draw(<BottomNavigation items={ITEMS} />);

    const before = styles(LINK, 'outline-style');

    await userEvent.tab();

    await expect.poll(() => {
      return styles(LINK, 'outline-style');
    }).toEqual([
      'solid',
      'none',
      'none',
    ]);

    expect(before).toEqual([
      'none',
      'none',
      'none',
    ]);
  });

  it('is glass, unless the material is flat', async () => {
    await stage.draw(<BottomNavigation items={ITEMS} />);

    const [glass] = styles(ROOT, 'backdrop-filter');

    await stage.draw(
      <Material tier="flat">
        <BottomNavigation items={ITEMS} />
      </Material>,
    );

    const [flat] = styles(ROOT, 'backdrop-filter');

    expect(glass).toContain('blur');
    expect(flat).toBe('none');
  });
});
