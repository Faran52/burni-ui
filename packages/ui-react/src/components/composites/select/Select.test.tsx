import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Select } from './Select.tsx';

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
});
