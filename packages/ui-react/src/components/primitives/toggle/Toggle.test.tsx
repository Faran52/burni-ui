import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Toggle } from './Toggle.tsx';

describe('Toggle', () => {
  it('announces the state it is in, not just the action it offers', () => {
    render(
      <Toggle
        pressed
        onPressedChange={vi.fn()}
        label="Wrap lines"
      />,
    );

    expect(screen.getByRole('button', { name: 'Wrap lines' }).getAttribute('aria-pressed'))
      .toBe('true');
  });

  it('reports the state it is moving to', async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();

    render(
      <Toggle
        pressed={false}
        onPressedChange={onPressedChange}
        label="Wrap lines"
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Wrap lines' }));

    expect(onPressedChange).toHaveBeenCalledWith(true);
  });

  it('will not move while disabled', async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();

    render(
      <Toggle
        pressed={false}
        onPressedChange={onPressedChange}
        label="Wrap lines"
        disabled
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Wrap lines' }));

    expect(onPressedChange).not.toHaveBeenCalled();
  });

  it('is invalid and points at the error it renders', () => {
    render(
      <Toggle
        pressed={false}
        onPressedChange={vi.fn()}
        label="Wrap lines"
        error="Wrapping is off for this language."
      />,
    );

    const control = screen.getByRole('button', { name: 'Wrap lines' });
    const alert = screen.getByRole('alert');

    expect(control.getAttribute('aria-invalid')).toBe('true');
    expect(control.getAttribute('aria-errormessage')).toBe(alert.id);
  });
});
