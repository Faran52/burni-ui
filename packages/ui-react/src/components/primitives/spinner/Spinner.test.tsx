import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { Spinner } from './Spinner.tsx';

describe('Spinner', () => {
  it('announces itself only when it stands alone', () => {
    render(<Spinner label="Loading sessions" />);

    const loadingSessionsStatus = screen.getByRole('status', { name: 'Loading sessions' });

    expect(loadingSessionsStatus).not.toBeNull();
  });

  it('stays decorative beside a word that already says it', () => {
    const { container } = render(<Spinner />);

    expect(container.firstElementChild?.getAttribute('aria-hidden')).toBe('true');
  });
});
