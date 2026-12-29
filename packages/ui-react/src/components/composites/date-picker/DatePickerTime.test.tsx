import {
  type DateValue,
  parseDate,
  parseDateTime,
} from '@internationalized/date';
import {
  createEvent,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { type FC, useState } from 'react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { DatePicker, type DatePickerProps } from './DatePicker.tsx';

const MEETING = parseDateTime('2026-03-09T09:30');
const MARCH = parseDate('2026-03-09');
const OPENS = parseDateTime('2026-03-04T10:15');
const CLOSES = parseDateTime('2026-03-11T08:20');
const FIRST_DAY = parseDate('2026-03-04');
const LAST_DAY = parseDate('2026-03-11');

const Owner: FC<Partial<DatePickerProps>> = ({ value: initial = MEETING, ...props }) => {
  const [value, setValue] = useState<DateValue | null>(initial);

  return (
    <form aria-label="Booking">
      <DatePicker
        label="Meeting"
        name="meeting"
        timeZone="UTC"
        time
        {...props}
        value={value}
        onValueChange={setValue}
      />
    </form>
  );
};

const posted = (): FormDataEntryValue[] => {
  const form = screen.getByRole<HTMLFormElement>('form', { hidden: true });
  const data = new FormData(form);

  const values = data.values();

  return Array.from(values);
};

const open = async (): Promise<void> => {
  const button = screen.getByRole('button', { name: 'Choose a date' });

  await userEvent.click(button);

  await screen.findByRole('listbox', { name: 'Hour' });
};

const pickDay = async (name: RegExp): Promise<void> => {
  const day = screen.getByRole('button', { name });

  await userEvent.click(day);
};

const pickRow = async (list: string, name: string): Promise<void> => {
  const column = screen.getByRole('listbox', { name: list });
  const row = within(column).getByRole('option', { name });

  await userEvent.click(row);
};

const chosen = (): (string | null)[] => {
  return screen
    .queryAllByRole('option', { selected: true })
    .map((row) => {
      return row.textContent;
    });
};

const barredHours = (): number => {
  const column = screen.getByRole('listbox', { name: 'Hour' });

  return within(column)
    .getAllByRole('option')
    .filter((row) => {
      return row.getAttribute('aria-disabled') === 'true';
    })
    .length;
};

const wrong = (): string | null => {
  const [segment] = screen.getAllByRole('spinbutton');

  return segment?.getAttribute('aria-invalid') ?? null;
};

const TWELFTH = /March 12, 2026$/u;
const ELEVENTH = /March 11, 2026$/u;

describe('DatePicker, with a time', () => {
  it('takes a day at the time there was, stays open, and takes a time on that day', async () => {
    render(<Owner />);
    await open();
    await pickDay(TWELFTH);

    const dated = posted();

    await pickRow('Minute', '45');
    await pickRow('AM/PM', 'PM');

    const timed = posted();
    const marked = chosen();

    expect(dated).toEqual(['2026-03-12T09:30']);
    expect(timed).toEqual(['2026-03-12T21:45']);

    expect(marked).toEqual([
      '9',
      '45',
      'PM',
    ]);
  });

  it('gives a first day the morning', async () => {
    render(<Owner value={null} defaultFocusedValue={MARCH} />);
    await open();
    await pickDay(TWELFTH);

    const values = posted();

    expect(values).toEqual(['2026-03-12T09:00']);
  });

  it('gives a first time the day it opened on', async () => {
    render(<Owner value={null} defaultFocusedValue={MARCH} />);
    await open();
    await pickRow('Hour', '11');

    const values = posted();

    expect(values).toEqual(['2026-03-09T11:00']);
  });

  it.each([
    {
      opened: '2026-02-20',
      given: '2026-03-04T11:00',
    },
    {
      opened: '2026-04-20',
      given: '2026-03-11T11:00',
    },
  ])('gives a first time the nearest day inside its limits, from $opened', async ({ opened, given }) => {
    render(
      <Owner
        value={null}
        defaultFocusedValue={parseDate(opened)}
        min={FIRST_DAY}
        max={LAST_DAY}
      />,
    );

    await open();
    await pickRow('Hour', '11');

    const values = posted();

    expect(values).toEqual([given]);
  });

  it('bars hours on the days its limits cut, and moves a time inside them', async () => {
    render(<Owner min={OPENS} max={CLOSES} />);
    await open();

    const between = barredHours();

    await pickDay(ELEVENTH);

    const last = posted();
    const lastBarred = barredHours();

    await pickDay(/March 4, 2026$/u);

    const first = posted();
    const firstBarred = barredHours();

    expect(between).toBe(0);
    expect(last).toEqual(['2026-03-11T08:20']);
    expect(lastBarred).toBe(3);
    expect(first).toEqual(['2026-03-04T10:15']);
    expect(firstBarred).toBe(10);
  });

  it('takes in the whole of a last day that has no time', () => {
    const late = parseDateTime('2026-03-11T23:50');

    const { container } = render(<Owner value={late} max={LAST_DAY} />);

    const latest = container.querySelector('input')?.max;
    const invalid = wrong();

    expect(latest).toBe('2026-03-11T23:59');
    expect(invalid).toBeNull();
  });

  it('is wrong a minute past a last day that has a time', () => {
    render(<Owner value={parseDateTime('2026-03-11T08:21')} max={CLOSES} />);

    const invalid = wrong();

    expect(invalid).toBe('true');
  });

  it('asks about the day alone, and draws one that is taken as wrong', () => {
    render(
      <Owner
        isDateUnavailable={(date) => {
          return date.toString() === '2026-03-09';
        }}
      />,
    );

    const invalid = wrong();

    expect(invalid).toBe('true');
  });

  it('takes a pasted day and time', async () => {
    render(<Owner />);

    const month = screen.getByRole('spinbutton', { name: 'Month' });
    const event = createEvent.paste(month, {
      clipboardData: {
        getData: () => {
          return '2026-05-01T14:05';
        },
      },
    });

    fireEvent(month, event);

    await waitFor(() => {
      const values = posted();

      expect(values).toEqual(['2026-05-01T14:05']);
    });
  });
});

describe('DatePicker, with a time and modal', () => {
  it('holds the day and the time until Done', async () => {
    render(<Owner modal />);
    await open();
    await pickDay(TWELFTH);
    await pickRow('Hour', '11');

    const held = posted();
    const dialog = screen.getByRole('dialog', { name: 'Meeting' });
    const { textContent } = dialog;
    const done = screen.getByRole('button', { name: 'Done' });

    await userEvent.click(done);

    const values = posted();

    expect(held).toEqual(['2026-03-09T09:30']);
    expect(textContent).toMatch(/Thu, March 12, 2026 at 11:30/u);
    expect(values).toEqual(['2026-03-12T11:30']);
  });

  it('drops both on Cancel', async () => {
    render(<Owner modal />);
    await open();
    await pickRow('Hour', '11');

    const cancel = screen.getByRole('button', { name: 'Cancel' });

    await userEvent.click(cancel);

    const values = posted();

    expect(values).toEqual(['2026-03-09T09:30']);
  });

  it('gives a first time a day, and a first day inside its limits a time', async () => {
    render(
      <Owner
        value={null}
        defaultFocusedValue={MARCH}
        min={OPENS}
        max={CLOSES}
        modal
      />,
    );

    await open();

    const before = chosen();

    await pickRow('Hour', '11');

    const marked = chosen();

    await pickDay(ELEVENTH);

    const done = screen.getByRole('button', { name: 'Done' });

    await userEvent.click(done);

    const values = posted();

    expect(before).toEqual([]);

    expect(marked).toEqual([
      '11',
      '00',
      'AM',
    ]);

    expect(values).toEqual(['2026-03-11T08:20']);
  });

  it('gives a first day the morning', async () => {
    render(
      <Owner
        value={null}
        defaultFocusedValue={MARCH}
        modal
      />,
    );

    await open();
    await pickDay(TWELFTH);

    const done = screen.getByRole('button', { name: 'Done' });

    await userEvent.click(done);

    const values = posted();

    expect(values).toEqual(['2026-03-12T09:00']);
  });

  it('starts from today when nothing says otherwise', async () => {
    render(<Owner value={null} modal />);
    await open();
    await pickRow('Hour', '11');

    const done = screen.getByRole('button', { name: 'Done' });
    const today = new Date()
      .toISOString()
      .slice(0, 'YYYY-MM-DD'.length);

    await userEvent.click(done);

    const values = posted();

    expect(values).toEqual([`${today}T11:00`]);
  });
});
