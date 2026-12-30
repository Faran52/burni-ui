import { Breadcrumb, type BreadcrumbProps } from '@burni-ui/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { userEvent } from 'vitest/browser';

import {
  all,
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const LINK = '.burni-breadcrumb__link';
const SEPARATOR = '.burni-breadcrumb__separator';

const draw = async (items: BreadcrumbProps['items'], separator?: string): Promise<void> => {
  await stage.draw(<Breadcrumb items={items} separator={separator} />);
};

describe('Breadcrumb', () => {
  it('links an address, presses a handler, and only names what has neither', async () => {
    const onClick = vi.fn();
    const items: BreadcrumbProps['items'] = [
      {
        label: 'Home',
        href: '#home',
        onClick,
      },
      {
        label: 'src',
        onClick,
      },
      { label: 'src' },
      {
        label: 'Button',
        href: '#button',
      },
    ];

    await draw(items);

    const tags = all(`${LINK}, .burni-breadcrumb__step, .burni-breadcrumb__here`)
      .map((crumb) => {
        return `${crumb.tagName} ${crumb.textContent}`;
      });
    const address = one(LINK).getAttribute('href');

    for (const link of all(LINK)) {
      await userEvent.click(link);
    }

    expect(tags).toEqual([
      'A Home',
      'BUTTON src',
      'SPAN src',
      'SPAN Button',
    ]);

    expect(address).toBe('#home');
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('brings the last crumb in from the way the path went, and not when it opens', async () => {
    const names: (string | undefined)[] = [];

    const short = [{ label: 'A' }];
    const long = [...short, { label: 'B' }];
    const paths = [
      short,
      long,
      short,
    ];

    for (const items of paths) {
      await stage.draw(<Breadcrumb items={items} />);

      const [name] = styles('.burni-breadcrumb__here', 'animation-name');

      names.push(name);
    }

    const distinct = new Set(names);

    expect(names[0]).toBe('none');
    expect(distinct.size).toBe(3);
  });

  it('keeps two crumbs of one name apart', async () => {
    const onError = vi.spyOn(console, 'error').mockImplementation(vi.fn());

    await draw([
      { label: 'src' },
      { label: 'src' },
      { label: 'here' },
    ]);

    const { calls } = onError.mock;

    onError.mockRestore();

    expect(calls).toEqual([]);
  });

  it('separates its crumbs, never after the last, with its own mark unless given one', async () => {
    await draw([{ label: 'a' }, { label: 'b' }]);

    const own = one(SEPARATOR).querySelectorAll('svg').length;
    const { length } = all(SEPARATOR);

    await draw([{ label: 'a' }, { label: 'b' }], '/');

    const { textContent } = one(SEPARATOR);

    expect(own).toBe(1);
    expect(length).toBe(1);
    expect(textContent).toBe('/');
  });

  it('shows where you are in a stronger ink than the way there', async () => {
    await draw([{ label: 'a' }, { label: 'b' }]);

    const [step] = styles('.burni-breadcrumb__step', 'color');
    const [here] = styles('.burni-breadcrumb__here', 'color');

    expect(here).not.toBe(step);
  });
});
