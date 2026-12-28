import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { PasswordInput } from './PasswordInput.tsx';

describe('PasswordInput', () => {
  it('hides what is typed until something says otherwise', () => {
    render(
      <PasswordInput
        value="hunter2"
        onInput={vi.fn()}
        label="Passphrase"
      />,
    );

    const passphraseFieldType = screen.getByLabelText('Passphrase').getAttribute('type');

    expect(passphraseFieldType).toBe('password');
  });

  it('shows the characters, and says which state the trigger will move to', async () => {
    const user = userEvent.setup();

    render(
      <PasswordInput
        value="hunter2"
        onInput={vi.fn()}
        label="Passphrase"
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Show password' }));

    const passphraseFieldType = screen.getByLabelText('Passphrase').getAttribute('type');

    expect(passphraseFieldType).toBe('text');

    const hidePasswordButton = screen.getByRole('button', { name: 'Hide password' });

    expect(hidePasswordButton).not.toBeNull();
  });

  it('tells a controlled caller which way the eye went', async () => {
    const user = userEvent.setup();
    const onVisibilityChange = vi.fn();

    render(
      <PasswordInput
        value="hunter2"
        onInput={vi.fn()}
        label="Passphrase"
        visible={false}
        onVisibilityChange={onVisibilityChange}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Show password' }));

    expect(onVisibilityChange).toHaveBeenCalledWith(true);
  });

  it('reports every keystroke, since the value is the caller and not the machine', async () => {
    const user = userEvent.setup();
    const onInput = vi.fn();

    render(
      <PasswordInput
        value=""
        onInput={onInput}
        label="Passphrase"
      />,
    );

    await user.type(screen.getByLabelText('Passphrase'), 'a');

    expect(onInput).toHaveBeenCalledWith('a');
  });

  it('posts under the name it was given, on the form it was told about', () => {
    render(
      <PasswordInput
        value=""
        onInput={vi.fn()}
        label="Passphrase"
        name="passphrase"
        form="signup"
      />,
    );

    const control = screen.getByLabelText('Passphrase');

    const controlName = control.getAttribute('name');

    expect(controlName).toBe('passphrase');

    const controlForm = control.getAttribute('form');

    expect(controlForm).toBe('signup');
  });

  it('is invalid and points at the error it renders', () => {
    render(
      <PasswordInput
        value="abc"
        onInput={vi.fn()}
        label="Passphrase"
        error="Twelve characters, at least."
      />,
    );

    const control = screen.getByLabelText('Passphrase');
    const alert = screen.getByRole('alert');

    const controlInvalid = control.getAttribute('aria-invalid');

    expect(controlInvalid).toBe('true');

    const controlErrormessage = control.getAttribute('aria-errormessage');

    expect(controlErrormessage).toBe(alert.id);
  });
});
