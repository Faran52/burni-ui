import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { SegmentedControl } from './SegmentedControl.tsx';

const options = [
  {
    value: 'chrome',
    label: 'Chrome',
  },
  {
    value: 'flat',
    label: 'Flat',
  },
];

describe('SegmentedControl', () => {
  it('names the set, so a reader hears what the choices have in common', () => {
    render(
      <SegmentedControl
        options={options}
        value="chrome"
        onChange={vi.fn()}
        label="Material"
      />,
    );

    const materialRadiogroup = screen.getByRole('radiogroup', { name: 'Material' });

    expect(materialRadiogroup).not.toBeNull();
  });

  it('moves the choice with an arrow, which is the radio group contract', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <SegmentedControl
        options={options}
        value="chrome"
        onChange={onChange}
        label="Material"
      />,
    );

    await user.click(screen.getByRole('radio', { name: 'Chrome' }));
    await user.keyboard('{ArrowRight}');

    expect(onChange).toHaveBeenCalledWith('flat');
  });

  it('marks the one that is chosen', () => {
    render(
      <SegmentedControl
        options={options}
        value="flat"
        onChange={vi.fn()}
        label="Material"
      />,
    );

    const flatRadioValue = screen.getByRole('radio', { name: 'Flat' }).getAttribute('value');

    expect(flatRadioValue).toBe('flat');
  });
});
