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

    expect(screen.getByLabelText('Passphrase').getAttribute('type')).toBe('password');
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

    expect(screen.getByLabelText('Passphrase').getAttribute('type')).toBe('text');
    expect(screen.getByRole('button', { name: 'Hide password' })).not.toBeNull();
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

    expect(control.getAttribute('name')).toBe('passphrase');
    expect(control.getAttribute('form')).toBe('signup');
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

    expect(control.getAttribute('aria-invalid')).toBe('true');
    expect(control.getAttribute('aria-errormessage')).toBe(alert.id);
  });
});
