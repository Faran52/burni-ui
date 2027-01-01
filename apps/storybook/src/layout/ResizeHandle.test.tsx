import {
  Material,
  PaneDivider,
  ResizeHandle,
  type ResizeHandleProps,
} from '@burni-ui/react';
import { type FC, useState } from 'react';
import {
  beforeEach,
  expect,
  it,
  vi,
} from 'vitest';
import { cdp, userEvent } from 'vitest/browser';

import {
  createStage,
  nextFrame,
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';

type MouseEventType = 'mousePressed' | 'mouseMoved' | 'mouseReleased';

type TouchEventType = 'touchStart' | 'touchMove' | 'touchCancel';

type Point = readonly [number, number];

type LaidProps = Partial<ResizeHandleProps>;

const HANDLE = '.burni-resize-handle';
const GRIP = '.burni-resize-handle__grip';

const ROW = {
  display: 'flex',
  height: '200px',
} as const;
const COLUMN = {
  display: 'flex',
  flexDirection: 'column',
  height: '400px',
} as const;
const REST = { flex: 1 };
const PANES = [{
  id: 'list',
  content: 'Sessions',
}, {
  id: 'detail',
  content: 'Transcript',
}];

const stage = createStage();
const onResize = vi.fn();
const onResizeEnd = vi.fn();

beforeEach(() => {
  onResize.mockReset();
  onResizeEnd.mockReset();
});

const Laid: FC<LaidProps> = (props) => {
  const { orientation = 'horizontal', side } = props;
  const [size, setSize] = useState(props.size ?? 200);
  const across = orientation === 'horizontal';
  const paneStyle = { [across ? 'width' : 'height']: size };
  const pane = <div data-testid="pane" style={paneStyle} />;
  const rest = <div style={REST} />;

  return (
    <div style={across ? ROW : COLUMN}>
      {side === 'end' ? rest : pane}
      <ResizeHandle
        label="Resize the list"
        minSize={100}
        maxSize={300}
        onResizeEnd={onResizeEnd}
        {...props}
        size={size}
        onResize={(next) => {
          onResize(next);
          setSize(next);
        }}
      />
      {side === 'end' ? pane : rest}
    </div>
  );
};

const middle = (): Point => {
  const {
    x,
    y,
    width,
    height,
  } = one(HANDLE).getBoundingClientRect();

  const point = [x + width / 2, y + height / 2] as const;

  return point;
};

const mouse = async (type: MouseEventType, x: number, y: number, held = type !== 'mouseReleased'): Promise<void> => {
  await cdp().send('Input.dispatchMouseEvent', {
    type,
    x,
    y,
    button: held || type === 'mouseReleased' ? 'left' : 'none',
    buttons: held ? 1 : 0,
    clickCount: 1,
  });
};

const touch = async (type: TouchEventType, ...points: readonly Point[]): Promise<void> => {
  const touchPoints = points
    .map(([x, y], id) => {
      const touchPoint = {
        x,
        y,
        id,
      };

      return touchPoint;
    });

  await cdp().send('Input.dispatchTouchEvent', {
    type,
    touchPoints,
  });
};

const paneSize = (): Point => {
  const { width, height } = one('[data-testid="pane"]').getBoundingClientRect();

  const size = [width, height] as const;

  return size;
};

// The pane grows 40 pixels towards the handle's far side, whichever way that is on the screen.
it.each([
  {
    dir: 'ltr',
    side: 'start',
    orientation: 'horizontal',
    move: [40, 0],
    key: '{ArrowRight}',
  },
  {
    dir: 'ltr',
    side: 'end',
    orientation: 'horizontal',
    move: [-40, 0],
    key: '{ArrowLeft}',
  },
  {
    dir: 'rtl',
    side: 'start',
    orientation: 'horizontal',
    move: [-40, 0],
    key: '{ArrowLeft}',
  },
  {
    dir: 'rtl',
    side: 'end',
    orientation: 'horizontal',
    move: [40, 0],
    key: '{ArrowRight}',
  },
  {
    dir: 'rtl',
    side: 'start',
    orientation: 'vertical',
    move: [0, 40],
    key: '{ArrowDown}',
  },
  {
    dir: 'ltr',
    side: 'end',
    orientation: 'vertical',
    move: [0, -40],
    key: '{ArrowUp}',
  },
] as const)('follows the pointer and the arrow keys: $dir, $orientation, pane at the $side', async ({
  dir,
  side,
  orientation,
  move,
  key,
}) => {
  await stage.draw(
    <Material dir={dir}>
      <Laid side={side} orientation={orientation} />
    </Material>,
  );

  const [x, y] = middle();
  const [right, down] = move;

  await mouse('mouseMoved', x, y, false);
  await mouse('mousePressed', x, y);
  await mouse('mouseMoved', x + right, y + down);

  await expect.poll(paneSize).toContain(240);

  const under = middle();

  // The handle is still under the pointer.
  expect(under).toEqual([x + right, y + down]);

  await mouse('mouseReleased', x + right, y + down);
  await userEvent.keyboard(key);

  await expect.poll(paneSize).toContain(250);
});

it('goes on past the handle and its limits, and picks the pointer up where it left it', async () => {
  await stage.draw(<Laid />);

  const [x, y] = middle();

  await mouse('mousePressed', x, y);
  await mouse('mouseMoved', x + 250, y + 500);

  await expect.poll(paneSize).toContain(300);

  await mouse('mouseMoved', -50, -50);

  await expect.poll(paneSize).toContain(100);

  await mouse('mouseMoved', x + 30, y);

  await expect.poll(paneSize).toContain(230);

  expect(onResizeEnd).not.toHaveBeenCalled();

  await mouse('mouseReleased', x + 30, y);

  await vi.waitFor(() => {
    expect(onResizeEnd).toHaveBeenCalledOnce();
  });

  expect(onResizeEnd).toHaveBeenCalledWith(230);

  await mouse('mouseMoved', x + 60, y, false);

  expect(onResize.mock.calls).toEqual([
    [300],
    [100],
    [230],
  ]);
});

it('says nothing while the pointer moves past a limit', async () => {
  await stage.draw(<Laid size={300} />);

  const [x, y] = middle();

  await mouse('mousePressed', x, y);
  await mouse('mouseMoved', x + 20, y);
  await mouse('mouseMoved', x + 40, y);
  await mouse('mouseReleased', x + 40, y);

  await vi.waitFor(() => {
    expect(onResizeEnd).toHaveBeenCalledWith(300);
  });

  expect(onResize).not.toHaveBeenCalled();
});

it('keeps the last size when the system takes the pointer away', async () => {
  await stage.draw(<Laid />);

  const [x, y] = middle();

  await touch('touchStart', [x, y]);
  await touch('touchMove', [x + 40, y]);

  await expect.poll(paneSize).toContain(240);

  expect(one(HANDLE).dataset.dragging).toBe('');

  await touch('touchCancel');

  await vi.waitFor(() => {
    expect(onResizeEnd).toHaveBeenCalledOnce();
  });

  await expect.poll(() => {
    return one(HANDLE).dataset.dragging;
  }).toBeUndefined();

  expect(onResizeEnd).toHaveBeenCalledWith(240);
  const kept = paneSize();

  expect(kept).toContain(240);
});

it('lets go when a move shows the button is up, which a context menu can hide', async () => {
  await stage.draw(<Laid />);

  const [x, y] = middle();

  await mouse('mousePressed', x, y);
  await mouse('mouseMoved', x + 20, y);
  await expect.poll(paneSize).toContain(220);

  // Chromium ends the drag by itself on a real one, so this one is made up.
  const move = new PointerEvent('pointermove', {
    bubbles: true,
    pointerId: 1,
    buttons: 0,
    clientX: x + 60,
    clientY: y,
  });

  one(HANDLE).dispatchEvent(move);
  // A released capture is only lost at the next real event of the pointer.
  await mouse('mouseMoved', x + 60, y);

  await vi.waitFor(() => {
    expect(onResizeEnd).toHaveBeenCalledWith(220);
  });

  expect(onResize.mock.calls).toEqual([[220]]);
});

it('stays with the finger that took it when a second one lands on it', async () => {
  await stage.draw(<Laid />);

  const [x, y] = middle();

  await touch('touchStart', [x, y]);
  await touch('touchMove', [x + 40, y]);
  await expect.poll(paneSize).toContain(240);

  await touch('touchStart', [x + 40, y], [x + 40, y + 50]);
  await touch('touchMove', [x + 40, y], [x - 60, y + 50]);
  await touch('touchMove', [x + 60, y], [x - 60, y + 50]);

  await expect.poll(paneSize).toContain(260);

  await touch('touchCancel');

  await vi.waitFor(() => {
    expect(onResizeEnd).toHaveBeenCalledOnce();
  });

  expect(onResizeEnd).toHaveBeenCalledWith(260);
  expect(onResize).not.toHaveBeenCalledWith(140);
});

it('takes the main button only', async () => {
  await stage.draw(<Laid />);
  await userEvent.click(one(HANDLE), { button: 'right' });
  await nextFrame();

  expect(onResizeEnd).not.toHaveBeenCalled();
});

it('stops where it is when it is disabled in the middle of a drag', async () => {
  await stage.draw(<Laid />);

  const [x, y] = middle();

  await mouse('mousePressed', x, y);
  await mouse('mouseMoved', x + 20, y);
  await expect.poll(paneSize).toContain(220);

  await stage.draw(<Laid disabled />);
  await mouse('mouseMoved', x + 60, y);
  await mouse('mouseReleased', x + 60, y);

  await vi.waitFor(() => {
    expect(onResizeEnd).toHaveBeenCalledWith(220);
  });

  expect(onResize.mock.calls).toEqual([[220]]);
});

it('does not start a drag while it is disabled, not even from a press made in code', async () => {
  await stage.draw(<Laid disabled />);

  const [x, y] = middle();

  await mouse('mousePressed', x, y);
  await mouse('mouseMoved', x + 40, y);
  await mouse('mouseReleased', x + 40, y);

  const press = new PointerEvent('pointerdown', {
    bubbles: true,
    pointerId: 1,
    button: 0,
  });

  await mouse('mousePressed', x, y);
  one(HANDLE).dispatchEvent(press);
  await nextFrame();

  expect(document.activeElement).not.toBe(one(HANDLE));
  expect(one(HANDLE).dataset.dragging).toBeUndefined();
  await mouse('mouseReleased', x, y);
  expect(onResize).not.toHaveBeenCalled();
});

it('goes to its smallest and largest size with Home and End, by the step it is given, and stops there', async () => {
  await stage.draw(<Laid side="end" keyboardResizeBy={80} />);
  await userEvent.tab();
  await userEvent.keyboard('{Home}{Home}{End}{ArrowRight}{ArrowLeft}{ArrowLeft}');

  const sizes = [
    [100],
    [300],
    [220],
    [300],
  ];

  expect(onResize.mock.calls).toEqual(sizes);
  expect(onResizeEnd.mock.calls).toEqual(sizes);
});

it('looks as the handle of a PaneDivider does, at rest, under the pointer, focused and dragged', async () => {
  const look = async (handle: string, grip: string): Promise<string[]> => {
    const read = async (): Promise<string> => {
      await still(grip);

      const { width, height } = one(handle).getBoundingClientRect();

      const seen = [
        width,
        height,
        one(grip)
          .getBoundingClientRect()
          .width.toFixed(0),
        ...styles(grip, 'background-color'),
        ...styles(handle, 'cursor'),
        ...styles(handle, 'outline-style'),
      ];

      return seen.join(' ');
    };

    await userEvent.unhover(document.body);

    const rest = await read();

    await userEvent.hover(one(handle));

    const under = await read();

    const {
      x,
      y,
      width,
      height,
    } = one(handle).getBoundingClientRect();
    const at = [x + width / 2, y + height / 2] as const;

    await mouse('mousePressed', ...at);
    await mouse('mouseMoved', at[0] + 5, at[1]);

    const dragged = await read();

    await mouse('mouseReleased', at[0] + 5, at[1]);
    one(handle).blur();
    await userEvent.unhover(document.body);
    one(handle).focus({ focusVisible: true });

    const focused = await read();

    const looks = [
      rest,
      under,
      dragged,
      focused,
    ];

    return looks;
  };

  await stage.draw(<Laid />);

  const own = await look(HANDLE, GRIP);

  await stage.draw(<div style={ROW}><PaneDivider panes={PANES} label="Resize the list" /></div>);

  const theirs = await look('.burni-panes__handle', '.burni-panes__grip');

  expect(own).toEqual(theirs);
  expect(new Set(own).size).toBe(4);
});
