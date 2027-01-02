import {
  act,
  render,
  screen,
} from '@testing-library/react';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Option, type OptionProps } from './Option.tsx';

const LONG = 'A label that does not fit the list it is in';

const resized: (() => void)[] = [];

class Observer {
  private readonly callback: () => void;

  public constructor(callback: () => void) {
    this.callback = callback;
  }

  public observe(): void {
    resized.push(this.callback);
  }

  public unobserve = vi.fn();

  public disconnect(): void {
    resized.splice(resized.indexOf(this.callback), 1);
  }
}

const resize = (): void => {
  act(() => {
    for (const callback of resized) {
      callback();
    }
  });
};

const row: OptionProps['rowProps'] = {};
const highlighted = { ...row, 'data-highlighted': '' };

describe('Option', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('has a line for a detail only when told to keep one', () => {
    const { rerender } = render(<Option label="One" rowProps={row} />);

    const plain = document.querySelector('.burni-option__detail');

    rerender(
      <Option
        label="One"
        rowProps={row}
        detailLine
      />,
    );

    const kept = document.querySelector('.burni-option__detail');

    expect(plain).toBeNull();
    expect(kept).not.toBeNull();
  });

  it('shows the whole of a cut label while it is highlighted, and watches no other', () => {
    vi.stubGlobal('ResizeObserver', Observer);
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(40);
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(20);

    const { rerender } = render(<Option label={LONG} rowProps={row} />);

    resize();

    const before = screen.getAllByText(LONG).length;

    rerender(<Option label={LONG} rowProps={highlighted} />);
    resize();

    const during = screen.getAllByText(LONG).length;

    rerender(<Option label={LONG} rowProps={row} />);

    expect(before).toBe(1);
    expect(during).toBe(2);
    expect(resized).toEqual([]);
  });

  it('says a label that fits only once', () => {
    vi.stubGlobal('ResizeObserver', Observer);
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(20);
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(20);

    render(<Option label={LONG} rowProps={highlighted} />);
    resize();

    const shown = screen.getAllByText(LONG);

    expect(shown).toHaveLength(1);
  });
});
