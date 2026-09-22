import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { Alert } from './Alert.tsx';

describe('Alert', () => {
  it('marks the tone in shape as well as colour, and leaves neutral unmarked', () => {
    const { rerender } = render(<Alert tone="warn">read only</Alert>);

    expect(screen.getByText(/read only/u).querySelector('svg')).not.toBeNull();

    rerender(<Alert tone="neutral">read only</Alert>);

    expect(screen.getByText(/read only/u).querySelector('svg')).toBeNull();
  });

  it('reads as an error when nothing says otherwise', () => {
    render(<Alert>disk full</Alert>);

    expect(screen.getByText(/disk full/u).getAttribute('data-tone')).toBe('error');
  });
});
