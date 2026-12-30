import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { ToastProvider } from '../../feedback/toast/ToastProvider.tsx';

import { Clipboard } from './Clipboard.tsx';

describe('Clipboard', () => {
  it('copies its value, says so, and rests until it can copy again', async () => {
    const user = userEvent.setup();

    render(<Clipboard value="pnpm add @burni-ui/design" />);
    await user.click(screen.getByRole('button', { name: 'Copy to clipboard' }));

    const copied = screen.getByRole('button', { name: 'Copied to clipboard' });

    const written = await navigator.clipboard.readText();

    expect(written).toBe('pnpm add @burni-ui/design');

    const copiedDisabled = copied.getAttribute('aria-disabled');

    expect(copiedDisabled).toBe('true');
  });

  it('confirms with a success toast when the app has somewhere to put one', async () => {
    const user = userEvent.setup();

    render(<ToastProvider><Clipboard value="pnpm add @burni-ui/design" /></ToastProvider>);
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

  it('tells a reader it copied when there is no toast to, and only then', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Clipboard value="pnpm" />);
    const status = screen.getByRole('status');
    const before = status.textContent;

    await user.click(screen.getByRole('button'));

    const after = status.textContent;

    expect(before).toBe('');
    expect(after).toBe('Copied to clipboard');

    rerender(<ToastProvider><Clipboard value="pnpm" /></ToastProvider>);

    const spare = document.querySelector('.burni-clipboard__status');

    expect(spare).toBeNull();
  });

  it('offers to copy again as soon as its value is another one', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Clipboard value="pnpm" />);

    await user.click(screen.getByRole('button', { name: 'Copy to clipboard' }));
    rerender(<Clipboard value="npm" />);

    const again = screen.getByRole('button', { name: 'Copy to clipboard' });

    await user.click(again);

    const written = await navigator.clipboard.readText();
    const name = again.getAttribute('aria-label');

    expect(written).toBe('npm');
    expect(name).toBe('Copied to clipboard');
  });

  it('reports each copy once, ignores a press while it rests, and copies again after', async () => {
    const user = userEvent.setup();
    const onStatusChange = vi.fn();

    render(
      <Clipboard
        value="pnpm"
        copyLabel="Copy the command"
        copiedLabel="Command copied"
        timeout={300}
        onStatusChange={onStatusChange}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Copy the command' }));
    const resting = await screen.findByRole('button', { name: 'Command copied' });

    await user.click(resting);

    expect(onStatusChange).toHaveBeenCalledExactlyOnceWith(true);

    const ready = await screen.findByRole('button', { name: 'Copy the command' });

    await user.click(ready);

    expect(onStatusChange).toHaveBeenCalledTimes(2);
  });
});
