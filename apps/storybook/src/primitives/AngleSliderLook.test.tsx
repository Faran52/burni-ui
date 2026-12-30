import {
  AngleSlider,
  type AngleSliderProps,
  Material,
} from '@burni-ui/react';
import { type FC, useState } from 'react';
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

interface Place {
  readonly x: number;
  readonly y: number;
}

const stage = createStage();

const DIAL = '.burni-angle-slider';
const RAIL = '.burni-angle-slider__rail';
const THUMB = '.burni-angle-slider__thumb';
const KNOB = '.burni-lens';
const COVER = '.burni-lens__cover';

const Held: FC<Partial<AngleSliderProps>> = ({ value: initial = 0, ...props }) => {
  const [value, setValue] = useState(initial);

  return (
    <AngleSlider
      label="Angle"
      {...props}
      value={value}
      onValueChange={setValue}
    />
  );
};

const look = (selector: string, name: string): string => {
  const element = one(selector);

  return getComputedStyle(element)
    .getPropertyValue(name);
};

// Where the thumb is, from the middle of the dial.
const place = (): Place => {
  const dial = one(DIAL).getBoundingClientRect();
  const thumb = one(THUMB).getBoundingClientRect();
  const x = thumb.x + thumb.width / 2 - dial.x - dial.width / 2;
  const y = thumb.y + thumb.height / 2 - dial.y - dial.height / 2;

  const middle: Place = {
    x: Math.round(x),
    y: Math.round(y),
  };

  return middle;
};

const now = (): string | null => {
  return one(THUMB).getAttribute('aria-valuenow');
};

const press = async (x: number, y: number): Promise<void> => {
  await userEvent.click(one(DIAL), {
    position: {
      x,
      y,
    },
  });
};

