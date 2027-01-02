import {
  type DateValue,
  parseDate,
  parseDateTime,
} from '@internationalized/date';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { type FC, useState } from 'react';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Material } from '../../layout/material/Material.tsx';
import { Fieldset } from '../fieldset/Fieldset.tsx';

import { DatePicker, type DatePickerProps } from './DatePicker.tsx';

const MARCH = parseDate('2026-03-09');
const JUNE = parseDate('2026-06-10');
const OPENS = parseDate('2026-03-04');
const CLOSES = parseDate('2026-03-11');
const NOON = new Date('2026-07-09T12:00:00Z');
const THREE_UP = '{ArrowUp}{ArrowUp}{ArrowUp}';
const TWELFTH = /March 12, 2026$/u;

const Owner: FC<Partial<DatePickerProps>> = ({ value: initial = null, ...props }) => {
  const [value, setValue] = useState(initial);

  return (
    <form aria-label="Booking">
      <DatePicker
        label="Visit"
        name="visit"
        timeZone="UTC"
        defaultFocusedValue={MARCH}
        {...props}
        value={value}
        onValueChange={setValue}
      />
      <button
        type="button"
        onClick={() => {
          setValue(JUNE);
        }}
      >
        To June
      </button>
    </form>
  );
};

const posted = (): FormDataEntryValue[] => {
  const form = screen.getByRole<HTMLFormElement>('form', { hidden: true });
  const data = new FormData(form);

  const values = data.values();

  return Array.from(values);
};

const field = (): HTMLElement => {
  return screen.getByRole('group', { name: 'Visit' });
};

const trigger = (): HTMLElement => {
  return screen.getByRole('button', { name: 'Choose a date' });
};

const focused = (): string | null | undefined => {
  return document.activeElement?.getAttribute('aria-label');
};

const popup = (): HTMLElement | null => {
  return screen.queryByRole('application', { name: 'Visit' });
};

const day = (name: RegExp): HTMLElement => {
  return screen.getByRole('button', { name });
};

const picked = (): (string | null)[] => {
  return screen
    .queryAllByRole('gridcell', { selected: true })
    .map((cell) => {
      return cell.textContent;
    });
};

const type = async (segment: string, keys: string): Promise<void> => {
  const part = screen.getByRole('spinbutton', { name: segment });

  await userEvent.click(part);
  await userEvent.keyboard(keys);
};

// The day the keyboard starts from.
const open = async (name: RegExp): Promise<void> => {
  const button = trigger();

  await userEvent.click(button);

  await waitFor(() => {
    const label = focused();

    expect(label).toMatch(name);
  });
};

const closed = async (): Promise<void> => {
  await waitFor(() => {
    const surface = popup();

    expect(surface).toBeNull();
  });
};

afterEach(() => {
  vi.useRealTimers();
});

const rightToLeft = <Material dir="rtl"><Owner value={MARCH} /></Material>;
const lockedAlone = <Owner value={MARCH} disabled />;
const lockedByFieldset = <Fieldset label="Trip" disabled><Owner value={MARCH} /></Fieldset>;

