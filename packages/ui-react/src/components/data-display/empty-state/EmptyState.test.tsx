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

    const pElements = container.querySelectorAll('p');

    expect(pElements).toHaveLength(1);

    rerender(<EmptyState title="No sessions yet" hint="Index a workspace to see them here." />);

    const indexAWorkspaceToText = screen.getByText('Index a workspace to see them here.');

    expect(indexAWorkspaceToText).not.toBeNull();
  });

  it('draws no medallion without a mark to put in it', () => {
    const { container } = render(<EmptyState title="No sessions yet" />);

    const markElement = container.querySelector('.burni-empty-state__mark');

    expect(markElement).toBeNull();
  });
});
