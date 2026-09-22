import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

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
});
