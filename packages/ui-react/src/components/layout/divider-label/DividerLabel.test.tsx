import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { DividerLabel } from './DividerLabel.tsx';

describe('DividerLabel', () => {
  it('names the break it draws, because a separator exposes no children', () => {
    render(<DividerLabel label="today" />);

    const todaySeparator = screen.getByRole('separator', { name: 'today' });

    expect(todaySeparator).not.toBeNull();
  });
});
