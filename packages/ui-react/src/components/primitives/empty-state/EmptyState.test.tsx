import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { EmptyState } from './EmptyState.tsx';

describe('EmptyState', () => {
  it('prints the hint only when there is one to print', () => {
    const { rerender } = render(<EmptyState title="No sessions yet" />);

    expect(screen.queryByText('Index a workspace to see them here.')).toBeNull();

    rerender(<EmptyState title="No sessions yet" hint="Index a workspace to see them here." />);

    expect(screen.getByText('Index a workspace to see them here.')).not.toBeNull();
  });

  it('draws no medallion without a mark to put in it', () => {
    const { container } = render(<EmptyState title="No sessions yet" />);

    expect(container.querySelector('.lnt-empty-state__mark')).toBeNull();
  });
});
