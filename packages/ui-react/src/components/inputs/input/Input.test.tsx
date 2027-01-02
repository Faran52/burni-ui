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
        onValueChange={vi.fn()}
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
        onValueChange={vi.fn()}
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
        onValueChange={vi.fn()}
        label="Name"
        onClear={onClear}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Clear' }));

    expect(onClear).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(screen.getByRole('textbox'));
  });

  it('answers Enter when a caller is listening for it', async () => {
    const user = userEvent.setup();
    const onEnter = vi.fn();

    render(
      <Input
        value=""
        onValueChange={vi.fn()}
        label="Name"
        onEnter={onEnter}
      />,
    );

    await user.click(screen.getByRole('textbox', { name: 'Name' }));
    await user.keyboard('{Enter}');

    expect(onEnter).toHaveBeenCalledOnce();
  });

  it('hands over what was typed, and leaves Enter to the form when nobody listens for it', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onSubmit = vi.fn((event: SubmitEvent) => {
      event.preventDefault();
    });

    render(
      <form
        onSubmit={(event) => {
          onSubmit(event.nativeEvent);
        }}
      >
        <Input
          value=""
          onValueChange={onValueChange}
          label="Name"
        />
        <button type="submit">Save</button>
      </form>,
    );

    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'a{Enter}');

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('a');
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('can be taken away by the press that clears it', async () => {
    const failed = vi.fn((event: ErrorEvent) => {
      event.preventDefault();
    });

    window.addEventListener('error', failed);

    const { unmount } = render(
      <Input
        value="a"
        onValueChange={vi.fn()}
        onClear={() => {
          unmount();
        }}
        clearLabel="Clear"
        label="Name"
      />,
    );

    const button = screen.getByRole('button', { name: 'Clear' });

    await userEvent.click(button);
    window.removeEventListener('error', failed);

    const field = screen.queryByRole('textbox');

    expect(field).toBeNull();
    expect(failed).not.toHaveBeenCalled();
  });
});
