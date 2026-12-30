import { ColorPicker, type ColorPickerProps } from '@burni-ui/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { userEvent } from 'vitest/browser';

import {
  createStage,
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const TRIGGER = '.burni-color-picker__trigger';
const PANEL = '.burni-color-picker__panel';
const AREA = '.burni-color-picker__area';
const THUMB = '.burni-color-picker__thumb';
const TRACK = '.burni-color-picker__track';

const SWATCHES = [
  {
    value: '#0969da',
    label: 'Blue',
  },
  {
    value: '#1a7f37',
    label: 'Green',
  },
];

const SHOWN = [false, true];

const draw = async (props: Partial<ColorPickerProps> = {}): Promise<void> => {
  await stage.draw(
    <ColorPicker
      label="Accent"
      value="#0969da"
      onValueChange={vi.fn()}
      {...props}
    />,
  );
};

const open = async (): Promise<void> => {
  await userEvent.click(one(TRIGGER));

  await expect.poll(() => {
    return document.activeElement;
  }).toBe(one(THUMB));
};

describe('ColorPicker', () => {
  it.each([
    {
      size: 'sm',
      height: 28,
    },
    {
      size: 'md',
      height: 36,
    },
  ] as const)('is as tall as the other fields at $size, and as wide as its text', async ({ size, height }) => {
    await draw({ size });

    const { height: drawn, width } = one(TRIGGER).getBoundingClientRect();

    expect(drawn).toBe(height);
    expect(width).toBeLessThan(200);
  });

  it('shows its colour in the trigger', async () => {
    await draw();

    const [paint] = styles('.burni-color-picker__chip', 'background-image');

    expect(paint).toContain('rgb(9, 105, 218)');
  });

  it('lays its popup out only while open, over a square of colour', async () => {
    await draw({
      alpha: true,
      swatches: SWATCHES,
    });

    const [closed] = styles(PANEL, 'display');

    await open();

    const [opened] = styles(PANEL, 'display');
    const { offsetHeight: area } = one(AREA);
    const dots = styles('.burni-color-picker__dot', 'width');

    expect(closed).toBe('none');
    expect(opened).toBe('grid');
    expect(area).toBe(148);
    expect(dots).toEqual(['8px']);
  });

  it('centres the thumb of a slider on its track', async () => {
    await draw({ value: '#00ffff' });
    await open();

    const track = one(TRACK).getBoundingClientRect();
    const thumb = one(`${THUMB}[data-channel="hue"]`).getBoundingClientRect();

    await expect.poll(() => {
      const { left, width } = one(`${THUMB}[data-channel="hue"]`).getBoundingClientRect();
      const { left: start, width: length } = one(TRACK).getBoundingClientRect();

      return Math.abs(left + width / 2 - start - length / 2);
    }).toBeLessThan(1);

    const drop = Math.abs(thumb.top + thumb.height / 2 - track.top - track.height / 2);

    expect(drop).toBeLessThan(1);
  });

  it('clears the knob that is held, and no other', async () => {
    await draw({ value: '#00ffff' });
    await open();

    const covers = (): (string | undefined)[] => {
      return styles('.burni-lens__cover', 'opacity');
    };

    const solid = covers();
    const thumb = one(`${THUMB}[data-channel="hue"]`);
    const { x, y } = thumb.getBoundingClientRect();

    const point = {
      bubbles: true,
      button: 0,
      clientX: x + 10,
      clientY: y + 8,
    };
    const down = new PointerEvent('pointerdown', point);
    const up = new PointerEvent('pointerup', point);

    thumb.dispatchEvent(down);
    await expect.poll(covers).toEqual(['1', '0.12']);

    document.dispatchEvent(up);
    await expect.poll(covers).toEqual(['1', '1']);

    expect(solid).toEqual(['1', '1']);
  });

  it('takes the colour under the pointer', async () => {
    const onValueChange = vi.fn();

    await draw({ onValueChange });
    await open();

    await userEvent.click(one(AREA), {
      position: {
        x: 116,
        y: 74,
      },
    });

    await expect.poll(() => {
      return onValueChange.mock.lastCall;
    }).toEqual([expect.stringMatching(/^#[34][\da-f]5[\da-f][78][\da-f]$/)]);
  });

  it('rings the part the keyboard is on', async () => {
    await draw();
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');

    await expect.poll(() => {
      return styles(THUMB, 'outline-style');
    }).toEqual(['solid', 'none']);

    await userEvent.tab();

    await expect.poll(() => {
      return styles(THUMB, 'outline-style');
    }).toEqual(['none', 'solid']);
  });

  it('closes on Escape, and gives the focus back', async () => {
    await draw();
    await open();
    await userEvent.keyboard('{Escape}');

    await expect.poll(() => {
      return styles(PANEL, 'display');
    }).toEqual(['none']);

    await expect.poll(() => {
      return document.activeElement;
    }).toBe(one(TRIGGER));
  });

  it('looks wrong, held or off when it is', async () => {
    await draw();

    const [calm] = styles(TRIGGER, 'box-shadow');
    const [free] = styles(TRIGGER, 'cursor');

    await draw({ invalid: true });

    await expect.poll(() => {
      return styles(TRIGGER, 'box-shadow')[0];
    }).not.toBe(calm);

    await draw({ readOnly: true });

    const [held] = styles(TRIGGER, 'cursor');
    const marks = styles('.burni-color-picker__mark', 'display');

    await draw({ disabled: true });
    await still(TRIGGER);

    const [opacity] = styles(TRIGGER, 'opacity');

    expect(free).toBe('pointer');
    expect(held).toBe('default');
    expect(marks).toEqual([]);
    expect(opacity).toBe('0.5');
  });

  it('hides its label from the eye alone', async () => {
    const seen: boolean[] = [];

    for (const hideLabel of SHOWN) {
      await draw({ hideLabel });

      const { width } = one('.burni-field__label').getBoundingClientRect();

      seen.push(width > 1);
    }

    expect(seen).toEqual([true, false]);
    expect(one('.burni-field__label').textContent).toBe('Accent');
  });
});
