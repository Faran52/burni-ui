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
    const host = document.body.appendChild(document.createElement('div'));
    const root = createRoot(host);

    root.render(
      <Material dir="rtl">
        <ToastProvider position="bottom-end"><Pusher /></ToastProvider>
      </Material>,
    );

    await userEvent.click(page.getByRole('button', { name: 'Archive' }));

    const toastElement = await vi.waitFor(shownToast);
    const rect = (toastElement).getBoundingClientRect();

    expect(rect.left).toBeLessThan(window.innerWidth - rect.right);

    root.unmount();
  });
});

describe('Toast tier', () => {
  it.each([
    [
      'blurs what is behind it on chrome',
      'chrome',
      false,
    ],
    [
      'is opaque on flat',
      'flat',
      true,
    ],
  ] as const)('%s', async (_, tier, opaque) => {
    const host = document.body.appendChild(document.createElement('div'));
    const root = createRoot(host);

    root.render(
      <Material tier={tier}>
        <ToastProvider><Pusher /></ToastProvider>
      </Material>,
    );

    await userEvent.click(page.getByRole('button', { name: 'Archive' }));

    const toastElement = await vi.waitFor(shownToast);
    const { backdropFilter } = getComputedStyle(toastElement);

    expect(backdropFilter === 'none').toBe(opaque);

    root.unmount();
    host.remove();
  });
});
