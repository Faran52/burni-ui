import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type ReactElement, StrictMode } from 'react';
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

    const findCombobox = screen.getByRole('combobox', { name: 'Find' });

    expect(findCombobox).not.toBeNull();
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

    const noMatchesText = screen.getByText('No matches');

    expect(noMatchesText).not.toBeNull();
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

    const addZedText = screen.getByText('Add Zed');

    expect(addZedText).not.toBeNull();
  });

  it('scrolls a windowed list to the row offering what was typed', async () => {
    const user = userEvent.setup();
    const scroll = vi.spyOn(HTMLElement.prototype, 'scrollIntoView');

    render(
      <Autocomplete
        options={options}
        value={null}
        onValueChange={vi.fn()}
        label="Find"
        allowCustom
        async
      />,
    );

    await user.type(screen.getByRole('combobox', { name: 'Find' }), 'Zed');
    // Up from nothing lands on the last row, which is the one offering what was typed.
    await user.keyboard('{ArrowUp}');

    await vi.waitFor(() => {
      expect(scroll).toHaveBeenCalled();
    });

    scroll.mockRestore();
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

    const findComboboxInvalid = screen.getByRole('combobox', { name: 'Find' }).getAttribute('aria-invalid');

    expect(findComboboxInvalid).toBe('true');
  });

  it('posts the value, not its label, under its name', () => {
    const { container } = render(
      <form>
        <Autocomplete
          options={options}
          value="cc"
          onValueChange={vi.fn()}
          label="Find"
          name="agent"
        />
      </form>,
    );

    const submittedAgent = new FormData(container.querySelector('form') ?? undefined).getAll('agent');

    expect(submittedAgent).toEqual(['cc']);
  });

  it('posts to a form it stands outside of', () => {
    const { container } = render(
      <>
        <form id="search" />
        <Autocomplete
          options={options}
          value="cc"
          onValueChange={vi.fn()}
          label="Find"
          name="agent"
          form="search"
        />
      </>,
    );

    const submittedAgent = new FormData(container.querySelector('form') ?? undefined).getAll('agent');

    expect(submittedAgent).toEqual(['cc']);
  });

  it('reports null when the form it sits in resets', async () => {
    const onValueChange = vi.fn();

    const field = (value: string | null): ReactElement => {
      return (
        <form>
          <Autocomplete
            options={options}
            value={value}
            onValueChange={onValueChange}
            label="Find"
            name="agent"
          />
        </form>
      );
    };

    const { container, rerender } = render(field(null));

    rerender(field('cc'));

    container
      .querySelector('form')
      ?.reset();

    await vi.waitFor(() => {
      expect(onValueChange).toHaveBeenCalledWith(null);
    });
  });

  it('opens on a click when told to, and says so', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const options = [
      {
        value: 'codex',
        label: 'Codex',
      },
    ];

    render(
      <Autocomplete
        options={options}
        value={null}
        onValueChange={vi.fn()}
        label="Agent"
        openOnClick
        onOpenChange={onOpenChange}
      />,
    );

    await user.click(screen.getByRole('combobox', { name: 'Agent' }));

    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it('does not offer to add what it already has, however it is typed', async () => {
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

    await user.type(screen.getByRole('combobox', { name: 'Find' }), 'codex');

    const names = screen.getAllByRole('option')
      .map((row) => {
        return row.textContent;
      });

    expect(names).toEqual(['Claude Code', 'Codex']);
  });

  it('reports one reset once, where its page draws every part twice', async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <StrictMode>
        <form>
          <Autocomplete
            options={options}
            value="cc"
            onValueChange={onValueChange}
            label="Find"
            name="agent"
          />
        </form>
      </StrictMode>,
    );

    container
      .querySelector('form')
      ?.reset();

    await vi.waitFor(() => {
      expect(onValueChange).toHaveBeenCalled();
    });

    expect(onValueChange.mock.calls).toEqual([[null]]);
  });
});
