import {
  DatePicker,
  type DatePickerProps,
  type DateValue,
  parseDate,
  parseDateTime,
} from '@burni-ui/react';
import axe from 'axe-core';
import { type FC, useState } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import {
  createStage,
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const MARCH = parseDate('2026-03-09');
const MEETING = parseDateTime('2026-03-09T09:30');
const FIELD = '.burni-date-picker .burni-field__shell';
const GROUP = '.burni-date-input';
const TRIGGER = '.burni-date-picker__trigger';
const PANEL = '.burni-date-picker__panel';
const TIMES = `${PANEL} .burni-time-dial`;
const DIALOG = '.burni-date-picker__dialog';
const FOCUSED = `${PANEL} [data-view="day"][data-focus]:not([data-outside-range])`;

const Owner: FC<Partial<DatePickerProps>> = ({ value: initial = MARCH, ...props }) => {
  const [value, setValue] = useState<DateValue | null>(initial);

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

const { innerWidth: usualWidth, innerHeight: usualHeight } = window;

const toPhone = async (): Promise<void> => {
  await page.viewport(390, 844);
};

const toWide = async (): Promise<void> => {
  await page.viewport(900, 844);
};

afterEach(async () => {
  delete document.documentElement.dataset.theme;
  await page.viewport(usualWidth, usualHeight);
});

describe('DatePicker', () => {
  beforeEach(toWide);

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

  it('stands the time beside the month, as tall, and stays open for a day', async () => {
    await stage.draw(<Owner value={MEETING} time />);
    await open();
    await still(PANEL);

    const month = one(`${PANEL} .burni-date-picker__day`).getBoundingClientRect();
    const columns = one(TIMES).getBoundingClientRect();
    const hairline = styles(TIMES, 'border-inline-start-width');

    await userEvent.click(one(`${PANEL} [data-value="2026-03-12"]`));

    await expect.poll(() => {
      return one(GROUP).textContent;
    }).toContain('3/12/2026');

    await still(PANEL);

    const [shown] = styles(PANEL, 'display');

    expect(columns.left).toBeGreaterThan(month.right);
    expect(columns.height).toBe(month.height);
    expect(hairline).toEqual(['1px']);
    expect(shown).toBe('grid');
  });
});

const openWindow = async (): Promise<void> => {
  await userEvent.click(one(TRIGGER));

  await expect.poll(() => {
    const day = document.activeElement;

    return day?.closest(DIALOG) && day.getAttribute('data-value');
  }).toBe('2026-03-09');

  await still(DIALOG);
};

const shut = async (): Promise<void> => {
  await expect.poll(() => {
    return document.activeElement;
  }).toBe(one(TRIGGER));

  await expect.poll(() => {
    return document.querySelector(`${DIALOG}:not([hidden]), ${PANEL}:not([hidden])`);
  }).toBeNull();
};

const pageOverflow = (): string => {
  return getComputedStyle(document.body).overflow;
};

// The button stays in sight when the window narrows, as a popup hides with the button it belongs to.
const PHONE_WIDTH = { width: '320px' };

const KINDS = [
  {
    kind: 'a date',
    value: MARCH,
    time: false,
  },
  {
    kind: 'a date with a time',
    value: MEETING,
    time: true,
  },
] as const;

describe('DatePicker, on a phone', () => {
  beforeEach(toPhone);

  it.each(KINDS)('opens $kind in the middle of the window, and inside it', async ({ value, time }) => {
    await stage.draw(<Owner value={value} time={time} />);
    await openWindow();

    const {
      top,
      bottom,
      left,
      right,
    } = one(DIALOG).getBoundingClientRect();
    const popups = document.querySelectorAll(PANEL);

    expect(popups).toHaveLength(0);
    expect((left + right) / 2).toBeCloseTo(195, 0);
    expect((top + bottom) / 2).toBeCloseTo(422, 0);
    expect(left).toBeGreaterThanOrEqual(16);
    expect(top).toBeGreaterThanOrEqual(16);
  });

  it.each(['light', 'dark'])('has no accessibility violations while open, in %s', async (theme) => {
    document.documentElement.dataset.theme = theme;

    await stage.draw(
      <Owner
        value={null}
        defaultFocusedValue={MARCH}
        time
      />,
    );

    await openWindow();

    const { violations } = await axe.run(document.body, { rules: { region: { enabled: false } } });

    const found = violations
      .map(({ id }) => {
        return id;
      });

    expect(found).toEqual([]);
  });

  it('holds the focus and the page until Escape, and gives both back', async () => {
    await stage.draw(
      <>
        <Owner />
        <button type="button" id="behind">Behind</button>
      </>,
    );

    const before = pageOverflow();

    await openWindow();

    const during = pageOverflow();
    const covered = one('#behind').closest('[aria-hidden="true"], [inert]');
    const stops = new Set<string | null | undefined>();

    for (let presses = 0; presses < 8; presses += 1) {
      await userEvent.keyboard('{Tab}');

      const inside = document.activeElement?.closest(DIALOG);

      stops.add(inside?.getAttribute('role'));
    }

    await userEvent.keyboard('{Escape}');
    await shut();

    await expect.poll(() => {
      return pageOverflow();
    }).toBe(before);

    const uncovered = one('#behind').closest('[aria-hidden="true"], [inert]');

    const holders = Array.from(stops);

    expect(during).toBe('hidden');
    expect(covered).not.toBeNull();
    expect(holders).toEqual(['dialog']);
    expect(uncovered).toBeNull();
  });

  it('holds the choice until Done, and drops it on a press outside', async () => {
    await stage.draw(<Owner />);
    await openWindow();
    await userEvent.click(one(`${DIALOG} [data-value="2026-03-12"]`));

    const held = one(GROUP).textContent;

    await userEvent.click(one('.burni-dialog__scrim'), {
      force: true,
      position: {
        x: 4,
        y: 4,
      },
    });

    await shut();

    const dropped = one(GROUP).textContent;

    await openWindow();
    await userEvent.click(one(`${DIALOG} [data-value="2026-03-12"]`));
    await userEvent.click(page.getByRole('button', { name: 'Done' }));
    await shut();

    expect(held).toBe('3/9/2026');
    expect(dropped).toBe('3/9/2026');
    expect(one(GROUP).textContent).toBe('3/12/2026');
  });

  it('opens by the field when it is told not to be modal, with the time under the month', async () => {
    await stage.draw(
      <Owner
        value={MEETING}
        modal={false}
        time
      />,
    );

    await open();
    await still(PANEL);

    const month = one(`${PANEL} .burni-date-picker__day`).getBoundingClientRect();
    const columns = one(TIMES).getBoundingClientRect();
    const panel = one(PANEL).getBoundingClientRect();
    const hairlines = [
      ...styles(TIMES, 'border-block-start-width'),
      ...styles(TIMES, 'border-inline-start-width'),
    ];
    const dialogs = document.querySelectorAll(DIALOG);

    expect(dialogs).toHaveLength(0);
    expect(columns.top).toBeGreaterThan(month.bottom);
    expect(panel.right).toBeLessThanOrEqual(390);
    expect(hairlines).toEqual(['1px', '0px']);
  });
});

describe('DatePicker, in a window that changes its size', () => {
  it('keeps the window it opened, with its choice, and opens by the field the next time', async () => {
    await toPhone();
    await stage.draw(<Owner />);
    await openWindow();
    await userEvent.click(one(`${DIALOG} [data-value="2026-03-12"]`));
    await toWide();

    const { textContent: chosen } = one('.burni-dialog__note');

    await userEvent.click(page.getByRole('button', { name: 'Done' }));
    await shut();
    await open();

    const { value } = one(FOCUSED).dataset;
    const dialogs = document.querySelectorAll(DIALOG);

    expect(chosen).toBe('Thu, March 12, 2026');
    expect(value).toBe('2026-03-12');
    expect(dialogs).toHaveLength(0);
  });

  it('keeps the popup it opened inside a window that narrows, and opens a window the next time', async () => {
    await toWide();
    await stage.draw(<div style={PHONE_WIDTH}><Owner /></div>);
    await open();
    await toPhone();

    await expect.poll(() => {
      return one(PANEL).getBoundingClientRect().right;
    }).toBeLessThanOrEqual(390);

    const focused = document.activeElement;
    const kept = one(FOCUSED);

    await userEvent.keyboard('{Escape}');
    await shut();
    await openWindow();

    const popups = document.querySelectorAll(PANEL);

    expect(focused).toBe(kept);
    expect(popups).toHaveLength(0);
  });

  it('keeps a half typed date and the focus in its field', async () => {
    await toWide();
    await stage.draw(<Owner value={null} />);
    await userEvent.click(one('.burni-date-input [data-type="month"]'));
    await userEvent.keyboard('6');

    const focused = document.activeElement;
    const typed = one(GROUP).textContent;

    await toPhone();

    await expect.poll(() => {
      return one(TRIGGER).getAttribute('aria-haspopup');
    }).toBe('dialog');

    expect(typed).toMatch(/^6/u);
    expect(one(GROUP).textContent).toBe(typed);
    expect(document.activeElement).toBe(focused);
  });
});
