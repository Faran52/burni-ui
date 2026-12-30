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

    const agentComboboxExpanded = screen.getByRole('combobox', { name: 'Agent' }).getAttribute('aria-expanded');

    expect(agentComboboxExpanded)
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

    const codexOption = screen.getByRole('option', { name: 'Codex' });

    expect(codexOption).not.toBeNull();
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
    await user.keyboard('{ArrowDown}');

    // Zag 1.49 reads the lit row from React's last render, which a loaded machine draws late.
    await vi.waitFor(() => {
      const lit = document.querySelector('[data-highlighted]')?.textContent;

      expect(lit).toBe('Claude Code');
    });

    await user.keyboard('{Enter}');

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

    const agentComboboxInvalid = screen.getByRole('combobox', { name: 'Agent' }).getAttribute('aria-invalid');

    expect(agentComboboxInvalid)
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

    const submittedAgent = new FormData(container.querySelector('form') ?? undefined).getAll('agent');

    expect(submittedAgent).toEqual(['cc']);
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

    container
      .querySelector('form')
      ?.reset();

    expect(onValueChange).toHaveBeenCalledWith(null);
  });

  it('posts with the form it was told about, and says when its list opens', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const options = [
      {
        value: 'codex',
        label: 'Codex',
      },
    ];

    render(
      <>
        <form id="filters" />
        <Select
          options={options}
          value="codex"
          onValueChange={vi.fn()}
          label="Agent"
          name="agent"
          form="filters"
          onOpenChange={onOpenChange}
        />
      </>,
    );

    const form = document.querySelector<HTMLFormElement>('#filters');
    const posted = form === null ? undefined : new FormData(form).get('agent');

    expect(posted).toBe('codex');

    await user.click(screen.getByRole('combobox', { name: 'Agent' }));

    expect(onOpenChange).toHaveBeenCalledWith(true);
  });
});
