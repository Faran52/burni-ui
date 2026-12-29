import {
  Material,
  RatingGroup,
  type RatingGroupProps,
} from '@burni-ui/react';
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
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const ROW = '.burni-rating-group';
const ITEM = '.burni-rating-group__item';
const STAR = '.burni-rating-group__star';
const FILL = '.burni-rating-group__fill';

const draw = async (props: Partial<RatingGroupProps> = {}): Promise<void> => {
  await stage.draw(
    <RatingGroup
      label="Quality"
      value={3}
      onValueChange={vi.fn()}
      {...props}
    />,
  );
};

const fills = (): string[] => {
  return styles(FILL, 'opacity');
};

describe('RatingGroup', () => {
  it('lays its stars in one row, with no gap for a pointer to fall in', async () => {
    await draw();

    const rects = all(ITEM)
      .map((item) => {
        return item.getBoundingClientRect();
      });
    const [first, second] = rects;
    const { width } = one(STAR).getBoundingClientRect();
    const { width: row } = one(ROW).getBoundingClientRect();

    expect(rects).toHaveLength(5);
    expect(width).toBe(20);
    expect(second?.left).toBe(first?.right);
    expect(second?.top).toBe(first?.top);
    expect(row).toBe(120);
  });

  it('fills as many stars as its value', async () => {
    await draw();

    await expect.poll(fills).toEqual([
      '1',
      '1',
      '1',
      '0',
      '0',
    ]);
  });

  it.each(['ltr', 'rtl'] as const)('fills the leading half of a half star in %s', async (dir) => {
    await stage.draw(
      <Material dir={dir}>
        <RatingGroup
          label="Quality"
          value={1.5}
          allowHalf
          onValueChange={vi.fn()}
        />
      </Material>,
    );

    await expect.poll(fills).toEqual([
      '1',
      '1',
      '0',
      '0',
      '0',
    ]);

    const [, half] = all(FILL);
    const [, star] = all(STAR);
    const fill = half?.getBoundingClientRect();
    const whole = star?.getBoundingClientRect();
    const side = dir === 'ltr' ? 'left' : 'right';

    expect(fill?.width).toBe(10);
    expect(fill?.[side]).toBe(whole?.[side]);
  });

  it('keeps an unlit star half open where halves are allowed, and lights the rest of one in time', async () => {
    await draw({
      value: 1.5,
      allowHalf: true,
    });

    const waiting = styles(FILL, 'width');

    await draw({
      value: 2,
      allowHalf: true,
    });

    const moving = all(FILL)
      .map((fill) => {
        return fill.getAnimations().length;
      });

    expect(waiting).toEqual([
      '20px',
      '10px',
      '10px',
      '10px',
      '10px',
    ]);

    expect(moving).toEqual([
      0,
      1,
      0,
      0,
      0,
    ]);
  });

  it('shows what a press would choose, and forgets it when the pointer leaves', async () => {
    await draw({ value: 1 });

    const [
      ,
      ,
      ,
      fourth,
    ] = all(ITEM);

    await userEvent.hover(one(ITEM));
    await userEvent.hover(fourth ?? document.body);

    await expect.poll(fills).toEqual([
      '1',
      '1',
      '1',
      '1',
      '0',
    ]);

    await userEvent.unhover(fourth ?? document.body);

    await expect.poll(fills).toEqual([
      '1',
      '0',
      '0',
      '0',
      '0',
    ]);
  });

  it('answers a pointer only when it can be changed', async () => {
    await draw();

    const [free] = styles(ITEM, 'cursor');

    await draw({ readOnly: true });

    const [held] = styles(ITEM, 'cursor');

    await userEvent.hover(one(ITEM));

    await expect.poll(fills).toEqual([
      '1',
      '1',
      '1',
      '0',
      '0',
    ]);

    await draw({ disabled: true });

    const [events] = styles(ROW, 'pointer-events');
    const [opacity] = styles(ROW, 'opacity');

    expect(free).toBe('pointer');
    expect(held).toBe('default');
    expect(events).toBe('none');
    expect(opacity).toBe('0.5');
  });

  it('colours the empty stars of a rating that is wrong', async () => {
    await draw();

    const [calm] = styles(STAR, 'color');

    await draw({ invalid: true });

    const [wrong] = styles(STAR, 'color');
    const [fill] = styles(STAR, 'fill');

    expect(wrong).not.toBe(calm);
    expect(fill).toBe('none');
  });

  it('keeps a hidden label for a reader, off the screen', async () => {
    await draw();

    const { offsetWidth: shown } = one('.burni-field__label');

    await draw({ hideLabel: true });

    const { offsetWidth: hidden, textContent } = one('.burni-field__label');

    expect(shown).toBeGreaterThan(1);
    expect(hidden).toBe(1);
    expect(textContent).toBe('Quality');
  });

  it('rings the star the keyboard is on', async () => {
    await draw();

    const before = styles(ITEM, 'outline-style');

    await userEvent.tab();

    const after = styles(ITEM, 'outline-style');

    expect(before[2]).toBe('none');

    expect(after).toEqual([
      'none',
      'none',
      'solid',
      'none',
      'none',
    ]);
  });
});
