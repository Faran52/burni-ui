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

    const looseOneOption = screen.getByRole('option', { name: 'Loose one' });

    expect(looseOneOption).not.toBeNull();

    const looseTwoOption = screen.getByRole('option', { name: 'Loose two' });

    expect(looseTwoOption).not.toBeNull();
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

    const runsComboboxInvalid = screen.getByRole('combobox', { name: 'Runs' }).getAttribute('aria-invalid');

    expect(runsComboboxInvalid).toBe('true');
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
