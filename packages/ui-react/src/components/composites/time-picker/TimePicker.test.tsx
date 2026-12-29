import { Fieldset } from '@primitives/fieldset/Fieldset.tsx';
import { Material } from '@primitives/material/Material.tsx';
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

import { TimePicker, type TimePickerProps } from './TimePicker.tsx';

const Owner: FC<Partial<TimePickerProps>> = ({ value: initial = '09:30', ...props }) => {
  const [value, setValue] = useState(initial);

  return (
    <form aria-label="Booking">
      <TimePicker
        label="Start"
        name="start"
        {...props}
        value={value}
        onValueChange={setValue}
      />
    </form>
  );
};

const posted = (): FormDataEntryValue[] => {
  const form = screen.getByRole<HTMLFormElement>('form');
  const data = new FormData(form);

  const values = data.values();

  return Array.from(values);
};

const field = (): HTMLElement => {
  return screen.getByRole('group', { name: 'Start' });
};

const column = (name: string): HTMLElement => {
  return screen.getByRole('listbox', { name });
};

const rows = (name: string): (string | null)[] => {
  const list = column(name);

  return within(list)
    .getAllByRole('option')
    .map((row) => {
      return row.textContent;
    });
};

const chosen = (): (string | null)[] => {
  return screen
    .queryAllByRole('option', { selected: true })
    .map((row) => {
      return row.textContent;
    });
};

const barred = (name: string): (string | null)[] => {
  const list = column(name);

  return within(list)
    .getAllByRole('option')
    .filter((row) => {
      return row.getAttribute('aria-disabled') === 'true';
    })
    .map((row) => {
      return row.textContent;
    });
};

const open = async (): Promise<void> => {
  const button = screen.getByRole('button', { name: 'Choose a time' });

  await userEvent.click(button);
};

const pick = async (list: string, name: string): Promise<void> => {
  const parent = column(list);
  const row = within(parent).getByRole('option', { name });

  await userEvent.click(row);
};

const paste = (text: string): void => {
  const segment = screen.getByRole('spinbutton', { name: 'Hour' });
  const event = createEvent.paste(segment, {
    clipboardData: {
      getData: () => {
        return text;
      },
    },
  });

  fireEvent(segment, event);
};

const turned = <Material dir="rtl"><Owner locale="en-GB" /></Material>;

