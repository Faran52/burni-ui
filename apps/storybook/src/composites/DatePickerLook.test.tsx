import {
  DatePicker,
  type DatePickerProps,
  type DateValue,
  parseDate,
} from '@burni-ui/react';
import { type FC, useState } from 'react';
import {
  describe,
  expect,
  it,
} from 'vitest';
import { userEvent } from 'vitest/browser';

import {
  createStage,
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const MARCH = parseDate('2026-03-09');
const FIELD = '.burni-date-picker .burni-field__shell';
const GROUP = '.burni-date-input';
const TRIGGER = '.burni-date-picker__trigger';
const PANEL = '.burni-date-picker__panel';
const FOCUSED = `${PANEL} [data-view="day"][data-focus]:not([data-outside-range])`;

const Owner: FC<Partial<DatePickerProps>> = (props) => {
  const [value, setValue] = useState<DateValue | null>(MARCH);

  return (
    <DatePicker
      label="Visit"
      timeZone="UTC"
      {...props}
      value={value}
      onValueChange={setValue}
    />
  );
};

const open = async (): Promise<void> => {
  await userEvent.click(one(TRIGGER));

  await expect.poll(() => {
    return document.activeElement;
  }).toBe(one(FOCUSED));
};

describe('DatePicker', () => {
  it.each([
    {
      size: 'sm',
      height: 28,
    },
    {
      size: 'md',
      height: 36,
    },
  ] as const)('keeps its button inside a field of the usual height at $size', async ({ size, height }) => {
    await stage.draw(<Owner size={size} />);

    const field = one(FIELD).getBoundingClientRect();
    const button = one(TRIGGER).getBoundingClientRect();

    expect(field.height).toBe(height);
    expect(button.top).toBeGreaterThan(field.top);
    expect(button.bottom).toBeLessThan(field.bottom);
    expect(field.right - button.right).toBeLessThan(10);
  });

  it('lays its month out only while open, under the field', async () => {
    await stage.draw(<Owner />);

    const [closed] = styles(PANEL, 'display');

    await open();

    const [opened] = styles(PANEL, 'display');

    expect(closed).toBe('none');
    expect(opened).toBe('grid');

    await expect.poll(() => {
      const { top } = one(PANEL).getBoundingClientRect();

      return top - one(FIELD).getBoundingClientRect().bottom;
    }).toBe(6);
  });

  it('opens on the digits that were typed, and draws the day that is picked', async () => {
    await stage.draw(<Owner />);
    await userEvent.click(one('.burni-date-input [data-type="month"]'));
    await userEvent.keyboard('6');

    await expect.poll(() => {
      return one(GROUP).textContent;
    }).toBe('6/9/2026');

    await open();

    const { textContent: title } = one('.burni-calendar__title');

    await userEvent.click(one(`${PANEL} [data-value="2026-06-12"]`));

    await expect.poll(() => {
      return styles(PANEL, 'display');
    }).toEqual(['none']);

    expect(title).toBe('June 2026');
    expect(one(GROUP).textContent).toBe('6/12/2026');
    expect(document.activeElement).toBe(one(TRIGGER));
  });

  it('rings the button for the keyboard, and closes on Escape', async () => {
    await stage.draw(<Owner />);

    const [before] = styles(TRIGGER, 'outline-style');

    await open();
    await userEvent.keyboard('{Escape}');

    await expect.poll(() => {
      return document.activeElement;
    }).toBe(one(TRIGGER));

    const [after] = styles(TRIGGER, 'outline-style');

    expect(before).toBe('none');
    expect(after).toBe('solid');
  });

  it('stands in the middle of the window when modal, as wide as its month', async () => {
    const DIALOG = '.burni-date-picker__dialog';

    await stage.draw(<Owner modal />);
    await userEvent.click(one(TRIGGER));

    await expect.poll(() => {
      return document.activeElement?.getAttribute('data-value');
    }).toBe('2026-03-09');

    await still(DIALOG);

    const {
      top,
      bottom,
      left,
      right,
      width,
    } = one(DIALOG).getBoundingClientRect();
    const month = one(`${DIALOG} .burni-calendar`).getBoundingClientRect();

    await userEvent.click(one('.burni-dialog__scrim'), {
      // A press beside the dialog lands on the page, which is what an open one listens to.
      force: true,
      position: {
        x: 4,
        y: 4,
      },
    });

    await expect.poll(() => {
      return document.activeElement;
    }).toBe(one(TRIGGER));

    expect((top + bottom) / 2).toBeCloseTo(window.innerHeight / 2, 0);
    expect((left + right) / 2).toBeCloseTo(document.documentElement.clientWidth / 2, 0);
    expect(width).toBe(month.width + 40);
  });
});
