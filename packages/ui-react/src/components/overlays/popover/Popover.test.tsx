import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Card } from '../../layout/card/Card.tsx';

import { Popover } from './Popover.tsx';

const PARTS = { content: 'panel' };

describe('Popover', () => {
  it('keeps its panel shut until the trigger is pressed', () => {
    render(
      <Popover
        trigger="Filters"
        title="Filter runs"
      >
        Body
      </Popover>,
    );

    const dialog = screen.queryByRole('dialog');

    expect(dialog).toBeNull();
  });

  it('opens on a press, named by the title it was given', async () => {
    const user = userEvent.setup();

    render(
      <Popover
        trigger="Filters"
        title="Filter runs"
      >
        Body
      </Popover>,
    );

    await user.click(screen.getByRole('button', { name: 'Filters' }));

    const filterRunsDialog = await screen.findByRole('dialog', { name: 'Filter runs' });

    expect(filterRunsDialog).not.toBeNull();
  });

  it('leaves the card it was opened from, because a filtered ancestor traps a panel', async () => {
    const user = userEvent.setup();

    render(
      <Card title="Run" data-testid="card">
        <Popover
          trigger="Filters"
          title="Filter runs"
        >
          Body
        </Popover>
      </Card>,
    );

    await user.click(screen.getByRole('button', { name: 'Filters' }));

    const panel = await screen.findByRole('dialog', { name: 'Filter runs' });

    const isInside = screen.getByTestId('card').contains(panel);

    expect(isInside).toBe(false);
  });

  it('closes on Escape', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    render(
      <Popover
        trigger="Filters"
        title="Filter runs"
        defaultOpen
        onOpenChange={onOpenChange}
      >
        Body
      </Popover>,
    );

    await user.keyboard('{Escape}');

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('closes from the mark in its own corner', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    render(
      <Popover
        trigger="Filters"
        title="Filter runs"
        defaultOpen
        closeLabel="Dismiss"
        onOpenChange={onOpenChange}
      >
        Body
      </Popover>,
    );

    await user.click(screen.getByRole('button', { name: 'Dismiss' }));

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('describes the panel with the note under its title', async () => {
    render(
      <Popover
        trigger="Filters"
        title="Filter runs"
        note="Only the runs indexed this week."
        defaultOpen
      >
        Body
      </Popover>,
    );

    const panel = await screen.findByRole('dialog', { name: 'Filter runs' });
    const note = screen.getByText('Only the runs indexed this week.');

    const panelDescribedby = panel.getAttribute('aria-describedby');

    expect(panelDescribedby).toBe(note.id);
  });

  it('keeps the ids its caller gives its parts, beside the one of its button', () => {
    render(
      <Popover
        id="filters"
        ids={PARTS}
        trigger="Filters"
        title="Filter runs"
      >
        Body
      </Popover>,
    );

    const { id, attributes } = screen.getByRole('button', { name: 'Filters' });
    const controls = attributes.getNamedItem('aria-controls')?.value;

    expect(id).toBe('filters');
    expect(controls).toBe('panel');
  });
});
