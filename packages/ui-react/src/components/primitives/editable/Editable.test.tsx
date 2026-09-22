import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Editable } from './Editable.tsx';

describe('Editable', () => {
  it('reads as text until something asks to change it', () => {
    render(
      <Editable
        value="Indexing run"
        onValueChange={vi.fn()}
        label="Run name"
      />,
    );

    expect(screen.getByText('Indexing run')).not.toBeNull();
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('opens the input under the field name, not under the machine default', async () => {
    const user = userEvent.setup();

    render(
      <Editable
        value="Indexing run"
        onValueChange={vi.fn()}
        label="Run name"
      />,
    );
    await user.click(screen.getByText('Indexing run'));

    expect(await screen.findByRole('textbox', { name: 'Run name' })).not.toBeNull();
  });

  it('commits on Enter, which is a different event to typing', async () => {
    const user = userEvent.setup();
    const onValueCommit = vi.fn();

    render(
      <Editable
        value="Indexing run"
        onValueChange={vi.fn()}
        onValueCommit={onValueCommit}
        label="Run name"
        defaultEdit
      />,
    );
    await user.type(await screen.findByRole('textbox', { name: 'Run name' }), '{Enter}');

    expect(onValueCommit).toHaveBeenCalledWith('Indexing run');
  });

  it('puts the old value back on Escape, and says which one that was', async () => {
    const user = userEvent.setup();
    const onValueRevert = vi.fn();

    render(
      <Editable
        value="Indexing run"
        onValueChange={vi.fn()}
        onValueRevert={onValueRevert}
        label="Run name"
      />,
    );
    await user.click(screen.getByText('Indexing run'));
    await user.type(await screen.findByRole('textbox', { name: 'Run name' }), '{Escape}');

    expect(onValueRevert).toHaveBeenCalledWith('Indexing run');
  });

  it('cancels from the trigger a pointer can reach', async () => {
    const user = userEvent.setup();
    const onEditChange = vi.fn();

    render(
      <Editable
        value="Indexing run"
        onValueChange={vi.fn()}
        onEditChange={onEditChange}
        label="Run name"
        defaultEdit
        cancelLabel="Discard"
      />,
    );
    await user.click(await screen.findByRole('button', { name: 'Discard' }));

    expect(onEditChange).toHaveBeenCalledWith(false);
  });

  it('posts under the name it was given', () => {
    render(
      <Editable
        value="Indexing run"
        onValueChange={vi.fn()}
        label="Run name"
        name="run"
        defaultEdit
      />,
    );

    expect(screen.getByRole('textbox', { name: 'Run name' }).getAttribute('name')).toBe('run');
  });

  it('is invalid and points at the error it renders', () => {
    render(
      <Editable
        value=""
        onValueChange={vi.fn()}
        label="Run name"
        error="A name is required."
        defaultEdit
      />,
    );

    const control = screen.getByRole('textbox', { name: 'Run name' });
    const alert = screen.getByRole('alert');

    expect(control.getAttribute('aria-invalid')).toBe('true');
    expect(control.getAttribute('aria-errormessage')).toBe(alert.id);
  });
});
