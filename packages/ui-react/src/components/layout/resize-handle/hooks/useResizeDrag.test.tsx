import {
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { noop } from 'es-toolkit';
import { type FC, useState } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Material } from '../../material/Material.tsx';
import { ResizeHandle, type ResizeHandleProps } from '../ResizeHandle.tsx';

interface PaneProps extends Partial<Omit<ResizeHandleProps, 'onResize'>> {
  readonly rtl?: boolean;
}

const resized = vi.fn<(size: number) => void>();
const ended = vi.fn<(size: number) => void>();
const focused = vi.fn<(options: FocusOptions | undefined) => void>();

const HELD = {
  pointerId: 7,
  buttons: 1,
  clientX: 500,
  clientY: 900,
};

const Pane: FC<PaneProps> = ({
  rtl = false,
  size: first = 200,
  ...rest
}) => {
  const [size, setSize] = useState(first);

  return (
    <Material dir={rtl ? 'rtl' : 'ltr'}>
      <ResizeHandle
        label="Resize"
        minSize={100}
        maxSize={300}
        onResizeEnd={ended}
        {...rest}
        size={size}
        onResize={(next) => {
          resized(next);
          setSize(next);
        }}
      />
    </Material>
  );
};

const handle = (): HTMLElement => {
  return screen.getByRole('separator');
};

const moveTo = (clientX: number, clientY: number, more: PointerEventInit = {}): void => {
  fireEvent.pointerMove(handle(), {
    ...HELD,
    clientX,
    clientY,
    ...more,
  });
};

const sizes = (): number[] => {
  return resized.mock.calls
    .map(([size]) => {
      return size;
    });
};

describe('ResizeHandle in the hand', () => {
  beforeEach(() => {
    vi.spyOn(Element.prototype, 'setPointerCapture').mockImplementation(noop);

    vi.spyOn(Element.prototype, 'releasePointerCapture')
      .mockImplementation(function release(this: Element, pointerId) {
        fireEvent.lostPointerCapture(this, { pointerId });
      });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    resized.mockClear();
    ended.mockClear();
    focused.mockClear();
  });

  it.each([
    [
      'the pane before it',
      {},
      230,
    ],
    [
      'the pane after it',
      { side: 'end' },
      170,
    ],
    [
      'the pane before it, right to left',
      { rtl: true },
      170,
    ],
    [
      'the pane after it, right to left',
      { side: 'end', rtl: true },
      230,
    ],
    [
      'the pane above it',
      { orientation: 'vertical' },
      250,
    ],
    [
      'the pane below it',
      { orientation: 'vertical', side: 'end' },
      150,
    ],
    [
      'the pane above it, right to left',
      { orientation: 'vertical', rtl: true },
      250,
    ],
  ] as const)('follows the pointer, sizing %s', (_, props, size) => {
    render(<Pane {...props} />);
    fireEvent.pointerDown(handle(), HELD);
    moveTo(530, 950);

    const told = sizes();

    expect(told).toEqual([size]);
  });

  it('sets out from its limit when it was drawn past it, and stops at both', () => {
    render(<Pane size={900} />);
    fireEvent.pointerDown(handle(), HELD);
    moveTo(490, 900);
    moveTo(0, 900);
    moveTo(900, 900);

    const told = sizes();

    expect(told).toEqual([
      290,
      100,
      300,
    ]);
  });

  it('tells a size once, and the last one as it is let go', () => {
    render(<Pane />);
    fireEvent.pointerDown(handle(), HELD);
    moveTo(500, 900);
    moveTo(520, 900);
    moveTo(520, 940);

    expect(ended).not.toHaveBeenCalled();

    fireEvent.lostPointerCapture(handle(), HELD);
    moveTo(560, 900);

    const told = sizes();

    expect(told).toEqual([220]);
    expect(ended).toHaveBeenCalledExactlyOnceWith(220);
  });

  it('ends where it stood when it was never moved', () => {
    render(<Pane />);
    fireEvent.pointerDown(handle(), HELD);
    fireEvent.lostPointerCapture(handle(), HELD);

    expect(ended).toHaveBeenCalledExactlyOnceWith(200);
  });

  it('can be let go with nobody listening for the end', () => {
    render(<Pane onResizeEnd={undefined} />);
    fireEvent.pointerDown(handle(), HELD);
    fireEvent.lostPointerCapture(handle(), HELD);

    expect(handle().dataset.dragging).toBeUndefined();
  });

  it('is marked from the press to the release', () => {
    render(<Pane />);

    const before = handle().dataset.dragging;

    fireEvent.pointerDown(handle(), HELD);

    const during = handle().dataset.dragging;

    fireEvent.lostPointerCapture(handle(), HELD);

    const after = handle().dataset.dragging;

    expect([
      before,
      during,
      after,
    ]).toEqual([
      undefined,
      '',
      undefined,
    ]);
  });

  it('stays with the pointer that took it', () => {
    const other = { pointerId: 8 };

    render(<Pane />);
    fireEvent.pointerDown(handle(), HELD);

    fireEvent.pointerDown(handle(), {
      ...HELD,
      ...other,
      clientX: 400,
    });

    moveTo(560, 900, other);
    fireEvent.lostPointerCapture(handle(), other);
    moveTo(510, 900);

    const told = sizes();

    expect(told).toEqual([210]);
    expect(ended).not.toHaveBeenCalled();
  });

  it('can be taken by another pointer once it is let go', () => {
    const other = { pointerId: 8 };

    render(<Pane />);
    fireEvent.pointerDown(handle(), HELD);
    fireEvent.lostPointerCapture(handle(), HELD);
    fireEvent.pointerDown(handle(), { ...HELD, ...other });
    moveTo(540, 900, other);

    const told = sizes();

    expect(told).toEqual([240]);
  });

  it('lets go when a move comes with no button down', () => {
    render(<Pane />);
    fireEvent.pointerDown(handle(), HELD);
    moveTo(510, 900);
    moveTo(560, 900, { buttons: 0 });

    const told = sizes();

    expect(told).toEqual([210]);
    expect(ended).toHaveBeenCalledExactlyOnceWith(210);
  });

  it.each([
    [
      'another button',
      {},
      { button: 2 },
    ],
    [
      'a disabled handle',
      { disabled: true },
      {},
    ],
  ] as const)('is not taken by %s', (_, props, press) => {
    render(<Pane {...props} />);

    const untouched = fireEvent.pointerDown(handle(), { ...HELD, ...press });

    moveTo(560, 900);

    expect(untouched).toBe(true);
    expect(handle().dataset.dragging).toBeUndefined();
    expect(resized).not.toHaveBeenCalled();
  });

  it('lets a pointer pass over that never took it', () => {
    const failed = vi.fn();

    window.addEventListener('error', failed);
    render(<Pane />);
    moveTo(560, 900);
    fireEvent.lostPointerCapture(handle(), HELD);
    window.removeEventListener('error', failed);

    expect(failed).not.toHaveBeenCalled();
    expect(resized).not.toHaveBeenCalled();
    expect(ended).not.toHaveBeenCalled();
  });

  it('stands still once it is disabled in the hand', () => {
    const { rerender } = render(<Pane />);

    fireEvent.pointerDown(handle(), HELD);
    rerender(<Pane disabled />);
    moveTo(560, 900);

    expect(resized).not.toHaveBeenCalled();
  });

  it('takes the focus by hand, with no ring and no scroll, and selects no text', () => {
    render(<Pane />);

    const separator = handle();

    vi.spyOn(separator, 'focus').mockImplementation(focused);

    const untouched = fireEvent.pointerDown(separator, HELD);

    expect(untouched).toBe(false);

    expect(focused).toHaveBeenCalledExactlyOnceWith({
      preventScroll: true,
      focusVisible: false,
    });
  });
});

