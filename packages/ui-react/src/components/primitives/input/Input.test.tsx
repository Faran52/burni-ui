import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Input } from './Input.tsx';

describe('Input', () => {
  it('is invalid because it was handed an error, not because it was told so', () => {
    render(
      <Input
        value=""
        onInput={vi.fn()}
        label="Name"
        error="A name is required."
      />,
    );

    const nameTextboxInvalid = screen.getByRole('textbox', { name: 'Name' }).getAttribute('aria-invalid');

    expect(nameTextboxInvalid).toBe('true');
  });

  it('keeps guidance and failure in separate relationships', () => {
    render(
      <Input
        value=""
        onInput={vi.fn()}
        label="Name"
        hint="Shown in the sidebar."
        error="A name is required."
      />,
    );

    const box = screen.getByRole('textbox', { name: 'Name' });
    const hint = document.getElementById(box.getAttribute('aria-describedby') ?? '');
    const error = document.getElementById(box.getAttribute('aria-errormessage') ?? '');

    expect(hint?.textContent).toBe('Shown in the sidebar.');
    expect(error?.textContent).toBe('A name is required.');
  });

  it('clears only when a caller offers a way to', async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();

    render(
      <Input
        value="typed"
        onInput={vi.fn()}
        label="Name"
        onClear={onClear}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Clear' }));

    expect(onClear).toHaveBeenCalledOnce();
  });

  it('answers Enter when a caller is listening for it', async () => {
    const user = userEvent.setup();
    const onEnter = vi.fn();

    render(
      <Input
        value=""
        onInput={vi.fn()}
        label="Name"
        onEnter={onEnter}
      />,
    );

    await user.click(screen.getByRole('textbox', { name: 'Name' }));
    await user.keyboard('{Enter}');

    expect(onEnter).toHaveBeenCalledOnce();
  });
});
