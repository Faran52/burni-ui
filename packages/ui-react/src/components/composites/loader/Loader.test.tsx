import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { Loader } from './Loader.tsx';

describe('Loader', () => {
  it('is a live region, because it appears while a reader is waiting', () => {
    render(<Loader label="Reading session history" />);

    const status = screen.getByRole('status');

    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(status.textContent).toContain('Reading session history');
  });
});
