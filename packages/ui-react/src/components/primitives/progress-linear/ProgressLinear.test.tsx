import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { ProgressLinear } from './ProgressLinear.tsx';

describe('ProgressLinear', () => {
  it('reports how far it has got, under the name it was given', () => {
    render(
      <ProgressLinear
        value={40}
        label="Indexing sessions"
      />,
    );

    const bar = screen.getByRole('progressbar', { name: 'Indexing sessions' });

    expect(bar.getAttribute('aria-valuenow')).toBe('40');
    expect(bar.getAttribute('aria-valuemax')).toBe('100');
  });

  it('carries no value at all while it is indeterminate', () => {
    render(
      <ProgressLinear
        value={null}
        label="Indexing sessions"
      />,
    );

    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBeNull();
  });

  it('prints a figure only when a caller asks for one', () => {
    const { rerender } = render(
      <ProgressLinear
        value={40}
        label="Indexing sessions"
      />,
    );

    expect(screen.queryByText('40%')).toBeNull();

    rerender(
      <ProgressLinear
        value={40}
        label="Indexing sessions"
        showValue
      />,
    );

    expect(screen.getByText('40%')).not.toBeNull();
  });

  it('counts against the range it was given, not against a hundred', () => {
    render(
      <ProgressLinear
        value={3}
        max={4}
        label="Steps done"
        showValue
      />,
    );

    expect(screen.getByText('75%')).not.toBeNull();
  });
});
