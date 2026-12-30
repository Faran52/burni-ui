import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { SectionHeader } from './SectionHeader.tsx';

describe('SectionHeader', () => {
  it('groups the running total it prints, because a bare 48902 is not read as a number', () => {
    render(<SectionHeader label="Turns" count={48_902} />);

    const countText = screen.getByText((48_902).toLocaleString());

    expect(countText).not.toBeNull();
  });

  it('prints no total when it was given none', () => {
    const { container } = render(<SectionHeader label="Turns" />);

    const countElement = container.querySelector('.burni-section-header__count');

    expect(countElement).toBeNull();
  });
});
