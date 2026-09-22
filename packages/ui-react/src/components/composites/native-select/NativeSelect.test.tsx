import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { NativeSelect } from './NativeSelect.tsx';

const options = [
  {
    value: 'a',
    label: 'Loose one',
  },
  {
    value: 'b',
    label: 'Grouped',
    group: 'Group',
  },
  {
    value: 'c',
    label: 'Loose two',
  },
];

describe('NativeSelect', () => {
  it('keeps both ungrouped stretches when a group sits between them', () => {
    render(
      <NativeSelect
        options={options}
        value={null}
        onValueChange={vi.fn()}
        label="Runs"
      />,
    );

    expect(screen.getByRole('option', { name: 'Loose one' })).not.toBeNull();
    expect(screen.getByRole('option', { name: 'Loose two' })).not.toBeNull();
  });

  it('is invalid because it was handed an error', () => {
    render(
      <NativeSelect
        options={options}
        value={null}
        onValueChange={vi.fn()}
        label="Runs"
        error="Pick one."
      />,
    );

    expect(screen.getByRole('combobox', { name: 'Runs' }).getAttribute('aria-invalid')).toBe('true');
  });

  it('reports the value a reader chose', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <NativeSelect
        options={options}
        value={null}
        onValueChange={onValueChange}
        label="Runs"
      />,
    );
    await user.selectOptions(screen.getByRole('combobox', { name: 'Runs' }), 'a');

    expect(onValueChange).toHaveBeenCalledWith('a');
  });
});
