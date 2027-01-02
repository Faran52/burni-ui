import {
  part,
  type StyleArg,
  timePickerStyles as styles,
} from '@burni-ui/design';
import {
  createEvent,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { type FC, useState } from 'react';
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Material } from '../../../layout/material/Material.tsx';
import { type ClockLimits, WHOLE_DAY } from '../utils/clockUtils.ts';

import { TimeDial, type TimeDialProps } from './TimeDial.tsx';

// From the middle of a face 200 wide.
interface Spot {
  readonly across: number;
  readonly up: number;
}

const MORNING: ClockLimits = {
  from: 480,
  to: 660,
};

const onMinutesChange = vi.fn<(minutes: number) => void>();

const Owner: FC<Partial<TimeDialProps>> = ({ minutes: initial = 570, ...props }) => {
  const [minutes, setMinutes] = useState(initial);

  return (
    <TimeDial
      limits={WHOLE_DAY}
      locale="en-GB"
      emptyLabel="No time"
      {...props}
      minutes={minutes}
      onMinutesChange={(next) => {
        onMinutesChange(next);
        setMinutes(next);
      }}
    />
  );
};

const wears = (name: string, style: StyleArg): boolean => {
  const element = document.querySelector(`.burni-time-dial__${name}`);

  return part('', style).className
    .trim()
    .split(' ')
    .every((each) => {
      return element?.classList.contains(each);
    });
};

const dial = (): HTMLElement => {
  return screen.getByRole('slider');
};

const dotShown = (): boolean | undefined => {
  return document
    .querySelector('.burni-time-dial__dot')
    ?.hasAttribute('data-shown');
};

const at = ({ across, up }: Spot): object => {
  const pointer = {
    target: document.querySelector('.burni-time-dial__face'),
    coords: {
      clientX: 100 + across,
      clientY: 100 - up,
    },
  };

  return pointer;
};

const tap = async (spot: Spot): Promise<void> => {
  const user = userEvent.setup();

  await user.pointer([
    {
      keys: '[MouseLeft>]',
      ...at(spot),
    },
    { keys: '[/MouseLeft]' },
  ]);
};

beforeEach(() => {
  onMinutesChange.mockClear();

  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
    .mockReturnValue(new DOMRect(0, 0, 200, 200));
});

describe('TimeDial, under a pointer', () => {
  it.each([
    {
      where: 'the right of the outer ring',
      across: 90,
      up: 0,
      hour: 3,
    },
    {
      where: 'the right of the inner ring',
      across: 50,
      up: 0,
      hour: 15,
    },
    {
      where: 'the line between the rings',
      across: 66,
      up: 0,
      hour: 3,
    },
    {
      where: 'the top of the inner ring',
      across: 0,
      up: 50,
      hour: 0,
    },
  ])('sets the hour at $where, then asks for the minutes', async ({
    across,
    up,
    hour,
  }) => {
    render(<Owner />);

    await tap({
      across,
      up,
    });

    const label = dial().getAttribute('aria-label');

    expect(onMinutesChange).toHaveBeenLastCalledWith(hour * 60 + 30);
    expect(label).toBe('Minute');
  });

  it('leaves the time alone and stays on the hours when what is pressed is outside the limits', async () => {
    render(
      <Owner
        limits={MORNING}
      />,
    );

    await tap({
      across: 90,
      up: 0,
    });

    const label = dial().getAttribute('aria-label');

    expect(onMinutesChange).not.toHaveBeenCalled();
    expect(label).toBe('Hour');
  });

  it('is held from the press to the release, and follows once the hand moves', async () => {
    const user = userEvent.setup();

    render(<Owner />);

    const looks = (): boolean[] => {
      const worn = [wears('face', styles.held), wears('face', styles.following)];

      return worn;
    };

    const rested = looks();

    await user.pointer({
      keys: '[MouseLeft>]',
      ...at({
        across: 90,
        up: 0,
      }),
    });

    const pressed = looks();
    const moving = at({
      across: 80,
      up: 20,
    });

    await user.pointer(moving);

    const moved = looks();

    await user.pointer({ keys: '[/MouseLeft]' });

    const released = looks();

    expect(rested).toEqual([false, false]);
    expect(pressed).toEqual([true, false]);
    expect(moved).toEqual([true, true]);
    expect(released).toEqual([false, false]);
  });
});

