import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Listbox } from './Listbox.tsx';

const options = [
  {
    value: 'opus',
    label: 'Opus',
    group: 'Anthropic',
  },
  {
    value: 'sonnet',
    label: 'Sonnet',
    group: 'Anthropic',
  },
  {
    value: 'haiku',
    label: 'Haiku',
    group: 'Anthropic',
    disabled: true,
  },
];

describe('Listbox', () => {
  it('is a listbox named by its label', () => {
    render(
      <Listbox
        options={options}
        value={[]}
        onValueChange={vi.fn()}
        label="Models"
      />,
    );

    const modelsListbox = screen.getByRole('listbox', { name: 'Models' });

    expect(modelsListbox).not.toBeNull();
  });

  it('lists options that belong to no group', () => {
    const listboxOptions = [{
      value: 'opus',
      label: 'Opus',
    }, {
      value: 'sonnet',
      label: 'Sonnet',
    }];

    render(
      <Listbox
        options={listboxOptions}
        value={[]}
        onValueChange={vi.fn()}
        label="Models"
      />,
    );

    const optionsAfter = screen.getAllByRole('option');

    expect(optionsAfter).toHaveLength(2);
  });

  it('says the whole list is disabled, not only each option', () => {
    render(
      <Listbox
        options={options}
        value={[]}
        onValueChange={vi.fn()}
        label="Models"
        disabled
      />,
    );

    const listboxDisabled = screen.getByRole('listbox').getAttribute('aria-disabled');

    expect(listboxDisabled).toBe('true');
  });

  it('reports the option a reader chose', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Listbox
        options={options}
        value={[]}
        onValueChange={onValueChange}
        label="Models"
      />,
    );

    await user.click(screen.getByRole('option', { name: 'Sonnet' }));

    expect(onValueChange).toHaveBeenCalledWith(['sonnet']);
  });

  it('keeps the one already chosen when the mode allows many', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    const value = ['opus'];

    render(
      <Listbox
        options={options}
        value={value}
        onValueChange={onValueChange}
        label="Models"
        selectionMode="multiple"
      />,
    );

    await user.click(screen.getByRole('option', { name: 'Sonnet' }));

    expect(onValueChange).toHaveBeenCalledWith(['opus', 'sonnet']);
  });

  it('replaces the one already chosen when only one may be', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    const value = ['opus'];

    render(
      <Listbox
        options={options}
        value={value}
        onValueChange={onValueChange}
        label="Models"
      />,
    );

    await user.click(screen.getByRole('option', { name: 'Sonnet' }));

    expect(onValueChange).toHaveBeenCalledWith(['sonnet']);
  });

  it('marks the chosen option as selected, which is what a reader is told', () => {
    const value = ['opus'];

    render(
      <Listbox
        options={options}
        value={value}
        onValueChange={vi.fn()}
        label="Models"
      />,
    );

    const opusOptionSelected = screen.getByRole('option', { name: 'Opus' }).getAttribute('aria-selected');

    expect(opusOptionSelected).toBe('true');
  });

  it('wraps a run of options in the group they carry', () => {
    render(
      <Listbox
        options={options}
        value={[]}
        onValueChange={vi.fn()}
        label="Models"
      />,
    );

    const anthropicGroup = screen.getByRole('group', { name: 'Anthropic' });

    expect(anthropicGroup).not.toBeNull();
  });

  it('gives a group that reappears an id of its own, not the name shared with the first run', () => {
    const listboxOptions = [
      ...options,
      {
        value: 'local',
        label: 'Local runner',
        group: 'On this machine',
      },
      {
        value: 'opus-legacy',
        label: 'Opus 4',
        group: 'Anthropic',
      },
    ];

    render(
      <Listbox
        options={listboxOptions}
        value={[]}
        onValueChange={vi.fn()}
        label="Models"
      />,
    );

    const ids = screen.getAllByRole('group', { name: 'Anthropic' })
      .map((group) => {
        return group.id;
      });

    expect(new Set(ids).size).toBe(2);
  });

  it('will not choose an option that was disabled', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Listbox
        options={options}
        value={[]}
        onValueChange={onValueChange}
        label="Models"
      />,
    );

    await user.click(screen.getByRole('option', { name: 'Haiku' }));

    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('walks the options with an arrow, which the role promises', async () => {
    const user = userEvent.setup();
    const onHighlightChange = vi.fn();

    render(
      <Listbox
        options={options}
        value={[]}
        onValueChange={vi.fn()}
        label="Models"
        onHighlightChange={onHighlightChange}
      />,
    );

    await user.click(screen.getByRole('option', { name: 'Opus' }));
    await user.keyboard('{ArrowDown}');

    expect(onHighlightChange).toHaveBeenLastCalledWith('sonnet');
  });

  it('highlights the option under the pointer', async () => {
    const onHighlightChange = vi.fn();

    render(
      <Listbox
        options={options}
        value={[]}
        onValueChange={vi.fn()}
        onHighlightChange={onHighlightChange}
        label="Theme"
      />,
    );

    const [, second] = screen.getAllByRole('option');

    if (second !== undefined) {
      await userEvent.hover(second);
    }

    expect(onHighlightChange).toHaveBeenCalledOnce();
  });

  it('reports the option that was chosen', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const value: string[] = [];

    render(
      <Listbox
        options={options}
        value={value}
        onValueChange={vi.fn()}
        onSelect={onSelect}
        label="Model"
      />,
    );

    await user.click(screen.getByRole('option', { name: 'Opus' }));

    expect(onSelect.mock.calls).toEqual([['opus']]);
  });

  it('draws the options of no group beside those of one, all on two lines when one has a detail', () => {
    const mixed = [
      {
        value: 'auto',
        label: 'Auto',
      },
      {
        value: 'opus',
        label: 'Opus',
        detail: 'Slowest',
        group: 'Anthropic',
      },
    ];
    const value: string[] = [];

    const { container } = render(
      <Listbox
        options={mixed}
        value={value}
        onValueChange={vi.fn()}
        label="Model"
      />,
    );

    const details = [...container.querySelectorAll('.burni-option__detail')]
      .map((line) => {
        return line.textContent;
      });

    const groups = screen.getAllByRole('group');

    expect(details).toEqual(['\u00a0', 'Slowest']);
    expect(groups).toHaveLength(1);
  });
});
