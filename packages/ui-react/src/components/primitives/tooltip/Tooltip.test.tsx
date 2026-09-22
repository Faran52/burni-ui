import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Tooltip } from './Tooltip.tsx';

describe('Tooltip', () => {
  it('describes the trigger it was hung on', () => {
    render(
      <Tooltip content="Removes the index too" open>
        {(control) => {
          return <button {...control}>Delete</button>;
        }}
      </Tooltip>,
    );

    const trigger = screen.getByRole('button', { name: 'Delete' });

    expect(trigger.getAttribute('aria-describedby')).toBe(screen.getByRole('tooltip').id);
  });

  it('opens on hover once the delay is spent', async () => {
    const user = userEvent.setup();

    render(
      <Tooltip content="Removes the index too" openDelay={0}>
        {(control) => {
          return <button {...control}>Delete</button>;
        }}
      </Tooltip>,
    );
    await user.hover(screen.getByRole('button', { name: 'Delete' }));

    expect((await screen.findByRole('tooltip')).textContent).toBe('Removes the index too');
  });

  it('stays shut while it is disabled', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    render(
      <Tooltip
        content="Removes the index too"
        openDelay={0}
        disabled
        onOpenChange={onOpenChange}
      >
        {(control) => {
          return <button {...control}>Delete</button>;
        }}
      </Tooltip>,
    );
    await user.hover(screen.getByRole('button', { name: 'Delete' }));

    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
