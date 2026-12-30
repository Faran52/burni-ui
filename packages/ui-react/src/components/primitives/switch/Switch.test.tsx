import {
  act,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Switch } from './Switch.tsx';

import type { ReactElement } from 'react';

// How long a press is a click, before it is a hold.
const HOLD = 180;

describe('Switch', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('turns its knob to glass for a hold, and not for a click', () => {
    vi.useFakeTimers();

    const { container } = render(
      <Switch
        checked={false}
        onCheckedChange={vi.fn()}
        label="Index"
      />,
    );
    const track = container.querySelector('.burni-switch') ?? container;
    const cover = container.querySelector('.burni-lens__cover');

    const pass = (time: number): string | undefined => {
      act(() => {
        vi.advanceTimersByTime(time);
      });

      return cover?.className;
    };

    const solid = pass(0);

    fireEvent.pointerDown(track, { button: 0 });
    const pressed = pass(HOLD - 1);

    fireEvent.pointerUp(track);
    const clicked = pass(HOLD);

    fireEvent.pointerDown(track, { button: 0 });
    const held = pass(HOLD);

    fireEvent.pointerUp(track);
    const letGo = pass(0);

    expect([
      pressed,
      clicked,
      letGo,
    ]).toEqual([
      solid,
      solid,
      solid,
    ]);

    expect(held).not.toBe(solid);
  });

  it('turns its knob to glass as soon as it is dragged, and not for an unsteady click', () => {
    const { container } = render(
      <Switch
        checked={false}
        onCheckedChange={vi.fn()}
        label="Index"
      />,
    );
    const track = container.querySelector('.burni-switch') ?? container;
    const cover = container.querySelector('.burni-lens__cover');
    const solid = cover?.className;
    const press = {
      button: 0,
      clientX: 10,
    };

    fireEvent.pointerDown(track, press);
    fireEvent.pointerMove(track, { clientX: 12 });
    const unsteady = cover?.className;

    fireEvent.pointerMove(track, { clientX: 20 });
    const dragged = cover?.className;

    fireEvent.pointerUp(track);

    expect(unsteady).toBe(solid);
    expect(dragged).not.toBe(solid);
  });

  it('has its name even when it draws no label, which is the default', () => {
    render(
      <Switch
        checked={false}
        onCheckedChange={vi.fn()}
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
        onCheckedChange={vi.fn()}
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
    const onCheckedChange = vi.fn();

    render(
      <Switch
        checked={false}
        onCheckedChange={onCheckedChange}
        label="Index"
      />,
    );

    await user.click(screen.getByRole('switch', { name: 'Index' }));

    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it('will not move while a reason holds it', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();

    render(
      <Switch
        checked={false}
        onCheckedChange={onCheckedChange}
        label="Index"
        reason="Locked"
      />,
    );

    await user.click(screen.getByRole('switch', { name: /Index/ }));

    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it('neither moves nor posts while it is disabled', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();

    render(
      <form aria-label="Settings">
        <Switch
          checked
          onCheckedChange={onCheckedChange}
          label="Index"
          name="index"
          disabled
        />
      </form>,
    );

    await user.click(screen.getByRole('switch', { name: 'Index' }));

    const posted = new FormData(screen.getByRole<HTMLFormElement>('form', { name: 'Settings' }));

    expect(onCheckedChange).not.toHaveBeenCalled();
    expect([...posted]).toEqual([]);
  });

  it('is described by its hint, and by the reason in its place while one holds it', () => {
    const draw = (reason?: string): ReactElement => {
      return (
        <Switch
          checked
          onCheckedChange={vi.fn()}
          label="Index"
          hint="Runs at night."
          reason={reason}
        />
      );
    };

    const { rerender } = render(draw());

    const hinted = screen.queryByRole('switch', {
      name: 'Index',
      description: 'Runs at night.',
    });

    rerender(draw('Set by your team.'));

    const held = screen.queryByRole('switch', {
      name: 'Index',
      description: 'Set by your team.',
    });

    expect(hinted).not.toBeNull();
    expect(held).not.toBeNull();
  });

  it('is invalid without a message, and valid with one when told so', () => {
    const draw = (invalid: boolean, error?: string): ReactElement => {
      return (
        <Switch
          checked={false}
          onCheckedChange={vi.fn()}
          label="Index"
          invalid={invalid}
          error={error}
        />
      );
    };

    const { rerender } = render(draw(true));
    const control = screen.getByRole('switch', { name: 'Index' });
    const marked = control.getAttribute('aria-invalid');

    rerender(draw(false, 'Could not save.'));

    const cleared = control.getAttribute('aria-invalid');

    expect(marked).toBe('true');
    expect(cleared).not.toBe('true');
  });
});
