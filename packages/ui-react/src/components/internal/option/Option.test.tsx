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

interface Drawn {
  readonly intent: string | null | undefined;
  readonly icon: string | undefined;
  readonly detail: string | undefined;
  readonly unsaid: string | null | undefined;
  readonly hint: string | undefined;
  readonly tick: string | undefined;
}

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

const chosen = { id: 'chosen' };

const drawn = (container: HTMLElement): Drawn => {
  const detail = container.querySelector('.burni-option__detail');

  const parts: Drawn = {
    intent: container
      .querySelector('.burni-option')
      ?.getAttribute('data-intent'),
    icon: container.querySelector('.burni-option__icon')?.textContent,
    detail: detail?.textContent,
    unsaid: detail?.getAttribute('aria-hidden'),
    hint: container.querySelector('.burni-option__hint')?.textContent,
    tick: container.querySelector('.burni-option__state')?.id,
  };

  return parts;
};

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

  it('says a label once more when it fits again', () => {
    vi.stubGlobal('ResizeObserver', Observer);

    const needed = vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(40);

    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(20);

    render(<Option label={LONG} rowProps={highlighted} />);
    resize();

    const cut = screen.getAllByText(LONG).length;

    needed.mockReturnValue(20);
    resize();

    const whole = screen.getAllByText(LONG).length;

    expect(cut).toBe(2);
    expect(whole).toBe(1);
  });

  it('draws what it is given round its label, and nothing else', () => {
    const { container, rerender } = render(<Option label="One" rowProps={row} />);
    const bare = drawn(container);

    rerender(
      <Option
        label="One"
        rowProps={row}
        icon="I"
        detail="First"
        hint="H"
        indicatorProps={chosen}
        intent="destructive"
      />,
    );

    const full = drawn(container);

    rerender(
      <Option
        label="One"
        rowProps={row}
        detailLine
      />,
    );

    const lined = drawn(container);

    expect(bare).toEqual({
      intent: null,
      icon: undefined,
      detail: undefined,
      unsaid: undefined,
      hint: undefined,
      tick: undefined,
    });

    expect(full).toEqual({
      intent: 'destructive',
      icon: 'I',
      detail: 'First',
      unsaid: null,
      hint: 'H',
      tick: 'chosen',
    });

    expect(lined).toEqual({
      intent: null,
      icon: undefined,
      detail: '\u00a0',
      unsaid: 'true',
      hint: undefined,
      tick: undefined,
    });
  });
});
