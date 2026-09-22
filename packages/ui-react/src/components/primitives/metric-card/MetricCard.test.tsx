import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { MetricCard } from './MetricCard.tsx';

describe('MetricCard', () => {
  it('prints the hint only when there is one, so a bare figure is not followed by a gap', () => {
    const { rerender } = render(<MetricCard label="Sessions" value="1,284" />);

    expect(screen.queryByText('across 12 workspaces')).toBeNull();

    rerender(
      <MetricCard
        label="Sessions"
        value="1,284"
        hint="across 12 workspaces"
      />,
    );

    expect(screen.getByText('across 12 workspaces')).not.toBeNull();
  });
});