describe('AngleSlider', () => {
  it.each([
    {
      value: 0,
      x: 0,
      y: -23,
    },
    {
      value: 90,
      x: 23,
      y: 0,
    },
    {
      value: 180,
      x: 0,
      y: 23,
    },
    {
      value: 270,
      x: -23,
      y: 0,
    },
  ])('puts the thumb on the rail at $value degrees', async ({
    value,
    x,
    y,
  }) => {
    await stage.draw(<Held value={value} />);

    const { width, height } = one(DIAL).getBoundingClientRect();
    const at = place();

    expect(width).toBe(64);
    expect(height).toBe(64);

    expect(at).toEqual({
      x,
      y,
    });
  });

  it('goes the other way round for a right-to-left reader, fill and all', async () => {
    await stage.draw(<Material dir="rtl"><Held value={90} /></Material>);

    const at = place();
    const turned = look(RAIL, 'transform');

    expect(at.x).toBe(-23);
    expect(turned).toBe('matrix(-1, 0, 0, 1, 0, 0)');
  });

  it('fills the rail as far as the angle', async () => {
    await stage.draw(<Held value={90} />);

    const quarter = look(RAIL, 'background-image');

    await stage.draw(<Held key="half" value={180} />);

    const half = look(RAIL, 'background-image');

    expect(quarter).toContain('90deg');
    expect(half).toContain('180deg');
  });

  it('turns to where the dial is pressed, and comes round to 0 at the top', async () => {
    await stage.draw(<Held value={90} step={15} />);

    await press(32, 60);

    await expect.poll(now).toBe('180');

    await press(31, 4);

    await expect.poll(now).toBe('0');
  });

  it('grows into clear glass in the hand, and settles back', async () => {
    const onValueCommit = vi.fn();

    await stage.draw(<Held value={90} onValueCommit={onValueCommit} />);

    const thumb = one(THUMB);
    const point = {
      bubbles: true,
      button: 0,
      clientX: thumb.getBoundingClientRect().x + 9,
      clientY: thumb.getBoundingClientRect().y + 9,
    };

    thumb.dispatchEvent(new PointerEvent('pointerdown', point));

    await expect.poll(() => {
      return look(COVER, 'opacity');
    }).toBe('0.12');

    const bend = look('.burni-lens__scene', 'filter');

    expect(bend).toContain('url(');

    const cursor = look(DIAL, 'cursor');

    expect(cursor).toBe('grabbing');

    document.dispatchEvent(new PointerEvent('pointerup', point));

    await expect.poll(() => {
      return look(COVER, 'opacity');
    }).toBe('1');

    expect(onValueCommit).toHaveBeenCalledExactlyOnceWith(90);
  });

  it.each([
    ['ltr', 1],
    ['rtl', -1],
  ] as const)('follows the hand between steps, and settles the short way over the top, %s', async (dir, way) => {
    await stage.draw(<Material dir={dir}><Held value={315} step={45} /></Material>);

    const { x, y } = one(DIAL).getBoundingClientRect();

    // Where the rail stands at so many degrees.
    const pointer = (type: string, degrees: number): void => {
      const turn = way * degrees * Math.PI / 180;
      const event = new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        button: 0,
        buttons: type === 'pointerup' ? 0 : 1,
        clientX: x + 32 + (23 * Math.sin(turn)),
        clientY: y + 32 - (23 * Math.cos(turn)),
      });

      one(THUMB).dispatchEvent(event);
    };

    const turned = (): number => {
      const [turn = ''] = styles(DIAL, '--burni-dial-turn');

      return Number(turn);
    };

    const places: number[] = [];
    const moves = [
      320,
      328,
      350,
    ];

    pointer('pointerdown', 315);

    await expect.poll(() => {
      return look(DIAL, 'cursor');
    }).toBe('grabbing');

    for (const move of moves) {
      pointer('pointermove', move);
      await expect.poll(turned).toBeCloseTo(move, 1);

      const place = one(KNOB).getBoundingClientRect().x;

      places.push(place);
    }

    pointer('pointerup', 350);
    await expect.poll(turned).toBe(360);

    const said = one(THUMB).getAttribute('aria-valuenow');
    const placesSeen = new Set(places);

    expect(placesSeen.size).toBe(3);
    expect(said).toBe('0');
  });

  it('has no lit edge on the flat tier, and the same white knob', async () => {
    await stage.draw(<Held />);

    const chrome = look(COVER, 'background-color');
    const [lit] = styles('.burni-lens__rim', 'position');

    await stage.draw(<Material tier="flat"><Held /></Material>);

    const flat = look(COVER, 'background-color');
    const [plain] = styles('.burni-lens__rim', 'position');

    expect(lit).toBe('absolute');
    expect(plain).toBeUndefined();
    expect(chrome).toBe('rgb(255, 255, 255)');
    expect(flat).toBe(chrome);
  });

  // The ring is cut and copied by a sum of our own, and Zag turns the knob by another.
  it.each([
    0,
    45,
    200,
    270,
  ])('lays the copy it bends right over the dial at %d degrees', async (value) => {
    await stage.draw(<Held value={value} />);

    const dial = one(DIAL).getBoundingClientRect();
    const knob = one(KNOB);
    const box = knob.getBoundingClientRect();
    const copy = one('.burni-lens__copy');
    const { translate } = getComputedStyle(copy);
    const [x = 0, y = 0] = translate
      .split(' ')
      .map(Number.parseFloat);
    const across = box.x + (box.width / 2) - (knob.offsetWidth / 2) + x - dial.x;
    const down = box.y + (box.height / 2) - (knob.offsetHeight / 2) + y - dial.y;
    const off = Math.hypot(across, down);

    expect(off).toBeLessThan(0.6);
  });

  it('does not look like something to turn when it cannot be', async () => {
    await stage.draw(<Held />);

    const free = look(DIAL, 'cursor');

    await stage.draw(<Held readOnly />);

    await still(COVER);

    const held = look(DIAL, 'cursor');
    const ink = look(COVER, 'background-color');

    await stage.draw(<Held disabled />);

    const events = look(DIAL, 'pointer-events');
    const opacity = look(DIAL, 'opacity');

    expect(free).toBe('grab');
    expect(held).toBe('default');
    expect(ink).not.toBe('rgb(255, 255, 255)');
    expect(events).toBe('none');
    expect(opacity).toBe('0.5');
  });

  it('puts the hint under the dial, and the figure beside it', async () => {
    await stage.draw(<Held hint="From the top" formatValue={String} />);

    const dial = one(DIAL).getBoundingClientRect();
    const hint = one('.burni-field__hint').getBoundingClientRect();
    const figure = one('.burni-angle-slider__value').getBoundingClientRect();

    expect(hint.top).toBeGreaterThanOrEqual(dial.bottom);
    expect(figure.left).toBeGreaterThanOrEqual(dial.right);
    expect(figure.top).toBeLessThan(dial.bottom);
  });

  it('rings the thumb for the keyboard', async () => {
    await stage.draw(<Held />);

    const before = look(THUMB, 'outline-style');

    await userEvent.tab();

    const after = look(THUMB, 'outline-style');

    expect(before).toBe('none');
    expect(after).toBe('solid');
  });

  it('keeps a hidden label for a reader, off the screen', async () => {
    await stage.draw(<Held hideLabel />);

    const { offsetWidth, textContent } = one('.burni-field__label');

    expect(offsetWidth).toBe(1);
    expect(textContent).toBe('Angle');
  });
});
