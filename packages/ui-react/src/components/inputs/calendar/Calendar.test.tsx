import {
  CalendarDate,
  type DateValue,
  parseDate,
} from '@internationalized/date';
import {
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { uniq } from 'es-toolkit';
import { type FC, useState } from 'react';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Fieldset } from '../fieldset/Fieldset.tsx';

import { Calendar, type CalendarProps } from './Calendar.tsx';

import type { DateView } from '@zag-js/date-picker';

interface OwnerProps extends Partial<Omit<CalendarProps, 'value'>> {
  readonly days?: readonly string[];
}

const MARCH = parseDate('2026-03-01');
const FIFTH = parseDate('2026-03-05');
const TWENTY_FIFTH = parseDate('2026-03-25');
const APRIL_TWENTIETH = parseDate('2026-04-20');
const NOON = new Date('2026-07-09T12:00:00Z');
const NONE: readonly string[] = [];
const IN_MAY = ['2026-05-20'];
const LAST_OF_MARCH = ['2026-03-31'];
const FIFTH_ONLY = ['2026-03-05'];
const PICKED = [FIFTH];
const IN_JUNE = [parseDate('2026-06-10')];

const before = (view: DateView): string => {
  return `before ${view}`;
};

const after = (view: DateView): string => {
  return `after ${view}`;
};

const up = (view: DateView, next: DateView | undefined): string => {
  return `${view} to ${String(next)}`;
};

const heading = (container: HTMLElement): string[] => {
  const title = container.querySelector('.burni-calendar__title');
  const named = [...container.querySelectorAll('.burni-calendar__header .burni-button')]
    .map((button) => {
      return button.getAttribute('aria-description') ?? button.getAttribute('aria-label') ?? '';
    });

  const all = [title?.querySelector('.burni-calendar__name')?.textContent ?? '', ...named];

  return all;
};

const Owner: FC<OwnerProps> = ({ days = NONE, ...props }) => {
  const [value, setValue] = useState<readonly DateValue[]>(() => {
    return days
      .map((day) => {
        return parseDate(day);
      });
  });

  return (
    <>
      <Calendar
        label="Visit"
        defaultFocusedValue={MARCH}
        timeZone="UTC"
        {...props}
        value={value}
        onValueChange={setValue}
      />
      <button
        type="button"
        onClick={() => {
          setValue([]);
        }}
      >
        Clear
      </button>
      <button
        type="button"
        onClick={() => {
          setValue(IN_JUNE);
        }}
      >
        To June
      </button>
      <output>{value.join(' to ')}</output>
    </>
  );
};

const inFieldset = (
  <Fieldset label="Trip" disabled>
    <Owner />
  </Fieldset>
);

const day = (name: string): HTMLElement => {
  return screen.getByRole('button', { name: new RegExp(`${name}, 2026$`, 'u') });
};

const cells = (): (string | null)[] => {
  return screen.getAllByRole('gridcell')
    .map((cell) => {
      return cell.textContent;
    });
};

const picked = (): string | null => {
  return screen.getByRole('status').textContent;
};

const focused = (): string | null | undefined => {
  return document.activeElement?.getAttribute('aria-label');
};

afterEach(() => {
  vi.useRealTimers();
});

