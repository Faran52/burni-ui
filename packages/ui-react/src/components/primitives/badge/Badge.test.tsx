import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { Badge } from './Badge.tsx';

describe('Badge', () => {
  it('claims a tone only when it has one, so a plain count is not a state', () => {
    const { rerender } = render(<Badge>12</Badge>);

    expect(screen.getByText('12').getAttribute('data-tone')).toBeNull();

    rerender(<Badge tone="error">12</Badge>);

    expect(screen.getByText('12').getAttribute('data-tone')).toBe('error');
  });
});
