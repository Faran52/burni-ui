import { ToastProvider } from '@primitives/toast/ToastProvider.tsx';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { Clipboard } from './Clipboard.tsx';

describe('Clipboard', () => {
  it('copies its value, says so, and rests until it can copy again', async () => {
    const user = userEvent.setup();

    render(<Clipboard value="pnpm add @linteljs/design" />);
    await user.click(screen.getByRole('button', { name: 'Copy to clipboard' }));

    const copied = screen.getByRole('button', { name: 'Copied to clipboard' });

    const nextCopied = await navigator.clipboard.readText();

    expect(nextCopied).toBe('pnpm add @linteljs/design');

    const copiedDisabled = copied.getAttribute('aria-disabled');

    expect(copiedDisabled).toBe('true');
  });

  it('confirms with a success toast when the app has somewhere to put one', async () => {
    const user = userEvent.setup();

    render(<ToastProvider><Clipboard value="pnpm add @linteljs/design" /></ToastProvider>);
    await user.click(screen.getByRole('button', { name: 'Copy to clipboard' }));

    const copiedToClipboardTexts = await screen.findAllByText('Copied to clipboard');
    const tones = (copiedToClipboardTexts)
      .map((text) => {
        return text
          .closest('[data-tone]')
          ?.getAttribute('data-tone');
      });

    expect(tones).toContain('success');
  });
});