describe('TimePicker', () => {
  it('picks an hour, a minute and a half of the day, and stays open', async () => {
    render(<Owner />);
    await open();

    const before = chosen();

    await pick('Hour', '11');
    await pick('Minute', '45');
    await pick('AM/PM', 'PM');

    const after = chosen();
    const values = posted();
    const { textContent } = field();

    expect(before).toEqual([
      '9',
      '30',
      'AM',
    ]);

    expect(after).toEqual([
      '11',
      '45',
      'PM',
    ]);

    expect(values).toEqual(['23:45']);
    expect(textContent).toContain('11:45');
  });

  it('draws the columns its locale writes, a whole day in two of them', async () => {
    render(<Owner locale="en-GB" />);
    await open();

    const lists = screen.getAllByRole('listbox');
    const hours = rows('Hour');
    const last = hours.at(-1);

    expect(lists).toHaveLength(2);
    expect(hours).toHaveLength(24);
    expect(hours[0]).toBe('0');
    expect(last).toBe('23');
  });

  it('goes down a column and across to another with the arrow keys, and no further than the last', async () => {
    render(<Owner locale="en-GB" />);
    await open();
    await pick('Hour', '14');
    await userEvent.keyboard('{ArrowDown}{ArrowRight}{ArrowRight}{ArrowDown}');

    const values = posted();

    await userEvent.keyboard('{ArrowLeft}{ArrowUp}');

    const back = posted();

    expect(values).toEqual(['15:35']);
    expect(back).toEqual(['14:35']);
  });

  it('keeps left and right as they are on a right-to-left page', async () => {
    render(turned);
    await open();
    await pick('Hour', '14');
    await userEvent.keyboard('{ArrowRight}{ArrowDown}');

    const values = posted();

    expect(values).toEqual(['14:35']);
  });

  it('steps the hour in the field, and has no time while a part is empty', async () => {
    render(<Owner />);

    const hour = screen.getByRole('spinbutton', { name: 'Hour' });

    await userEvent.click(hour);
    await userEvent.keyboard('{ArrowUp}');

    await waitFor(() => {
      const values = posted();

      expect(values).toEqual(['10:30']);
    });

    await userEvent.keyboard('{Backspace}{Backspace}');

    await waitFor(() => {
      const values = posted();

      expect(values).toEqual(['']);
    });
  });

  it('starts an empty time in the morning, with nothing chosen', async () => {
    render(<Owner value={null} />);
    await open();

    const before = chosen();

    await pick('Minute', '45');

    const values = posted();

    expect(before).toEqual([]);
    expect(values).toEqual(['09:45']);
  });

  it('draws a row for each step, and chooses none for a minute between two', async () => {
    render(<Owner value="09:20" minuteStep={15} />);
    await open();

    const minutes = rows('Minute');
    const marked = chosen();

    expect(minutes).toEqual([
      '00',
      '15',
      '30',
      '45',
    ]);

    expect(marked).toEqual(['9', 'AM']);
  });

  it('bars the rows outside its limits, and moves a time up to the limit in an hour it cuts', async () => {
    render(
      <Owner
        value="09:15"
        min="08:30"
        max="10:40"
      />,
    );

    await open();

    const hours = barred('Hour');
    const halves = barred('AM/PM');

    await pick('Hour', '8');

    const values = posted();
    const minutes = barred('Minute');

    expect(hours).toEqual([
      '12',
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '11',
    ]);

    expect(halves).toEqual(['PM']);
    expect(values).toEqual(['08:30']);

    expect(minutes).toEqual([
      '00',
      '05',
      '10',
      '15',
      '20',
      '25',
    ]);
  });

  it.each([
    {
      value: '08:29',
      wrong: 'true',
    },
    {
      value: '08:30',
      wrong: null,
    },
    {
      value: '10:41',
      wrong: 'true',
    },
  ])('is wrong outside its limits: $value', ({ value, wrong }) => {
    render(
      <Owner
        value={value}
        min="08:30"
        max="10:40"
      />,
    );

    const hour = screen.getByRole('spinbutton', { name: 'Hour' });
    const invalid = hour.getAttribute('aria-invalid');

    expect(invalid).toBe(wrong);
  });

  it('takes a pasted time, and leaves what is not one', async () => {
    render(<Owner />);
    paste('17:05');

    await waitFor(() => {
      const values = posted();

      expect(values).toEqual(['17:05']);
    });

    paste('teatime');

    const values = posted();

    expect(values).toEqual(['17:05']);
  });

  it('takes no paste and has no button when read-only', () => {
    render(<Owner readOnly />);
    paste('17:05');

    const values = posted();
    const button = screen.queryByRole('button');

    expect(values).toEqual(['09:30']);
    expect(button).toBeNull();
  });

  it('does not open while its fieldset is disabled', () => {
    render(<Fieldset label="Trip" disabled><Owner /></Fieldset>);

    const button = screen.getByRole<HTMLButtonElement>('button', { name: 'Choose a time' });

    expect(button.disabled).toBe(true);
  });

  it('closes on Escape, and gives the focus back', async () => {
    render(<Owner />);
    await open();
    await userEvent.keyboard('{Escape}');

    await waitFor(() => {
      const lists = screen.queryAllByRole('listbox');

      expect(lists).toEqual([]);
    });

    const button = screen.getByRole('button', { name: 'Choose a time' });

    await waitFor(() => {
      expect(document.activeElement).toBe(button);
    });
  });
});
