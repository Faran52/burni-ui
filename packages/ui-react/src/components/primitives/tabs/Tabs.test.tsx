import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Tabs } from './Tabs.tsx';

const items = [
  {
    value: 'all',
    label: 'All',
  },
  {
    value: 'mine',
    label: 'Mine',
  },
  {
    value: 'shared',
    label: 'Shared',
  },
];

describe('Tabs', () => {
  it('names the strip, so two on one page are told apart', () => {
    render(
      <Tabs
        items={items}
        value="all"
        onChange={vi.fn()}
        label="Scope"
      />,
    );

    expect(screen.getByRole('tablist', { name: 'Scope' })).not.toBeNull();
  });

  it('moves selection with an arrow, because the role promises it', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <Tabs
        items={items}
        value="all"
        onChange={onChange}
        label="Scope"
      />,
    );
    await user.click(screen.getByRole('tab', { name: 'All' }));
    await user.keyboard('{ArrowRight}');

    expect(onChange).toHaveBeenCalledWith('mine');
  });

  it('waits for a press when activation is manual', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <Tabs
        items={items}
        value="all"
        onChange={onChange}
        label="Scope"
        activationMode="manual"
      />,
    );
    await user.click(screen.getByRole('tab', { name: 'All' }));
    await user.keyboard('{ArrowRight}');

    expect(onChange).not.toHaveBeenCalled();

    await user.keyboard('{Enter}');

    expect(onChange).toHaveBeenCalledWith('mine');
  });
});
