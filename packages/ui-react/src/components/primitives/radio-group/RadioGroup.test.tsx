import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { RadioGroup } from './RadioGroup.tsx';

const OPTIONS = [
  {
    value: 'off',
    label: 'Never',
  },
  {
    value: 'daily',
    label: 'Once a day',
  },
  {
    value: 'live',
    label: 'As it happens',
    disabled: true,
  },
];

describe('RadioGroup', () => {
  it('is a radiogroup named by its label, holding one checked radio', () => {
    render(
      <RadioGroup
        options={OPTIONS}
        value="daily"
        onValueChange={vi.fn()}
        label="Digest"
      />,
    );

    expect(screen.getByRole('radiogroup', { name: 'Digest' })).not.toBeNull();
    expect(screen.getByRole('radio', {
      name: 'Once a day',
      checked: true,
    })).not.toBeNull();
  });

  it('reports the value it is moving to', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <RadioGroup
        options={OPTIONS}
        value="off"
        onValueChange={onValueChange}
        label="Digest"
      />,
    );
    await user.click(screen.getByRole('radio', { name: 'Once a day' }));

    expect(onValueChange).toHaveBeenCalledWith('daily');
  });

  it('will not move to an option its caller disabled', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <RadioGroup
        options={OPTIONS}
        value="off"
        onValueChange={onValueChange}
        label="Digest"
      />,
    );
    await user.click(screen.getByRole('radio', { name: 'As it happens' }));

    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('posts under the name it was given', () => {
    render(
      <RadioGroup
        options={OPTIONS}
        value="daily"
        onValueChange={vi.fn()}
        label="Digest"
        name="digest"
      />,
    );

    expect(screen.getByRole('radio', { name: 'Once a day' }).getAttribute('name')).toBe('digest');
  });

  it('is invalid down to each radio, and points at the error it renders', () => {
    render(
      <RadioGroup
        options={OPTIONS}
        value={null}
        onValueChange={vi.fn()}
        label="Digest"
        error="Pick one."
      />,
    );

    const group = screen.getByRole('radiogroup', { name: 'Digest' });
    const alert = screen.getByRole('alert');

    expect(group.getAttribute('aria-invalid')).toBe('true');
    expect(group.getAttribute('aria-errormessage')).toBe(alert.id);
    expect(screen.getByRole('radio', { name: 'Never' }).getAttribute('aria-invalid')).toBe('true');
  });
});