describe('DatePicker', () => {
  it('takes the day that is pressed, closes, and gives the focus back', async () => {
    render(<Owner value={MARCH} />);

    const before = popup();

    await open(/March 9, 2026$/u);

    const marked = picked();
    const twelfth = day(TWELFTH);

    await userEvent.click(twelfth);
    await closed();

    const { textContent } = field();
    const values = posted();
    const button = trigger();

    expect(before).toBeNull();
    expect(marked).toEqual(['9']);
    expect(textContent).toBe('3/12/2026');
    expect(values).toEqual(['2026-03-12']);

    await waitFor(() => {
      expect(document.activeElement).toBe(button);
    });
  });

  it('picks by the keyboard alone', async () => {
    render(<Owner value={MARCH} />);

    const button = trigger();

    button.focus();

    await userEvent.keyboard('{Enter}');

    await waitFor(() => {
      const label = focused();

      expect(label).toMatch(/March 9, 2026$/u);
    });

    await userEvent.keyboard('{ArrowDown}');

    await waitFor(() => {
      const label = focused();

      expect(label).toMatch(/March 16, 2026$/u);
    });

    await userEvent.keyboard('{Enter}');
    await closed();

    const values = posted();

    expect(values).toEqual(['2026-03-16']);

    await waitFor(() => {
      expect(document.activeElement).toBe(button);
    });
  });

  it('opens on the date that was typed', async () => {
    render(<Owner value={MARCH} />);

    await type('Month', THREE_UP);

    await waitFor(() => {
      const values = posted();

      expect(values).toEqual(['2026-06-09']);
    });

    await open(/June 9, 2026$/u);

    const grid = screen.getByRole('grid', { name: 'June 2026' });
    const marked = picked();

    expect(grid).toBeDefined();
    expect(marked).toEqual(['9']);
  });

  it('fills a date that was half typed', async () => {
    render(<Owner />);

    await type('Month', '{ArrowUp}');

    const before = posted();

    await open(/March 9, 2026$/u);

    const twelfth = day(TWELFTH);

    await userEvent.click(twelfth);
    await closed();

    const { textContent } = field();

    expect(before).toEqual(['']);
    expect(textContent).toBe('3/12/2026');
  });

  it('opens on its own month again after the reader looked at others', async () => {
    render(<Owner />);
    await open(/March 9, 2026$/u);

    const next = screen.getByRole('button', { name: 'Switch to next month' });

    await userEvent.click(next);

    const april = screen.getByRole('grid', { name: 'April 2026' });

    await userEvent.keyboard('{Escape}');
    await closed();
    await open(/March 9, 2026$/u);

    const march = screen.getByRole('grid', { name: 'March 2026' });

    expect(april).toBeDefined();
    expect(march).toBeDefined();
  });

  it('opens on today when nothing says otherwise', async () => {
    vi.useFakeTimers({
      now: NOON,
      toFake: ['Date'],
    });

    render(<Owner defaultFocusedValue={undefined} timeZone={undefined} />);
    await open(/July 9, 2026$/u);

    const grid = screen.getByRole('grid', { name: 'July 2026' });

    expect(grid).toBeDefined();
  });

  it('closes on Escape without a change', async () => {
    render(<Owner value={MARCH} />);
    await open(/March 9, 2026$/u);
    await userEvent.keyboard('{ArrowRight}{Escape}');
    await closed();

    const values = posted();
    const button = trigger();

    expect(values).toEqual(['2026-03-09']);

    await waitFor(() => {
      expect(document.activeElement).toBe(button);
    });
  });

  it('goes back to the page by Tab from either end of the popup, and closes', async () => {
    render(<Owner value={MARCH} />);
    await open(/March 9, 2026$/u);
    await userEvent.tab();
    await closed();

    const after = screen.getByRole('button', { name: 'To June' });

    expect(document.activeElement).toBe(after);

    await open(/March 9, 2026$/u);

    await userEvent.tab({ shift: true });
    await userEvent.tab({ shift: true });
    await userEvent.tab({ shift: true });

    const still = popup();

    await userEvent.tab({ shift: true });
    await closed();

    const button = trigger();

    expect(still).not.toBeNull();
    expect(document.activeElement).toBe(button);
  });

  it('keeps a typed day that is taken, and draws it as wrong', async () => {
    render(
      <Owner
        value={MARCH}
        isDateUnavailable={(date) => {
          return date.day === 12;
        }}
      />,
    );

    const before = field().getAttribute('aria-invalid');

    await type('Day', THREE_UP);

    await waitFor(() => {
      const values = posted();

      expect(values).toEqual(['2026-03-12']);
    });

    const after = field().getAttribute('aria-invalid');

    await open(TWELFTH);
    await userEvent.keyboard('{Enter}');

    const still = popup();
    const taken = day(TWELFTH).getAttribute('aria-disabled');

    expect(before).toBeNull();
    expect(after).toBe('true');
    expect(still).not.toBeNull();
    expect(taken).toBe('true');
  });

  it('marks no day for a typed date outside its limits, and opens on the nearest one', async () => {
    render(
      <Owner
        value={MARCH}
        min={OPENS}
        max={CLOSES}
      />,
    );

    await type('Day', THREE_UP);

    await waitFor(() => {
      const values = posted();

      expect(values).toEqual(['2026-03-12']);
    });

    const invalid = field().getAttribute('aria-invalid');
    const { textContent } = field();

    await open(/March 11, 2026$/u);

    const marked = picked();
    const late = day(/March 13, 2026/u);

    await userEvent.click(late);

    const values = posted();

    expect(invalid).toBe('true');
    expect(textContent).toBe('3/12/2026');
    expect(marked).toEqual([]);
    expect(values).toEqual(['2026-03-12']);
  });

  it('is wrong when its owner says so, whatever the day', () => {
    render(<Owner value={MARCH} invalid />);

    const invalid = field().getAttribute('aria-invalid');

    expect(invalid).toBe('true');
  });

  it('follows its owner', async () => {
    render(<Owner value={MARCH} />);

    const button = screen.getByRole('button', { name: 'To June' });

    await userEvent.click(button);

    // The machine takes the new value in an effect, a moment after the press.
    await waitFor(() => {
      const { textContent } = field();

      expect(textContent).toBe('6/10/2026');
    });

    await open(/June 10, 2026$/u);

    const marked = picked();

    expect(marked).toEqual(['10']);
  });

  it('draws and posts what its owner kept when it refuses a day', async () => {
    const onValueChange = vi.fn<(value: DateValue | null) => void>();

    const element = (
      <DatePicker
        label="Visit"
        timeZone="UTC"
        value={MARCH}
        onValueChange={onValueChange}
      />
    );

    render(element);

    await open(/March 9, 2026$/u);

    const twelfth = day(TWELFTH);

    await userEvent.click(twelfth);
    await closed();

    const { textContent } = field();
    const [told] = onValueChange.mock.calls;
    const toldDay = String(told);

    expect(onValueChange).toHaveBeenCalledOnce();
    expect(toldDay).toBe('2026-03-12');
    expect(textContent).toBe('3/9/2026');
  });

  it('can be read but not opened when read-only', () => {
    render(<Owner value={MARCH} readOnly />);

    const button = screen.queryByRole('button', { name: 'Choose a date' });
    const values = posted();

    expect(button).toBeNull();
    expect(values).toEqual(['2026-03-09']);
  });

  it.each([
    {
      how: 'itself',
      element: lockedAlone,
    },
    {
      how: 'its fieldset',
      element: lockedByFieldset,
    },
  ])('neither opens nor posts when disabled by $how', async ({ element }) => {
    render(element);

    const button = trigger();

    await userEvent.click(button);

    const off = button.hasAttribute('disabled');
    const surface = popup();
    const values = posted();

    expect(off).toBe(true);
    expect(surface).toBeNull();
    expect(values).toEqual([]);
  });

  it('moves by the arrow keys the way a right-to-left month is drawn', async () => {
    render(rightToLeft);
    await open(/March 9, 2026$/u);
    await userEvent.keyboard('{ArrowLeft}');

    await waitFor(() => {
      const label = focused();

      expect(label).toMatch(/March 10, 2026$/u);
    });

    const surface = popup();

    expect(surface?.getAttribute('dir')).toBe('rtl');
  });

  it('says its parts in the words it is given', async () => {
    render(
      <DatePicker
        label="Besuch"
        locale="de-DE"
        timeZone="UTC"
        value={MARCH}
        onValueChange={vi.fn()}
        triggerLabel="Datum wählen"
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
          return `Am ${state.valueText}`;
        }}
      />,
    );

    const button = screen.getByRole('button', { name: 'Datum wählen' });

    await userEvent.click(button);

    const surface = screen.getByRole('application', { name: 'Besuch' });
    const names = within(surface)
      .getAllByRole('button')
      .slice(0, 4)
      .map((control) => {
        return control.getAttribute('aria-label') ?? control.getAttribute('aria-description');
      });

    expect(names).toEqual([
      'Monate zeigen',
      'Zurück',
      'Weiter',
      expect.stringMatching(/^Am /u),
    ]);
  });
});

