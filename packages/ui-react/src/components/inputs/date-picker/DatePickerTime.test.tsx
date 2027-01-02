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

  await screen.findByRole('slider', { name: 'Hour' });
};

const spoken = (): string | null => {
  return screen.getByRole('slider').getAttribute('aria-valuetext');
};

const pickDay = async (name: RegExp): Promise<void> => {
  const day = screen.getByRole('button', { name });

  await userEvent.click(day);
};

const figure = (part: string): HTMLElement => {
  return screen.getByRole('button', { name: new RegExp(`^${part} `, 'u') });
};

const pick = async (part: string, text: string): Promise<void> => {
  const button = figure(part);

  await userEvent.click(button);
  screen.getByRole('slider').focus();

  for (let turns = 0; turns < 60 && button.textContent !== text; turns += 1) {
    await userEvent.keyboard('{ArrowUp}');
  }
};

const pickHalf = async (name: string): Promise<void> => {
  const half = screen.getByRole('radio', { name });

  await userEvent.click(half);
};

const barredHours = (): number => {
  return document.querySelectorAll('.burni-time-dial__plain [data-unit="hour"] [data-barred]').length;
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

    await pick('Minute', '45');
    await pickHalf('PM');

    const timed = posted();

    expect(dated).toEqual(['2026-03-12T09:30']);
    expect(timed).toEqual(['2026-03-12T21:45']);
  });

  it.each([undefined, true])('says there is no time until a day or a time is chosen, with modal %s', async (modal) => {
    render(
      <Owner
        value={null}
        defaultFocusedValue={MARCH}
        modal={modal}
        emptyTimeLabel="Not set"
      />,
    );

    await open();

    const empty = spoken();

    await pickDay(TWELFTH);

    const chosen = spoken();

    expect(empty).toBe('Not set');
    expect(chosen).toBe('9 AM');
  });

  it('says there is no time again once the field is cleared', async () => {
    render(<Owner />);
    await open();

    const before = spoken();
    const [segment] = screen.getAllByRole('spinbutton');

    segment?.focus();
    await userEvent.keyboard('{Backspace}');

    await open();

    const after = spoken();

    expect(before).toBe('9 AM');
    expect(after).toBe('No time');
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
    await pick('Hour', '11');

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
    await pick('Hour', '11');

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
        getData: (type: string) => {
          return type === 'text/plain' ? ' 2026-05-01T14:05\n' : '';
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
    await pick('Hour', '11');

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
    await pick('Hour', '11');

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

    await pick('Hour', '11');

    await pickDay(ELEVENTH);

    const done = screen.getByRole('button', { name: 'Done' });

    await userEvent.click(done);

    const values = posted();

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
    await pick('Hour', '11');

    const done = screen.getByRole('button', { name: 'Done' });
    const today = new Date()
      .toISOString()
      .slice(0, 'YYYY-MM-DD'.length);

    await userEvent.click(done);

    const values = posted();

    expect(values).toEqual([`${today}T11:00`]);
  });
});
