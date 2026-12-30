import { Input, type InputProps } from '@burni-ui/react';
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
  still,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const SHELL = '.burni-field__shell';
const CONTROL = '.burni-input__control';
const CLEAR = '.burni-input__clear';
const VALUES = [
  '',
  'Ada',
  '',
];

const draw = async (props: Partial<InputProps> = {}): Promise<void> => {
  await stage.draw(
    <Input
      label="Name"
      value="Ada"
      onValueChange={vi.fn()}
      {...props}
    />,
  );
};

const control = (): HTMLInputElement => {
  const input = document.querySelector<HTMLInputElement>(CONTROL);

  if (input === null) {
    throw new Error('No input is drawn.');
  }

  return input;
};

describe('Input', () => {
  it('shows its label unless told to keep it for a reader', async () => {
    await draw();

    const { offsetWidth: drawn } = one('label');

    await draw({ hideLabel: true });

    const { offsetWidth: hidden } = one('label');

    expect(drawn).toBeGreaterThan(1);
    expect(hidden).toBe(1);
  });

  it('sets a literal in the code face, and only a literal', async () => {
    await draw();

    const [plain] = styles(CONTROL, 'font-family');
    const { literal: unset } = control().dataset;

    await draw({ literal: true });

    const [mono] = styles(CONTROL, 'font-family');
    const { literal } = control().dataset;

    expect(mono).not.toBe(plain);
    expect([unset, literal]).toEqual([undefined, '']);
  });

  it('keeps what trails at the end, past the clear button, for a reader to hear', async () => {
    await draw({
      trailing: 'seconds',
      onClear: vi.fn(),
    });

    const { right: clear } = one(CLEAR).getBoundingClientRect();
    const { left, right } = one('.burni-input__trailing').getBoundingClientRect();
    const { right: shell } = one(SHELL).getBoundingClientRect();
    const hidden = one('.burni-input__trailing').closest('[aria-hidden]');

    expect(left).toBeGreaterThanOrEqual(clear);
    expect(right).toBeCloseTo(shell - 11);
    expect(hidden).toBeNull();
  });

  it('draws only what it was given, with its mark silent', async () => {
    await draw();

    const bare = all(`.burni-input__mark, ${CLEAR}, .burni-field__hint, .burni-field__error`);

    await draw({
      mark: '@',
      hint: 'In full',
      error: 'Too short',
      onClear: vi.fn(),
    });

    const mark = one('.burni-input__mark');
    const spoken = mark.getAttribute('aria-hidden');
    const { textContent: hint } = one('.burni-field__hint');
    const { textContent: error } = one('.burni-field__error');
    const clears = all(CLEAR);

    expect(bare).toHaveLength(0);
    expect(mark.textContent).toBe('@');
    expect(spoken).toBe('true');
    expect([hint, error]).toEqual(['In full', 'Too short']);
    expect(clears).toHaveLength(1);
  });

  it('hands the control everything a form needs from it', async () => {
    await stage.draw(
      <>
        <form id="elsewhere" />
        <Input
          label="Name"
          value="Ada"
          onValueChange={vi.fn()}
          placeholder="Your name"
          name="who"
          form="elsewhere"
          maxLength={8}
          required
          readOnly
        />
      </>,
    );

    const input = control();
    const read = {
      value: input.value,
      placeholder: input.placeholder,
      name: input.name,
      form: input.form?.id,
      maxLength: input.maxLength,
      required: input.required,
      readOnly: input.readOnly,
      disabled: input.disabled,
    };

    expect(read).toEqual({
      value: 'Ada',
      placeholder: 'Your name',
      name: 'who',
      form: 'elsewhere',
      maxLength: 8,
      required: true,
      readOnly: true,
      disabled: false,
    });
  });

  it('answers Enter and no other key', async () => {
    const onEnter = vi.fn();

    await draw({ onEnter });
    await userEvent.click(control());
    await userEvent.keyboard('a');

    const typed = onEnter.mock.calls.length;

    await userEvent.keyboard('{Enter}');

    expect(typed).toBe(0);
    expect(onEnter).toHaveBeenCalledOnce();
  });

  it('offers to clear only a value that is there and can change', async () => {
    const counts: number[] = [];
    const cases: readonly Partial<InputProps>[] = [
      {},
      { value: '' },
      { disabled: true },
      { readOnly: true },
    ];

    for (const props of cases) {
      await draw({
        onClear: vi.fn(),
        ...props,
      });

      await still(CLEAR);

      const { length } = all(CLEAR)
        .filter((clear) => {
          return clear.checkVisibility({ visibilityProperty: true });
        });

      counts.push(length);
    }

    expect(counts).toEqual([
      1,
      0,
      0,
      0,
    ]);
  });

  it('dims and stops when disabled', async () => {
    await draw();

    const [ready] = styles(SHELL, 'opacity');

    await draw({ disabled: true });

    await still(SHELL);

    const [dim] = styles(SHELL, 'opacity');
    const { disabled } = control();

    expect([ready, dim]).toEqual(['1', '0.5']);
    expect(disabled).toBe(true);
  });

  it('fades its clear button in and out, and leaves the text its width', async () => {
    const onClear = vi.fn();
    const seen: string[][] = [];
    const widths: number[] = [];

    for (const value of VALUES) {
      await draw({
        value,
        onClear,
      });

      const { offsetWidth } = control();
      const moving = one(CLEAR)
        .getAnimations()
        .map((animation) => {
          return animation instanceof CSSTransition ? animation.transitionProperty : '';
        });

      widths.push(offsetWidth);
      seen.push(moving);
      await still(CLEAR);
    }

    const width = new Set(widths);
    const motion = [
      'opacity',
      'scale',
      'visibility',
    ];

    expect(seen).toEqual([
      [],
      motion,
      motion,
    ]);

    expect(width.size).toBe(1);
  });

  it('draws its clear button as a disc of 16px, with room around it for a hand', async () => {
    await draw({ onClear: vi.fn() });

    const { width, height } = one('.burni-input__clear-disc').getBoundingClientRect();
    const hand = one(CLEAR).getBoundingClientRect();

    expect([width, height]).toEqual([16, 16]);
    expect(hand.width).toBeGreaterThanOrEqual(24);
    expect(hand.height).toBeGreaterThanOrEqual(24);
  });
});
