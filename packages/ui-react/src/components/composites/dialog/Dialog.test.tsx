import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Popover } from '@primitives/popover/Popover.tsx';

import { Dialog } from './Dialog.tsx';

describe('Dialog', () => {
  it('is named by the title it was given, even when it draws it for a reader only', () => {
    render(
      <Dialog
        open
        onClose={vi.fn()}
        title="Delete every session"
        hideTitle
      >
        Body
      </Dialog>,
    );

    expect(screen.getByRole('dialog', { name: 'Delete every session' })).not.toBeNull();
  });

  it('closes on Escape', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <Dialog
        open
        onClose={onClose}
        title="Delete"
      >
        Body
      </Dialog>,
    );
    await user.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('will not close on Escape when it must be answered', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <Dialog
        open
        onClose={onClose}
        title="Delete"
        dismissable={false}
      >
        Body
      </Dialog>,
    );
    await user.keyboard('{Escape}');

    expect(onClose).not.toHaveBeenCalled();
  });
  it('gives a tall dialog a close button that closes it', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <Dialog
        open
        onClose={onClose}
        title="Settings"
        variant="tall"
      >
        Body
      </Dialog>,
    );
    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('offers no way out of a tall dialog that must be answered', () => {
    render(
      <Dialog
        open
        onClose={vi.fn()}
        title="Settings"
        variant="tall"
        dismissable={false}
      >
        Body
      </Dialog>,
    );

    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
  });

  it('keeps a popup opened inside it within its content, where its modal effects cannot hide it', async () => {
    const user = userEvent.setup();

    render(
      <Dialog
        open
        onClose={vi.fn()}
        title="Settings"
      >
        <Popover
          trigger="Filters"
          title="Filter runs"
        >
          Body
        </Popover>
      </Dialog>,
    );
    await user.click(screen.getByRole('button', { name: 'Filters' }));

    const panel = await screen.findByRole('dialog', { name: 'Filter runs' });

    expect(screen.getByRole('dialog', { name: 'Settings' }).contains(panel)).toBe(true);
  });
});
