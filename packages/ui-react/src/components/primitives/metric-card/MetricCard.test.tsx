import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { MetricCard } from './MetricCard.tsx';

describe('MetricCard', () => {
  it('prints the hint when there is one, and no empty line under the figure when there is not', () => {
    const { container, rerender } = render(<MetricCard label="Sessions" value="1,284" />);

    expect(container.querySelectorAll('p')).toHaveLength(1);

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
