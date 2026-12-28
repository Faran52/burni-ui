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

    const pElements = container.querySelectorAll('p');

    expect(pElements).toHaveLength(1);

    rerender(
      <MetricCard
        label="Sessions"
        value="1,284"
        hint="across 12 workspaces"
      />,
    );

    const across12WorkspacesText = screen.getByText('across 12 workspaces');

    expect(across12WorkspacesText).not.toBeNull();
  });
});