const dialog = (): HTMLElement => {
  return screen.getByRole('dialog', { name: 'Visit' });
};

const dismissed = async (): Promise<void> => {
  await waitFor(() => {
    const shown = screen.queryByRole('dialog', { name: 'Visit' });

    expect(shown).toBeNull();
  });
};

const says = (text: string): boolean => {
  const { textContent } = dialog();

  return textContent.includes(text);
};

const press = async (name: RegExp | string): Promise<void> => {
  const button = screen.getByRole('button', { name });

  await userEvent.click(button);
};

describe('DatePicker, modal', () => {
  it('holds the day that is pressed until Done, and gives the focus back', async () => {
    render(<Owner value={MARCH} modal />);

    await press('Choose a date');

    const button = screen.getByRole('button', {
      name: 'Choose a date',
      hidden: true,
    });
    const expanded = button.getAttribute('aria-expanded');

    await waitFor(() => {
      const label = focused();

      expect(label).toMatch(/March 9, 2026/u);
    });

    const before = says('Mon, March 9, 2026');

    await press(TWELFTH);

    const after = says('Thu, March 12, 2026');
    const held = posted();

    await press('Done');
    await dismissed();

    const sent = posted();
    const opener = trigger();

    expect(expanded).toBe('true');
    expect(before).toBe(true);
    expect(after).toBe(true);
    expect(held).toEqual(['2026-03-09']);
    expect(sent).toEqual(['2026-03-12']);
    expect(document.activeElement).toBe(opener);
  });

  it.each([
    {
      way: 'Cancel',
      leave: async (): Promise<void> => {
        await press('Cancel');
      },
    },
    {
      way: 'Escape',
      leave: async (): Promise<void> => {
        await userEvent.keyboard('{Escape}');
      },
    },
  ])('drops the choice on $way, and starts from its own date again', async ({ leave }) => {
    render(<Owner value={MARCH} modal />);

    await press('Choose a date');
    await press(/next month/iu);
    await press(/April 15, 2026$/u);
    await leave();
    await dismissed();

    const kept = posted();

    await press('Choose a date');

    const month = screen.queryByRole('grid', { name: 'March 2026' });
    const written = says('Mon, March 9, 2026');

    expect(kept).toEqual(['2026-03-09']);
    expect(month).not.toBeNull();
    expect(written).toBe(true);
  });

  it('changes nothing on Done when no day was pressed, and asks for one', async () => {
    const onValueChange = vi.fn<(value: DateValue | null) => void>();

    render(
      <DatePicker
        label="Visit"
        modal
        value={null}
        defaultFocusedValue={MARCH}
        onValueChange={onValueChange}
        cancelLabel="Annuler"
        doneLabel="Terminer"
      />,
    );

    await press('Choose a date');

    const note = says('Choose a date');

    const cancel = screen.queryByRole('button', { name: 'Annuler' });

    await press('Terminer');
    await dismissed();

    expect(note).toBe(true);
    expect(cancel).not.toBeNull();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('marks no day for a typed date outside its limits', async () => {
    render(
      <Owner
        value={JUNE}
        max={CLOSES}
        modal
      />,
    );

    await press('Choose a date');

    const note = says('Choose a date');

    expect(note).toBe(true);
  });

  it('does not open while its fieldset is disabled', () => {
    render(
      <Fieldset label="Trip" disabled>
        <Owner value={MARCH} modal />
      </Fieldset>,
    );

    const { disabled } = screen.getByRole<HTMLButtonElement>('button', { name: 'Choose a date' });

    expect(disabled).toBe(true);
  });

  it('has six weeks in every month, so that its popup keeps one height', async () => {
    render(<Owner defaultFocusedValue={parseDate('2026-02-09')} />);
    await open(/February 9, 2026$/u);

    const days = screen.getAllByRole('gridcell');

    expect(days).toHaveLength(42);
  });

  it('turns a month under the eye of the reader, and not on its way in', async () => {
    const animate = vi.spyOn(Element.prototype, 'animate');

    const turned = (): boolean => {
      return animate.mock.contexts
        .some((element) => {
          return element instanceof HTMLTableSectionElement;
        });
    };

    render(<Owner />);
    await open(/March 9, 2026$/u);

    const next = screen.getByRole('button', { name: 'Switch to next month' });

    await userEvent.click(next);

    const seen = turned();

    await userEvent.keyboard('{Escape}');
    await closed();
    animate.mockClear();
    await open(/March 9, 2026$/u);

    const unseen = turned();

    animate.mockRestore();

    expect(seen).toBe(true);
    expect(unseen).toBe(false);
  });

  it('opens with the day of its time chosen', async () => {
    const at = parseDateTime('2026-03-09T14:30');

    render(
      <Owner
        value={at}
        time
        modal
      />,
    );

    await press('Choose a date');

    const chosen = screen.getAllByRole('gridcell', { selected: true })
      .map((cell) => {
        return cell.textContent;
      });

    expect(chosen).toEqual(['9']);
  });

  it('gives the focus to its button even when the press left it where it was', async () => {
    render(<Owner value={MARCH} modal />);

    const button = screen.getByRole('button', { name: 'Choose a date' });

    fireEvent.click(button);
    await press('Done');

    await waitFor(() => {
      expect(document.activeElement).toBe(button);
    });
  });

  it('keeps a press on its button from being one on its date', async () => {
    render(<Owner value={MARCH} />);

    const button = screen.getByRole('button', { name: 'Choose a date' });

    await userEvent.pointer({
      keys: '[MouseLeft>]',
      target: button,
    });

    expect(document.activeElement).toBe(button);
  });
});
