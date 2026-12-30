import {
  Material,
  Slider,
  type SliderProps,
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
  all,
  createStage,
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';

type OwnedProps = Partial<SliderProps>;

const ENDS = [0, 100];
const TIERS = ['chrome', 'flat'] as const;

const STATES = [
  {},
  { readOnly: true },
  { disabled: true },
];

const stage = createStage();

const CONTROL = '.burni-slider';
const THUMB = '.burni-slider__thumb';
const FILL = '.burni-slider__fill';
const HELD_WIDTH = 27;
const REST_WIDTH = 20;
const KNOB = '.burni-lens';
const COVER = '.burni-lens__cover';

const Owned: FC<OwnedProps> = ({ value: first = 40, ...props }) => {
  const [value, setValue] = useState(first);

  return (
    <form>
      <Slider
        label="Volume"
        name="volume"
        value={value}
        onValueChange={setValue}
        {...props}
      />
    </form>
  );
};

let drawn = 0;

// The machine draws its thumb only once it has measured it.
const draw = async (props: OwnedProps = {}, tier: 'chrome' | 'flat' = 'chrome'): Promise<void> => {
  drawn += 1;

  await stage.draw(
    <Material key={drawn} tier={tier}>
      <Owned {...props} />
    </Material>,
  );

  await expect.poll(() => {
    return styles(THUMB, 'visibility');
  }).toEqual(['visible']);
};

const look = (selector: string, property: string): string | undefined => {
  const [value] = styles(selector, property);

  return value;
};

const formOf = (): HTMLFormElement => {
  const form = document.querySelector('form');

  if (form === null) {
    throw new Error('No form is drawn.');
  }

  return form;
};

const posted = (): FormDataEntryValue | null => {
  const data = new FormData(formOf());

  return data.get('volume');
};

const shown = (): string | null => {
  return one(THUMB).getAttribute('aria-valuenow');
};

const boxOf = (selector: string): DOMRect => {
  return one(selector).getBoundingClientRect();
};

const widthOf = (selector: string): number => {
  const { width } = boxOf(selector);

  return Math.round(width);
};

describe('Slider', () => {
  it('posts what it draws, and nothing while disabled', async () => {
    const posts: (FormDataEntryValue | null)[] = [];

    for (const props of STATES) {
      await draw(props);

      const post = posted();

      posts.push(post);
    }

    expect(posts).toEqual([
      '40',
      '40',
      null,
    ]);
  });

  it('still posts what it draws after its form is reset, whatever its owner makes of that', async () => {
    await draw();
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await expect.poll(posted).toBe('41');

    formOf().reset();

    await expect.poll(shown).toBe('40');
    const lastPost = posted();

    expect(lastPost).toBe('40');

    const onValueChange = vi.fn();

    await draw({ onValueChange });
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    formOf().reset();
    await expect.poll(posted).toBe(shown());

    expect(onValueChange).toHaveBeenCalledWith(41);
    const lastShown = shown();

    expect(lastShown).toBe('40');
  });

  it('prints, says and posts one figure, on its step', async () => {
    await draw({
      value: 43,
      step: 5,
      formatValue: (value) => {
        return `${String(value)} dB`;
      },
    });

    const thumb = one(THUMB);
    const printed = one('.burni-slider__value').textContent;
    const said = thumb.getAttribute('aria-valuetext');

    expect(printed).toBe('45 dB');
    expect(said).toBe('45 dB');
    const lastShown = shown();

    expect(lastShown).toBe('45');
    const lastPost = posted();

    expect(lastPost).toBe('45');
  });

  it('says its hint and its error on the thumb, and draws them under the rail', async () => {
    await draw();

    const bare = all('.burni-field__hint, .burni-field__error');
    const calm = one(THUMB).getAttribute('aria-invalid');

    await draw({
      hint: 'Up to 100',
      error: 'Too loud',
    });

    const thumb = one(THUMB);
    const hint = one('.burni-field__hint');
    const error = one('.burni-field__error');
    const control = boxOf(CONTROL);
    const tops = [hint, error]
      .map((note) => {
        return note.getBoundingClientRect().top >= control.bottom;
      });

    expect(bare).toHaveLength(0);
    expect(calm).toBeNull();
    const finalAriaInvalid = thumb.getAttribute('aria-invalid');

    expect(finalAriaInvalid).toBe('true');
    const finalAriaDescribedby = thumb.getAttribute('aria-describedby');

    expect(finalAriaDescribedby).toBe(hint.id);
    const finalAriaErrormessage = thumb.getAttribute('aria-errormessage');

    expect(finalAriaErrormessage).toBe(error.id);
    expect(tops).toEqual([true, true]);
    expect(control.width).toBe(600);
  });

  it('fills the rail as far as its value, in the middle of a grabbable control', async () => {
    const fills: number[] = [];

    for (const value of ENDS) {
      await draw({ value });

      const filled = widthOf(FILL);

      fills.push(filled);
    }

    const rail = boxOf('.burni-slider__rail');
    const control = boxOf(CONTROL);
    const thumb = boxOf(THUMB);
    const middles = [
      rail,
      control,
      thumb,
    ]
      .map(({ top, height }) => {
        return Math.round(top + (height / 2));
      });
    const paints = [
      '.burni-slider__rail',
      FILL,
      COVER,
    ]
      .map((selector) => {
        return look(selector, 'background-color');
      });
    const corners = [
      '.burni-slider__rail',
      FILL,
      THUMB,
    ]
      .map((selector) => {
        return look(selector, 'border-top-left-radius');
      });

    expect(fills[0]).toBeLessThan(REST_WIDTH);
    expect(fills[1]).toBeGreaterThan(600 - REST_WIDTH);

    expect([
      rail.width,
      rail.height,
      control.height,
      thumb.width,
      thumb.height,
    ]).toEqual([
      600,
      6,
      30,
      20,
      16,
    ]);

    const middlesSeen = new Set(middles);

    expect(middlesSeen.size).toBe(1);
    const paintsSeen = new Set(paints);

    expect(paintsSeen.size).toBe(3);

    expect(corners).toEqual([
      '999px',
      '999px',
      '999px',
    ]);

    const finalHeight = look(FILL, 'height');

    expect(finalHeight).toBe('6px');
    const finalCursor = look(CONTROL, 'cursor');

    expect(finalCursor).toBe('grab');
    const finalTouchAction = look(CONTROL, 'touch-action');

    expect(finalTouchAction).toBe('none');
  });

  it('prints its figure beside the rail, in digits of one width', async () => {
    await draw({ formatValue: String });

    const value = boxOf('.burni-slider__value');
    const control = boxOf(CONTROL);
    const middle = (value.top + (value.height / 2)) - (control.top + (control.height / 2));
    const offMiddle = Math.abs(middle);

    expect(value.left - control.right).toBe(12);
    expect(offMiddle).toBeLessThan(1);
    const finalFontVariantNumeric = look('.burni-slider__value', 'font-variant-numeric');

    expect(finalFontVariantNumeric).toBe('tabular-nums');
    const finalTextAlign = look('.burni-slider__value', 'text-align');

    expect(finalTextAlign).toBe('end');
  });

  it('swells and thins in the hand, follows it, and settles when it lets go', async () => {
    const onValueCommit = vi.fn();

    await draw({ onValueCommit });

    const { left, top } = boxOf(CONTROL);
    const solid = look(COVER, 'opacity');

    const pointer = (type: string, x: number): void => {
      const event = new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        button: 0,
        buttons: type === 'pointerup' ? 0 : 1,
        clientX: left + x,
        clientY: top + 15,
      });

      one(CONTROL).dispatchEvent(event);
    };

    pointer('pointerdown', 300);
    await expect.poll(shown).toBe('50');

    await expect.poll(() => {
      return widthOf(KNOB);
    }).toBe(HELD_WIDTH);

    await expect.poll(() => {
      return look(COVER, 'opacity');
    }).toBe('0.12');

    const bend = look('.burni-lens__scene', 'filter');
    const cursor = look(CONTROL, 'cursor');

    pointer('pointermove', 600);
    await expect.poll(shown).toBe('100');

    const early = onValueCommit.mock.calls.length;

    pointer('pointerup', 600);

    await expect.poll(() => {
      return widthOf(KNOB);
    }).toBe(REST_WIDTH);

    expect(solid).toBe('1');
    expect(bend).toContain('url(');
    expect(cursor).toBe('grabbing');
    expect(early).toBe(0);
    expect(onValueCommit).toHaveBeenCalledExactlyOnceWith(100);
  });

  it.each([
    ['ltr', 1],
    ['rtl', -1],
  ] as const)('goes where the hand goes between two steps, and settles on one, %s', async (dir, way) => {
    await stage.draw(<Material dir={dir}><Owned step={50} /></Material>);

    await expect.poll(() => {
      return look(THUMB, 'visibility');
    }).toBe('visible');

    const { left, top } = boxOf(CONTROL);
    const { left: knobLeft } = boxOf(THUMB);

    const pointer = (type: string, x: number, on: string): void => {
      const event = new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        button: 0,
        buttons: type === 'pointerup' ? 0 : 1,
        clientX: x,
        clientY: top + 15,
      });

      one(on).dispatchEvent(event);
    };

    const places: number[] = [];
    // Taken 5px from its edge, so 5px short of its middle.
    const taken = knobLeft + 5;

    pointer('pointerdown', taken, THUMB);

    await expect.poll(() => {
      return widthOf(KNOB);
    }).toBe(HELD_WIDTH);

    const moves = [
      40,
      47,
      54,
    ];

    for (const by of moves) {
      pointer('pointermove', taken + (way * by), CONTROL);

      await expect.poll(() => {
        return Math.round(boxOf(THUMB).left - knobLeft);
      }).toBe(way * by);

      const { width } = boxOf(FILL);
      const place = Math.round(width);

      places.push(place);
    }

    const stepped = shown();

    pointer('pointerup', taken + (way * 54), CONTROL);

    await expect.poll(() => {
      return boxOf(THUMB).left - left;
    }).toBeCloseTo(290, 0);

    const placesSeen = new Set(places);

    expect(placesSeen.size).toBe(3);
    expect(stepped).toBe('50');
  });

  it.each([
    [
      'start',
      0,
      150,
    ],
    [
      'center',
      150,
      300,
    ],
    [
      'end',
      150,
      600,
    ],
  ] as const)('fills from the %s', async (origin, start, end) => {
    await draw({
      origin,
      value: 25,
    });

    const { left } = boxOf(CONTROL);
    const fill = boxOf(FILL);

    expect(fill.left - left).toBeCloseTo(start, 0);
    expect(fill.right - left).toBeCloseTo(end, 0);
  });

  it('has light on its edge on chrome only, and is white on both tiers', async () => {
    const knobs: (readonly [number, string | undefined])[] = [];

    for (const tier of TIERS) {
      await draw({}, tier);

      const rims = all('.burni-lens__rim').length;
      const ink = look(COVER, 'background-color');

      knobs.push([rims, ink]);
    }

    const [chrome, flat] = knobs;

    expect(chrome?.[0]).toBe(1);
    expect(flat?.[0]).toBe(0);
    expect(chrome?.[1]).toBe('rgb(255, 255, 255)');
    expect(flat?.[1]).toBe(chrome?.[1]);
  });

  // The rail is cut and the copy laid by a sum of our own; Zag places the knob by another.
  it.each([
    {
      thumbAlignment: 'contain',
      rtl: false,
    },
    {
      thumbAlignment: 'contain',
      rtl: true,
    },
    {
      thumbAlignment: 'center',
      rtl: false,
    },
  ] as const)('lays the copy it bends right over the rail ($thumbAlignment, rtl $rtl)', async ({
    thumbAlignment,
    rtl,
  }) => {
    const values = [...ENDS, 25];

    for (const value of values) {
      await stage.draw(
        <Material key={String(value)} dir={rtl ? 'rtl' : 'ltr'}>
          <Slider
            label="Volume"
            value={value}
            onValueChange={vi.fn()}
            thumbAlignment={thumbAlignment}
          />
        </Material>,
      );

      await expect.poll(() => {
        return look(THUMB, 'visibility');
      }).toBe('visible');

      const rail = boxOf('.burni-slider__rail');
      const knob = boxOf(KNOB);
      const lens = one(KNOB);
      const copy = one('.burni-lens__copy');
      const shift = Number.parseFloat(getComputedStyle(copy).translate);
      const middle = knob.left + (knob.width / 2);
      const start = middle - (lens.offsetWidth / 2) + shift;
      const off = Math.abs(start - rail.left);

      expect(off).toBeLessThan(0.6);
    }
  });

  it('is reached by the keyboard, with a ring, unless it is disabled', async () => {
    await draw();

    const rest = look(THUMB, 'outline-style');

    await userEvent.tab();

    await still(THUMB);

    const ring = [look(THUMB, 'outline-style'), look(THUMB, 'outline-offset')];
    const reached = document.activeElement === one(THUMB);

    await draw({ disabled: true });
    await userEvent.tab();

    const stopped = document.activeElement === one(THUMB);

    expect(rest).toBe('none');
    expect(ring).toEqual(['solid', '2px']);
    expect(reached).toBe(true);
    expect(stopped).toBe(false);
    const finalOpacity = look(CONTROL, 'opacity');

    expect(finalOpacity).toBe('0.5');
    const finalPointerEvents = look(CONTROL, 'pointer-events');

    expect(finalPointerEvents).toBe('none');
  });

  it('offers no grip while read-only, and does not move', async () => {
    const onValueChange = vi.fn();

    await draw({
      readOnly: true,
      onValueChange,
    });

    await userEvent.click(one(CONTROL));
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');

    const finalCursor = look(CONTROL, 'cursor');

    expect(finalCursor).toBe('default');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('puts the class of its caller on the whole of it, once', async () => {
    await draw({ className: 'mine' });

    const [mine, ...others] = all('.mine');

    const holds = mine?.contains(one(CONTROL));

    expect(holds).toBe(true);
    expect(others).toHaveLength(0);
  });
});
