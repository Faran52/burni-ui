import { PasswordInput, type PasswordInputProps } from '@burni-ui/react';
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

const CONTROL = '.burni-password-input__control';
const REVEAL = '.burni-password-input__reveal';
const SHELL = '.burni-field__shell';
const NOTES = '.burni-field__hint, .burni-field__error';

const draw = async (props: Partial<PasswordInputProps> = {}): Promise<void> => {
  await stage.draw(
    <PasswordInput
      label="Passphrase"
      value="hunter2"
      onValueChange={vi.fn()}
      {...props}
    />,
  );
};

const eyes = async (): Promise<string[]> => {
  await still(`${REVEAL} span`);

  return styles(`${REVEAL} span`, 'opacity');
};

describe('PasswordInput', () => {
  it('spaces the dots, and neither the text they hide nor the placeholder', async () => {
    await draw({ placeholder: 'Twelve characters' });

    const [dots] = styles(CONTROL, 'letter-spacing');
    const { letterSpacing: placeholder } = getComputedStyle(one(CONTROL), '::placeholder');

    await draw({ visible: true });

    const [text] = styles(CONTROL, 'letter-spacing');

    expect(dots).not.toBe('normal');
    expect([text, placeholder]).toEqual(['normal', 'normal']);
  });

  it('crosses the eye out while the characters show', async () => {
    await draw({ visible: false });

    const open = await eyes();

    await draw({ visible: true });

    const passing = all(`${REVEAL} span`)
      .flatMap((mark) => {
        return mark.getAnimations();
      });
    const crossed = await eyes();

    expect(open).toEqual(['1', '0']);
    expect(passing.length).toBeGreaterThan(0);
    expect(crossed).toEqual(['0', '1']);
  });

  it('lights the eye under a pointer, unless the field may only be read', async () => {
    await draw();

    const [rest] = styles(REVEAL, 'color');

    await userEvent.hover(one(REVEAL));

    const lit = [...styles(REVEAL, 'color'), ...styles(REVEAL, 'background-color')];

    await draw({ readOnly: true });

    const still = [
      ...styles(REVEAL, 'color'),
      ...styles(REVEAL, 'background-color'),
      ...styles(REVEAL, 'cursor'),
    ];

    expect(lit).not.toContain(rest);
    expect(lit).not.toContain('rgba(0, 0, 0, 0)');

    expect(still).toEqual([
      rest,
      'rgba(0, 0, 0, 0)',
      'default',
    ]);
  });

  it('rings the eye when the keyboard reaches it', async () => {
    await draw();

    const [before] = styles(REVEAL, 'outline-style');

    await userEvent.tab();
    await userEvent.tab();

    const [after] = styles(REVEAL, 'outline-style');

    expect([before, after]).toEqual(['none', 'solid']);
  });

  it('is shorter when small, edged when wrong and dimmed when disabled', async () => {
    await draw();

    const { offsetHeight: roomy } = one(SHELL);
    const [plain] = styles(SHELL, 'box-shadow');
    const [ready] = styles(SHELL, 'opacity');

    await draw({
      size: 'sm',
      invalid: true,
      disabled: true,
    });

    const { offsetHeight: tight } = one(SHELL);
    await still(SHELL);

    const [dim] = styles(SHELL, 'opacity');

    expect([roomy, tight]).toEqual([36, 28]);
    expect([ready, dim]).toEqual(['1', '0.5']);

    await expect.poll(() => {
      return styles(SHELL, 'box-shadow')[0];
    }).not.toBe(plain);
  });

  it('draws its label, hint and error only when it has them, one under another', async () => {
    await draw({ className: 'mine' });

    const bare = all(NOTES);
    const mine = all('.mine');
    const { offsetWidth: shown } = one('label');

    await draw({
      hideLabel: true,
      hint: 'Twelve characters',
      error: 'Too short',
    });

    const notes = all(NOTES)
      .map((note) => {
        return note.textContent;
      });
    const { bottom } = one(SHELL).getBoundingClientRect();
    const { top } = one('.burni-field__hint').getBoundingClientRect();
    const { offsetWidth: hidden } = one('label');

    expect(bare).toHaveLength(0);
    expect(mine).toHaveLength(1);
    expect(notes).toEqual(['Twelve characters', 'Too short']);
    expect(top).toBeGreaterThan(bottom);
    expect(shown).toBeGreaterThan(1);
    expect(hidden).toBe(1);
  });
});
