import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Select } from './Select.tsx';

import type { ReactElement } from 'react';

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

describe('Select', () => {
  it('is named and says it is closed before anything opens it', () => {
    render(
      <Select
        options={options}
        value={null}
        onValueChange={vi.fn()}
        label="Agent"
      />,
    );

    expect(screen.getByRole('combobox', { name: 'Agent' }).getAttribute('aria-expanded'))
      .toBe('false');
  });

  it('offers its options once opened', async () => {
    const user = userEvent.setup();

    render(
      <Select
        options={options}
        value={null}
        onValueChange={vi.fn()}
        label="Agent"
      />,
    );
    await user.click(screen.getByRole('combobox', { name: 'Agent' }));

    expect(screen.getByRole('option', { name: 'Codex' })).not.toBeNull();
  });

  it('reports the option a reader chose with the keyboard', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Select
        options={options}
        value={null}
        onValueChange={onValueChange}
        label="Agent"
      />,
    );
    await user.click(screen.getByRole('combobox', { name: 'Agent' }));
    await user.keyboard('{ArrowDown}{Enter}');

    expect(onValueChange).toHaveBeenCalledWith('cc');
  });

  it('is invalid because it holds an error', () => {
    render(
      <Select
        options={options}
        value={null}
        onValueChange={vi.fn()}
        label="Agent"
        error="Pick one."
      />,
    );

    expect(screen.getByRole('combobox', { name: 'Agent' }).getAttribute('aria-invalid'))
      .toBe('true');
  });

  it('posts the chosen value under its name', () => {
    const { container } = render(
      <form>
        <Select
          options={options}
          value="cc"
          onValueChange={vi.fn()}
          label="Agent"
          name="agent"
        />
      </form>,
    );

    expect(new FormData(container.querySelector('form') ?? undefined).getAll('agent')).toEqual(['cc']);
  });

  it('reports null when the form it sits in resets', async () => {
    const onValueChange = vi.fn();
    const field = (value: string | null): ReactElement => {
      return (
        <form>
          <Select
            options={options}
            value={value}
            onValueChange={onValueChange}
            label="Agent"
            name="agent"
          />
        </form>
      );
    };
    const { container, rerender } = render(field(null));

    rerender(field('cc'));
    // Zag starts the machine, and its form listener, a microtask after mount.
    await Promise.resolve();
    container.querySelector('form')?.reset();

    expect(onValueChange).toHaveBeenCalledWith(null);
  });
});
