import {
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { useColumnResize } from './useColumnResize.ts';

import type { FC } from 'react';

interface HandleProps {
  readonly onResize: (key: string, width: number) => void;
}

const Handle: FC<HandleProps> = ({ onResize }) => {
  const resize = useColumnResize(onResize);

  return (
    <button
      type="button"
      onPointerDown={(event) => {
        resize?.start('name', event);
      }}
      onPointerMove={resize?.move}
      onPointerUp={resize?.end}
    >
      Resize
    </button>
  );
};

const Head: FC<HandleProps> = ({ onResize }) => {
  return (
    <table>
      <thead>
        <tr>
          <th>
            <Handle onResize={onResize} />
          </th>
        </tr>
      </thead>
    </table>
  );
};

const errors: string[] = [];

// React hands what a handler throws to the window rather than to the test.
const collect = (event: ErrorEvent): void => {
  event.preventDefault();
  errors.push(event.message);
};

beforeEach(() => {
  errors.length = 0;
  window.addEventListener('error', collect);
});

afterEach(() => {
  window.removeEventListener('error', collect);
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('useColumnResize', () => {
  it('keeps the pointer for the whole drag, and stops the press selecting text', () => {
    render(<Head onResize={vi.fn()} />);

    const handle = screen.getByRole('button');
    const capture = vi.spyOn(handle, 'setPointerCapture').mockReturnValue();
    const allowed = fireEvent.pointerDown(handle, { pointerId: 7 });

    expect(capture).toHaveBeenCalledExactlyOnceWith(7);
    expect(allowed).toBe(false);
  });

  it('ignores a pointer that passes, or is let go, without having pressed', () => {
    const onResize = vi.fn();

    render(<Head onResize={onResize} />);

    const handle = screen.getByRole('button');

    fireEvent.pointerMove(handle, { clientX: 90 });
    fireEvent.pointerUp(handle);

    expect(onResize).not.toHaveBeenCalled();
    expect(errors).toEqual([]);
  });

  it('says so when its handle is not in a column head', () => {
    render(<Handle onResize={vi.fn()} />);

    const handle = screen.getByRole('button');

    fireEvent.pointerDown(handle);

    expect(errors).toEqual([expect.stringContaining('A resize handle belongs inside a column head.')]);
  });

  it('reports nothing more once the table is gone', () => {
    vi.useFakeTimers();

    const onResize = vi.fn();
    const { unmount } = render(<Head onResize={onResize} />);
    const handle = screen.getByRole('button');

    vi.spyOn(handle, 'setPointerCapture').mockReturnValue();
    fireEvent.pointerDown(handle, { clientX: 0 });
    fireEvent.pointerMove(handle, { clientX: 100 });
    fireEvent.pointerMove(handle, { clientX: 200 });
    unmount();
    vi.advanceTimersByTime(100);

    expect(onResize).toHaveBeenCalledExactlyOnceWith('name', 100);
  });
});
