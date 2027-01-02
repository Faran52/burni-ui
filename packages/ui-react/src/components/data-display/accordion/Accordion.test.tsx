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

    const defaultValue = ['scope'];

    render(
      <Accordion
        items={items}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Schedule' }));

    expect(onValueChange).toHaveBeenCalledWith(['schedule']);
  });

  it('shuts the open one when it is pressed again, unless told it may not', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    const defaultValue = ['scope'];

    render(
      <Accordion
        items={items}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Scope' }));

    expect(onValueChange).toHaveBeenCalledWith([]);
  });

  it('hides a section once it has finished closing', async () => {
    const user = userEvent.setup();

    const defaultValue = ['scope'];

    render(
      <Accordion
        items={items}
        defaultValue={defaultValue}
      />,
    );

    const panel = screen.getByRole('region', { name: 'Scope' });

    await user.click(screen.getByRole('button', { name: 'Scope' }));

    await waitFor(() => {
      const away = panel.getAttribute('aria-hidden');
      expect(away).toBe('true');
    });
  });

  it('holds two open at once when it was told it is a set of many', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    const defaultValue = ['scope'];

    render(
      <Accordion
        items={items}
        multiple
        defaultValue={defaultValue}
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Schedule' }));

    expect(onValueChange).toHaveBeenCalledWith(['scope', 'schedule']);
  });

  it('names the panel by the trigger that reveals it', () => {
    const defaultValue = ['scope'];

    render(
      <Accordion
        items={items}
        defaultValue={defaultValue}
      />,
    );

    const trigger = screen.getByRole('button', { name: 'Scope' });

    expect(screen.getByRole('region', { name: 'Scope' }).id)
      .toBe(trigger.getAttribute('aria-controls'));
  });

  it('opens the sections its caller holds, and leaves the change to them', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    const value = ['schedule'];

    render(
      <Accordion
        items={items}
        value={value}
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Scope' }));

    expect(onValueChange).toHaveBeenCalledWith(['scope']);

    const scopeButtonExpanded = screen.getByRole('button', { name: 'Scope' }).getAttribute('aria-expanded');

    expect(scopeButtonExpanded).toBe('false');
  });

  it('walks a horizontal set with the side arrows', async () => {
    const user = userEvent.setup();

    render(
      <Accordion
        items={items}
        orientation="horizontal"
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Scope' }));
    await user.keyboard('{ArrowRight}');

    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Schedule' }));
  });

  it('prints the figure that decides whether a section is worth opening', () => {
    const accordionItems = [{
      value: 'scope',
      summary: 'Scope',
      meta: '3 filters',
      content: 'Which sessions the run covers.',
    }];

    render(
      <Accordion
        items={accordionItems}
      />,
    );

    const scope3FiltersButton = screen.getByRole('button', { name: 'Scope 3 filters' });

    expect(scope3FiltersButton).not.toBeNull();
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

  it('reports the section the focus is on', async () => {
    const user = userEvent.setup();
    const onFocusChange = vi.fn();

    render(
      <Accordion
        items={items}
        onFocusChange={onFocusChange}
      />,
    );

    await user.tab();
    await user.keyboard('{ArrowDown}');

    expect(onFocusChange).toHaveBeenCalledWith('scope');
    expect(onFocusChange).toHaveBeenLastCalledWith('schedule');
  });
});
