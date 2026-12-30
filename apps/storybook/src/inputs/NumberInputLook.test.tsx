import {
  NumberInput,
  type NumberInputProps,
  type NumberValue,
} from '@burni-ui/react';
import { type FC, useState } from 'react';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { userEvent } from 'vitest/browser';

import {
  all,
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const BOX = '.burni-number-input__control';
const STEP = '.burni-number-input__step';

const draw = async (props: Partial<NumberInputProps> = {}): Promise<void> => {
  await stage.draw(
    <NumberInput
      label="Count"
      value="5"
      onValueChange={vi.fn()}
      {...props}
    />,
  );
};

const Counter: FC = () => {
  const [value, setValue] = useState('5');

  const change = (next: NumberValue): void => {
    setValue(next.value);
  };

  return (
    <NumberInput
      label="Count"
      value={value}
      onValueChange={change}
    />
  );
};

// Where the figure comes in from, once for each turn that starts.
const watchTurns = (): string[] => {
  const turns: string[] = [];
  const box = one(BOX);
  const animate = box.animate.bind(box);

  vi.spyOn(box, 'animate')
    .mockImplementation((keyframes, options) => {
      const turn = animate(keyframes, options);

      turn.pause();

      const { translate } = getComputedStyle(box);

      turn.play();
      turns.push(translate);

      return turn;
    });

  return turns;
};

const press = (step: HTMLElement, type: string): void => {
  const event = new PointerEvent(type, {
    bubbles: true,
    cancelable: true,
    button: 0,
    pointerType: 'mouse',
  });

  step.dispatchEvent(event);
};

const boxValue = (): string => {
  return document.querySelector<HTMLInputElement>(BOX)?.value ?? '';
};

const notes = (): string[] => {
  return all('.burni-field__hint, .burni-field__error')
    .map((note) => {
      return note.textContent;
    });
};

describe('NumberInput', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('stands its two steps one over the other, inside the field', async () => {
    await draw();

    const [up, down] = all(STEP)
      .map((step) => {
        return step.getBoundingClientRect();
      });
    const shell = one('.burni-field__shell').getBoundingClientRect();

    expect(up?.left).toBe(down?.left);
    expect(up?.bottom).toBe(down?.top);
    expect(up?.height).toBe(down?.height);
    expect(up?.top).toBeGreaterThanOrEqual(shell.top);
    expect(down?.bottom).toBeLessThanOrEqual(shell.bottom);
    expect(shell.height).toBe(36);
  });

  it('dims the step that has nowhere to go', async () => {
    await draw({ max: 5 });

    const [stuck, free] = styles(STEP, 'color');

    expect(stuck).not.toBe(free);
  });

  it('shows its placeholder when empty, and its label unless told not to', async () => {
    await draw({
      value: '',
      placeholder: 'None',
    });

    const placeholder = one(BOX).getAttribute('placeholder');
    const { offsetWidth: drawn } = one('label');

    await draw({ hideLabel: true });

    const { offsetWidth: hidden } = one('label');

    expect(placeholder).toBe('None');
    expect(drawn).toBeGreaterThan(1);
    expect(hidden).toBe(1);
  });

  it('draws its hint and its error only when it has them', async () => {
    await draw();

    const bare = notes();

    await draw({
      hint: 'Up to 9',
      error: 'Too many',
    });

    const both = notes();

    expect(bare).toEqual([]);
    expect(both).toEqual(['Up to 9', 'Too many']);
  });

  it('puts the caret in the field on a step, and keeps stepping while it is held', async () => {
    const onValueChange = vi.fn();

    await draw({ onValueChange });

    const step = one(STEP);

    press(step, 'pointerdown');

    await expect.poll(() => {
      return onValueChange.mock.calls.length;
    }, { timeout: 3000 }).toBeGreaterThan(2);

    press(step, 'pointerup');

    const focused = document.activeElement;

    expect(focused).toBe(one(BOX));
  });

  it('comes back inside its range on blur', async () => {
    const onValueChange = vi.fn();

    await draw({
      value: '50',
      max: 9,
      onValueChange,
    });

    await userEvent.click(one(BOX));
    await userEvent.tab();

    await expect.poll(() => {
      return onValueChange.mock.lastCall;
    }).toEqual([
      {
        value: '9',
        valueAsNumber: 9,
      },
    ]);
  });

  it('turns the figure the way it steps, and not as it is typed', async () => {
    await stage.draw(<Counter />);

    const turns = watchTurns();
    const [up, down] = all(STEP);

    await userEvent.click(up ?? document.body);
    await expect.poll(boxValue).toBe('6');
    await userEvent.click(down ?? document.body);
    await expect.poll(boxValue).toBe('5');
    await userEvent.keyboard('{ArrowUp}');
    await expect.poll(boxValue).toBe('6');

    const stepped = [...turns];

    await userEvent.keyboard('7');
    await expect.poll(boxValue).toBe('67');

    expect(stepped).toEqual([
      '0px 5px',
      '0px -5px',
      '0px 5px',
    ]);

    expect(turns).toEqual(stepped);
  });

  it('keeps the caret where it is while the figure fades in', async () => {
    await stage.draw(<Counter />);
    await userEvent.click(one(BOX));

    const [caret] = styles(BOX, 'caret-color');

    await userEvent.keyboard('{ArrowUp}');

    const [turn] = one(BOX).getAnimations();

    turn?.pause();

    if (turn !== undefined) {
      turn.currentTime = 0;
    }

    const [ink] = styles(BOX, 'color');
    const [during] = styles(BOX, 'caret-color');
    const box = one(BOX);

    expect(ink).toBe('rgba(0, 0, 0, 0)');
    expect(during).toBe(caret);
    expect(document.activeElement).toBe(box);
  });

  it('turns once for a step that is held', async () => {
    await stage.draw(<Counter />);

    const turns = watchTurns();
    const step = one(STEP);

    press(step, 'pointerdown');

    await expect.poll(boxValue, { timeout: 3000 }).toMatch(/^[89]|\d{2}$/);

    press(step, 'pointerup');

    expect(turns).toEqual(['0px 5px']);

    await stage.draw(<Counter key="keys" />);

    const keyed = watchTurns();

    await userEvent.click(one(BOX));
    await userEvent.keyboard('{ArrowDown>4/}');
    await expect.poll(boxValue).toBe('1');

    expect(keyed).toEqual(['0px -5px']);
  });

  it('changes the figure where it stands when the reader asks for less motion', async () => {
    const query = window.matchMedia('all');

    vi.spyOn(window, 'matchMedia').mockReturnValue(query);
    await stage.draw(<Counter />);

    const turns = watchTurns();

    await userEvent.click(one(STEP));
    await expect.poll(boxValue).toBe('6');

    expect(turns).toEqual([]);
  });
});
