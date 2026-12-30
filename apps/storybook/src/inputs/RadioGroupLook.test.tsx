import { RadioGroup, type RadioGroupProps } from '@burni-ui/react';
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

const stage = createStage();

const OPTION = '.burni-radio-group__option';
const DOT = '.burni-radio-group__dot';
const NAME = '.burni-radio-group__name';
const LABEL = '.burni-field__label';
const NOTES = '.burni-field__hint, .burni-field__error';

const OPTIONS = [
  {
    value: 'off',
    label: 'Never',
  },
  {
    value: 'daily',
    label: 'Once a day',
  },
];

const draw = async (props: Partial<RadioGroupProps> = {}): Promise<void> => {
  await stage.draw(
    <RadioGroup
      label="Digest"
      options={OPTIONS}
      value="off"
      onValueChange={vi.fn()}
      {...props}
    />,
  );
};

// Settled, since a dot eases between states.
const settle = async (): Promise<void> => {
  await expect.poll(() => {
    return one('.burni-radio-group').getAnimations({ subtree: true }).length;
  }).toBe(0);
};

const rects = (selector: string): DOMRect[] => {
  return all(selector)
    .map((element) => {
      return element.getBoundingClientRect();
    });
};

const gapBelow = (above: DOMRect | undefined, below: DOMRect | undefined): number => {
  return (below?.top ?? NaN) - (above?.bottom ?? NaN);
};

describe('RadioGroup', () => {
  it('stacks its options, or lays them out in one row', async () => {
    await draw();

    const [above, below] = rects(OPTION);

    await draw({ orientation: 'horizontal' });

    const [left, right] = rects(OPTION);
    const column = gapBelow(above, below);
    const row = (right?.left ?? NaN) - (left?.right ?? NaN);

    expect(below?.left).toBe(above?.left);
    expect(column).toBe(10);
    expect(right?.top).toBe(left?.top);
    expect(row).toBeCloseTo(18, 1);
  });

  it('sets each name beside a round dot, in a size of its own', async () => {
    await draw();

    const [dot] = rects(DOT);
    const [name] = rects(NAME);
    const [radius] = styles(DOT, 'border-top-left-radius');
    const [size] = styles(NAME, 'font-size');
    const [inherited] = styles(OPTION, 'font-size');

    expect([dot?.width, dot?.height]).toEqual([16, 16]);
    expect((name?.left ?? NaN) - (dot?.right ?? NaN)).toBe(9);
    expect(radius).toBe('999px');
    expect(size).not.toBe(inherited);
  });

  it('fills the dot of the one that is chosen', async () => {
    await draw();
    await settle();

    const [chosen, other] = styles(DOT, 'background-image');
    const marks = all(DOT)
      .map((dot) => {
        return getComputedStyle(dot, '::after').scale;
      });

    expect(chosen).not.toBe(other);
    expect(marks).toEqual(['1', '0']);
  });

  it('keeps a hidden label for a reader, off the screen', async () => {
    await draw();

    const { offsetWidth: shown } = one(LABEL);

    await draw({ hideLabel: true });

    const { offsetWidth: hidden, textContent } = one(LABEL);

    expect(shown).toBeGreaterThan(1);
    expect(hidden).toBe(1);
    expect(textContent).toBe('Digest');
  });

  it('dims only the option that cannot be chosen', async () => {
    const options = [
      ...OPTIONS,
      {
        value: 'live',
        label: 'As it happens',
        disabled: true,
      },
    ];

    await draw({ options });

    const opacities = styles(OPTION, 'opacity');

    expect(opacities).toEqual([
      '1',
      '1',
      '0.5',
    ]);
  });

  it('rings every dot of a group that is wrong', async () => {
    await draw();
    await settle();

    const calm = styles(DOT, 'box-shadow');

    await draw({ invalid: true });
    await settle();

    const wrong = styles(DOT, 'box-shadow');

    expect(wrong[0]).not.toBe(calm[0]);
    expect(wrong[1]).not.toBe(calm[1]);
  });

  it('draws its hint and its error only when it has them, each on its own line', async () => {
    await draw();

    const bare = all(NOTES);

    await draw({
      hint: 'By email',
      error: 'Pick one',
    });

    await still('.burni-field__fold');

    const text = all(NOTES)
      .map((note) => {
        return note.textContent;
      });
    const [group] = rects('.burni-radio-group');
    const [hint, error] = rects(NOTES);
    const first = gapBelow(group, hint);
    const second = gapBelow(hint, error);

    expect(bare).toHaveLength(0);
    expect(text).toEqual(['By email', 'Pick one']);
    expect(first).toBeCloseTo(5, 1);
    expect(second).toBeCloseTo(5, 1);
  });

  it('rings the dot the keyboard is on', async () => {
    await draw();

    const before = styles(DOT, 'outline-style');

    await userEvent.tab();

    await expect.poll(() => {
      return styles(DOT, 'outline-style');
    }).toEqual(['solid', 'none']);

    expect(before).toEqual(['none', 'none']);
  });

  it('answers a pointer only when it can be changed', async () => {
    await draw();

    const cursors = styles(OPTION, 'cursor');
    const [rest] = styles(NAME, 'color');

    await userEvent.hover(one(OPTION));

    await settle();

    const [hovered] = styles(NAME, 'color');

    await draw({ readOnly: true });

    await settle();

    const [held] = styles(NAME, 'color');

    cursors.push(...styles(OPTION, 'cursor'));

    expect(hovered).not.toBe(rest);
    expect(held).toBe(rest);

    expect(cursors).toEqual([
      'pointer',
      'pointer',
      'default',
      'default',
    ]);
  });
});
