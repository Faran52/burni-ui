import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Disclosure } from './Disclosure.tsx';

describe('Disclosure', () => {
  it('draws its panel closed without anything having run', () => {
    render(<Disclosure summary="What it reads">Body</Disclosure>);

    const trigger = screen.getByRole('button', { name: /What it reads/ });
    const expanded = trigger.getAttribute('aria-expanded');

    expect(expanded)
      .toBe('false');
  });

  it('prints the figure that decides whether it is worth opening', () => {
    render(
      <Disclosure
        summary="What it reads"
        meta="4 paths"
      >
        Body
      </Disclosure>,
    );

    const whatItReadsButton = screen.getByRole('button', { name: 'What it reads 4 paths' });

    expect(whatItReadsButton).not.toBeNull();
  });

  it('holds a mark still when it means two things rather than one turned', () => {
    const { container } = render(
      <Disclosure
        summary="What it reads"
        mark="+"
        markStatic
      >
        Body
      </Disclosure>,
    );
    const mark = container.querySelector('[data-part="indicator"]');

    expect(mark?.textContent).toBe('+');
    expect(mark?.hasAttribute('data-static')).toBe(true);
  });

  it('opens on a press and says so', async () => {
    const user = userEvent.setup();

    render(<Disclosure summary="What it reads">Body</Disclosure>);
    await user.click(screen.getByRole('button', { name: /What it reads/ }));

    const trigger = screen.getByRole('button', { name: /What it reads/ });
    const expanded = trigger.getAttribute('aria-expanded');

    expect(expanded)
      .toBe('true');
  });

  it('starts open when a caller says a failure should not need finding', () => {
    render(<Disclosure summary="Why it failed" defaultOpen>Body</Disclosure>);

    const trigger = screen.getByRole('button', { name: /Why it failed/ });
    const expanded = trigger.getAttribute('aria-expanded');

    expect(expanded)
      .toBe('true');
  });

  it('keeps closed content in the page unless it is lazy', () => {
    const { rerender } = render(<Disclosure summary="What it reads">Body</Disclosure>);
    const kept = screen.queryByText('Body');

    rerender(<Disclosure summary="What it reads" lazy>Body</Disclosure>);

    const dropped = screen.queryByText('Body');

    expect(kept).not.toBeNull();
    expect(dropped).toBeNull();
  });

  it('draws lazy content at once when it starts open', () => {
    render(
      <Disclosure
        summary="Why it failed"
        defaultOpen
        lazy
      >
        Body
      </Disclosure>,
    );

    const body = screen.queryByText('Body');

    expect(body).not.toBeNull();
  });

  it('hands the change to the caller that owns the state', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    render(
      <Disclosure
        summary="Open me"
        open={false}
        onOpenChange={onOpenChange}
      >
        Body
      </Disclosure>,
    );

    await user.click(screen.getByRole('button', { name: /Open me/ }));

    expect(onOpenChange).toHaveBeenCalledWith(true);
  });
});
