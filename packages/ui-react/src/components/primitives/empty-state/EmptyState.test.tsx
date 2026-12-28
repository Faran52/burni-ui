import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { EmptyState } from './EmptyState.tsx';

describe('EmptyState', () => {
  it('prints the hint when there is one, and no empty line when there is not', () => {
    const { container, rerender } = render(<EmptyState title="No sessions yet" />);

    expect(container.querySelectorAll('p')).toHaveLength(1);

    rerender(<EmptyState title="No sessions yet" hint="Index a workspace to see them here." />);

    expect(screen.getByText('Index a workspace to see them here.')).not.toBeNull();
  });

  it('draws no medallion without a mark to put in it', () => {
    const { container } = render(<EmptyState title="No sessions yet" />);

    expect(container.querySelector('.ljd-empty-state__mark')).toBeNull();
  });
});
