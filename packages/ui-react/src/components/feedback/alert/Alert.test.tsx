import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type FC, useState } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Alert } from './Alert.tsx';

// Folding up is looked at in a browser; here the alert goes at once.
beforeEach(() => {
  const list = window.matchMedia('(min-width: 0px)');

  vi.spyOn(window, 'matchMedia').mockReturnValue(list);
});

afterEach(() => {
  vi.restoreAllMocks();
});

const Dismissable: FC = () => {
  const [shown, setShown] = useState(true);

  const dismiss = (): void => {
    setShown(false);
  };

  return (
    <>
      <input aria-label="Name" />
      {shown && (
        <Alert action={<button type="button">Retry</button>} onDismiss={dismiss}>
          disk full
        </Alert>
      )}
      <input aria-label="Email" />
    </>
  );
};

describe('Alert', () => {
  it.each([
    ['error', 'alert'],
    ['warn', 'status'],
  ] as const)('is read out when told to, a tone of %s as %s', (tone, role) => {
    const { rerender } = render(<Alert tone={tone}>disk full</Alert>);

    const quiet = screen.queryByRole(role);

    rerender(<Alert live tone={tone}>disk full</Alert>);

    const { textContent } = screen.getByRole(role);

    expect(quiet).toBeNull();
    expect(textContent).toContain('disk full');
  });

  it('marks the tone in shape as well as colour, and leaves neutral unmarked', () => {
    const { rerender } = render(<Alert tone="warn">read only</Alert>);

    const svgElement = screen.getByText(/read only/u)
      .closest('[data-tone], .burni-alert')
      ?.querySelector('svg');

    expect(svgElement).toBeTruthy();

    rerender(<Alert tone="neutral">read only</Alert>);

    const iconAfter = screen.getByText(/read only/u)
      .closest('[data-tone], .burni-alert')
      ?.querySelector('svg');

    expect(iconAfter).toBeNull();
  });

  it('reads as an error when nothing says otherwise', () => {
    render(<Alert>disk full</Alert>);

    const diskFullTextTone = screen.getByText(/disk full/u)
      .closest('[data-tone], .burni-alert')
      ?.getAttribute('data-tone');

    expect(diskFullTextTone).toBe('error');
  });

  it('puts its title before the message and its action after it', () => {
    const { container } = render(
      <Alert title="Disk full. " action={<button type="button">Free space</button>}>Nothing is saved. </Alert>,
    );

    expect(container.textContent).toBe('Disk full. Nothing is saved. Free space');
  });

  it('can be closed only when somebody listens for it', async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    const { rerender } = render(<Alert>disk full</Alert>);
    const none = screen.queryByRole('button');

    rerender(<Alert onDismiss={onDismiss}>disk full</Alert>);
    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(none).toBeNull();
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it('takes another name for its close button', () => {
    render(<Alert closeLabel="Schließen" onDismiss={vi.fn()}>disk full</Alert>);

    const close = screen.getByRole('button', { name: 'Schließen' });

    expect(close).toBeDefined();
  });
});

describe('the focus after an alert is closed', () => {
  it('goes back to what had it before the alert', async () => {
    const user = userEvent.setup();

    render(<Dismissable />);
    await user.click(screen.getByRole('textbox', { name: 'Name' }));
    await user.tab();
    await user.tab();
    await user.keyboard('{Enter}');

    const name = screen.getByRole('textbox', { name: 'Name' });
    const alert = screen.queryByText('disk full');

    expect(alert).toBeNull();
    expect(document.activeElement).toBe(name);
  });

  it('stays where the page puts it', async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    const { rerender } = render(
      <>
        <input aria-label="Name" />
        <Alert onDismiss={onDismiss}>disk full</Alert>
      </>,
    );

    await user.tab();
    await user.tab();

    rerender(
      <>
        <input aria-label="Name" />
        <input
          key="next"
          ref={(input) => {
            input?.focus();
          }}
          aria-label="Next"
        />
      </>,
    );

    await Promise.resolve();

    const next = screen.getByRole('textbox', { name: 'Next' });

    expect(document.activeElement).toBe(next);
  });

  it('is left alone when it was outside the alert', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <>
        <input aria-label="Name" />
        <Alert onDismiss={vi.fn()}>disk full</Alert>
        <input aria-label="Email" />
      </>,
    );

    await user.tab();
    await user.tab();
    await user.tab();

    rerender(
      <>
        <input aria-label="Name" />
        {null}
        <input aria-label="Email" />
      </>,
    );

    await Promise.resolve();

    const email = screen.getByRole('textbox', { name: 'Email' });

    expect(document.activeElement).toBe(email);
  });

  it('is not fetched back when it had already left the alert for nothing', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <>
        <input aria-label="Name" />
        <Alert onDismiss={vi.fn()}>disk full</Alert>
      </>,
    );

    await user.tab();
    await user.tab();
    await user.click(document.body);

    rerender(<input aria-label="Name" />);

    await Promise.resolve();

    expect(document.activeElement).toBe(document.body);
  });

  it('goes back without scrolling the page to it', async () => {
    const user = userEvent.setup();

    render(<Dismissable />);
    await user.click(screen.getByRole('textbox', { name: 'Name' }));
    await user.tab();
    await user.tab();

    const focus = vi.spyOn(screen.getByRole('textbox', { name: 'Name' }), 'focus');

    await user.keyboard('{Enter}');

    expect(focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
  });
});
