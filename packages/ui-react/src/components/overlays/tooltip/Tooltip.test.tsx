import {
  fireEvent,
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

import { Tooltip } from './Tooltip.tsx';

describe('Tooltip', () => {
  it('describes the trigger it was hung on', () => {
    render(
      <Tooltip
        content="Removes the index too"
        trigger="Delete"
        open
      />,
    );

    const trigger = screen.getByRole('button', { name: 'Delete' });

    const triggerDescribedby = trigger.getAttribute('aria-describedby');

    expect(triggerDescribedby).toBe(screen.getByRole('tooltip').id);
  });

  it('opens on hover once the delay is spent', async () => {
    const user = userEvent.setup();

    render(
      <Tooltip
        content="Removes the index too"
        trigger="Delete"
        openDelay={0}
      />,
    );

    await user.hover(screen.getByRole('button', { name: 'Delete' }));

    const tooltip = await screen.findByRole('tooltip');

    expect((tooltip).textContent).toBe('Removes the index too');
  });

  it('stays shut while it is disabled', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    render(
      <Tooltip
        content="Removes the index too"
        trigger="Delete"
        openDelay={0}
        disabled
        onOpenChange={onOpenChange}
      />,
    );

    await user.hover(screen.getByRole('button', { name: 'Delete' }));

    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it.each([
    ['its trigger is clicked', (trigger: HTMLElement) => {
      fireEvent.click(trigger);
    }],
    ['its trigger is pressed', (trigger: HTMLElement) => {
      fireEvent.pointerDown(trigger);
    }],
    ['Escape is pressed', (trigger: HTMLElement) => {
      fireEvent.keyDown(trigger, { key: 'Escape' });
    }],
    ['the page scrolls', (trigger: HTMLElement) => {
      vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, -10));
      fireEvent.scroll(document);
    }],
  ])('closes when %s, and says so', async (_, dismiss) => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    render(
      <Tooltip
        content="Removes the index too"
        trigger="Delete"
        openDelay={0}
        closeDelay={0}
        onOpenChange={onOpenChange}
      />,
    );

    const trigger = screen.getByRole('button', { name: 'Delete' });

    await user.hover(trigger);
    await screen.findByRole('tooltip');

    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    dismiss(trigger);

    await waitFor(() => {
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
    });
  });

  it('lets the pointer through its content unless it is interactive', () => {
    const { rerender } = render(
      <Tooltip
        content="Removes the index too"
        trigger="Delete"
        open
      />,
    );

    const { style } = screen.getByRole('tooltip');

    expect(style.pointerEvents).toBe('none');

    rerender(
      <Tooltip
        content="Removes the index too"
        trigger="Delete"
        open
        interactive
      />,
    );

    expect(style.pointerEvents).not.toBe('none');
  });

  it('names a trigger that is only a mark', () => {
    render(
      <Tooltip
        content="Delete the run"
        trigger={<span aria-hidden="true">x</span>}
        label="Delete"
        open
      />,
    );

    const deleteButton = screen.getByRole('button', { name: 'Delete' });

    expect(deleteButton).not.toBeNull();
  });
});