describe('TimeDial, from the keyboard', () => {
  it('goes five back on Page Down', async () => {
    render(<Owner />);
    await userEvent.keyboard('{Tab}{Tab}{Tab}{PageDown}');

    expect(onMinutesChange).toHaveBeenLastCalledWith(270);
  });

  it.each([
    {
      key: 'PageUp',
      left: false,
    },
    {
      key: 'Enter',
      left: false,
    },
    {
      key: 'Tab',
      left: true,
    },
  ])('leaves $key to the page: $left', ({ key, left }) => {
    render(<Owner />);

    const slider = dial();
    const event = createEvent.keyDown(slider, { key });

    fireEvent(slider, event);

    const { length } = onMinutesChange.mock.calls;

    expect(event.defaultPrevented).toBe(!left);
    expect(length).toBe(left ? 0 : 1);
  });

  it('goes back to the morning from the afternoon', async () => {
    render(<Owner minutes={1290} locale="en-US" />);

    const morning = screen.getByRole('radio', { name: 'AM' });

    await userEvent.click(morning);

    expect(onMinutesChange).toHaveBeenLastCalledWith(570);
  });
});

describe('TimeDial, as it is told and seen', () => {
  it.each([
    {
      figure: 'Hour 9',
      name: 'Hour',
      last: '23',
    },
    {
      figure: 'Minute 30',
      name: 'Minute',
      last: '59',
    },
  ])('is a slider up to $last once $figure is pressed', async ({
    figure,
    name,
    last,
  }) => {
    render(<Owner />);

    const button = screen.getByRole('button', { name: figure });
    await userEvent.click(button);

    const slider = screen.getByRole('slider', { name });
    const most = slider.getAttribute('aria-valuemax');
    const labels = slider.getAttribute('aria-labelledby');

    expect(most).toBe(last);
    expect(labels).toBeNull();
    expect(slider.style.rotate).toBe('');
  });

  it('goes round clockwise on a right-to-left page', () => {
    render(<Material dir="rtl"><Owner /></Material>);

    const { dir } = dial();

    expect(dir).toBe('ltr');
  });

  it.each([
    {
      minutes: 570,
      inner: false,
    },
    {
      minutes: 1290,
      inner: true,
    },
  ])('has a shorter hand for the inner ring: $inner at $minutes', ({ minutes, inner }) => {
    render(<Owner minutes={minutes} />);

    const worn = wears('face', styles.faceInner);

    expect(worn).toBe(inner);
  });

  it.each([
    {
      minutes: null,
      empty: true,
    },
    {
      minutes: 570,
      empty: false,
    },
  ])('fades the time and the hand while there is no time: $empty', ({ minutes, empty }) => {
    render(<Owner minutes={minutes} />);

    const worn = [
      wears('time', styles.timeEmpty),
      wears('hand', styles.handEmpty),
      wears('lit', styles.handEmpty),
    ];

    expect(worn).toEqual([
      empty,
      empty,
      empty,
    ]);
  });

  it('marks the figure the hand sets', () => {
    render(<Owner />);

    const marked = (name: string): boolean => {
      const button = screen.getByRole('button', { name });

      return part('', styles.figureSet).className
        .trim()
        .split(' ')
        .every((each) => {
          return button.classList.contains(each);
        });
    };

    const hour = marked('Hour 9');
    const minute = marked('Minute 30');

    expect(hour).toBe(true);
    expect(minute).toBe(false);
  });

  it('has a dot under a hand that rests between two numbers of the minutes', async () => {
    render(<Owner minutes={572} step={1} />);

    const onHour = dotShown();

    await userEvent.click(screen.getByRole('button', { name: 'Minute 32' }));

    const betweenNumbers = dotShown();

    await userEvent.keyboard('{Tab}{ArrowDown}{ArrowDown}');

    const onNumber = dotShown();

    await userEvent.pointer({
      keys: '[MouseLeft>]',
      ...at({
        across: 72,
        up: 54,
      }),
    });

    const held = dotShown();

    expect(onHour).toBe(false);
    expect(betweenNumbers).toBe(true);
    expect(onNumber).toBe(false);
    expect(held).toBe(false);
  });
});
