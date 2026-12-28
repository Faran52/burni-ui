import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { ToastProvider, useToast } from './ToastProvider.tsx';

import type { FC } from 'react';

const Pusher: FC = () => {
  const toast = useToast();

  return (
    <button
      type="button"
      onClick={() => {
        toast.push({
          text: 'Indexed',
          tone: 'warn',
        });
      }}
    >
      Push
    </button>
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
});
