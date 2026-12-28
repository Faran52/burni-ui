import {
  Button,
  Material,
  ToastProvider,
  useToast,
} from '@linteljs/design-react';
import { createRoot } from 'react-dom/client';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import type { FC } from 'react';

const Pusher: FC = () => {
  const toast = useToast();

  return (
    <Button
      onClick={() => {
        toast.push({ text: 'Session archived' });
      }}
    >
      Archive
    </Button>
  );
};

const shownToast = (): Element => {
  const toast = document.querySelector('[data-scope="toast"][data-part="root"]');

  if (toast === null) {
    throw new Error('No toast yet.');
  }

  return toast;
};

describe('Toast placement', () => {
  it('puts the end of the line on the left when the Material reads right to left', async () => {
    const root = createRoot(document.body.appendChild(document.createElement('div')));

    root.render(
      <Material dir="rtl">
        <ToastProvider position="bottom-end"><Pusher /></ToastProvider>
      </Material>,
    );
    await userEvent.click(page.getByRole('button', { name: 'Archive' }));

    const rect = (await vi.waitFor(shownToast)).getBoundingClientRect();

    expect(rect.left).toBeLessThan(window.innerWidth - rect.right);

    root.unmount();
  });
});
