import {
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Popover } from '../popover/Popover.tsx';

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

    const deleteEverySessionDialog = screen.getByRole('dialog', { name: 'Delete every session' });

    expect(deleteEverySessionDialog).not.toBeNull();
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

    const closeButton = screen.queryByRole('button', { name: 'Close' });

    expect(closeButton).toBeNull();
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

    const isInside = screen.getByRole('dialog', { name: 'Settings' }).contains(panel);

    expect(isInside).toBe(true);
  });

  it('hands focus to the element its caller chose, and says when Escape was pressed', async () => {
    const user = userEvent.setup();
    const onEscapeKeyDown = vi.fn();

    render(
      <Dialog
        open
        onClose={vi.fn()}
        title="Rename"
        initialFocusEl={() => {
          return screen.getByRole('textbox', { name: 'Name' });
        }}
        onEscapeKeyDown={onEscapeKeyDown}
      >
        <button type="button">First</button>
        <input aria-label="Name" />
      </Dialog>,
    );

    const name = screen.getByRole('textbox', { name: 'Name' });

    await waitFor(() => {
      expect(document.activeElement).toBe(name);
    });

    await user.keyboard('{Escape}');

    expect(onEscapeKeyDown).toHaveBeenCalledOnce();
  });

  it('puts its caller\'s id on the dialog, not on the machine', () => {
    render(
      <Dialog
        open
        onClose={vi.fn()}
        title="Rename"
        id="rename"
      >
        Body
      </Dialog>,
    );

    const { id } = screen.getByRole('dialog', { name: 'Rename' });

    expect(id).toBe('rename');
  });

  it('starts an alertdialog on its close button, as the machine chooses', async () => {
    render(
      <Dialog
        open
        onClose={vi.fn()}
        title="Delete"
        variant="tall"
        role="alertdialog"
      >
        <button type="button">First</button>
      </Dialog>,
    );

    const close = screen.getByRole('button', { name: 'Close' });

    await waitFor(() => {
      expect(document.activeElement).toBe(close);
    });
  });

  it('reports no close while its caller opens and closes it', () => {
    const onClose = vi.fn();

    const dialog = (open: boolean) => {
      return (
        <Dialog
          open={open}
          onClose={onClose}
          title="Rename"
        >
          Body
        </Dialog>
      );
    };

    const { rerender } = render(dialog(false));

    rerender(dialog(true));
    rerender(dialog(false));

    expect(onClose).not.toHaveBeenCalled();
  });

  it('tells a reader that the page behind it is out of reach', () => {
    render(
      <Dialog
        open
        title="Delete"
        onClose={vi.fn()}
      >
        Body
      </Dialog>,
    );

    const modal = screen.getByRole('dialog', { name: 'Delete' }).getAttribute('aria-modal');

    expect(modal).toBe('true');
  });
});
