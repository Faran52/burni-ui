import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { NumberInput } from './NumberInput.tsx';

describe('NumberInput', () => {
  it('is a spinbutton named by its label, carrying the range it moves in', () => {
    render(
      <NumberInput
        value="40"
        onValueChange={vi.fn()}
        label="Concurrency"
        min={1}
        max={64}
      />,
    );

    const control = screen.getByRole('spinbutton', { name: 'Concurrency' });

    expect(control.getAttribute('aria-valuenow')).toBe('40');
    expect(control.getAttribute('aria-valuemin')).toBe('1');
    expect(control.getAttribute('aria-valuemax')).toBe('64');
  });

  it('steps by the step it was given, on an arrow', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <NumberInput
        value="40"
        onValueChange={onValueChange}
        label="Concurrency"
        step={5}
      />,
    );
    await user.click(screen.getByRole('spinbutton', { name: 'Concurrency' }));
    await user.keyboard('{ArrowUp}');

    expect(onValueChange).toHaveBeenCalledWith({
      value: '45',
      valueAsNumber: 45,
    });
  });

  it('steps from the trigger the pointer can reach', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <NumberInput
        value="40"
        onValueChange={onValueChange}
        label="Concurrency"
        decrementLabel="One fewer"
      />,
    );
    await user.click(screen.getByRole('button', { name: 'One fewer' }));

    expect(onValueChange).toHaveBeenCalledWith({
      value: '39',
      valueAsNumber: 39,
    });
  });

  it('offers no step past the end of its range', () => {
    render(
      <NumberInput
        value="64"
        onValueChange={vi.fn()}
        label="Concurrency"
        min={1}
        max={64}
        incrementLabel="One more"
      />,
    );

    expect(screen.getByRole('button', { name: 'One more' }).hasAttribute('disabled')).toBe(true);
  });

  it('posts under the name it was given', () => {
    render(
      <NumberInput
        value="40"
        onValueChange={vi.fn()}
        label="Concurrency"
        name="concurrency"
      />,
    );

    expect(screen.getByRole('spinbutton').getAttribute('name')).toBe('concurrency');
  });

  it('is invalid and points at the error it renders', () => {
    render(
      <NumberInput
        value="0"
        onValueChange={vi.fn()}
        label="Concurrency"
        error="At least one worker is needed."
      />,
    );

    const control = screen.getByRole('spinbutton');
    const alert = screen.getByRole('alert');

    expect(control.getAttribute('aria-invalid')).toBe('true');
    expect(control.getAttribute('aria-errormessage')).toBe(alert.id);
  });
});
