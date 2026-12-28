import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { DisclosureCard } from './DisclosureCard.tsx';

describe('DisclosureCard', () => {
  it('is worth reading closed, because most are never opened', () => {
    render(<DisclosureCard summary="Tool execution" meta="git status">Body</DisclosureCard>);

    const trigger = screen.getByRole('button', { name: /Tool execution/ });

    expect(trigger.textContent).toContain('git status');

    const triggerExpanded = trigger.getAttribute('aria-expanded');

    expect(triggerExpanded).toBe('false');
  });

  it('opens itself when a failure should not need finding', () => {
    render(
      <DisclosureCard
        summary="Failed"
        tone="error"
        defaultOpen
      >
        Body
      </DisclosureCard>,
    );

    const failedButtonExpanded = screen.getByRole('button', { name: /Failed/ }).getAttribute('aria-expanded');

    expect(failedButtonExpanded)
      .toBe('true');
  });

  it('hands the change to whoever owns the state', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    render(
      <DisclosureCard
        summary="Run"
        open={false}
        onOpenChange={onOpenChange}
      >
        Body
      </DisclosureCard>,
    );

    await user.click(screen.getByRole('button', { name: /Run/ }));

    expect(onOpenChange).toHaveBeenCalledWith(true);
  });
});
