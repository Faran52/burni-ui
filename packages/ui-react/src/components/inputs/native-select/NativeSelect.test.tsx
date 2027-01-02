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

  it('posts its value under its name, with the form it is handed', () => {
    render(
      <>
        <form id="trip" aria-label="Trip" />
        <NativeSelect
          options={options}
          value="b"
          onValueChange={vi.fn()}
          label="Runs"
          name="run"
          form="trip"
        />
      </>,
    );

    const posted = new FormData(screen.getByRole<HTMLFormElement>('form', { name: 'Trip' }));

    expect([...posted]).toEqual([['run', 'b']]);
  });

  it('holds its form back while it is required and empty', () => {
    render(
      <form aria-label="Trip">
        <NativeSelect
          options={options}
          value={null}
          onValueChange={vi.fn()}
          label="Runs"
          name="run"
          required
        />
      </form>,
    );

    const form = screen.getByRole<HTMLFormElement>('form', { name: 'Trip' });
    const complete = form.checkValidity();

    expect(complete).toBe(false);
  });

  it('goes back to the owner\'s choice when its form is reset', () => {
    const months = [
      {
        value: 'may',
        label: 'May',
      },
      {
        value: 'june',
        label: 'June',
      },
    ];

    render(
      <NativeSelect
        label="Month"
        value="june"
        onValueChange={vi.fn()}
        options={months}
      />,
    );

    const returned = screen.getAllByRole('option')
      .map((option) => {
        const initial = option instanceof HTMLOptionElement && option.defaultSelected;

        return initial;
      });

    expect(returned).toEqual([false, true]);
  });

  it('shows the placeholder only until something is chosen', () => {
    const { rerender } = render(
      <NativeSelect
        options={options}
        value={null}
        onValueChange={vi.fn()}
        label="Runs"
        placeholder="Pick a run"
      />,
    );

    const offered = screen.queryByText('Pick a run');

    expect(offered).not.toBeNull();

    rerender(
      <NativeSelect
        options={options}
        value="a"
        onValueChange={vi.fn()}
        label="Runs"
        placeholder="Pick a run"
      />,
    );

    const left = screen.queryByText('Pick a run');

    expect(left).toBeNull();
  });
});
