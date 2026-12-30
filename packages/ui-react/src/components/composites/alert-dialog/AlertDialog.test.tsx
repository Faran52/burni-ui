import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { AlertDialog } from './AlertDialog.tsx';

describe('AlertDialog', () => {
  it('interrupts as an alertdialog, named and described by what it is asking', () => {
    render(
      <AlertDialog
        open
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        title="Delete every session?"
        description="1,284 transcripts and their indexes. This cannot be undone."
        confirmLabel="Delete them"
      />,
    );

    const alert = screen.getByRole('alertdialog', { name: 'Delete every session?' });
    const description = screen.getByText('1,284 transcripts and their indexes. This cannot be undone.');

    const alertDescribedby = alert.getAttribute('aria-describedby');

    expect(alertDescribedby).toBe(description.id);
  });

  it('answers with the action it named', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();

    render(
      <AlertDialog
        open
        onClose={vi.fn()}
        onConfirm={onConfirm}
        title="Delete every session?"
        description="This cannot be undone."
        confirmLabel="Delete them"
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Delete them' }));

    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('will not be dismissed while the answer is in flight', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <AlertDialog
        open
        onClose={onClose}
        onConfirm={vi.fn()}
        title="Delete every session?"
        description="This cannot be undone."
        confirmLabel="Delete them"
        busy
      />,
    );

    await user.keyboard('{Escape}');

    expect(onClose).not.toHaveBeenCalled();
  });

  it('closes on Escape, unless it has to be answered', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    const alert = (dismissable?: boolean) => {
      return (
        <AlertDialog
          open
          onClose={onClose}
          onConfirm={vi.fn()}
          title="Delete every session?"
          description="This cannot be undone."
          confirmLabel="Delete them"
          dismissable={dismissable}
        />
      );
    };

    const { rerender } = render(alert(false));

    await user.keyboard('{Escape}');

    expect(onClose).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onClose).toHaveBeenCalledOnce();

    rerender(alert());
    await user.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('puts a class from the caller on the dialog', () => {
    render(
      <AlertDialog
        open
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        title="Delete every session?"
        description="This cannot be undone."
        confirmLabel="Delete them"
        className="mine"
      />,
    );

    const { classList } = screen.getByRole('alertdialog');

    expect([...classList]).toContain('mine');
  });

  it('names the action, not what it will be doing, until it is busy', () => {
    render(
      <AlertDialog
        open
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        title="Delete every session?"
        description="This cannot be undone."
        confirmLabel="Delete them"
        busyLabel="Deleting"
      />,
    );

    const action = screen.getByRole('button', { name: 'Delete them' });
    const early = screen.queryByRole('button', { name: 'Deleting' });

    const held = action.getAttribute('aria-disabled');

    expect(held).toBeNull();
    expect(early).toBeNull();
  });

  it('says what it is doing while it does it', () => {
    render(
      <AlertDialog
        open
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        title="Delete every session?"
        description="This cannot be undone."
        confirmLabel="Delete them"
        busyLabel="Deleting"
        busy
      />,
    );

    const deletingButtonDisabled = screen.getByRole('button', { name: 'Deleting' }).getAttribute('aria-disabled');

    expect(deletingButtonDisabled).toBe('true');
  });
});
