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

import { Accordion } from './Accordion.tsx';

const items = [
  {
    value: 'scope',
    summary: 'Scope',
    content: 'Which sessions the run covers.',
  },
  {
    value: 'schedule',
    summary: 'Schedule',
    content: 'When it runs, and how often.',
  },
  {
    value: 'output',
    summary: 'Output',
    content: 'Where the transcripts land.',
    disabled: true,
  },
];

describe('Accordion', () => {
  it('opens the section that was pressed', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Accordion
        items={items}
        onValueChange={onValueChange}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Scope' }));

    expect(onValueChange).toHaveBeenCalledWith(['scope']);
  });

  it('closes the one that was open, because only one may be', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Accordion
        items={items}
        defaultValue={['scope']}
        onValueChange={onValueChange}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Schedule' }));

    expect(onValueChange).toHaveBeenCalledWith(['schedule']);
  });

  it('shuts the open one when it is pressed again, unless told it may not', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Accordion
        items={items}
        defaultValue={['scope']}
        onValueChange={onValueChange}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Scope' }));

    expect(onValueChange).toHaveBeenCalledWith([]);
  });

  it('hides a section once it has finished closing', async () => {
    const user = userEvent.setup();

    render(
      <Accordion
        items={items}
        defaultValue={['scope']}
      />,
    );
    const panel = screen.getByRole('region', { name: 'Scope' });

    await user.click(screen.getByRole('button', { name: 'Scope' }));

    await waitFor(() => {
      expect(panel.hidden).toBe(true);
    });
  });

  it('holds two open at once when it was told it is a set of many', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Accordion
        items={items}
        multiple
        defaultValue={['scope']}
        onValueChange={onValueChange}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Schedule' }));

    expect(onValueChange).toHaveBeenCalledWith(['scope', 'schedule']);
  });

  it('names the panel by the trigger that reveals it', () => {
    render(
      <Accordion
        items={items}
        defaultValue={['scope']}
      />,
    );

    const trigger = screen.getByRole('button', { name: 'Scope' });

    expect(screen.getByRole('region', { name: 'Scope' }).id)
      .toBe(trigger.getAttribute('aria-controls'));
  });

  it('moves focus down the set with an arrow, which the role promises', async () => {
    const user = userEvent.setup();

    render(<Accordion items={items} />);
    await user.click(screen.getByRole('button', { name: 'Scope' }));
    await user.keyboard('{ArrowDown}');

    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Schedule' }));
  });

  it('will not open a section that was disabled', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Accordion
        items={items}
        onValueChange={onValueChange}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Output' }));

    expect(onValueChange).not.toHaveBeenCalled();
  });
});
