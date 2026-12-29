import { NumberInput, type NumberInputProps } from '@burni-ui/react';
import {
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

const notes = (): string[] => {
  return all('.burni-field__hint, .burni-field__error')
    .map((note) => {
      return note.textContent;
    });
};

describe('NumberInput', () => {
  it('stands its two steps one over the other, inside the field', async () => {
    await draw();

    const [up, down] = all(STEP)
      .map((step) => {
        return step.getBoundingClientRect();
      });
    const shell = one('.burni-field__shell').getBoundingClientRect();

    expect(up?.left).toBe(down?.left);
    expect(up?.bottom).toBeLessThan(down?.top ?? 0);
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

    step.dispatchEvent(new PointerEvent('pointerdown', {
      bubbles: true,
      cancelable: true,
      button: 0,
      pointerType: 'mouse',
    }));

    await expect.poll(() => {
      return onValueChange.mock.calls.length;
    }, { timeout: 3000 }).toBeGreaterThan(2);

    step.dispatchEvent(new PointerEvent('pointerup', {
      bubbles: true,
      button: 0,
      pointerType: 'mouse',
    }));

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
});
