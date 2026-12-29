import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { BottomNavigation } from './BottomNavigation.tsx';

const ITEMS = [
  {
    label: 'Runs',
    href: '/runs',
    icon: 'R',
  },
  {
    label: 'Files',
    href: '/files',
    icon: 'F',
  },
] as const;

const marks = (): readonly (string | null)[] => {
  return screen.getAllByRole('link')
    .map((link) => {
      return link.getAttribute('aria-current');
    });
};

describe('BottomNavigation', () => {
  it('is a landmark of links, each named by its label and not by its icon', () => {
    render(<BottomNavigation items={ITEMS} label="Sections" />);

    const landmark = screen.getByRole('navigation', { name: 'Sections' });
    const files = screen.getByRole('link', { name: 'Files' });
    const address = files.getAttribute('href');

    expect(landmark).not.toBeNull();
    expect(address).toBe('/files');
  });

  it('says which page you are on, and follows it', () => {
    const { rerender } = render(<BottomNavigation items={ITEMS} current="/runs" />);

    const before = marks();

    rerender(<BottomNavigation items={ITEMS} current="/files" />);

    const after = marks();

    expect(before).toEqual(['page', null]);
    expect(after).toEqual([null, 'page']);
  });

  it('marks nothing on a page it does not list', () => {
    render(<BottomNavigation items={ITEMS} current="/settings" />);

    const none = marks();

    expect(none).toEqual([null, null]);
  });
});