describe('ResizeHandle by its keys', () => {
  afterEach(() => {
    resized.mockClear();
    ended.mockClear();
  });

  it.each([
    [
      'ArrowRight',
      {},
      210,
    ],
    [
      'ArrowLeft',
      {},
      190,
    ],
    [
      'ArrowRight',
      { side: 'end' },
      190,
    ],
    [
      'ArrowLeft',
      { side: 'end' },
      210,
    ],
    [
      'ArrowRight',
      { rtl: true },
      190,
    ],
    [
      'ArrowDown',
      { orientation: 'vertical' },
      210,
    ],
    [
      'ArrowUp',
      { orientation: 'vertical' },
      190,
    ],
    [
      'ArrowDown',
      {
        orientation: 'vertical',
        side: 'end',
        keyboardResizeBy: 25,
      },
      175,
    ],
    [
      'ArrowLeft',
      { size: 105 },
      100,
    ],
    [
      'Home',
      {},
      100,
    ],
    [
      'End',
      {},
      300,
    ],
  ] as const)('%s with %o sizes the pane, and is done with it', (key, props, size) => {
    render(<Pane {...props} />);
    fireEvent.keyDown(handle(), { key });

    expect(resized).toHaveBeenCalledExactlyOnceWith(size);
    expect(ended).toHaveBeenCalledExactlyOnceWith(size);
  });

  it('says nothing where the pane is already at that size', () => {
    render(<Pane size={300} />);
    fireEvent.keyDown(handle(), { key: 'End' });
    fireEvent.keyDown(handle(), { key: 'ArrowRight' });

    expect(resized).not.toHaveBeenCalled();
    expect(ended).not.toHaveBeenCalled();
  });
});
