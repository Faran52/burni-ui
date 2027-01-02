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

import { ToastProvider, useToast } from './ToastProvider.tsx';

import type { ToastRequest } from '@burni-ui/design';
import type { FC } from 'react';

type PusherProps = Pick<ToastRequest, 'detail' | 'action' | 'onAction'>;

const Pusher: FC<PusherProps> = (request) => {
  const toast = useToast();

  return (
    <>
      <button
        type="button"
        onClick={() => {
          toast.push({
            ...request,
            text: 'Indexed',
            tone: 'warn',
          });
        }}
      >
        Push
      </button>
      <button
        type="button"
        onClick={() => {
          toast.dismiss();
        }}
      >
        Dismiss all
      </button>
    </>
  );
};

describe('Toast', () => {
  it('says nothing until something is pushed', () => {
    render(<ToastProvider><Pusher /></ToastProvider>);

    const indexedText = screen.queryByText('Indexed');

    expect(indexedText).toBeNull();
  });

  it('announces what it was handed', async () => {
    const user = userEvent.setup();

    render(<ToastProvider><Pusher /></ToastProvider>);
    await user.click(screen.getByRole('button', { name: 'Push' }));

    const indexedText = screen.getByText('Indexed');

    expect(indexedText).not.toBeNull();
  });

  it('draws the detail and an action that runs when pressed', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();

    render(
      <ToastProvider>
        <Pusher
          detail="1,284 sessions"
          action="Undo"
          onAction={onAction}
        />
      </ToastProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Push' }));

    const detail = screen.getByText('1,284 sessions');

    expect(detail).not.toBeNull();

    await user.click(screen.getByRole('button', { name: 'Undo' }));

    expect(onAction).toHaveBeenCalledOnce();
  });

  it.each([
    [
      'its own words without any',
      undefined,
      'Dismiss notification',
    ],
    [
      'the words it is given',
      'Meldung schließen',
      'Meldung schließen',
    ],
  ])('names the close button in %s', async (_, closeLabel, name) => {
    const user = userEvent.setup();

    render(<ToastProvider closeLabel={closeLabel}><Pusher /></ToastProvider>);
    await user.click(screen.getByRole('button', { name: 'Push' }));

    const close = screen.getByRole('button', { name });

    await user.click(close);

    await waitFor(() => {
      const indexedText = screen.queryByText('Indexed');

      expect(indexedText).toBeNull();
    });
  });

  it('takes a toast down when its caller dismisses it', async () => {
    const user = userEvent.setup();

    render(<ToastProvider><Pusher /></ToastProvider>);
    await user.click(screen.getByRole('button', { name: 'Push' }));
    await user.click(screen.getByRole('button', { name: 'Dismiss all' }));

    await waitFor(() => {
      const indexedText = screen.queryByText('Indexed');

      expect(indexedText).toBeNull();
    });
  });

  it('has a shape beside its colour, for a reader who sees no colour', async () => {
    const user = userEvent.setup();

    render(<ToastProvider><Pusher /></ToastProvider>);
    await user.click(screen.getByRole('button', { name: 'Push' }));

    const shape = document.querySelector('.burni-toast__icon svg');

    expect(shape).not.toBeNull();
  });
});
