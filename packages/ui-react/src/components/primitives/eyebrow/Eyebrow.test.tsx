import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { Eyebrow } from './Eyebrow.tsx';

describe('Eyebrow', () => {
  it('is the element it is told to be, so a label over a group can be a heading', () => {
    const { rerender } = render(<Eyebrow>Overview</Eyebrow>);

    expect(screen.getByText('Overview').tagName).toBe('SPAN');

    rerender(<Eyebrow as="h3">Overview</Eyebrow>);

    const overviewHeading = screen.getByRole('heading', {
      level: 3,
      name: 'Overview',
    });

    expect(overviewHeading).not.toBeNull();
  });
});
