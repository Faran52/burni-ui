import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Autocomplete } from './Autocomplete.tsx';

const options = [
  {
    value: 'cc',
    label: 'Claude Code',
  },
  {
    value: 'cx',
    label: 'Codex',
  },
];

describe('Autocomplete', () => {
  it('is a combobox named by its label', () => {
    render(
      <Autocomplete
        options={options}
        value={null}
        onValueChange={vi.fn()}
        label="Find"
      />,
    );

    expect(screen.getByRole('combobox', { name: 'Find' })).not.toBeNull();
  });

  it('hands what was typed to the caller, so the list can be remote', async () => {
    const user = userEvent.setup();
    const onInputChange = vi.fn();

    render(
      <Autocomplete
        options={options}
        value={null}
        onValueChange={vi.fn()}
        onInputChange={onInputChange}
        label="Find"
      />,
    );
    await user.type(screen.getByRole('combobox', { name: 'Find' }), 'co');

    expect(onInputChange).toHaveBeenCalledWith('co');
  });

  it('says why the list is empty rather than showing an empty one', async () => {
    const user = userEvent.setup();

    render(
      <Autocomplete
        options={[]}
        value={null}
        onValueChange={vi.fn()}
        label="Find"
        emptyLabel="No matches"
      />,
    );
    await user.click(screen.getByRole('combobox', { name: 'Find' }));

    expect(screen.getByText('No matches')).not.toBeNull();
  });

  it('offers what was typed as a row, because a row is something to choose', async () => {
    const user = userEvent.setup();

    render(
      <Autocomplete
        options={options}
        value={null}
        onValueChange={vi.fn()}
        label="Find"
        allowCustom
        createLabel={(text) => {
          return `Add ${text}`;
        }}
      />,
    );
    await user.type(screen.getByRole('combobox', { name: 'Find' }), 'Zed');

    expect(screen.getByText('Add Zed')).not.toBeNull();
  });

  it('is invalid because it holds an error', () => {
    render(
      <Autocomplete
        options={options}
        value={null}
        onValueChange={vi.fn()}
        label="Find"
        error="Not a known agent."
      />,
    );

    expect(screen.getByRole('combobox', { name: 'Find' }).getAttribute('aria-invalid')).toBe('true');
  });
});
