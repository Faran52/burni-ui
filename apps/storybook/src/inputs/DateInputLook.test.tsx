import {
  DateInput,
  type DateInputProps,
  type DateValue,
  parseDate,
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

interface OwnerProps {
  readonly from: string;
  readonly onTold: (value: DateValue | null) => void;
  readonly refuses?: boolean;
}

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

const Owner: FC<OwnerProps> = ({
  from,
  onTold,
  refuses = false,
}) => {
  const [value, setValue] = useState<DateValue | null>(() => {
    return parseDate(from);
  });

  return (
    <>
      <DateInput
        label="Visit"
        value={value}
        onValueChange={(next) => {
          onTold(next);

          if (!refuses) {
            setValue(next);
          }
        }}
      />
      <button type="button">Done</button>
    </>
  );
};

const segment = (name: string): HTMLElement => {
  return one(`${SEGMENT}[aria-label="${name}"]`);
};

const reads = async (text: string): Promise<void> => {
  await expect.poll(() => {
    return one(GROUP).textContent;
  }).toBe(text);
};

const leave = async (): Promise<void> => {
  await userEvent.click(one('button'));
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

  it('gives up a day its month is too short for, once the focus has left', async () => {
    const onTold = vi.fn<(value: DateValue | null) => void>();

    await stage.draw(<Owner from="2026-02-28" onTold={onTold} />);
    await userEvent.click(segment('Day'));
    await userEvent.keyboard('31');
    await reads('2/28/2026');
    await leave();

    await userEvent.click(segment('Month'));
    await userEvent.keyboard('3');
    await reads('3/28/2026');

    await expect.poll(() => {
      return onTold.mock.calls.map(String);
    }).toEqual(['2026-03-28']);
  });

  it('takes every press of a fast hand', async () => {
    const onTold = vi.fn<(value: DateValue | null) => void>();

    await stage.draw(<Owner from="2026-03-09" onTold={onTold} />);
    await userEvent.click(segment('Day'));
    await userEvent.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}');
    await reads('3/15/2026');
    await leave();
    await reads('3/15/2026');

    const last = String(onTold.mock.lastCall);

    expect(last).toBe('2026-03-15');
  });

  it('goes back from a date its owner refused, once the focus has left', async () => {
    const onTold = vi.fn<(value: DateValue | null) => void>();

    await stage.draw(
      <Owner
        from="2026-03-09"
        refuses
        onTold={onTold}
      />,
    );

    await userEvent.click(segment('Day'));
    await userEvent.keyboard('17');
    await reads('3/17/2026');

    await expect.poll(() => {
      return onTold.mock.calls.map(String);
    }).toEqual(['2026-03-17']);

    await reads('3/17/2026');
    await leave();
    await reads('3/9/2026');
    expect(onTold).toHaveBeenCalledOnce();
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
