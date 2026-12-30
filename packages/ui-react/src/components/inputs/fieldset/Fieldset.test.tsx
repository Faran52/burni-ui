import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Listbox } from '../listbox/Listbox.tsx';

import { Fieldset } from './Fieldset.tsx';

const RANGES = [
  {
    value: 'day',
    label: 'Day',
  },
  {
    value: 'week',
    label: 'Week',
  },
];

describe('Fieldset', () => {
  it('names the set, and describes it with its hint', () => {
    render(<Fieldset label="Address" hint="Where the parcel goes">Fields</Fieldset>);

    const group = screen.getByRole('group', { name: 'Address' });
    const hint = screen.getByText('Where the parcel goes');

    const describedBy = group.getAttribute('aria-describedby');
    const invalid = group.getAttribute('aria-invalid');

    expect(describedBy).toBe(hint.id);
    expect(invalid).toBeNull();
  });

  it('is invalid when it has an error', () => {
    render(<Fieldset label="Address" error="No courier goes there">Fields</Fieldset>);

    const group = screen.getByRole('group', { name: 'Address' });
    const error = screen.getByRole('alert');

    const invalid = group.getAttribute('aria-invalid');
    const errorMessage = group.getAttribute('aria-errormessage');

    expect(invalid).toBe('true');
    expect(errorMessage).toBe(error.id);
  });

  it.each([false, true])('reaches a list the browser leaves enabled, nested: %s', async (nested) => {
    const onValueChange = vi.fn();
    const list = (
      <Listbox
        label="Range"
        options={RANGES}
        value={[]}
        onValueChange={onValueChange}
      />
    );

    render(
      <Fieldset label="Address" disabled>
        {nested ? <Fieldset label="Times">{list}</Fieldset> : list}
      </Fieldset>,
    );

    const locked = screen.getByRole('listbox')
      .getAttribute('aria-disabled');

    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}{Enter}');

    expect(locked).toBe('true');
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
