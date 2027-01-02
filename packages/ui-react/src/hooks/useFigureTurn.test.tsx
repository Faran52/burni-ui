import { NumberInput } from '@components/inputs/number-input/NumberInput.tsx';
import {
  act,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { TOGGLE_CLOCK } from '@utils/animationUtils.ts';
import { type FC, useState } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

interface StepperProps {
  readonly first: string;
}

const moved = vi.fn<(element: Element, keyframes: unknown, clock: unknown) => void>();
const cancel = vi.fn<() => void>();

const Stepper: FC<StepperProps> = ({ first }) => {
  const [value, setValue] = useState(first);

  return (
    <>
      <NumberInput
        value={value}
        label="Limit"
        step={5}
        onValueChange={(details) => {
          setValue(details.value);
        }}
      />
      <button
        type="button"
        onClick={() => {
          setValue('50');
        }}
      >
        Fifty
      </button>
    </>
  );
};

const inputOf = (): HTMLElement => {
  return screen.getByRole('spinbutton', { name: 'Limit' });
};

// The machine answers in a microtask.
const hold = async (key: string, repeat = false): Promise<void> => {
  await act(async () => {
    fireEvent.keyDown(inputOf(), { key, repeat });
    await Promise.resolve();
  });
};

const release = (key: string): void => {
  fireEvent.keyUp(inputOf(), { key });
};

const fifty = async (): Promise<void> => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Fifty' }));
    await Promise.resolve();
  });
};

const start = async (first = '40'): Promise<void> => {
  render(<Stepper first={first} />);

  await act(async () => {
    inputOf().focus();
    await Promise.resolve();
  });
};

const from = (translate: string): readonly unknown[] => {
  const keyframe = {
    color: 'transparent',
    translate,
    offset: 0,
  };
  const call = [
    inputOf(),
    [keyframe],
    TOGGLE_CLOCK,
  ];

  return call;
};

describe('useFigureTurn', () => {
  beforeEach(() => {
    vi.spyOn(Element.prototype, 'animate')
      .mockImplementation(function animate(this: Element, keyframes, clock) {
        moved(this, keyframes, clock);

        const turn = new Animation();

        vi.spyOn(turn, 'cancel').mockImplementation(cancel);

        return turn;
      });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    moved.mockClear();
    cancel.mockClear();
  });

  it.each([
    [
      'ArrowUp',
      '45',
      '0 5px',
    ],
    [
      'ArrowDown',
      '35',
      '0 -5px',
    ],
  ])('turns the figure the way %s steps it', async (key, value, translate) => {
    await start();

    expect(moved).not.toHaveBeenCalled();

    await hold(key);

    const input = inputOf();

    expect(input).toHaveProperty('value', value);
    expect(moved.mock.calls).toEqual([from(translate)]);
    expect(cancel).not.toHaveBeenCalled();
  });

  it('measures each step from the last, and drops the turn still under way', async () => {
    await start();

    await hold('ArrowUp');
    release('ArrowUp');
    await hold('ArrowUp');
    release('ArrowUp');
    await hold('ArrowDown');

    expect(moved.mock.calls).toEqual([
      from('0 5px'),
      from('0 5px'),
      from('0 -5px'),
    ]);

    expect(cancel).toHaveBeenCalledTimes(2);
  });

  it('turns for the first step of a held key, and not for the run after it', async () => {
    await start();

    await hold('ArrowUp');
    await hold('ArrowUp', true);

    const input = inputOf();

    expect(input).toHaveProperty('value', '50');
    expect(moved).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['nobody pressed a key', []],
    ['the key is up again', ['ArrowUp']],
  ])('stands still for a value set from outside where %s', async (_, keys) => {
    await start();

    for (const key of keys) {
      await hold(key);
      release(key);
    }

    moved.mockClear();
    await fifty();

    const input = inputOf();

    expect(input).toHaveProperty('value', '50');
    expect(moved).not.toHaveBeenCalled();
  });

  it('stands still for the first figure in an empty field', async () => {
    await start('');
    await hold('ArrowUp');

    const input = inputOf();

    expect(input).not.toHaveProperty('value', '');
    expect(moved).not.toHaveBeenCalled();
  });

  it('stands still for a key that does not step', async () => {
    await start();

    await hold('End');
    await fifty();

    expect(moved).not.toHaveBeenCalled();
  });

  it('turns for the first step of a button that is held, and not for the run after it', async () => {
    vi.useFakeTimers();
    await start();

    const up = screen.getByRole('button', { name: /increase/iu });

    await act(async () => {
      fireEvent.pointerDown(up, { button: 0, pointerType: 'mouse' });
      await Promise.resolve();
    });

    for (let waits = 0; waits < 10; waits += 1) {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(100);
      });
    }

    const reached = Number(inputOf().getAttribute('aria-valuenow'));

    expect(reached).toBeGreaterThan(50);
    expect(moved.mock.calls).toEqual([from('0 5px')]);
  });

  it('stands still for a reader who asks for less motion', async () => {
    const query = window.matchMedia('all');

    vi.spyOn(window, 'matchMedia').mockReturnValue(query);
    await start();
    await hold('ArrowUp');

    const input = inputOf();

    expect(input).toHaveProperty('value', '45');
    expect(moved).not.toHaveBeenCalled();
  });
});
