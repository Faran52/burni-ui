import {
  act,
  render,
  screen,
} from '@testing-library/react';
import { type FC, useRef } from 'react';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { useScrollTabIndex } from './useScrollTabIndex.ts';

const Box: FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const tabIndex = useScrollTabIndex(ref);

  return (
    <div
      ref={ref}
      tabIndex={tabIndex}
      data-testid="box"
    >
      <p>One</p>
      <p>Two</p>
    </div>
  );
};

// Happy DOM lays nothing out, so a size is what the test says it is.
const overflowBy = (box: HTMLElement, side: 'scrollHeight' | 'scrollWidth'): void => {
  vi.spyOn(box, side, 'get').mockReturnValue(10);
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useScrollTabIndex', () => {
  it.each(['scrollHeight', 'scrollWidth'] as const)('takes focus once new content overflows its %s', async (side) => {
    render(<Box />);

    const box = screen.getByTestId('box');

    const before = box.getAttribute('tabindex');

    expect(before).toBeNull();

    overflowBy(box, side);
    box.append(document.createElement('p'));

    await vi.waitFor(() => {
      const tabIndex = box.getAttribute('tabindex');

      expect(tabIndex).toBe('0');
    });
  });

  it('watches the box and each thing in it, and stops when it goes', () => {
    const observe = vi.spyOn(ResizeObserver.prototype, 'observe');
    const stopResize = vi.spyOn(ResizeObserver.prototype, 'disconnect');
    const stopMutation = vi.spyOn(MutationObserver.prototype, 'disconnect');
    const { unmount } = render(<Box />);
    const box = screen.getByTestId('box');
    const watched = observe.mock.calls
      .map(([element]) => {
        return element;
      });

    expect(watched).toEqual([box, ...box.children]);

    stopResize.mockClear();
    stopMutation.mockClear();
    act(unmount);

    expect(stopResize).toHaveBeenCalledOnce();
    expect(stopMutation).toHaveBeenCalled();
  });

  it('takes no focus when what is in it fits to the pixel', async () => {
    render(<Box />);

    const box = screen.getByTestId('box');

    await act(async () => {
      box.append(document.createElement('p'));
      await Promise.resolve();
    });

    const tabIndex = box.getAttribute('tabindex');

    expect(tabIndex).toBeNull();
  });
});
