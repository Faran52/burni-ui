import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Switch } from './Switch.tsx';

describe('Switch', () => {
  it('has its name even when it draws no label, which is the default', () => {
    render(
      <Switch
        checked={false}
        onChange={vi.fn()}
        label="Index new sessions"
      />,
    );

    const indexNewSessionsSwitch = screen.getByRole('switch', { name: 'Index new sessions' });

    expect(indexNewSessionsSwitch).not.toBeNull();
  });

  it('is invalid and points at the error it renders', () => {
    render(
      <Switch
        checked={false}
        onChange={vi.fn()}
        label="Index"
        error="Could not save."
      />,
    );

    const control = screen.getByRole('switch');
    const error = screen.getByRole('alert');

    const controlInvalid = control.getAttribute('aria-invalid');

    expect(controlInvalid).toBe('true');

    const controlErrormessage = control.getAttribute('aria-errormessage');

    expect(controlErrormessage).toBe(error.id);
    expect(error.textContent).toBe('Could not save.');
  });

  it('reports the state it is moving to', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <Switch
        checked={false}
        onChange={onChange}
        label="Index"
        showLabel
      />,
    );

    await user.click(screen.getByRole('switch', { name: 'Index' }));

    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('will not move while a reason holds it', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <Switch
        checked={false}
        onChange={onChange}
        label="Index"
        reason="Locked"
        showLabel
      />,
    );

    await user.click(screen.getByRole('switch', { name: /Index/ }));

    expect(onChange).not.toHaveBeenCalled();
  });
});
