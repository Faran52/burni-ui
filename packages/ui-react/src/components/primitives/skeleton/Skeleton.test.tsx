import { render } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { Skeleton } from './Skeleton.tsx';

describe('Skeleton', () => {
  it('is decorative, because what is loading is announced by whatever owns the region', () => {
    const { container } = render(<Skeleton width="9rem" />);

    expect(container.firstElementChild?.getAttribute('aria-hidden')).toBe('true');
  });
});
