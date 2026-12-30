import {
  render,
  screen,
  within,
} from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { Marquee } from './Marquee.tsx';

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
});
