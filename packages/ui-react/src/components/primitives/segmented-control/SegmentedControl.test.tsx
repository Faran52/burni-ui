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
        onValueChange={vi.fn()}
        label="Material"
      />,
    );

    const materialRadiogroup = screen.getByRole('radiogroup', { name: 'Material' });

    expect(materialRadiogroup).not.toBeNull();
  });

  it('moves the choice with an arrow, which is the radio group contract', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <SegmentedControl
        options={options}
        value="chrome"
        onValueChange={onValueChange}
        label="Material"
      />,
    );

    await user.click(screen.getByRole('radio', { name: 'Chrome' }));
    await user.keyboard('{ArrowRight}');

    expect(onValueChange).toHaveBeenCalledWith('flat');
  });

  it('marks the one that is chosen', () => {
    render(
      <SegmentedControl
        options={options}
        value="flat"
        onValueChange={vi.fn()}
        label="Material"
      />,
    );

    const chosen = screen.getByRole<HTMLInputElement>('radio', { checked: true });

    expect(chosen.value).toBe('flat');
  });

  it('stays where it is while it is disabled, and takes no focus', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <SegmentedControl
        options={options}
        value="chrome"
        onValueChange={onValueChange}
        label="Material"
        disabled
      />,
    );

    await user.click(screen.getByText('Flat'));
    await user.tab();

    expect(onValueChange).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(document.body);
  });
});
