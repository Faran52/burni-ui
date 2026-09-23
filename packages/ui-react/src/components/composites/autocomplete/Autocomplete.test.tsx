import {
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Autocomplete } from './Autocomplete.tsx';

import type { FC } from 'react';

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

const Owner: FC<{ readonly onValueChange: (value: string | null) => void }> = ({ onValueChange }) => {
  const [value, setValue] = useState<string | null>(null);

  return (
    <form data-testid="form">
      <Autocomplete
        options={options}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          onValueChange(next);
        }}
        label="Find"
        name="agent"
      />
    </form>
  );
};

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

  it('posts what it holds under its name', () => {
    render(
      <form data-testid="form">
        <Autocomplete
          options={options}
          value="cc"
          onValueChange={vi.fn()}
          label="Find"
          name="agent"
        />
      </form>,
    );

    const form = screen.getByTestId<HTMLFormElement>('form');

    expect(new FormData(form).get('agent')).toBe('Claude Code');
  });

  it('reports the value moving back to null when the form it lives in resets', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(<Owner onValueChange={onValueChange} />);
    await user.click(screen.getByRole('combobox', { name: 'Find' }));
    await user.keyboard('{ArrowDown}{Enter}');
    onValueChange.mockClear();

    const form = screen.getByTestId<HTMLFormElement>('form');
    form.reset();

    await waitFor(() => {
      expect(onValueChange).toHaveBeenCalledWith(null);
    });
  });
});
