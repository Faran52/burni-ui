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

    const badgeTone = screen.getByText('12').getAttribute('data-tone');

    expect(badgeTone).toBeNull();

    rerender(<Badge tone="error">12</Badge>);

    const nextBadgeTone = screen.getByText('12').getAttribute('data-tone');

    expect(nextBadgeTone).toBe('error');
  });
});
