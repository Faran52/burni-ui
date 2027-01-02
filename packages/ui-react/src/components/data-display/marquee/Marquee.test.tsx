import {
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Material } from '../../layout/material/Material.tsx';

import { Marquee, type MarqueeProps } from './Marquee.tsx';

const ITEMS = [
  {
    id: 'guide',
    content: <a href="#guide">Guide</a>,
  },
  {
    id: 'news',
    content: <a href="#news">News</a>,
  },
];

const styleOf = (props: Partial<MarqueeProps> = {}, dir: 'ltr' | 'rtl' = 'ltr'): string => {
  const { unmount } = render(
    <Material dir={dir}>
      <Marquee
        items={ITEMS}
        label="Latest"
        {...props}
      />
    </Material>,
  );
  const style = screen.getByRole('region').getAttribute('style');

  unmount();

  return String(style);
};

describe('Marquee', () => {
  it('is a region with a name, and reads each item once', () => {
    render(<Marquee items={ITEMS} label="Latest" />);

    const region = screen.getByRole('region', { name: 'Latest' });
    const links = within(region).getAllByRole('link');

    expect(links).toHaveLength(2);
  });

  it('stands still while its owner says so', () => {
    const { rerender } = render(
      <Marquee
        items={ITEMS}
        label="Latest"
        paused
      />,
    );

    const region = screen.getByRole('region', { name: 'Latest' });
    const before = region.getAttribute('data-state');

    rerender(
      <Marquee
        items={ITEMS}
        label="Latest"
        paused={false}
      />,
    );

    const after = region.getAttribute('data-state');

    expect(before).toBe('paused');
    expect(after).toBe('idle');
  });

  it.each([
    [
      {},
      'ltr',
      '-10.5px',
    ],
    [
      { side: 'end' },
      'ltr',
      '10.5px',
    ],
    [
      {},
      'rtl',
      '10.5px',
    ],
    [
      { side: 'end' },
      'rtl',
      '-10.5px',
    ],
    [
      { speed: 100 },
      'ltr',
      '-21px',
    ],
  ] as const)('coasts on the way it was going with %o, %s', (props, dir, coast) => {
    const going = styleOf(props, dir);
    const stopped = styleOf({ ...props, paused: true }, dir);

    expect(going).toContain(': 0px');
    expect(going).toContain(`: ${coast}`);
    expect(stopped).not.toContain(': 0px');
    expect(stopped).toContain(`: ${coast}`);
  });

  it('keeps a rem between its items, or what it is told', () => {
    const plain = styleOf();
    const wide = styleOf({ spacing: '3rem' });

    expect(plain).toContain('--marquee-spacing: 1rem');
    expect(wide).toContain('--marquee-spacing: 3rem');
  });

  it.each([[true, [[{ block: 'nearest', inline: 'nearest' }]]], [false, []]] as const)(
    'brings a link whole into view under the keyboard only: %s',
    (byKeyboard, scrolls) => {
      render(<Marquee items={ITEMS} label="Latest" />);

      const [link] = screen.getAllByRole('link');

      if (link === undefined) {
        throw new Error('no link drawn');
      }

      const scrollIntoView = vi.spyOn(link, 'scrollIntoView');

      vi.spyOn(link, 'matches')
        .mockImplementation((selector) => {
          return selector === ':focus-visible' && byKeyboard;
        });

      fireEvent.focus(link);

      expect(scrollIntoView.mock.calls).toEqual(scrolls);
    },
  );
});
