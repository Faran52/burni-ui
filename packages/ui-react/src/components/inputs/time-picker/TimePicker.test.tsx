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
  vi,
} from 'vitest';

import { Fieldset } from '../fieldset/Fieldset.tsx';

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
  const form = screen.getByRole<HTMLFormElement>('form', { hidden: true });
  const data = new FormData(form);

  const values = data.values();

  return Array.from(values);
};

const dial = (): HTMLElement => {
  return screen.getByRole('slider');
};

const spoken = (): (string | null)[] => {
  const slider = dial();

  const words = [slider.getAttribute('aria-label'), slider.getAttribute('aria-valuetext')];

  return words;
};

const figures = (): (string | null)[] => {
  return screen.getAllByRole('button', { name: /^(?:Hour|Minute) /u })
    .map((button) => {
      return button.getAttribute('aria-label');
    });
};

const numbers = (unit: string, extra = ''): (string | null)[] => {
  const found = document.querySelectorAll(`.burni-time-dial__plain [data-unit="${unit}"] > span${extra}`);

  return Array.from(found)
    .map((number) => {
      return number.textContent;
    });
};

const open = async (): Promise<void> => {
  const button = screen.getByRole('button', { name: 'Choose a time' });

  await userEvent.click(button);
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

describe('TimePicker', () => {
  it('opens on the hour, goes on to the minutes on Enter, and stays open', async () => {
    render(<Owner />);
    await open();

    const face = dial();

    await waitFor(() => {
      expect(document.activeElement).toBe(face);
    });

    const before = spoken();

    await userEvent.keyboard('{ArrowUp}{ArrowRight}{ArrowDown}{Enter}');

    const after = spoken();

    await userEvent.keyboard('{PageUp}{ArrowLeft}');

    const values = posted();

    expect(before).toEqual(['Hour', '9 AM']);
    expect(after).toEqual(['Minute', '30 minutes']);
    expect(values).toEqual(['10:34']);
  });

  it('goes round the whole clock, and to both its ends', async () => {
    render(<Owner value="23:58" locale="en-GB" />);
    await open();
    await userEvent.keyboard('{ArrowUp}');

    const midnight = posted();

    await userEvent.keyboard('{End}{Enter}{PageUp}');

    const past = posted();

    await userEvent.keyboard('{Home}');

    const first = posted();

    expect(midnight).toEqual(['00:58']);
    expect(past).toEqual(['23:03']);
    expect(first).toEqual(['23:00']);
  });

  it('sets the figure that is pressed, and the half of the day', async () => {
    render(<Owner />);
    await open();

    const minute = screen.getByRole('button', { name: 'Minute 30' });
    const afternoon = screen.getByRole('radio', { name: 'PM' });

    await userEvent.click(minute);
    await userEvent.click(afternoon);

    const [name] = spoken();
    const pressed = minute.getAttribute('aria-pressed');
    const values = posted();

    expect(name).toBe('Minute');
    expect(pressed).toBe('true');
    expect(values).toEqual(['21:30']);
  });

  it('has a second ring and no halves on a 24-hour clock', async () => {
    render(<Owner locale="en-GB" />);
    await open();

    const hours = numbers('hour');
    const last = hours.at(-1);
    const halves = screen.queryAllByRole('radio');

    expect(hours).toHaveLength(24);
    expect(hours[0]).toBe('00');
    expect(last).toBe('23');
    expect(halves).toEqual([]);
  });

  it('writes the half of the day first where its locale does', async () => {
    render(<Owner locale="ko-KR" />);
    await open();

    const [first] = screen.getAllByRole('radio');
    const hour = screen.getByRole('button', { pressed: true });
    const order = first?.compareDocumentPosition(hour);

    expect(order).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('starts an empty time in the morning, and takes it on Enter', async () => {
    render(<Owner value={null} />);
    await open();

    const before = posted();

    await userEvent.keyboard('{Enter}');

    const values = posted();

    expect(before).toEqual(['']);
    expect(values).toEqual(['09:00']);
  });

  it.each([
    {
      given: undefined,
      said: 'No time',
    },
    {
      given: 'Keine Zeit',
      said: 'Keine Zeit',
    },
  ])('says there is no time as $said until there is one, and again once it is cleared', async ({ given, said }) => {
    render(<Owner value={null} emptyTimeLabel={given} />);
    await open();

    const empty = [...spoken(), ...figures()];

    await userEvent.keyboard('{Enter}');

    const chosen = [...spoken(), ...figures()];
    const segment = screen.getByRole('spinbutton', { name: 'Hour' });

    await userEvent.click(segment);
    await userEvent.keyboard('{Backspace}');
    await open();

    const cleared = [...spoken(), ...figures()];

    expect(empty).toEqual([
      'Hour',
      said,
      `Hour 9, ${said}`,
      `Minute 00, ${said}`,
    ]);

    expect(chosen).toEqual([
      'Minute',
      '0 minutes',
      'Hour 9',
      'Minute 00',
    ]);

    expect(cleared).toEqual(empty);
  });

  it('dims what is outside its limits, and stops the keys at them', async () => {
    render(
      <Owner
        value="09:15"
        min="08:30"
        max="10:40"
      />,
    );

    await open();

    const hours = numbers('hour', ':not([data-barred])');
    const afternoon = screen.getByRole<HTMLInputElement>('radio', { name: 'PM' });

    await userEvent.keyboard('{Home}');

    const first = posted();
    const minutes = numbers('minute', '[data-barred]');

    await userEvent.keyboard('{End}{ArrowUp}{Enter}{End}');

    const last = posted();

    expect(hours).toEqual([
      '8',
      '9',
      '10',
    ]);

    expect(afternoon.disabled).toBe(true);
    expect(first).toEqual(['08:30']);

    expect(minutes).toEqual([
      '00',
      '05',
      '10',
      '15',
      '20',
      '25',
    ]);

    expect(last).toEqual(['10:40']);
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
      const lists = screen.queryAllByRole('slider');

      expect(lists).toEqual([]);
    });

    const button = screen.getByRole('button', { name: 'Choose a time' });

    await waitFor(() => {
      expect(document.activeElement).toBe(button);
    });
  });
});

const press = async (name: string): Promise<void> => {
  const button = screen.getByRole('button', { name });

  await userEvent.click(button);
};

const halves = (): boolean[] => {
  return screen.getAllByRole<HTMLInputElement>('radio')
    .map(({ checked }) => {
      return checked;
    });
};

describe('TimePicker, with no time', () => {
  it('has neither half of the day chosen, until one is pressed or a time is', async () => {
    render(<Owner value={null} />);
    await open();

    const before = halves();

    await userEvent.click(screen.getByRole('radio', { name: 'AM' }));

    const after = halves();
    const [time] = posted();

    expect(before).toEqual([false, false]);
    expect(after).toEqual([true, false]);
    expect(time).toMatch(/^(?:0\d|1[01]):/u);
  });

  it('has the one half chosen that its limits leave', async () => {
    render(
      <Owner
        value={null}
        min="13:00"
        max="17:00"
      />,
    );

    await open();

    const chosen = halves();

    expect(chosen).toEqual([false, true]);
  });
});

describe('TimePicker, modal', () => {
  it('holds the time until Done, and gives the focus back', async () => {
    render(<Owner modal />);
    await open();

    const face = dial();

    await waitFor(() => {
      expect(document.activeElement).toBe(face);
    });

    const before = screen.queryByText('9:30 AM');

    await userEvent.keyboard('{ArrowUp}');

    const after = screen.queryByText('10:30 AM');
    const held = posted();

    await press('Done');

    const sent = posted();
    const button = screen.getByRole('button', { name: 'Choose a time' });

    await waitFor(() => {
      expect(document.activeElement).toBe(button);
    });

    expect(before).not.toBeNull();
    expect(after).not.toBeNull();
    expect(held).toEqual(['09:30']);
    expect(sent).toEqual(['10:30']);
  });

  it('drops the time on Cancel, and starts from its own again', async () => {
    render(<Owner modal cancelLabel="Annuler" />);
    await open();

    const face = dial();

    await waitFor(() => {
      expect(document.activeElement).toBe(face);
    });

    await userEvent.keyboard('{ArrowUp}');
    await press('Annuler');

    const kept = posted();

    await open();

    const written = screen.queryByText('9:30 AM');

    expect(kept).toEqual(['09:30']);
    expect(written).not.toBeNull();
  });

  it('asks for a time while there is none, and changes nothing on Done', async () => {
    const onValueChange = vi.fn<(value: string | null) => void>();

    render(
      <TimePicker
        label="Start"
        modal
        value={null}
        onValueChange={onValueChange}
        doneLabel="Terminer"
      />,
    );

    await open();

    const note = screen.queryByText('Choose a time');

    await press('Terminer');

    expect(note).not.toBeNull();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('gives the focus to its button even when the press left it where it was', async () => {
    render(<Owner modal />);

    const button = screen.getByRole('button', { name: 'Choose a time' });

    fireEvent.click(button);
    await press('Done');

    await waitFor(() => {
      expect(document.activeElement).toBe(button);
    });
  });
});
