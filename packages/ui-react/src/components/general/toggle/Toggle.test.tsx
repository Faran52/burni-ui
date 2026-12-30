import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type ReactElement, useState } from 'react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Material } from '../../layout/material/Material.tsx';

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

    const wrapLinesButtonPressed = screen.getByRole('button', { name: 'Wrap lines' }).getAttribute('aria-pressed');

    expect(wrapLinesButtonPressed)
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

    const controlInvalid = control.getAttribute('aria-invalid');

    expect(controlInvalid).toBe('true');

    const controlErrormessage = control.getAttribute('aria-errormessage');

    expect(controlErrormessage).toBe(alert.id);
  });

  it('posts under its name only while it is pressed, as drawn, and after a reset too', async () => {
    const user = userEvent.setup();

    const Owned = (): ReactElement => {
      const [pressed, setPressed] = useState(false);

      return (
        <form data-testid="form">
          <Toggle
            pressed={pressed}
            onPressedChange={setPressed}
            label="Bold"
            name="bold"
          />
        </form>
      );
    };

    render(<Owned />);

    const form = screen.getByTestId<HTMLFormElement>('form');

    const posts = () => {
      const entries = [...new FormData(form).entries()];

      return entries;
    };

    const unpressed = posts();

    await user.click(screen.getByRole('button', { name: 'Bold' }));

    const pressed = posts();

    form.reset();

    const afterReset = posts();
    const drawn = screen.getByRole('button', { name: 'Bold' }).getAttribute('aria-pressed');

    expect(unpressed).toEqual([]);
    expect(pressed).toEqual([['bold', 'on']]);
    expect(drawn).toBe('true');
    expect(afterReset).toEqual(pressed);
  });

  it('posts the value and to the form it is given, and nothing while disabled', () => {
    const toggle = (disabled: boolean): ReactElement => {
      return (
        <>
          <form id="elsewhere" data-testid="form" />
          <Toggle
            pressed
            onPressedChange={vi.fn()}
            label="Bold"
            name="weight"
            value="bold"
            form="elsewhere"
            disabled={disabled}
          />
        </>
      );
    };

    const { rerender } = render(toggle(false));
    const form = screen.getByTestId<HTMLFormElement>('form');
    const enabled = [...new FormData(form).entries()];

    rerender(toggle(true));

    const disabled = [...new FormData(form).entries()];

    expect(enabled).toEqual([['weight', 'bold']]);
    expect(disabled).toEqual([]);
  });

  it('stays as its owner drew it when the owner turns the press down', async () => {
    const user = userEvent.setup();

    render(
      <Toggle
        pressed={false}
        onPressedChange={vi.fn()}
        label="Bold"
      />,
    );

    const control = screen.getByRole('button', { name: 'Bold' });

    await user.click(control);

    const pressed = control.getAttribute('aria-pressed');

    expect(pressed).toBe('false');
  });

  it('posts nothing when nobody named it', () => {
    render(
      <form data-testid="form">
        <Toggle
          pressed
          onPressedChange={vi.fn()}
          label="Bold"
        />
      </form>,
    );

    const form = screen.getByTestId('form');

    expect([...new FormData(form as HTMLFormElement).entries()]).toEqual([]);
  });

  it('draws differently in the flat tier', () => {
    const toggle = (
      <Toggle
        pressed
        onPressedChange={vi.fn()}
        label="Wrap lines"
      />
    );
    const { rerender } = render(toggle);
    const chrome = screen.getByRole('button', { name: 'Wrap lines' }).className;

    rerender(<Material tier="flat">{toggle}</Material>);

    expect(screen.getByRole('button', { name: 'Wrap lines' }).className).not.toBe(chrome);
  });
});
