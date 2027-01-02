import { type DateValue, parseDate } from '@internationalized/date';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { type FC, useState } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Fieldset } from '../fieldset/Fieldset.tsx';

import { DateInput, type DateInputProps } from './DateInput.tsx';

interface OwnerProps extends Partial<DateInputProps> {
  // What the owner makes of a date it is told, when it does not just keep it.
  readonly keep?: (value: DateValue | null) => DateValue | null;
}

const MARCH = parseDate('2026-03-09');
const MAY = parseDate('2026-05-31');
const heard = vi.fn<(value: string | undefined) => void>();

const Owner: FC<OwnerProps> = ({
  value: initial = null,
  keep,
  ...props
}) => {
  const [value, setValue] = useState(initial);

  return (
    <form aria-label="Booking">
      <DateInput
        label="Visit"
        name="visit"
        {...props}
        value={value}
        onValueChange={(next) => {
          heard(next?.toString());
          setValue(keep === undefined ? next : keep(next));
        }}
      />
      <button
        type="button"
        onClick={() => {
          setValue(MARCH);
        }}
      >
        March
      </button>
      <button
        type="button"
        onClick={() => {
          setValue(null);
        }}
      >
        Clear
      </button>
    </form>
  );
};

const posted = (): FormDataEntryValue | null => {
  const form = screen.getByRole<HTMLFormElement>('form');
  const data = new FormData(form);

  return data.get('visit');
};

// The event of a browser that React makes its `onBeforeInput` of, which userEvent does not send.
const type = async (element: HTMLElement, data: string): Promise<void> => {
  const typed = new InputEvent('textInput', {
    bubbles: true,
    cancelable: true,
    data,
  });

  await act(async () => {
    fireEvent(element, typed);
    await Promise.resolve();
  });
};

const postedBy = (container: HTMLElement): (string | null | undefined)[] => {
  const input = container.querySelector('.burni-date-input__input');

  const given = [
    'min',
    'max',
    'value',
    'tabindex',
  ]
    .map((name) => {
      return input?.getAttribute(name);
    });

  return given;
};

const requiredIn = (container: HTMLElement): (string | null)[] => {
  const texts = [...container.querySelectorAll('[aria-required="true"]')]
    .map((element) => {
      return element.textContent;
    });

  return texts;
};

const drawn = (): string | null => {
  return screen.getByRole('group', { name: 'Visit' }).textContent;
};

const segment = (name: string): HTMLElement => {
  return screen.getByRole('spinbutton', { name });
};

const press = async (name: string): Promise<void> => {
  const button = screen.getByRole('button', { name });

  await userEvent.click(button);
};

