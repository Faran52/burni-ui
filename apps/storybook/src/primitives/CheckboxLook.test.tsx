import { Checkbox, type CheckboxProps } from '@burni-ui/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  all,
  createStage,
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const BOX = '.burni-checkbox__box';
const SIZES = ['sm', 'md'] as const;
const STATES = [
  false,
  true,
  'indeterminate',
] as const;

const draw = async (props: Partial<CheckboxProps> = {}): Promise<void> => {
  await stage.draw(
    <Checkbox
      label="Keep"
      checked={false}
      onCheckedChange={vi.fn()}
      {...props}
    />,
  );
};

// Settled, since the box and its mark both ease between states.
const settle = async (): Promise<void> => {
  await expect.poll(() => {
    return one('.burni-checkbox').getAnimations({ subtree: true }).length;
  }).toBe(0);
};

describe('Checkbox', () => {
  it('draws nothing, a tick or a dash, on a box lit for the last two', async () => {
    const marks: string[] = [];
    const boxes: (string | undefined)[] = [];

    for (const checked of STATES) {
      await draw({ checked });
      await settle();

      const [offset] = styles('.burni-checkbox__mark path', 'stroke-dashoffset');
      const [scale] = styles('.burni-checkbox__mark rect', 'scale');
      const [box] = styles(BOX, 'background-image');

      marks.push(`${String(offset)} / ${String(scale)}`);
      boxes.push(box);
    }

    const [
      empty,
      ticked,
      mixed,
    ] = boxes;

    expect(marks).toEqual([
      '1px / 0 1',
      '0px / 0 1',
      '1px / 1',
    ]);

    expect(ticked).not.toBe(empty);
    expect(mixed).toBe(ticked);
  });

  it('trades its tick for its dash, one closing as the other opens', async () => {
    await draw({ checked: true });
    await settle();
    await draw({ checked: 'indeterminate' });

    const moving = ['path', 'rect']
      .map((shape) => {
        return one(`.burni-checkbox__mark ${shape}`)
          .getAnimations()
          .flatMap((animation) => {
            return animation instanceof CSSTransition ? animation.transitionProperty : [];
          });
      });

    expect(moving).toEqual([['opacity', 'stroke-dashoffset'], ['scale']]);
  });

  it.each([
    {
      from: true,
      shape: 'path',
      property: 'stroke-dashoffset',
    },
    {
      from: 'indeterminate',
      shape: 'rect',
      property: 'scale',
    },
  ] as const)('draws its $shape back out when it is cleared, seen all the way', async ({
    from,
    shape,
    property,
  }) => {
    await draw({ checked: from });
    await settle();
    await draw({ checked: false });

    const leaving = one(`.burni-checkbox__mark ${shape}`)
      .getAnimations()
      .filter((animation) => {
        return animation instanceof CSSTransition;
      })
      .map(({ effect, transitionProperty }) => {
        const timing = effect?.getTiming();
        const move = [
          transitionProperty,
          Number(timing?.duration) > 0,
          Number(timing?.delay) > 0,
        ];

        return move;
      });

    // Moving at once, and hidden only after.
    expect(leaving).toContainEqual([
      property,
      true,
      false,
    ]);

    expect(leaving).toContainEqual([
      'opacity',
      false,
      true,
    ]);
  });

  it('has two sizes, its mark filling either', async () => {
    const sizes: string[] = [];

    for (const size of SIZES) {
      await draw({ size });

      const { offsetWidth } = one(BOX);
      const { width } = one('.burni-checkbox__mark').getBoundingClientRect();
      const { size: flag } = one('.burni-checkbox').dataset;

      sizes.push(`${String(flag)} ${String(offsetWidth)} ${String(width)}`);
    }

    expect(sizes).toEqual(['sm 14 14', 'md 16 16']);
  });

  it('rings and flags an error', async () => {
    await draw();

    const [calm] = styles(BOX, 'box-shadow');
    const { invalid: valid } = one('.burni-checkbox').dataset;

    await draw({ error: 'Needed' });
    await settle();

    const [ringed] = styles(BOX, 'box-shadow');
    const { invalid } = one('.burni-checkbox').dataset;

    expect(ringed).not.toBe(calm);
    expect([valid, invalid]).toEqual([undefined, '']);
  });

  it('draws its detail and its error only when it has them, each on its own line', async () => {
    await draw();

    const bare = all('.burni-field__hint, .burni-field__error');

    await draw({
      detail: 'For a week',
      error: 'Needed',
    });

    await still('.burni-field__fold');

    const notes = all('.burni-field__hint, .burni-field__error');
    const text = notes
      .map((note) => {
        return note.textContent;
      });
    const [first, second] = notes
      .map((note) => {
        return note.getBoundingClientRect();
      });

    expect(bare).toHaveLength(0);
    expect(text).toEqual(['For a week', 'Needed']);
    expect(second?.top).toBeGreaterThanOrEqual(first?.bottom ?? Infinity);
  });

  it('dims when disabled', async () => {
    await draw();

    const [ready] = styles('.burni-checkbox', 'opacity');

    await draw({ disabled: true });

    const [dim] = styles('.burni-checkbox', 'opacity');

    expect([ready, dim]).toEqual(['1', '0.5']);
  });
});
