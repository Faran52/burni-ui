import { fireEvent, render } from '@testing-library/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Skeleton } from './Skeleton.tsx';

describe('Skeleton', () => {
  it('is decorative, because what is loading is announced by whatever owns the region', () => {
    const { container } = render(<Skeleton width="9rem" />);

    expect(container.firstElementChild?.getAttribute('aria-hidden')).toBe('true');
  });

  it('starts its sweep, which a part of it draws, with that of every other', () => {
    const sweep = { startTime: 300 } as Animation;
    const sweeps = [sweep];
    const { container } = render(<Skeleton />);
    const { firstElementChild: bar } = container;

    vi.spyOn(Element.prototype, 'getAnimations')
      .mockImplementation((options) => {
        return sweeps.slice(options?.subtree === true ? 0 : 1);
      });

    if (bar !== null) {
      fireEvent.animationStart(bar);
    }

    expect(sweep.startTime).toBe(0);
  });
});