describe('DateInput', () => {
  beforeEach(() => {
    vi.setSystemTime('2024-06-15T12:00:00Z');
  });

  afterEach(() => {
    vi.useRealTimers();
    heard.mockClear();
  });

  it.each([
    {
      locale: 'en-US',
      text: '3/9/2026',
      dir: 'ltr',
    },
    {
      locale: 'en-GB',
      text: '09/03/2026',
      dir: 'ltr',
    },
    {
      locale: 'th-TH',
      text: '9/3/2026',
      dir: 'ltr',
    },
    {
      locale: 'ar-EG',
      text: '٩\u200F/٣\u200F/٢٠٢٦',
      dir: 'rtl',
    },
  ])('orders the date as $locale does', ({
    locale,
    text,
    dir,
  }) => {
    render(<Owner locale={locale} value={MARCH} />);

    const value = posted();
    const shown = drawn();
    const direction = screen.getByRole('group').getAttribute('dir');

    expect(shown).toBe(text);
    expect(direction).toBe(dir);
    expect(value).toBe('2026-03-09');
  });

  it('keeps a press that lands while its owner takes the date before it', async () => {
    const Hurried: FC = () => {
      const [value, setValue] = useState<DateValue | null>(MARCH);

      return (
        <DateInput
          label="Visit"
          value={value}
          onValueChange={(next) => {
            if (next?.day === 10) {
              const day = segment('Day');

              fireEvent.keyDown(day, { key: 'ArrowUp' });
            }

            setValue(next);
          }}
        />
      );
    };

    render(<Hurried />);

    const day = segment('Day');

    await userEvent.click(day);
    await userEvent.keyboard('{ArrowUp}');

    await waitFor(() => {
      const shown = drawn();

      expect(shown).toBe('3/11/2026');
    });
  });

  it('gives up a day its month is too short for, once the focus has left', async () => {
    render(<Owner value={parseDate('2026-02-28')} />);

    const day = segment('Day');
    const month = segment('Month');

    await userEvent.click(day);
    await type(day, '3');
    await type(day, '1');

    const typed = drawn();

    await userEvent.click(document.body);
    await userEvent.click(month);
    await type(month, '3');

    await waitFor(() => {
      const shown = drawn();

      expect(shown).toBe('3/28/2026');
    });

    expect(typed).toBe('2/28/2026');
    expect(heard.mock.calls).toEqual([['2026-03-28']]);
  });

  it('goes back each time from a date that is taken up, and refused, as the focus leaves', async () => {
    render(
      <Owner
        value={MARCH}
        keep={() => {
          return MARCH;
        }}
      />,
    );

    const day = segment('Day');

    const pass = async (key: string): Promise<void> => {
      await userEvent.click(day);
      await type(day, key);

      const typed = drawn();

      await userEvent.click(document.body);

      await waitFor(() => {
        const shown = drawn();

        expect(shown).toBe('3/9/2026');
      });

      expect(typed).toBe(`3/${key}/2026`);
    };

    await pass('1');
    await pass('2');

    expect(heard.mock.calls).toEqual([['2026-03-01'], ['2026-03-02']]);
  });

  it('leaves a refused date alone while the focus is still on it', async () => {
    render(
      <Owner
        value={MARCH}
        keep={() => {
          return MARCH;
        }}
      />,
    );

    const day = segment('Day');

    await userEvent.click(day);
    await type(day, '1');
    await type(day, '7');
    await userEvent.click(segment('Year'));

    const typed = drawn();

    await userEvent.click(document.body);

    await waitFor(() => {
      const shown = drawn();

      expect(shown).toBe('3/9/2026');
    });

    expect(typed).toBe('3/17/2026');
    expect(heard.mock.calls).toEqual([['2026-03-17']]);
  });

  it('starts empty, and reports a date once each segment has a value', async () => {
    render(<Owner hint="Weekdays only" />);

    const before = drawn();
    const none = posted();
    const describedBy = screen.getByRole('group').getAttribute('aria-describedby');
    const hint = screen.getByText('Weekdays only');

    await userEvent.tab();
    await userEvent.keyboard('{ArrowUp}{ArrowRight}{ArrowUp}{ArrowUp}{ArrowRight}');

    const early = heard.mock.calls.length;

    await userEvent.keyboard('{ArrowUp}');

    const after = drawn();
    const value = posted();

    expect(before).toBe('mm/dd/yyyy');
    expect(none).toBe('');
    expect(describedBy).toBe(hint.id);
    expect(early).toBe(0);
    expect(after).toBe('6/16/2024');
    expect(value).toBe('2024-06-16');
    expect(heard.mock.calls).toEqual([['2024-06-16']]);
  });

  it('is no date while a segment is empty, and the same date once it is back', async () => {
    render(<Owner value={parseDate('2024-06-15')} />);

    const day = segment('Day');

    await userEvent.click(day);
    await userEvent.keyboard('{Backspace}{Backspace}');

    const partial = drawn();

    await vi.waitFor(() => {
      const none = posted();

      expect(none).toBe('');
    });

    await userEvent.keyboard('{ArrowUp}');

    const whole = drawn();
    const value = posted();

    expect(partial).toBe('6/dd/2024');
    expect(whole).toBe('6/15/2024');
    expect(value).toBe('2024-06-15');
    expect(heard.mock.calls).toEqual([[undefined], ['2024-06-15']]);
  });

  it('draws what the owner sets, over a draft too', async () => {
    render(<Owner value={MARCH} />);

    const day = segment('Day');

    await userEvent.click(day);
    await userEvent.keyboard('{Backspace}');
    await press('March');

    await vi.waitFor(() => {
      const shown = drawn();

      expect(shown).toBe('3/9/2026');
    });

    await press('Clear');

    await vi.waitFor(() => {
      const shown = drawn();

      expect(shown).toBe('mm/dd/yyyy');
    });

    await press('March');

    await vi.waitFor(() => {
      const shown = drawn();

      expect(shown).toBe('3/9/2026');
    });

    expect(heard.mock.calls).toEqual([[undefined]]);
  });

  it('draws at once a date the owner makes of the one it is told', async () => {
    render(
      <Owner
        value={MARCH}
        keep={() => {
          return parseDate('2026-04-01');
        }}
      />,
    );

    const day = segment('Day');

    await userEvent.click(day);
    await userEvent.keyboard('{ArrowUp}');

    await vi.waitFor(() => {
      const shown = drawn();

      expect(shown).toBe('4/1/2026');
    });

    const value = posted();

    expect(value).toBe('2026-04-01');
    expect(heard.mock.calls).toEqual([['2026-03-10']]);
  });

  it.each([
    {
      keys: '{ArrowUp}',
      draft: '3/10/2026',
      told: '2026-03-10',
    },
    {
      keys: '{Backspace}',
      draft: '3/dd/2026',
      told: undefined,
    },
  ])('goes back from $draft to what the owner kept, once focus leaves', async ({
    keys,
    draft,
    told,
  }) => {
    render(
      <Owner
        value={MARCH}
        keep={() => {
          return MARCH;
        }}
      />,
    );

    const day = segment('Day');

    await userEvent.click(day);
    await userEvent.keyboard(keys);

    const typed = drawn();

    await userEvent.tab();
    await userEvent.tab();

    await vi.waitFor(() => {
      const shown = drawn();

      expect(shown).toBe('3/9/2026');
    });

    expect(typed).toBe(draft);
    expect(heard.mock.calls).toEqual([[told]]);
  });

  it('stops a form without a date, and takes the reader to the first segment', () => {
    render(<Owner required error="Choose a day" />);

    const form = screen.getByRole<HTMLFormElement>('form');
    const group = screen.getByRole('group');
    const month = segment('Month');
    const error = screen.getByRole('alert');
    const errorMessage = group.getAttribute('aria-errormessage');
    const required = month.getAttribute('aria-required');
    const passes = form.checkValidity();

    form
      .querySelector('input')
      ?.focus();

    const { activeElement } = document;

    expect(required).toBe('true');
    expect(errorMessage).toBe(error.id);
    expect(passes).toBe(false);
    expect(activeElement).toBe(month);
  });

  it.each([
    {
      limit: 'min',
      props: { min: parseDate('2026-03-10') },
      wrong: 'true',
    },
    {
      limit: 'max',
      props: { max: parseDate('2026-03-08') },
      wrong: 'true',
    },
    {
      limit: 'both, met',
      props: {
        min: MARCH,
        max: MARCH,
      },
      wrong: null,
    },
  ])('keeps a date outside its limits, and says it is wrong: $limit', ({ props, wrong }) => {
    render(<Owner value={MARCH} {...props} />);

    const shown = drawn();
    const invalid = screen.getByRole('group').getAttribute('aria-invalid');

    expect(shown).toBe('3/9/2026');
    expect(invalid).toBe(wrong);
  });

  it.each([
    {
      state: 'disabled',
      held: <Owner disabled value={MARCH} />,
      value: null,
    },
    {
      state: 'in a disabled fieldset',
      held: <Fieldset disabled label="Trip"><Owner value={MARCH} /></Fieldset>,
      value: null,
    },
    {
      state: 'read-only',
      held: <Owner readOnly value={MARCH} />,
      value: '2026-03-09',
    },
  ])('holds its date while $state', async ({ held, value }) => {
    render(held);

    const day = segment('Day');

    await userEvent.click(day);
    await userEvent.keyboard('{ArrowUp}{Backspace}');

    const shown = drawn();
    const kept = posted();

    expect(shown).toBe('3/9/2026');
    expect(kept).toBe(value);
    expect(heard).not.toHaveBeenCalled();
  });

  it('tells the form its limits, from an input out of the order of the page', () => {
    const { container, rerender } = render(<Owner />);
    const free = postedBy(container);

    rerender(<Owner min={MARCH} max={MAY} />);

    const limited = postedBy(container);

    expect(free).toEqual([
      null,
      null,
      '',
      '-1',
    ]);

    expect(limited).toEqual([
      '2026-03-09',
      '2026-05-31',
      '',
      '-1',
    ]);
  });

  it('requires its segments, and not what stands between them', () => {
    const { container, rerender } = render(<Owner />);
    const free = requiredIn(container);

    rerender(<Owner required />);

    const all = requiredIn(container);

    expect(free).toEqual([]);

    expect(all).toEqual([
      'mm',
      'dd',
      'yyyy',
    ]);
  });

  it('takes the press on the space around the date', async () => {
    render(<Owner />);

    const { parentElement } = screen.getByRole('group');

    await userEvent.click(parentElement ?? document.body);

    const { activeElement } = document;
    const month = segment('Month');

    expect(activeElement).toBe(month);
  });

  it('is not wrong while it is empty, whatever its limits', () => {
    render(<Owner min={MARCH} max={MARCH} />);

    const invalid = segment('Month').getAttribute('aria-invalid');

    expect(invalid).toBeNull();
  });
});
