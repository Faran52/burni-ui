import {
  DateInput,
  type DateInputProps,
  parseDate,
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
  still,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const SHELL = '.burni-field__shell';
const GROUP = '.burni-date-input';
const SEGMENT = '.burni-date-input__segment';
const MARCH = parseDate('2026-03-09');
const CLEAR = 'rgba(0, 0, 0, 0)';

const SHOWN = [false, true];

const draw = async (props: Partial<DateInputProps> = {}): Promise<void> => {
  await stage.draw(
    <DateInput
      label="Visit"
      value={MARCH}
      onValueChange={vi.fn()}
      {...props}
    />,
  );
};

const fills = (): string[] => {
  return styles(SEGMENT, 'background-color');
};

describe('DateInput', () => {
  it('is as tall as the other fields, in both sizes', async () => {
    await draw();

    const { offsetHeight: medium } = one(SHELL);

    await draw({ size: 'sm' });

    const { offsetHeight: small } = one(SHELL);

    expect(medium).toBe(36);
    expect(small).toBe(28);
  });

  it('types a date through, a segment at a time', async () => {
    const onValueChange = vi.fn();

    await draw({
      value: null,
      onValueChange,
    });

    await userEvent.tab();
    await userEvent.keyboard('12252026');

    await expect.poll(() => {
      return onValueChange.mock.calls.map(String);
    }).toEqual(['2026-12-25']);

    expect(one(GROUP).textContent).toBe('12/25/2026');
  });

  it('fills the segment that has focus, and rings the field', async () => {
    await draw();

    const [calm] = styles(SHELL, 'box-shadow');
    const before = fills();

    await userEvent.tab();

    await expect.poll(() => {
      return styles(SHELL, 'box-shadow')[0];
    }).not.toBe(calm);

    await still(SEGMENT);

    const [first, ...others] = fills();

    expect(before).toEqual([
      CLEAR,
      CLEAR,
      CLEAR,
    ]);

    expect(first).not.toBe(CLEAR);
    expect(others).toEqual([CLEAR, CLEAR]);
  });

  it('fades its highlight from one segment to the next, over text typed at once', async () => {
    await draw({ value: null });
    await userEvent.tab();
    await still(SEGMENT);

    const faded: string[] = [];

    one(GROUP)
      .addEventListener('transitionrun', ({ propertyName }) => {
        if (propertyName === 'background-color') {
          faded.push(propertyName);
        }
      });

    await userEvent.keyboard('12');

    const [month] = all(SEGMENT);

    await expect.poll(() => {
      return faded;
    }).toEqual(['background-color', 'background-color']);

    expect(month?.textContent).toBe('12');
  });

  it('draws what stands between the digits quieter than them', async () => {
    await draw();

    const [digit] = styles(SEGMENT, 'color');
    const [slash] = styles('.burni-date-input__literal', 'color');

    await draw({ value: null });
    await still(SEGMENT);

    const [waiting] = styles(SEGMENT, 'color');
    const inks = new Set([
      digit,
      slash,
      waiting,
    ]);

    expect(inks.size).toBe(3);
  });

  it('looks held when it cannot be changed', async () => {
    await draw();
    await userEvent.tab();
    await still(SEGMENT);

    const [free] = fills();

    await draw({ readOnly: true });

    const [cursor] = styles(SHELL, 'cursor');

    await expect.poll(() => {
      return fills()[0];
    }).not.toBe(free);

    await draw({ disabled: true });
    await still(SHELL);

    const [opacity] = styles(SHELL, 'opacity');

    expect(cursor).toBe('default');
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
    expect(one('.burni-field__label').textContent).toBe('Visit');
  });
});
