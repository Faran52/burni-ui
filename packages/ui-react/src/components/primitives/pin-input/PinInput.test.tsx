import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { PinInput } from './PinInput.tsx';

describe('PinInput', () => {
  it('is a group named by its label, holding one cell per digit', () => {
    render(
      <PinInput
        value={['', '', '', '']}
        onValueChange={vi.fn()}
        count={4}
        label="Verification code"
      />,
    );

    expect(screen.getByRole('group', { name: 'Verification code' })).not.toBeNull();
    expect(screen.getAllByRole('textbox')).toHaveLength(4);
  });

  it('names each cell by its place in the run', () => {
    render(
      <PinInput
        value={['', '', '', '']}
        onValueChange={vi.fn()}
        count={4}
        label="Verification code"
      />,
    );

    expect(screen.getByRole('textbox', { name: 'pin code 3 of 4' })).not.toBeNull();
  });

  it('hands back the whole run, not the cell that changed', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <PinInput
        value={['1', '', '', '']}
        onValueChange={onValueChange}
        count={4}
        label="Verification code"
      />,
    );
    await user.type(screen.getByRole('textbox', { name: 'pin code 2 of 4' }), '7');

    expect(onValueChange).toHaveBeenCalledWith(['1', '7', '', '']);
  });

  it('says when the last cell lands, which is the only moment worth acting on', () => {
    const onValueComplete = vi.fn();
    const { rerender } = render(
      <PinInput
        value={['1', '2', '3', '']}
        onValueChange={vi.fn()}
        onValueComplete={onValueComplete}
        count={4}
        label="Verification code"
      />,
    );

    rerender(
      <PinInput
        value={['1', '2', '3', '4']}
        onValueChange={vi.fn()}
        onValueComplete={onValueComplete}
        count={4}
        label="Verification code"
      />,
    );

    expect(onValueComplete).toHaveBeenCalledWith(['1', '2', '3', '4']);
  });

  it('masks the cells when asked, so a shoulder reads nothing', () => {
    render(
      <PinInput
        value={['1', '2', '3', '4']}
        onValueChange={vi.fn()}
        count={4}
        label="Verification code"
        mask
      />,
    );

    expect(screen.queryAllByRole('textbox')).toHaveLength(0);
  });

  it('posts the run as one string under the name it was given', () => {
    const { container } = render(
      <PinInput
        value={['1', '2', '3', '4']}
        onValueChange={vi.fn()}
        count={4}
        label="Verification code"
        name="code"
      />,
    );

    const hidden = container.querySelector('input[name="code"]');

    expect(hidden?.getAttribute('value')).toBe('1234');
  });

  it('is invalid and points at the error it renders', () => {
    render(
      <PinInput
        value={['1', '2', '3', '4']}
        onValueChange={vi.fn()}
        count={4}
        label="Verification code"
        error="That code has expired."
      />,
    );

    const group = screen.getByRole('group', { name: 'Verification code' });
    const alert = screen.getByRole('alert');

    expect(group.getAttribute('aria-invalid')).toBe('true');
    expect(group.getAttribute('aria-errormessage')).toBe(alert.id);
  });
});