describe('Calendar', () => {
  it('shows six weeks under the name of the month', () => {
    render(<Owner />);

    const calendar = screen.getByRole('application', { name: 'Visit' });
    const grid = within(calendar)
      .getByRole('grid', { name: 'March 2026' });
    const days = within(grid)
      .getAllByRole('gridcell');

    expect(days).toHaveLength(42);
  });

  it('opens at the month of what is picked, and at today when nothing is', () => {
    vi.useFakeTimers({
      now: NOON,
      toFake: ['Date'],
    });

    const { unmount } = render(<Owner days={IN_MAY} defaultFocusedValue={undefined} />);

    const [may] = screen.getAllByRole('grid', { name: 'May 2026' });

    unmount();
    render(<Owner defaultFocusedValue={undefined} timeZone={undefined} />);

    const july = screen.getByRole('grid', { name: 'July 2026' });
    const today = within(july)
      .getAllByRole('gridcell')
      .filter((cell) => {
        return cell.getAttribute('aria-current') === 'date';
      });

    expect(may).toBeDefined();
    expect(today).toHaveLength(1);
    expect(today[0]?.textContent).toBe('9');
  });

  it('takes the day that is pressed, and another after it', async () => {
    render(<Owner />);

    const twelfth = day('March 12');

    await userEvent.click(twelfth);

    const first = picked();
    const sixteenth = day('March 16');

    await userEvent.click(sixteenth);

    const second = picked();
    const [selected, ...others] = screen.getAllByRole('gridcell', { selected: true });

    expect(first).toBe('2026-03-12');
    expect(second).toBe('2026-03-16');
    expect(selected?.textContent).toBe('16');
    expect(others).toHaveLength(0);
  });

  it('draws what its owner says, not what was pressed', async () => {
    const onValueChange = vi.fn();

    render(
      <Calendar
        label="Visit"
        timeZone="UTC"
        value={PICKED}
        onValueChange={onValueChange}
      />,
    );

    const twelfth = day('March 12');

    await userEvent.click(twelfth);

    const [selected] = screen.getAllByRole('gridcell', { selected: true });

    expect(onValueChange).toHaveBeenCalledOnce();
    expect(selected?.textContent).toBe('5');
  });

  it('moves by the keyboard into the next month, and picks there', async () => {
    render(<Owner days={LAST_OF_MARCH} />);

    const last = day('March 31');

    last.focus();

    await userEvent.keyboard('{ArrowRight}');

    await waitFor(() => {
      const name = focused();

      expect(name).toMatch(/April 1, 2026$/u);
    });

    await userEvent.keyboard('{Enter}');

    const value = picked();

    expect(value).toBe('2026-04-01');
  });

  it('picks a range in either order, and starts again after it', async () => {
    render(<Owner selectionMode="range" />);

    await userEvent.click(day('March 12'));

    const half = picked();

    await userEvent.click(day('March 9'));

    const whole = picked();
    const names = screen.getAllByRole('gridcell', { selected: true })
      .map((cell) => {
        return cell.textContent;
      });

    await userEvent.click(day('March 20'));

    const again = picked();

    expect(half).toBe('2026-03-12');
    expect(whole).toBe('2026-03-09 to 2026-03-12');

    expect(names).toEqual([
      '9',
      '10',
      '11',
      '12',
    ]);

    expect(again).toBe('2026-03-20');
  });

  it('starts a range afresh when it is cleared half way', async () => {
    render(<Owner selectionMode="range" />);

    const clear = screen.getByRole('button', { name: 'Clear' });

    await userEvent.click(day('March 5'));
    await userEvent.click(clear);
    await userEvent.click(day('March 10'));

    const half = picked();

    await userEvent.click(day('March 15'));

    const whole = picked();

    expect(half).toBe('2026-03-10');
    expect(whole).toBe('2026-03-10 to 2026-03-15');
  });

  it('refuses days outside its limits and days that are taken', async () => {
    render(
      <Owner
        min={FIFTH}
        max={TWENTY_FIFTH}
        isDateUnavailable={(date) => {
          return date.day === 10;
        }}
      />,
    );

    const refused = [
      day('March 4'),
      day('March 10'),
      day('March 26'),
    ];

    for (const cell of refused) {
      await userEvent.click(cell);
    }

    const value = picked();
    const barred = refused
      .map((cell) => {
        return cell.getAttribute('aria-disabled');
      });

    expect(value).toBe('');

    expect(barred).toEqual([
      'true',
      'true',
      'true',
    ]);
  });

  it('steps through the months, and keeps the focus where the months end', async () => {
    render(<Owner max={APRIL_TWENTIETH} />);

    const next = screen.getByRole('button', { name: 'Switch to next month' });
    const previous = screen.getByRole('button', { name: 'Switch to previous month' });

    await userEvent.click(next);

    const april = screen.getByRole('grid')
      .getAttribute('aria-label');
    const { activeElement } = document;
    const spent = next.getAttribute('aria-disabled');

    await userEvent.click(next);

    const still = screen.getByRole('grid')
      .getAttribute('aria-label');

    await userEvent.click(previous);

    const march = screen.getByRole('grid')
      .getAttribute('aria-label');

    expect(april).toBe('April 2026');
    expect(activeElement).toBe(next);
    expect(spent).toBe('true');
    expect(still).toBe('April 2026');
    expect(march).toBe('March 2026');
  });

  it('goes up to the years and back down to a day', async () => {
    render(<Owner />);

    const month = screen.getByRole('button', { name: 'March 2026' });

    await userEvent.click(month);

    const months = cells();
    const year = screen.getByRole('button', { name: '2026' });

    await userEvent.click(year);

    const years = cells();
    const title = screen.queryByRole('button', { name: '2020 - 2029' });
    const later = screen.getByRole('button', { name: '2028' });

    await userEvent.click(later);

    const june = screen.getByRole('button', { name: 'June 2028' });

    await userEvent.click(june);

    const grid = screen.getByRole('grid', { name: 'June 2028' });
    const value = picked();

    expect(months).toHaveLength(12);
    expect(months[0]).toBe('Jan');
    expect(years).toHaveLength(10);
    expect(years[0]).toBe('2020');
    expect(title).toBeNull();
    expect(grid).toBeDefined();
    expect(value).toBe('');
  });

  it('names its title and its steps after what it shows', async () => {
    const { container } = render(
      <Owner
        previousLabel={before}
        nextLabel={after}
        viewLabel={up}
      />,
    );

    const overDays = heading(container);

    await userEvent.click(screen.getByRole('button', { name: 'March 2026' }));

    const overMonths = heading(container);

    await userEvent.click(screen.getByRole('button', { name: '2026' }));

    const overYears = heading(container);

    expect(overDays).toEqual([
      'March 2026',
      'day to month',
      'before day',
      'after day',
    ]);

    expect(overMonths).toEqual([
      '2026',
      'month to year',
      'before month',
      'after month',
    ]);

    expect(overYears).toEqual([
      '2020 - 2029',
      'before year',
      'after year',
    ]);
  });

  it('names the month of a range once', () => {
    const { container } = render(<Owner selectionMode="range" />);

    const [title] = heading(container);

    expect(title).toBe('March 2026');
  });

  it('marks the month of the picked day, and no other', async () => {
    render(<Owner days={FIFTH_ONLY} />);

    const title = screen.getByRole('button', { name: 'March 2026' });

    await userEvent.click(title);

    const march = screen.getByRole('button', { name: 'March 2026' });
    const april = screen.getByRole('button', { name: 'April 2026' });

    expect(march.dataset.selected).toBe('');
    expect(april.dataset.selected).toBeUndefined();
  });

  it('bars the months outside its limits', async () => {
    render(<Owner max={APRIL_TWENTIETH} />);

    const month = screen.getByRole('button', { name: 'March 2026' });

    await userEvent.click(month);

    const june = screen.getByRole('button', { name: 'June 2026' })
      .getAttribute('aria-disabled');
    const february = screen.getByRole('button', { name: 'February 2026' })
      .getAttribute('aria-disabled');

    expect(june).toBe('true');
    expect(february).toBeNull();
  });

  it.each([
    {
      edge: 'first',
      limits: { min: new CalendarDate(2026, 2, 20) },
      name: 'February 2026',
    },
    {
      edge: 'last',
      limits: { max: new CalendarDate(2026, 4, 2) },
      name: 'April 2026',
    },
  ])('offers the $edge month its limits reach into, whatever the day of the month', async ({ limits, name }) => {
    render(<Owner days={FIFTH_ONLY} {...limits} />);

    await userEvent.click(screen.getByRole('button', { name: 'March 2026' }));
    await userEvent.click(screen.getByRole('button', { name }));

    const title = screen.getByRole('button', { name });

    expect(title.className).toContain('burni-calendar__title');
  });

  it('can be read but not changed when it is read-only', async () => {
    render(<Owner days={FIFTH_ONLY} readOnly />);

    const next = screen.getByRole('button', { name: 'Switch to next month' });

    await userEvent.click(day('March 12'));

    const value = picked();
    const title = screen.queryByRole('button', { name: 'March 2026' });

    await userEvent.click(next);

    const april = screen.getByRole('grid', { name: 'April 2026' });

    expect(value).toBe('2026-03-05');
    expect(title).toBeNull();
    expect(april).toBeDefined();
  });

  it.each([
    ['itself', <Owner key="own" disabled />],
    ['its fieldset', inFieldset],
  ])('takes nothing while disabled by %s', async (_, element) => {
    render(element);

    const twelfth = day('March 12');
    const next = screen.getByRole<HTMLButtonElement>('button', { name: 'Switch to next month' });

    await userEvent.click(twelfth);

    const value = picked();
    const barred = twelfth.getAttribute('aria-disabled');

    expect(value).toBe('');
    expect(barred).toBe('true');
    expect(twelfth.tabIndex).toBe(-1);
    expect(next.disabled).toBe(true);
  });

  it('speaks the language it is given', () => {
    render(
      <Owner
        locale="de-DE"
        previousLabel={() => {
          return 'Zurück';
        }}
        nextLabel={() => {
          return 'Weiter';
        }}
        viewLabel={() => {
          return 'Monate zeigen';
        }}
        dayLabel={(state) => {
          return state.valueText;
        }}
      />,
    );

    const title = screen.getByRole('button', { name: 'März 2026' });
    const back = screen.getByRole('button', { name: 'Zurück' });
    const forward = screen.getByRole('button', { name: 'Weiter' });
    const fifth = screen.getByRole('button', { name: /^\S+ 5\. März 2026/u });
    const [first] = cells();
    const description = title.getAttribute('aria-description');

    expect(description).toBe('Monate zeigen');
    expect(back).toBeDefined();
    expect(forward).toBeDefined();
    expect(fifth).toBeDefined();
    expect(first).toBe('23');
  });

  it('turns to the month of a day its owner sets', async () => {
    render(<Owner />);

    const button = screen.getByRole('button', { name: 'To June' });

    await userEvent.click(button);

    const tenth = await screen.findByRole('button', { name: /June 10, 2026$/u });

    expect(tenth.dataset.selected).toBe('');
  });

  it('turns to the next month rather than swapping it', async () => {
    const animate = vi.spyOn(Element.prototype, 'animate');

    render(<Owner />);

    const next = screen.getByRole('button', { name: 'Switch to next month' });

    await userEvent.click(next);

    const turns = animate.mock.calls.length;

    animate.mockRestore();

    expect(turns).toBeGreaterThan(0);
  });

  it('draws the month that leaves with the next one, out of reach, and only then', async () => {
    vi.spyOn(Element.prototype, 'animate')
      .mockImplementation(() => {
        return new Animation();
      });

    const { container } = render(<Owner />);

    const textsOf = (name: string): (string | null)[] => {
      const texts = [...container.querySelectorAll(`.burni-calendar__${name}`)]
        .map((element) => {
          return element.textContent;
        });

      return texts;
    };

    const march = textsOf('cell');
    const before = [...textsOf('last'), ...textsOf('last-name')];

    await userEvent.click(screen.getByRole('button', { name: 'Switch to next month' }));

    const leaving = container.querySelector('.burni-calendar__last');
    const inert = leaving?.hasAttribute('inert');
    const rows = leaving?.querySelectorAll('.burni-calendar__last-table > tbody > tr');
    const slots = textsOf('last-slot');
    const bands = textsOf('last-band');
    const days = textsOf('last-cell');
    const weekdays = textsOf('last-weekday');
    const names = textsOf('last-name');

    vi.restoreAllMocks();

    expect(before).toEqual([]);
    expect(march).toHaveLength(42);
    expect(inert).toBe(true);
    expect(rows).toHaveLength(6);
    expect(slots).toEqual(march);
    expect(bands).toEqual(march);
    expect(days).toEqual(march);
    expect(weekdays).toHaveLength(7);
    expect(names).toEqual(['March 2026']);
  });

  it('marks today in the zone it is given', () => {
    vi.useFakeTimers({
      now: NOON,
      toFake: ['Date'],
    });

    // A day apart at any time.
    const days = ['Pacific/Kiritimati', 'Pacific/Pago_Pago']
      .map((timeZone) => {
        const { container, unmount } = render(<Owner defaultFocusedValue={undefined} timeZone={timeZone} />);
        const today = container.querySelector('[aria-current="date"]')?.textContent;

        unmount();

        return today;
      });

    expect(days).toEqual(['10', '9']);
  });

  it.each([
    {
      view: 'month',
      presses: ['March 2026'],
      lengths: [
        4,
        4,
        4,
      ],
    },
    {
      view: 'year',
      presses: ['March 2026', '2026'],
      lengths: [
        4,
        4,
        2,
      ],
    },
  ])('lays out four in a row, and says what they are: $view', async ({
    view,
    presses,
    lengths,
  }) => {
    render(<Owner />);

    for (const name of presses) {
      await userEvent.click(screen.getByRole('button', { name }));
    }

    const table = screen.getByRole<HTMLTableElement>('grid');
    const { columns } = table.dataset;
    const views = [...table.tBodies, ...table.rows]
      .map((part) => {
        return part.dataset.view;
      });
    const drawn = [...table.rows]
      .map((row) => {
        return row.cells.length;
      });

    const named = uniq(views);

    expect(columns).toBe('4');
    expect(named).toEqual([view]);
    expect(drawn).toEqual(lengths);
  });

  it('lets a reader into a month with nothing free, and takes none of its days', async () => {
    const { container } = render(
      <Owner
        isDateUnavailable={(date) => {
          return date.month === 4;
        }}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: 'March 2026' }));
    await userEvent.click(screen.getByRole('button', { name: 'April 2026' }));

    const april = day('April 15');

    await userEvent.click(april);

    const free = container.querySelectorAll('[aria-label*="April"][data-selectable]');
    const barred = april.getAttribute('aria-disabled');
    const value = picked();

    expect(barred).toBe('true');
    expect(free).toHaveLength(0);
    expect(value).toBe('');
  });

  it('puts a range in order when it was cleared half way and its later day came first', async () => {
    render(<Owner selectionMode="range" />);

    await userEvent.click(day('March 5'));
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    await userEvent.click(day('March 10'));
    await userEvent.click(day('March 3'));

    const whole = picked();

    expect(whole).toBe('2026-03-03 to 2026-03-10');
  });
});
