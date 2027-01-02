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

import { Card } from '../../layout/card/Card.tsx';

import { HoverCard } from './HoverCard.tsx';

const PARTS = { content: 'panel' };

describe('HoverCard', () => {
  it('keeps the card hidden until the pointer arrives', () => {
    render(
      <HoverCard trigger={<a href="/runs/4128">Session 4128</a>}>
        Indexed an hour ago
      </HoverCard>,
    );

    expect(screen.getByText('Indexed an hour ago').hidden).toBe(true);
  });

  it('shows the card once the pointer has rested on the trigger', async () => {
    const user = userEvent.setup();

    render(
      <HoverCard
        trigger={<a href="/runs/4128">Session 4128</a>}
        openDelay={0}
      >
        Indexed an hour ago
      </HoverCard>,
    );

    await user.hover(screen.getByRole('link', { name: 'Session 4128' }));

    await waitFor(() => {
      expect(screen.getByText('Indexed an hour ago').hidden).toBe(false);
    });
  });

  it('stays shut while it is disabled', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    render(
      <HoverCard
        trigger={<a href="/runs/4128">Session 4128</a>}
        openDelay={0}
        disabled
        onOpenChange={onOpenChange}
      >
        Indexed an hour ago
      </HoverCard>,
    );

    await user.hover(screen.getByRole('link', { name: 'Session 4128' }));

    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('leaves the card it was opened from, because a filtered ancestor traps a panel', async () => {
    const user = userEvent.setup();

    render(
      <Card title="Runs" data-testid="card">
        <HoverCard
          trigger={<a href="/runs/4128">Session 4128</a>}
          openDelay={0}
        >
          Indexed an hour ago
        </HoverCard>
      </Card>,
    );

    await user.hover(screen.getByRole('link', { name: 'Session 4128' }));

    await waitFor(() => {
      expect(screen.getByText('Indexed an hour ago').hidden).toBe(false);
    });

    const isInside = screen.getByTestId('card').contains(screen.getByText('Indexed an hour ago'));

    expect(isInside).toBe(false);
  });

  it('shows the card to a reader who tabs to the trigger, and hides it when they leave', async () => {
    const user = userEvent.setup();

    render(
      <HoverCard
        trigger={<a href="/runs/4128">Session 4128</a>}
        openDelay={0}
        closeDelay={0}
      >
        Indexed an hour ago
      </HoverCard>,
    );

    const card = screen.getByText('Indexed an hour ago');

    await user.tab();

    await waitFor(() => {
      expect(card.hidden).toBe(false);
    });

    await user.tab();

    await waitFor(() => {
      expect(card.hidden).toBe(true);
    });
  });

  it('takes the focus itself when nothing in the trigger can', async () => {
    const user = userEvent.setup();

    render(
      <HoverCard
        trigger={<strong>Session 4128</strong>}
        openDelay={0}
        closeDelay={0}
      >
        Indexed an hour ago
      </HoverCard>,
    );

    const card = screen.getByText('Indexed an hour ago');

    await user.tab();

    await waitFor(() => {
      expect(card.hidden).toBe(false);
    });

    await user.tab();

    await waitFor(() => {
      expect(card.hidden).toBe(true);
    });
  });

  it('adds no second stop around a trigger that has its own, and follows it when it changes', async () => {
    const user = userEvent.setup();

    const hung = (busy: boolean) => {
      return (
        <HoverCard trigger={<button type="button" disabled={busy}>Session 4128</button>}>
          Indexed an hour ago
        </HoverCard>
      );
    };

    const { rerender } = render(hung(false));
    const button = screen.getByRole('button', { name: 'Session 4128' });

    await user.tab();

    expect(document.activeElement).toBe(button);

    rerender(hung(true));

    await waitFor(() => {
      expect(button.parentElement?.tabIndex).toBe(0);
    });
  });

  it('is no stop while it is disabled, since it has nothing to show', async () => {
    const user = userEvent.setup();

    render(
      <HoverCard trigger={<strong>Session 4128</strong>} disabled>
        Indexed an hour ago
      </HoverCard>,
    );

    await user.tab();

    expect(document.activeElement).toBe(document.body);
  });

  it('reports that it opened', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    render(
      <HoverCard
        trigger={<a href="/runs/4128">Session 4128</a>}
        onOpenChange={onOpenChange}
      >
        Indexed an hour ago
      </HoverCard>,
    );

    await user.tab();

    await waitFor(() => {
      expect(onOpenChange.mock.calls).toEqual([[true]]);
    });
  });

  it('keeps the ids its caller gives its parts, beside the one of its trigger', () => {
    const { container } = render(
      <HoverCard
        id="run"
        ids={PARTS}
        trigger={<a href="/runs/4128">Session 4128</a>}
      >
        Indexed an hour ago
      </HoverCard>,
    );

    const trigger = container.querySelector('#run');

    expect(trigger?.textContent).toBe('Session 4128');
    expect(screen.getByText('Indexed an hour ago').id).toBe('panel');
  });
});
